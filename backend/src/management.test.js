
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const {
  init,
  scan,
  acknowledge,
} = require('./management');

test(
  'overdue alerts are deduplicated, escalated, acknowledged and never charge orders',
  () => {

    // Create a temporary testing database
    const db = new Database(':memory:');

    try {

      // Load the database structure
      db.exec(
        fs.readFileSync(
          path.join(__dirname, 'schema.sql'),
          'utf8'
        )
      );

      init(db);

      // Create a fictional manager and customer order
      db.exec(`
        INSERT INTO users (
          email,
          password_hash,
          role
        )
        VALUES (
          'test@demo.local',
          'not-a-password',
          'manager'
        );

        INSERT INTO orders (
          created_by,
          created_at
        )
        VALUES (
          1,
          '2026-01-01 00:00:00'
        );
      `);

      // Scan twice to verify duplicate alert protection
      scan(
        db,
        60,
        120,
        Date.parse('2026-01-01T01:10:00Z')
      );

      scan(
        db,
        60,
        120,
        Date.parse('2026-01-01T01:10:00Z')
      );

      const warningCount = db.prepare(`
        SELECT COUNT(*) AS n
        FROM tab_alerts
      `).get().n;

      assert.equal(warningCount, 1);

      // Retrieve the actual warning alert ID
      const warningAlert = db.prepare(`
        SELECT id
        FROM tab_alerts
        WHERE order_id = ?
        AND severity = ?
      `).get(1, 'warning');

      assert.ok(warningAlert);

      // Verify manager acknowledgment
      assert.equal(
        acknowledge(db, warningAlert.id, 1).status,
        200
      );

      // Verify repeated acknowledgment is safe
      assert.equal(
        acknowledge(db, warningAlert.id, 1).status,
        200
      );

      // Advance time to trigger a critical alert
      scan(
        db,
        60,
        120,
        Date.parse('2026-01-01T02:10:00Z')
      );

      const totalAlerts = db.prepare(`
        SELECT COUNT(*) AS n
        FROM tab_alerts
      `).get().n;

      assert.equal(totalAlerts, 2);

      // FIX: Retrieve the actual critical alert ID
      const criticalAlert = db.prepare(`
        SELECT id
        FROM tab_alerts
        WHERE order_id = ?
        AND severity = ?
      `).get(1, 'critical');

      assert.ok(criticalAlert);

      // Verify that no payments were created
      const paymentCount = db.prepare(`
        SELECT COUNT(*) AS n
        FROM payments
      `).get().n;

      assert.equal(paymentCount, 0);

      // Verify that the order remains unpaid
      const order = db.prepare(`
        SELECT status
        FROM orders
        WHERE id = ?
      `).get(1);

      assert.equal(order.status, 'submitted');

      // Cancel the test order
      db.prepare(`
        UPDATE orders
        SET status = ?
        WHERE id = ?
      `).run('cancelled', 1);

      // Resolved orders must reject acknowledgment
      assert.equal(
        acknowledge(
          db,
          criticalAlert.id,
          1
        ).status,
        409
      );

      // Verify nonexistent alerts return 404
      const missingId = db.prepare(`
        SELECT MAX(id) + 1 AS id
        FROM tab_alerts
      `).get().id;

      assert.equal(
        acknowledge(db, missingId, 1).status,
        404
      );

      // Verify acknowledgment was logged only once
      const auditCount = db.prepare(`
        SELECT COUNT(*) AS n
        FROM audit_logs
        WHERE action = ?
      `).get('tab_alert_acknowledged').n;

      assert.equal(auditCount, 1);

    } finally {

      // Close the temporary testing database
      db.close();

    }

  }
);
