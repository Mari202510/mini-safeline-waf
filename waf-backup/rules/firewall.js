
const detectSQLi = require("./sqli");
const detectXSS = require("./xss");
const detectTraversal = require("./traversal");

// Decode URL-encoded input before inspecting it
function normalizeInput(input) {
    let decoded = String(input || "");

    try {
        // Decode up to two layers of URL encoding
        for (let i = 0; i < 2; i++) {
            const next = decodeURIComponent(
                decoded.replace(/\+/g, " ")
            );

            if (next === decoded) break;

            decoded = next;
        }
    } catch (error) {
        // Keep the original input if decoding fails
    }

    return decoded.toLowerCase();
}

function inspectRequest(req) {

    // Collect request information
    const requestData = [
        req.originalUrl,
        JSON.stringify(req.headers),
        JSON.stringify(req.body || {})
    ].join(" ");

    // Normalize encoded input
    const normalizedData = normalizeInput(requestData);

    // SQL injection detection
    if (detectSQLi(normalizedData)) {
        return {
            blocked: true,
            type: "SQL Injection",
            reason: "Possible SQL injection detected"
        };
    }

    // XSS detection
    if (detectXSS(normalizedData)) {
        return {
            blocked: true,
            type: "XSS",
            reason: "Possible cross-site scripting detected"
        };
    }

    // Path traversal detection
    if (detectTraversal(normalizedData)) {
        return {
            blocked: true,
            type: "Path Traversal",
            reason: "Possible path traversal detected"
        };
    }

    return {
        blocked: false
    };
}

module.exports = inspectRequest;
