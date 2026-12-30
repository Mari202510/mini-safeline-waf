
const db = require("../database/db");

// Prepare database queries
const insertLog = db.prepare(`
  INSERT INTO security_logs
  (timestamp, ip, method, url, status, attackType, reason)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

function addLog(data) {
  const entry = {
    timestamp: new Date().toISOString(),
    ...data
  };

  const result = insertLog.run(
    entry.timestamp,
    entry.ip || null,
    entry.method || null,
    entry.url || null,
    entry.status || null,
    entry.attackType || null,
    entry.reason || null
  );

  entry.id = Number(result.lastInsertRowid);

  console.log(
    `[${entry.status}] ${entry.method} ${entry.url}`
  );

  return entry;
}

function getLogs() {
  return db.prepare(`
    SELECT * FROM (
      SELECT * FROM security_logs
      ORDER BY id DESC
      LIMIT 1000
    )
    ORDER BY id ASC
  `).all();
}

function getStats() {
  const stats = db.prepare(`
    SELECT
      COUNT(*) AS totalRequests,
      SUM(CASE WHEN status = 'BLOCKED' THEN 1 ELSE 0 END)
        AS blockedRequests,
      SUM(CASE WHEN status = 'ALLOWED' THEN 1 ELSE 0 END)
        AS allowedRequests
    FROM security_logs
  `).get();

  return {
    totalRequests: stats.totalRequests || 0,
    blockedRequests: stats.blockedRequests || 0,
    allowedRequests: stats.allowedRequests || 0
  };
}

module.exports = {
  addLog,
  getLogs,
  getStats
};
