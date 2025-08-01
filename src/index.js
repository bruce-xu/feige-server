const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const appRoutes = require('./routes/app_routes');
const appPushRoutes = require('./routes/app_push_routes');
const appFileRoutes = require('./routes/app_file_routes');
const { parseUrlParams } = require('./utils/url');
const { verifyToken } = require('./utils/token');
const { handleWSConnection } = require('./websocket/ws_hub');
const { onlineUser, sendOfflineMessages, broadcastUserStatus } = require('./websocket/global');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ noServer: true });

app.use(express.json());
app.use(appRoutes);
app.use(appPushRoutes);
app.use(appFileRoutes);

server.on('upgrade', (request, socket, head) => {
  // 防止重复处理
  if (socket.upgraded) return;

  const { pathname, searchParams } = new URL(request.url, `http://${request.headers.host}`);

  if (pathname !== '/ws') {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
    return socket.destroy();
  }

  // 进行认证检查
  const userId = searchParams.get('userId');
  const token = searchParams.get('token');
  const decoded = verifyToken(token);
  if (!userId || decoded?.userId != userId) {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
    socket.destroy();
    return;
  }

  // 2. 处理WebSocket升级
  wss.handleUpgrade(request, socket, head, (ws) => {
    socket.upgraded = true;
    // 这个回调相当于connection事件
    console.log('客户端已连接');
    onlineUser(userId, ws, decoded.name, decoded.avatar);
    sendOfflineMessages(userId);
    broadcastUserStatus(userId, true);
    handleWSConnection(userId, ws, wss);
  });
  
  // 错误处理
  socket.on('error', () => socket.destroy());
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Unified server running on ws://localhost:${port}`);
}); 