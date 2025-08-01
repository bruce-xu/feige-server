const { userMap } = require('./global');

// 支持对讲呼叫信令 + 实时对讲分片
function handleIntercom(service, payload, ws) {
  // 对讲呼叫信令
  if (payload.type === 'intercom-invite' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'intercom-invite',
          fromUserId: ws._userId,
          fromUserName: ws._name,
          fromUserAvatar: ws._avatar,
          timestamp: Date.now(),
        }
      }));
    }
    return true;
  }
  // 对讲接受信令
  if (payload.type === 'intercom-accept' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'intercom-accept',
          fromUserId: ws._userId,
          timestamp: Date.now(),
        }
      }));
    }
    return true;
  }
  // 对讲拒绝信令
  if (payload.type === 'intercom-reject' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'intercom-reject',
          fromUserId: ws._userId,
          timestamp: Date.now(),
        }
      }));
    }
    return true;
  }
  // 对讲取消信令
  if (payload.type === 'intercom-invite-cancel' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'intercom-invite-cancel',
          fromUserId: ws._userId,
          timestamp: Date.now(),
        }
      }));
    }
    return true;
  }
  // 对讲结束信令
  if (payload.type === 'intercom-end' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'intercom-end',
          fromUserId: ws._userId,
          timestamp: Date.now(),
        }
      }));
    }
    return true;
  }
  // 实时对讲分片
  if (payload.type === 'intercom-voice-chunk' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'intercom-voice-chunk',
          fromUserId: ws._userId,
          data: payload.data,
          timestamp: payload.timestamp,
        }
      }));
    }
    return true;
  }
  // 实时对讲结束
  if (payload.type === 'intercom-voice-end' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'intercom-voice-end',
          fromUserId: ws._userId,
          timestamp: payload.timestamp,
        }
      }));
    }
    return true;
  }
  // 心跳机制，通知对方连接状态，以及用于客户端测速
  if (payload.type === 'ping' && payload.toUserId) {
    const toUser = userMap.get(payload.toUserId);
    // 心跳机制，通知对方连接状态
    if (toUser && toUser.ws) {
      toUser.ws.send(JSON.stringify({
        service,
        payload: {
          type: 'ping',
          fromUserId: ws._userId,
          timestamp: payload.timestamp,
        }
      }));
    }
    // 用于客户端测速
    ws.send(JSON.stringify({
      service,
      payload: {
        type: 'pong',
        timestamp: payload.timestamp,
      }
    }));
    return true;
  }
  return false;
}

module.exports = { handleIntercom };