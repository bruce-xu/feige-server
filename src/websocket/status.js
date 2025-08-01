const { userMap, broadcastUserStatus } = require('./global');

function handleStatus(service, payload, ws) {
  // 用户状态更新
  if (payload.type === 'status-update') {
    const user = userMap.get(ws._userId);
    const prevOnline = user ? user.online : false;
    if (user) {
      user.online = payload.isOnline;
      user.lastSeen = Date.now();
      if (prevOnline !== payload.isOnline) {
        broadcastUserStatus(ws._userId, payload.isOnline);
      }
    }
    return true;
  }

  // 心跳
  if (payload.type === 'heartbeat') {
    const user = userMap.get(ws._userId);
    if (user) {
      user.lastSeen = Date.now();
      if (!user.online) {
        user.online = true;
        broadcastUserStatus(ws._userId, true);
      }
    }
    ws.send(JSON.stringify({
      service: 'status',
      payload: {
        type: 'heartbeat-ack',
        userId: payload.userId
      }
    }));
    return true;
  }

  // 请求单个用户状态
  if (payload.type === 'request-status' && payload.userId) {
    const user = userMap.get(payload.userId);
    const status = user ? { online: user.online, lastSeen: user.lastSeen } : { online: false, lastSeen: null };
    ws.send(JSON.stringify({
      service: 'status',
      payload: {
        type: 'user-status',
        userId: payload.userId,
        isOnline: status.online,
        lastSeen: status.lastSeen
      }
    }));
    return true;
  }

  // 请求所有用户状态
  if (payload.type === 'user-list') {
    const users = [];
    for (const [userId, user] of userMap.entries()) {
      users.push({ userId, isOnline: user.online, lastSeen: user.lastSeen });
    }
    ws.send(JSON.stringify({ service: 'status', payload: { type: 'user-list', users } }));
    return true;
  }

  // 关注某人状态
  if (payload.type === 'follow-status' && payload.userId) {
    const user = userMap.get(ws._userId);
    if (user) {
      user.follows.push(payload.userId);
    }
    return true;
  }

  // 取消关注某人状态
  if (payload.type === 'unfollow-status' && payload.userId) {
    const userId = payload.userId;
    const user = userMap.get(ws._userId);
    if (user) {
      user.follows = user.follows.filter(item => item !== userId);
    }
    return true;
  }

  return false;
}

// 定时检测掉线用户（假定 60 秒无心跳视为离线）
setInterval(() => {
  const now = Date.now();
  for (const [userId, user] of userMap.entries()) {
    if (user.online && now - user.lastSeen > 65000) {
      user.online = false;
      broadcastUserStatus(userId, false);
      try {
        // 确保关闭了
        user.ws?.close();
      } catch {}
    }
  }
}, 3000);

module.exports = { handleStatus };