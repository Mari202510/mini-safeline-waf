
function detectTraversal(input) {
    if (!input) return false;

    let decoded = input;

    try {
        decoded = decodeURIComponent(input);
    } catch {
        return true;
    }

    const patterns = [
        /\.\.\//,
        /\.\.\\/,
        /%2e%2e/i,
        /\/etc\/passwd/i,
        /\\windows\\system32/i
    ];

    return patterns.some(pattern => pattern.test(decoded));
}

module.exports = detectTraversal;
