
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

    return ip;
}

function ipFilter(req, res, next) {
    const ip = normalizeIP(req.socket.remoteAddress);

    // Check whether the IP is blocked
    if (blockedIPs.has(ip)) {
        console.log(`BLOCKED IP: ${ip}`);

        return res.status(403).json({
            error: "Access denied",
            reason: "Your IP address is blocked",
            ip: ip
        });
    }

    console.log(`IP CHECK PASSED: ${ip}`);

    next();
}

module.exports = {
    ipFilter,
    blockedIPs,
    allowedIPs
};
