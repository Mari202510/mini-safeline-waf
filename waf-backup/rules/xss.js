
function detectXSS(input) {
    if (!input) return false;

    const patterns = [
        /<\s*script\b/i,
        /javascript\s*:/i,
        /\bonerror\s*=/i,
        /\bonload\s*=/i,
        /<\s*iframe\b/i,
        /<\s*svg\b/i,
        /document\.cookie/i,
        /eval\s*\(/i
    ];

    return patterns.some(pattern => pattern.test(input));
}

module.exports = detectXSS;
