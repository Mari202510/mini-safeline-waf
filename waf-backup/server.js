
const express = require("express");
const cors = require("cors");

const {
  createProxyMiddleware,
  fixRequestBody
} = require("http-proxy-middleware");

const inspectRequest = require("./rules/firewall");

const {
  addLog,
  getLogs,
  getStats
} = require("./middleware/logger");

const { ipFilter } = require("./middleware/ipFilter");
const rateLimiter = require("./middleware/rateLimiter");

// ------------------------------------
// 1. SERVER CONFIGURATION
// ------------------------------------

const app = express();

const PORT = 8080;
const TARGET_SERVER = "http://localhost:3000";

// ------------------------------------
// 2. CORS CONFIGURATION
// ------------------------------------

app.use(cors({
  origin: "http://localhost:5173"
}));

// ------------------------------------
// 3. REQUEST BODY PARSER
// ------------------------------------

app.use(express.json({ limit: "100kb" }));

// ------------------------------------
// 4. WAF MANAGEMENT ENDPOINTS
// ------------------------------------

// Get security logs
app.get("/waf/logs", (req, res) => {
  res.json(getLogs());
});

// Get security statistics
app.get("/waf/stats", (req, res) => {
  res.json(getStats());
});

// Check WAF health
app.get("/waf/health", (req, res) => {
  res.json({
    status: "ONLINE",
    service: "MiniSafeLine",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// ------------------------------------
// 5. IP FILTERING
// ------------------------------------

app.use(ipFilter);

// ------------------------------------
// 6. RATE LIMITING
// ------------------------------------

app.use(rateLimiter);

// ------------------------------------
// 7. FIREWALL INSPECTION
// ------------------------------------

app.use((req, res, next) => {

  const result = inspectRequest(req);

  const requestInfo = {
    ip: req.socket.remoteAddress,
    method: req.method,
    url: req.originalUrl
  };

  // Block suspicious requests
  if (result.blocked) {

    addLog({
      ...requestInfo,
      status: "BLOCKED",
      attackType: result.type,
      reason: result.reason
    });

    console.log("ATTACK DETECTED:", result.type);

    return res.status(403).json({
      error: "Request blocked by MiniSafeLine",
      attackType: result.type,
      reason: result.reason
    });
  }

  // Record allowed requests
  addLog({
    ...requestInfo,
    status: "ALLOWED",
    attackType: null,
    reason: null
  });

  next();
});

// ------------------------------------
// 8. REVERSE PROXY
// ------------------------------------

app.use("/", createProxyMiddleware({
  target: TARGET_SERVER,
  changeOrigin: true,

  on: {
    proxyReq: fixRequestBody
  }
}));

// ------------------------------------
// 9. START WAF SERVER
// ------------------------------------

app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("MiniSafeLine WAF ONLINE");
  console.log(`WAF running on: http://localhost:${PORT}`);
  console.log(`Target application: ${TARGET_SERVER}`);
  console.log("----------------------------------");
});

