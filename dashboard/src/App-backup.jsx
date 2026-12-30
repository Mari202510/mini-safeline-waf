
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8080";

function App() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    totalRequests: 0,
    blockedRequests: 0,
    allowedRequests: 0
  });
  const [health, setHealth] = useState("CHECKING");
  const [error, setError] = useState("");

  async function fetchDashboardData() {
    try {
      const [logsResponse, statsResponse, healthResponse] =
        await Promise.all([
          fetch(`${API}/waf/logs`),
          fetch(`${API}/waf/stats`),
          fetch(`${API}/waf/health`)
        ]);

      if (!logsResponse.ok || !statsResponse.ok || !healthResponse.ok) {
        throw new Error("Could not retrieve WAF information.");
      }

      const logsData = await logsResponse.json();
      const statsData = await statsResponse.json();
      const healthData = await healthResponse.json();

      setLogs(Array.isArray(logsData) ? logsData : []);

      setStats({
        totalRequests: Number(statsData.totalRequests ?? 0),
        blockedRequests: Number(statsData.blockedRequests ?? 0),
        allowedRequests: Number(statsData.allowedRequests ?? 0)
      });

      setHealth(healthData.status || "OFFLINE");
      setError("");
    } catch (err) {
      setHealth("OFFLINE");
      setError("Unable to connect to MiniSafeLine. Check that the WAF server is running.");
    }
  }

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 3000);

    return () => clearInterval(interval);
  }, []);

  const attacks = {
    "SQL Injection": 0,
    "XSS": 0,
    "Path Traversal": 0
  };

  logs.forEach((log) => {
    if (log.attackType && attacks[log.attackType] !== undefined) {
      attacks[log.attackType]++;
    }
  });

  const blockedIPs = [
    ...new Set(
      logs
        .filter((log) => log.status === "BLOCKED")
        .map((log) => log.ip)
    )
  ];

  return (
    <div className="dashboard">

      <header className="topbar">
        <div>
          <h1>MiniSafeLine</h1>
          <p>Web Application Firewall Dashboard</p>
        </div>

        <div className="header-right">
          <span className={health === "ONLINE" ? "online" : "offline"}>
            ● {health}
          </span>

          <button onClick={fetchDashboardData}>
            Refresh
          </button>
        </div>
      </header>

      <main>
        {error && <div className="error">{error}</div>}

        <section className="welcome">
          <h2>Security Overview</h2>
          <p>Monitor incoming traffic and detected threats.</p>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <p>Total Requests</p>
            <h2>{stats.totalRequests}</h2>
          </div>

          <div className="stat-card">
            <p>Allowed Requests</p>
            <h2 className="green">{stats.allowedRequests}</h2>
          </div>

          <div className="stat-card">
            <p>Blocked Requests</p>
            <h2 className="red">{stats.blockedRequests}</h2>
          </div>

          <div className="stat-card">
            <p>Detected Attacks</p>
            <h2>{Object.values(attacks).reduce((a, b) => a + b, 0)}</h2>
          </div>

        </section>

        <section className="content-grid">

          <div className="panel">
            <h2>Attack Analytics</h2>

            {Object.entries(attacks).map(([name, count]) => (
              <div className="attack-row" key={name}>
                <div className="attack-info">
                  <span>{name}</span>
                  <strong>{count}</strong>
                </div>

                <div className="progress">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(count * 10, 100)}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="panel">
            <h2>Blocked IP Addresses</h2>

            {blockedIPs.length === 0 ? (
              <p className="muted">No blocked IPs recorded yet.</p>
            ) : (
              blockedIPs.map((ip) => (
                <div className="ip-row" key={ip}>
                  <span>{ip}</span>
                  <span className="red">Blocked</span>
                </div>
              ))
            )}
          </div>

        </section>

        <section className="panel logs-panel">
          <div className="logs-heading">
            <h2>Security Logs</h2>
            <span>{logs.length} records</span>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>IP Address</th>
                  <th>Method</th>
                  <th>Request URL</th>
                  <th>Attack Type</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      No security logs available.
                    </td>
                  </tr>
                ) : (
                  [...logs].reverse().map((log) => (
                    <tr key={log.id}>
                      <td>
                        {log.timestamp
                          ? new Date(log.timestamp).toLocaleTimeString()
                          : "-"}
                      </td>
                      <td>{log.ip || "-"}</td>
                      <td>{log.method || "-"}</td>
                      <td className="url-cell">{log.url || "-"}</td>
                      <td>{log.attackType || "Normal Traffic"}</td>
                      <td>
                        <span className={
                          log.status === "BLOCKED"
                            ? "status-blocked"
                            : "status-allowed"
                        }>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer>
          MiniSafeLine WAF | Security Monitoring System
        </footer>

      </main>
    </div>
  );
}

export default App;
