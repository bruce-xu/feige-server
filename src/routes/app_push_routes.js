const express = require('express');

const router = express.Router();

const { pushUsers, offlineMessages, updatePushUserStatus } = require('../websocket/push');

// 注册用户
router.post('/push/register', (req, res) => {
  const { userId, platform } = req.body;
  if (!userId) {
    return res.status(400).json({ error: '缺少必要参数' });
  }
  pushUsers.set(userId, {
    platform,
    isOnline: false,
    lastSeen: Date.now(),
  });
  res.json({ success: true });
});

// 更新用户状态
router.post('/push/status', (req, res) => {
  const { userId, isOnline } = req.body;
  if (!userId) {
    return res.status(400).json({ error: '缺少用户ID' });
  }
  updatePushUserStatus(userId, isOnline);
  res.json({ success: true });
});

// 发送离线消息
router.post('/push/message', (req, res) => {
  const { fromUserId, toUserId, message } = req.body;
  if (!fromUserId || !toUserId || !message) {
    return res.status(400).json({ error: '缺少必要参数' });
  }
  const toUser = pushUsers.get(toUserId);
  if (toUser && toUser.isOnline && toUser.ws) {
    toUser.ws.send(JSON.stringify({
      type: 'message',
      fromUserId,
      message,
    }));
  } else {
    if (!offlineMessages.has(toUserId)) offlineMessages.set(toUserId, []);
    offlineMessages.get(toUserId).push({
      fromUserId,
      message,
      timestamp: Date.now(),
    });
  }
  res.json({ success: true });
});

// 获取用户状态
router.get('/push/status/:userId', (req, res) => {
  const { userId } = req.params;
  const user = pushUsers.get(userId);
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  res.json({
    userId,
    isOnline: user.isOnline,
    lastSeen: user.lastSeen,
    hasOfflineMessages: (offlineMessages.get(userId) || []).length > 0,
  });
});

// 获取离线消息数量
router.get('/push/offline-count/:userId', (req, res) => {
  const { userId } = req.params;
  const messages = offlineMessages.get(userId) || [];
  res.json({
    userId,
    count: messages.length,
  });
});

// 健康检查
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    users: pushUsers.size,
    offlineMessages: Array.from(offlineMessages.keys()).length,
  });
});

module.exports = router; 