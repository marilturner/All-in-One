// Local/classroom demo database. Migrate to managed PostgreSQL before real deployment.
const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const dataFolder = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataFolder, { recursive: true });
const db = new Database(path.join(dataFolder, 'demo.db'));
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
module.exports = db;
