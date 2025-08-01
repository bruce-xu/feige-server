const jwt = require('jsonwebtoken');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789+ab=';
}

// 生成 token
function signToken(payload, expiresIn = '30d') {
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

// 验证 token
function verifyToken(token) {
  const decoded = jwt.verify(token, getJwtSecret());
  return decoded;
}

module.exports = { signToken, verifyToken };