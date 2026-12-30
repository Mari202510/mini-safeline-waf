
const {
    addLog
} = require("./logger");

const {
    normalizeIP
} = require("./ipFilter");

const requests = new Map();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 20;

function rateLimiter(req, res, next) {

    const ip = normalizeIP(req.socket.remoteAddress);

    // Trusted IPs bypass rate limiting
    if (req.ipAllowed) {
        return next();
    }

    const now = Date.now();

    let record = requests.get(ip);

    if (!record || now - record.startTime >= WINDOW_MS) {
        record = {
            startTime: now,
            count: 0
        };
    }

    record.count++;
    requests.set(ip, record);

    // Block requests exceeding the limit
    if (record.count > MAX_REQUESTS) {

        console.log(`RATE LIMIT BLOCKED: ${ip}`);

        addLog({
            ip,
            method: req.method,
            url: req.originalUrl,
            status: "BLOCKED",
            attackType: "Rate Limiting",
            reason: `Exceeded ${MAX_REQUESTS} requests per minute`
        });

        return res.status(429).json({
            error: "Too many requests",
            message: "Please wait before trying again."
        });
    }

    next();
}

// Remove expired records periodically
const cleanup = setInterval(() => {

    const now = Date.now();

    for (const [ip, record] of requests.entries()) {
        if (now - record.startTime >= WINDOW_MS) {
            requests.delete(ip);
        }
    }

}, WINDOW_MS);

cleanup.unref();

module.exports = rateLimiter;
