
import { useEffect, useMemo, useState } from "react";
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
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [lastUpdated, setLastUpdated] = useState(null);

  async function fetchDashboardData() {
    try {
      const [logsResponse, statsResponse, healthResponse] =
        await Promise.all([
          fetch(`${API}/waf/logs`),
          fetch(`${API}/waf/stats`),
          fetch(`${API}/waf/health`)
        ]);

      if (!logsResponse.ok || !statsResponse.ok || !healthResponse.ok) {
        throw new Error("Unable to retrieve WAF data.");
      }

      const logsData = await logsResponse.json();
      const statsData = await statsResponse.json();
      const healthData = await healthResponse.json();

      setLogs(Array.isArray(logsData) ? logsData : []);

      setStats({
        totalRequests: Number(statsData.totalRequests || 0),
        blockedRequests: Number(statsData.blockedRequests || 0),
        allowedRequests: Number(statsData.allowedRequests || 0)
      });

      setHealth(healthData.status || "OFFLINE");
      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      setHealth("OFFLINE");
      setError(
        "Unable to connect to MiniSafeLine. Check that the WAF server is running."
      );
    }
  }

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 3000);

    return () => clearInterval(interval);
  }, []);

  const attacks = useMemo(() => {
    const result = {
      "SQL Injection": 0,
      "XSS": 0,
      "Path Traversal": 0
    };

    logs.forEach((log) => {
      if (log.attackType && result[log.attackType] !== undefined) {
        result[log.attackType]++;
      }
    });

    return result;
  }, [logs]);

  const blockedIPs = [
    ...new Set(
      logs
        .filter((log) => log.status === "BLOCKED")
        .map((log) => log.ip)
    )
  ];

  const filteredLogs = logs.filter((log) => {
    const matchesFilter =
      filter === "ALL" || log.status === filter;

    const searchText = search.toLowerCase();

    const matchesSearch = [
      log.ip,
      log.url,
      log.method,
      log.attackType,
      log.status,
      log.reason
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(searchText));

    return matchesFilter && matchesSearch;
  });

  const allowedPercentage =
    stats.totalRequests > 0
      ? (stats.allowedRequests / stats.totalRequests) * 100
      : 0;

  const blockedPercentage =
    stats.totalRequests > 0
      ? (stats.blockedRequests / stats.totalRequests) * 100
      : 0;

  const totalDetectedAttacks = Object.values(attacks).reduce(
    (total, count) => total + count,
    0
  );

  return (
    <div className="dashboard">

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <div>
            <h1>MiniSafeLine</h1>
            <p>Web Application Firewall</p>
          </div>
        </div>

        <div className="header-right">
          <span className={health === "ONLINE" ? "online" : "offline"}>
            ● {health}
          </span>

          <button className="refresh-btn" onClick={fetchDashboardData}>
            ↻ Refresh
          </button>
        </div>
      </header>

      <main>

        <section className="welcome">
          <div>
            <h2>Security Overview</h2>
            <p>Monitor incoming traffic and detected threats.</p>
          </div>

          <span className="updated">
            {lastUpdated
              ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
              : "Waiting for data..."}
          </span>
        </section>

        {error && <div className="error">{error}</div>}

        <section className="stats-grid">

          <div className="stat-card blue-card">
            <p>Total Requests</p>
            <h2>{stats.totalRequests.toLocaleString()}</h2>
            <span>All recorded traffic</span>
          </div>

          <div className="stat-card green-card">
            <p>Allowed Requests</p>
            <h2>{stats.allowedRequests.toLocaleString()}</h2>
            <span>Requests passed by WAF</span>
          </div>

          <div className="stat-card red-card">
            <p>Blocked Requests</p>
            <h2>{stats.blockedRequests.toLocaleString()}</h2>
            <span>Requests rejected by WAF</span>
          </div>

          <div className="stat-card purple-card">
            <p>Detected Attacks</p>
            <h2>{totalDetectedAttacks.toLocaleString()}</h2>
            <span>Known attack categories</span>
          </div>

        </section>

        <section className="analytics-grid">

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Traffic Overview</h2>
                <p>Allowed versus blocked requests</p>
              </div>
              <span className="panel-icon">↗</span>
            </div>

            <div className="traffic-chart">

              <div className="traffic-item">
                <div className="traffic-label">
                  <span><i className="dot green-dot"></i> Allowed</span>
                  <strong>{stats.allowedRequests}</strong>
                </div>

                <div className="bar-background">
                  <div
                    className="bar green-bar"
                    style={{ width: `${allowedPercentage}%` }}
                  />
                </div>
              </div>

              <div className="traffic-item">
                <div className="traffic-label">
                  <span><i className="dot red-dot"></i> Blocked</span>
                  <strong>{stats.blockedRequests}</strong>
                </div>

                <div className="bar-background">
                  <div
                    className="bar red-bar"
                    style={{ width: `${blockedPercentage}%` }}
                  />
                </div>
              </div>

              <div className="traffic-total">
                <span>Total recorded traffic</span>
                <strong>{stats.totalRequests}</strong>
              </div>

            </div>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Attack Distribution</h2>
                <p>Detected attack categories in recent logs</p>
              </div>
              <span className="panel-icon">⌁</span>
            </div>

            <div className="attack-chart">

              {Object.entries(attacks).map(([name, count]) => {
                const percentage =
                  totalDetectedAttacks > 0
                    ? (count / totalDetectedAttacks) * 100
                    : 0;

                return (
                  <div className="attack-item" key={name}>
                    <div className="attack-label">
                      <span>{name}</span>
                      <strong>{count}</strong>
                    </div>

                    <div className="bar-background">
                      <div
                        className={`bar ${
                          name === "SQL Injection"
                            ? "blue-bar"
                            : name === "XSS"
                            ? "purple-bar"
                            : "orange-bar"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              <div className="attack-total">
                Total detected: {totalDetectedAttacks}
              </div>

            </div>
          </div>

        </section>

        <section className="panel blocked-panel">
          <div className="panel-heading">
            <div>
              <h2>Blocked IP Addresses</h2>
              <p>IP addresses associated with blocked requests</p>
            </div>
            <span className="blocked-count">{blockedIPs.length} IPs</span>
          </div>

          {blockedIPs.length === 0 ? (
            <p className="muted">No blocked IPs recorded yet.</p>
          ) : (
            <div className="ip-list">
              {blockedIPs.map((ip) => (
                <div className="ip-row" key={ip}>
                  <span>◉ {ip}</span>
                  <span className="status-blocked">Blocked</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel logs-panel">

          <div className="panel-heading logs-title">
            <div>
              <h2>Security Logs</h2>
              <p>Review and filter recorded security events</p>
            </div>

            <span className="record-count">
              {filteredLogs.length} / {logs.length} records
            </span>
          </div>

          <div className="log-controls">

            <input
              type="text"
              placeholder="Search IP, URL, attack type..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="search-input"
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="filter-select"
            >
              <option value="ALL">All Requests</option>
              <option value="ALLOWED">Allowed</option>
              <option value="BLOCKED">Blocked</option>
            </select>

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
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      No matching security logs found.
                    </td>
                  </tr>
                ) : (
                  [...filteredLogs].reverse().map((log) => (
                    <tr key={log.id}>
                      <td>
                        {log.timestamp
                          ? new Date(log.timestamp).toLocaleTimeString()
                          : "-"}
                      </td>

                      <td>{log.ip || "-"}</td>
                      <td>{log.method || "-"}</td>

                      <td className="url-cell" title={log.url}>
                        {log.url || "-"}
                      </td>

                      <td>{log.attackType || "Normal Traffic"}</td>

                      <td>
                        <span
                          className={
                            log.status === "BLOCKED"
                              ? "status-blocked"
                              : "status-allowed"
                          }
                        >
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
