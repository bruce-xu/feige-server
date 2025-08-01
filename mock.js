// mock.js
const { DatabaseSync } = require('node:sqlite');

// 创建/打开数据库文件
const db = new DatabaseSync('./db.sqlite3');

// 创建用户表
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT UNIQUE,
    department TEXT,
    position TEXT,
    avatar TEXT,
    password TEXT
  )
`);

// 清空旧数据
db.exec(`DELETE FROM users`);

// mock 组织架构
const departments = [
  { name: '技术部', positions: ['前端工程师', '后端工程师', '运维工程师'] },
  { name: '产品部', positions: ['产品经理', 'UI设计师'] },
  { name: '市场部', positions: ['市场专员', '销售'] }
];

// mock 100个用户
let userCount = 0;
for (const d of departments) {
  for (const p of d.positions) {
    for (let i = 0; i < 3 && userCount < 100; i++) {
      const name = `${d.name.slice(0,2)}${p.slice(0,2)}${i+1}`;
      const phone = `15000000${(userCount).toString().padStart(3, '0')}`;
      const avatar = `https://api.dicebear.com/7.x/miniavs/svg?seed=${name}`;
      const password = '123456'; // 简单密码
      db.prepare(
        `INSERT INTO users (name, phone, department, position, avatar, password) VALUES (?, ?, ?, ?, ?, ?)`
      ).run(name, phone, d.name, p, avatar, password);
      userCount++;
    }
  }
}

db.close();
console.log('Mock 数据已初始化');