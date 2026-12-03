// Educational backend starter. MOCK payments only; NOT production-ready.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const db = require('./db');
const { reorderSuggestion } = require('./forecast');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 ||
    process.env.JWT_SECRET.includes('PASTE_A_RANDOM')) {
  throw new Error('Set a randomly generated JWT_SECRET (32+ characters) in backend/.env.');
}

const app = express();
app.use(express.json({ limit: '32kb' }));
// Only for private local classroom demo. Restrict origins before any internet deployment.
app.use(cors());
const port = Number(process.env.PORT || 4000);

function audit(userId, action, targetType, targetId) {
  db.prepare('INSERT INTO audit_logs(user_id,action,target_type,target_id) VALUES (?,?,?,?)')
    .run(userId, action, targetType, targetId);
}

function auth(req, res, next) {
  const token = (req.headers.authorization || '').match(/^Bearer (.+)$/)?.[1];
  if (!token) return res.status(401).json({ error: 'Missing login token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    return next();
  } catch (_err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function roles(...allowed) {
  return (req, res, next) => allowed.includes(req.user?.role)
    ? next()
    : res.status(403).json({ error: 'Insufficient permissions' });
}

function parsed(schema, req, res) {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: 'Invalid input', details: result.error.issues });
    return null;
  }
  return result.data;
}

function orderId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ error: 'Invalid order ID' });
    return null;
  }
  return id;
}

const loginSchema = z.object({ email: z.email(), password: z.string().min(1) }).strict();
const createOrderSchema = z.object({
  items: z.array(z.object({ productId: z.number().int().positive(), qty: z.number().int().min(1).max(20) }).strict()).min(1).max(30)
}).strict();
const statusSchema = z.object({ status: z.enum(['preparing', 'ready', 'cancelled']) }).strict();
const adjustmentSchema = z.object({
  stockItemId: z.number().int().positive(),
  delta: z.number().int().min(-100000).max(100000).refine(x => x !== 0),
  reason: z.enum(['received', 'waste', 'adjustment'])
}).strict();

app.get('/health', (_req, res) => res.json({ status: 'ok', mode: 'LOCAL_DEMO_MOCK_PAYMENT' }));

app.post('/auth/login', (req, res) => {
  const body = parsed(loginSchema, req, res); if (!body) return;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(body.email.toLowerCase());
  if (!user || !bcrypt.compareSync(body.password, user.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password' });
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '8h' });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

app.get('/products', auth, (_req, res) => {
  res.json(db.prepare('SELECT id,name,price_cents,station FROM products WHERE available = 1 ORDER BY name').all());
});

app.get('/inventory', auth, roles('manager', 'admin'), (_req, res) => {
  res.json(db.prepare('SELECT *, (qty <= reorder_level) AS low_stock FROM stock_items ORDER BY name').all());
});

app.post('/inventory/adjustments', auth, roles('manager', 'admin'), (req, res) => {
  const body = parsed(adjustmentSchema, req, res); if (!body) return;
  if (body.reason === 'received' && body.delta < 0 || body.reason === 'waste' && body.delta > 0) {
    return res.status(400).json({ error: 'Reason and direction do not match' });
  }
  const result = db.transaction(() => {
    const stock = db.prepare('SELECT * FROM stock_items WHERE id=?').get(body.stockItemId);
    if (!stock) return { error: 'Stock item not found', status: 404 };
    if (stock.qty + body.delta < 0) return { error: 'Not enough inventory', status: 409 };
    db.prepare('UPDATE stock_items SET qty = qty + ? WHERE id = ?').run(body.delta, stock.id);
    db.prepare('INSERT INTO stock_movements(stock_item_id,changed_by,delta,reason) VALUES (?,?,?,?)')
      .run(stock.id, req.user.sub, body.delta, body.reason);
    audit(req.user.sub, 'inventory_adjustment', 'stock_item', stock.id);
    return { stockItemId: stock.id, quantity: stock.qty + body.delta };
  }).immediate();
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.json(result);
});

app.post('/orders', auth, roles('server', 'bartender', 'manager', 'admin'), (req, res) => {
  const body = parsed(createOrderSchema, req, res); if (!body) return;
  const result = db.transaction(() => {
    let total = 0;
    const lines = [];
    const find = db.prepare('SELECT * FROM products WHERE id=? AND available=1');
    for (const line of body.items) {
      const product = find.get(line.productId);
      if (!product) return { error: `Unavailable product ${line.productId}`, status: 400 };
      total += product.price_cents * line.qty;
      lines.push({ ...line, price_cents: product.price_cents });
    }
    const insert = db.prepare('INSERT INTO orders (created_by,subtotal_cents,total_cents) VALUES (?,?,?)')
      .run(req.user.sub, total, total);
    const insertLine = db.prepare('INSERT INTO order_items(order_id,product_id,qty,unit_price_cents) VALUES (?,?,?,?)');
    for (const line of lines) insertLine.run(insert.lastInsertRowid, line.productId, line.qty, line.price_cents);
    audit(req.user.sub, 'create_order', 'order', Number(insert.lastInsertRowid));
    return { id: Number(insert.lastInsertRowid), status: 'submitted', total_cents: total };
  }).immediate();
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.status(201).json(result);
});

app.get('/orders', auth, (req, res) => {
  const status = String(req.query.status || '');
  const station = String(req.query.station || '');
  const orders = db.prepare(`SELECT DISTINCT o.id, o.status, o.total_cents, o.created_at
    FROM orders o
    JOIN order_items oi ON oi.order_id=o.id
    JOIN products p ON p.id=oi.product_id
    WHERE (? = '' OR o.status = ?) AND (? = '' OR p.station = ?)
    ORDER BY o.created_at DESC, o.id DESC LIMIT 50`).all(status,status,station,station);
  res.json(orders);
});

app.get('/orders/:id', auth, (req, res) => {
  const id = orderId(req, res); if (!id) return;
  const order = db.prepare('SELECT * FROM orders WHERE id=?').get(id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const items = db.prepare(`SELECT oi.product_id, p.name, oi.qty, oi.unit_price_cents,
    p.station FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?`).all(id);
  return res.json({ ...order, items });
});

app.patch('/orders/:id/status', auth, roles('bartender', 'kitchen', 'manager', 'admin'), (req, res) => {
  const id = orderId(req, res); if (!id) return;
  const body = parsed(statusSchema, req, res); if (!body) return;
  if (body.status === 'cancelled' && !['manager', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Manager approval required for cancellation' });
  }
  const order = db.prepare('SELECT status FROM orders WHERE id=?').get(id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const allowed = {
    submitted: ['preparing', 'cancelled'],
    preparing: ['ready', 'cancelled'],
    ready: ['cancelled']
  };
  if (!(allowed[order.status] || []).includes(body.status)) {
    return res.status(409).json({ error: `Cannot change ${order.status} to ${body.status}` });
  }
  db.transaction(() => {
    db.prepare('UPDATE orders SET status=? WHERE id=?').run(body.status, id);
    audit(req.user.sub, `order_${body.status}`, 'order', id);
  }).immediate();
  return res.json({ id, status: body.status });
});

app.post('/orders/:id/complete', auth, roles('server', 'manager', 'admin'), (req, res) => {
  const id = orderId(req, res); if (!id) return;
  // This is an educational simulation: NO card details or actual payments are collected.
  const result = db.transaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE id=?').get(id);
    if (!order) return { error: 'Order not found', status: 404 };
    if (order.status === 'paid') return { error: 'Order already completed; no second deduction', status: 409 };
    if (order.status !== 'ready') return { error: 'Order must be READY to complete', status: 409 };

    const needed = db.prepare(`SELECT r.stock_item_id, SUM(oi.qty*r.units_needed) AS units
      FROM order_items oi JOIN recipes r ON r.product_id=oi.product_id
      WHERE oi.order_id=? GROUP BY r.stock_item_id`).all(id);
    for (const line of needed) {
      const stock = db.prepare('SELECT qty FROM stock_items WHERE id=?').get(line.stock_item_id);
      if (!stock || stock.qty < line.units) return { error: 'Insufficient stock for checkout', status: 409 };
    }

    db.prepare(`INSERT INTO payments(order_id,mode,amount_cents,status)
      VALUES (?,'MOCK_ONLY',?,'approved')`).run(id, order.total_cents);
    for (const line of needed) {
      db.prepare('UPDATE stock_items SET qty=qty-? WHERE id=?').run(line.units, line.stock_item_id);
      db.prepare(`INSERT INTO stock_movements(stock_item_id,order_id,changed_by,delta,reason)
        VALUES (?,?,?,?,'sale')`).run(line.stock_item_id,id,req.user.sub,-line.units);
    }
    db.prepare(`UPDATE orders SET status='paid', paid_at=CURRENT_TIMESTAMP WHERE id=?`).run(id);
    audit(req.user.sub, 'mock_sale_completed', 'order', id);
    return { order_id: id, status: 'paid', amount_cents: order.total_cents, payment_mode: 'MOCK_ONLY' };
  }).immediate();
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.json(result);
});

app.get('/orders/:id/receipt', auth, (req, res) => {
  const id = orderId(req, res); if (!id) return;
  const order = db.prepare('SELECT * FROM orders WHERE id=? AND status=?').get(id, 'paid');
  if (!order) return res.status(404).json({ error: 'No completed sale for this order' });
  const items = db.prepare(`SELECT p.name,oi.qty,oi.unit_price_cents
    FROM order_items oi JOIN products p ON p.id=oi.product_id WHERE oi.order_id=?`).all(id);
  return res.json({ receipt: 'DEMO / NO REAL PAYMENT', order_id: id,
    date: order.paid_at, items, total_cents: order.total_cents });
});

app.get('/reports/sales', auth, roles('manager', 'admin'), (_req, res) => {
  const summary = db.prepare(`SELECT DATE(o.paid_at) AS day, COUNT(*) AS order_count,
    SUM(o.total_cents) AS sales_cents FROM orders o WHERE o.status='paid'
    GROUP BY DATE(o.paid_at) ORDER BY day DESC`).all();
  const byProduct = db.prepare(`SELECT p.name, SUM(oi.qty) AS units_sold,
    SUM(oi.qty * oi.unit_price_cents) AS sales_cents FROM orders o
    JOIN order_items oi ON oi.order_id=o.id JOIN products p ON p.id=oi.product_id
    WHERE o.status='paid' GROUP BY p.id ORDER BY units_sold DESC`).all();
  res.json({ summary, byProduct, note: 'Demo has no tax, discounts or refunds.' });
});

app.get('/forecasts/inventory', auth, roles('manager', 'admin'), (req, res) => {
  const parsedDays = Number(req.query.coverDays || 3);
  if (!Number.isInteger(parsedDays) || parsedDays < 1 || parsedDays > 30) {
    return res.status(400).json({ error: 'coverDays must be an integer 1-30' });
  }
  const stocks = db.prepare('SELECT * FROM stock_items ORDER BY name').all();
  const used = db.prepare(`SELECT r.stock_item_id, SUM(oi.qty*r.units_needed) AS used_units
    FROM orders o JOIN order_items oi ON oi.order_id=o.id
    JOIN recipes r ON r.product_id=oi.product_id
    WHERE o.status='paid' AND o.paid_at >= DATETIME('now','-7 days')
    GROUP BY r.stock_item_id`).all();
  const usage = new Map(used.map(x => [x.stock_item_id, x.used_units]));
  res.json(stocks.map(s => ({
    stock_item: s.name, stock_on_hand: s.qty, unit: s.unit,
    sales_observation_days: 7, cover_days: parsedDays,
    ...reorderSuggestion({ usedInPeriod: usage.get(s.id) || 0, periodDays: 7,
      coverDays: parsedDays, safetyUnits: s.reorder_level, stockOnHand: s.qty })
  })));
});

require('./management').registerManagement({app,db,auth,roles});

app.use((err, _req, res, _next) => {
  console.error('Request error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`All-in-One LOCAL DEMO API listening on http://localhost:${port}`);
  console.log('MOCK payments only. Do not deploy this starter as a real payment service.');
});
