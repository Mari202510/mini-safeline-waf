
const requests = new Map();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 20;

function rateLimiter(req, res, next) {
    const ip = req.socket.remoteAddress || "unknown";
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

    if (record.count > MAX_REQUESTS) {
        return res.status(429).json({
            error: "Too many requests",
            message: "Please wait before trying again."
        });
    }

    next();
}

// Remove expired records periodically.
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
