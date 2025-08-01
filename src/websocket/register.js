const { onlineUser, broadcastUserStatus, offlineUser } = require('./global');
const { sendOfflineMessages } = require('./push');
const { verifyToken } = require('../utils/token');

// 注册
function handleRegister(payload, ws) {
  if (payload.type === 'online') {
    const { userId, token } = payload;
    const decoded = verifyToken(token);
    if (decoded?.userId != userId) {
      return false;
    }

    onlineUser(userId, ws, decoded.name, decoded.avatar);
    sendOfflineMessages(userId);
    broadcastUserStatus(userId, true);
    return true;
  }
  if (payload.type === 'offline') {
    const { userId } = payload;
    offlineUser(userId);
    broadcastUserStatus(userId, false);
    return true;
  }
  return false;
}

module.exports = { handleRegister };