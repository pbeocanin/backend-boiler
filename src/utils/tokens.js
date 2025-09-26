const crypto = require('crypto');

function randomToken(len = 32) {
    return crypto.randomBytes(len).toString('hex'); // 64-char hex
}

module.exports = { randomToken };