
function detectSQLi(input) {
    if (!input) return false;

    const patterns = [
        /\bunion\s+select\b/i,
        /\bor\s+1\s*=\s*1\b/i,
        /\band\s+1\s*=\s*1\b/i,
        /\bdrop\s+table\b/i,
        /\binformation_schema\b/i,
        /'\s*or\s*'[^']*'\s*=\s*'[^']*'/i,
        /;\s*delete\s+from\b/i,
        /;\s*update\s+\w+\s+set\b/i
    ];

    return patterns.some(pattern => pattern.test(input));
}

module.exports = detectSQLi;
