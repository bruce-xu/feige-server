const { userMap } = require('./global');

function updatePushUserStatus(userId, isOnline) {
  const user = userMap.get(userId);
  if (user) {
    user.online = isOnline;
    user.lastSeen = Date.now();
    if (!isOnline) user.ws = null;
  }
}

function sendOfflineMessages(userId) {
  const user = userMap.get(userId);
  if (user && user.ws && user.offlineMessages.length > 0) {
    user.offlineMessages.forEach(msg => user.ws.send(JSON.stringify(msg)));
    user.offlineMessages = [];
  }
}

function handlePush(service, payload, ws) {
  if (payload.type === 'offline-message') {
    const toUserId = payload.toUserId;
    const toUser = userMap.get(toUserId);
    if (toUser && toUser.online && toUser.ws && toUser.ws.readyState === 1) {
      // 对方在线，直接转发
      toUser.ws.send(JSON.stringify({
        service: 'push',
        payload: payload,
      }));
    } else {
      // 对方不在线，存储到离线消息队列
      if (toUser) {
        toUser.offlineMessages.push({
          service: 'push',
          payload: payload,
        });
      } else {
        // 用户还未注册，先创建离线消息队列
        userMap.set(toUserId, {
          ws: null,
          online: false,
          lastSeen: Date.now(),
          offlineMessages: [
            {
              service: 'push',
              payload: payload,
            }
          ],
        });
      }
    }
    // 给发送方一个ack
    ws.send(JSON.stringify({
      service: 'push',
      payload: { 
        type: 'offline-message-ack', 
        toUserId, 
        messageId: payload.message && payload.message.id,
        status: toUser && toUser.online ? 'delivered' : 'stored'
      },
    }));
    return true;
  }
  // 新增 delivered ack 透传
  if (payload.type === 'message-delivered-ack') {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.online && toUser.ws && toUser.ws.readyState === 1) {
      toUser.ws.send(JSON.stringify({
        service: 'push',
        payload: {
          type: 'message-delivered-ack',
          fromUserId: payload.fromUserId,
          messageId: payload.messageId
        }
      }));
    }
    return true;
  }
  // 新增 read ack 透传
  if (payload.type === 'message-read-ack') {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.online && toUser.ws && toUser.ws.readyState === 1) {
      toUser.ws.send(JSON.stringify({
        service: 'push',
        payload: {
          type: 'message-read-ack',
          fromUserId: payload.fromUserId,
          messageId: payload.messageId
        }
      }));
    }
    return true;
  }
  
  return false;
}

module.exports = { updatePushUserStatus, sendOfflineMessages, handlePush }; 