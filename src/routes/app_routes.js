const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const express = require('express');

const authMiddleware = require('../middlewares/auth');
const { signToken } = require('../utils/token');

const router = express.Router();
const dbPath = path.join(__dirname, '../../db.sqlite3');
const db = new DatabaseSync(dbPath);

// 登录接口
router.post('/api/login', (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ error: '参数缺失' });
  }
  try {
    const stmt = db.prepare(
      `SELECT id, name, phone, department, position, avatar FROM users WHERE phone = ? AND password = ?`
    );
    const user = stmt.get(phone, password);
    if (!user) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }
    // 生成 token
    const token = signToken({ userId: user.id, name: user.name, avatar: user.avatar });
    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: '数据库错误' });
  }
});

// 通讯录接口
router.get('/api/contacts', (req, res) => {
  try {
    const stmt = db.prepare(
      `SELECT id, name, phone, department, position, avatar FROM users`
    );
    const users = stmt.all();

    // 按部门分组
    const org = {};
    users.forEach(u => {
      if (!org[u.department]) org[u.department] = [];
      org[u.department].push(u);
    });
    res.json({ users, org });
  } catch (err) {
    res.status(500).json({ error: '数据库错误' });
  }
});

// 健康检查接口
router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

module.exports = router; 