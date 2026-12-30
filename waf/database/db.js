
const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "minisafeline.db");

const db = new Database(dbPath);

// Create the security logs table
db.exec(`
  CREATE TABLE IF NOT EXISTS security_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    ip TEXT,
    method TEXT,
    url TEXT,
    status TEXT,
    attackType TEXT,
    reason TEXT
  )
`);

console.log("MiniSafeLine SQLite database connected.");

module.exports = db;
