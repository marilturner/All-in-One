require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

if (!process.env.DEMO_PASSWORD || process.env.DEMO_PASSWORD.length < 12 ||
    process.env.DEMO_PASSWORD.includes('SET_YOUR_OWN')) {
  throw new Error('Set a unique DEMO_PASSWORD of 12+ characters in backend/.env first.');
}

const passwordHash = bcrypt.hashSync(process.env.DEMO_PASSWORD, 12);
const addUser = db.prepare('INSERT OR IGNORE INTO users (email,password_hash,role) VALUES (?,?,?)');
for (const [email, role] of [
  ['server@demo.local', 'server'],
  ['kitchen@demo.local', 'kitchen'],
  ['bartender@demo.local', 'bartender'],
  ['manager@demo.local', 'manager']
]) addUser.run(email, passwordHash, role);

const addStock = db.prepare('INSERT OR IGNORE INTO stock_items (name,qty,unit,reorder_level) VALUES (?,?,?,?)');
for (const item of [
  ['Buns', 25, 'each', 5], ['Patties', 25, 'each', 5],
  ['Beer Bottles', 20, 'each', 6], ['Soda Cans', 30, 'each', 5]
]) addStock.run(...item);

const addProduct = db.prepare('INSERT OR IGNORE INTO products (name,price_cents,station) VALUES (?,?,?)');
for (const item of [
  ['Burger', 1299, 'kitchen'], ['Beer', 600, 'bar'], ['Soda', 300, 'bar']
]) addProduct.run(...item);

const getProduct = db.prepare('SELECT id FROM products WHERE name = ?');
const getStock = db.prepare('SELECT id FROM stock_items WHERE name = ?');
const addRecipe = db.prepare('INSERT OR IGNORE INTO recipes (product_id,stock_item_id,units_needed) VALUES (?,?,?)');
for (const [productName, stockName, units] of [
  ['Burger','Buns',1],['Burger','Patties',1],['Beer','Beer Bottles',1],['Soda','Soda Cans',1]
]) addRecipe.run(getProduct.get(productName).id, getStock.get(stockName).id, units);

console.log('Seeded fictional users, menu, recipes and local stock.');
console.log('Test user emails: server@demo.local, kitchen@demo.local, bartender@demo.local, manager@demo.local');
console.log('Use the DEMO_PASSWORD you entered in .env. NEVER deploy these demo accounts.');
