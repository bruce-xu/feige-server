const WebSocket = require('ws');

/**
 * 所有用户状态
 * userId => {
 *  ws, // 与服务端的 websocket 连接
 *  online, // 在线状态
 *  lastSeen, // 最后在线时间
 *  offlineMessages: [], // 离线消息
 *  follows: [] // 关注人（人员上线、离线时服务端只会发送广播消息给关注人）
 * }
 */
const userMap = new Map(); // userId => { ws, online, lastSeen, offlineMessages: [] }

// 获取用户
function getUser(userId) {
  return userMap.get(userId);
}

// 上线用户
function onlineUser(userId, ws, name, avatar) {
  const user = userMap.get(ws._userId);
  if (user) {
    user.ws = ws;
    user.online = true;
    user.lastSeen = Date.now();
    user.follows = user.follows || [];
    user.offlineMessages = user.offlineMessages || [];
  } else {
    userMap.set(userId, {
      ws,
      online: true,
      lastSeen: Date.now(),
      offlineMessages: [],
      follows: [],
    });
  }
  // 防止伪造身份，需获取发送方信息时，从 ws 上读取
  ws._userId = userId;
  ws._name = name;
  ws._avatar = avatar;
}

// 下线用户
function offlineUser(userId) {
  const user = userMap.get(userId);
  if (user) {
    user.ws = null;
    user.online = false;
    user.lastSeen = Date.now();
  }
}

// 广播用户状态
function broadcastUserStatus(userId, isOnline) {
  const msg = JSON.stringify({
    service: 'status',
    payload: {
      type: 'user-status',
      userId,
      isOnline,
      lastSeen: Date.now(),
    }
  });
  for (const user of userMap.values()) {
    // if (user.follows.includes(userId)) {
    //   if (user.ws && user.ws.readyState === 1) {
    //     user.ws.send(msg);
    //   }
    // }
    if (user.ws && user.ws.readyState === WebSocket.OPEN) {
      user.ws.send(msg);
    }
  }
}

function sendOfflineMessages(userId) {
  const user = userMap.get(userId);
  if (user && user.ws && user.offlineMessages.length > 0) {
    user.offlineMessages.forEach(msg => user.ws.send(JSON.stringify(msg)));
    user.offlineMessages = [];
  }
}

module.exports = { userMap, getUser, onlineUser, offlineUser, broadcastUserStatus, sendOfflineMessages };