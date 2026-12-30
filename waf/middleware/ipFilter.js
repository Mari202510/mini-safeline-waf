
const { addLog } = require("./logger");

const blockedIPs = new Set([
    "192.0.2.100"
]);

const allowedIPs = new Set([
    "127.0.0.1",
    "::1",
    "::ffff:127.0.0.1"
]);

function normalizeIP(ip) {
    if (ip && ip.startsWith("::ffff:")) {
        return ip.substring(7);
    }

    return ip || "unknown";
}

function ipFilter(req, res, next) {
    const ip = normalizeIP(req.socket.remoteAddress);

    // Blocked IPs always take priority
    if (blockedIPs.has(ip)) {
        console.log(`BLOCKED IP: ${ip}`);

        addLog({
            ip,
            method: req.method,
            url: req.originalUrl,
            status: "BLOCKED",
            attackType: "IP Filtering",
            reason: "IP address is blocked"
        });

        return res.status(403).json({
            error: "Access denied",
            reason: "Your IP address is blocked",
            ip
        });
    }

    // Identify trusted IPs
    if (allowedIPs.has(ip)) {
        req.ipAllowed = true;
        console.log(`ALLOWLISTED IP: ${ip}`);
    } else {
        req.ipAllowed = false;
        console.log(`IP CHECK PASSED: ${ip}`);
    }

    next();
}

module.exports = {
    ipFilter,
    blockedIPs,
    allowedIPs,
    normalizeIP
};
