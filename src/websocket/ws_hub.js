const WebSocket = require('ws');

const { handleSignaling } = require('./signaling');
const { handleIntercom } = require('./intercom');
const { handleStatus } = require('./status');
const { handlePush } = require('./push');
const { offlineUser, broadcastUserStatus } = require('./global');
const { isFatalError } = require('../utils/error');

function handleWSConnection(userId, ws, wss) {
  ws.on('message', (msg) => {
    let data;
    try {
      data = JSON.parse(msg);
    } catch {
      return;
    }
    
    const { service, payload } = data;

    if (!service || !payload) {
      ws.send(JSON.stringify({ type: 'error', message: 'Missing service or payload' }));
      return;
    }
    
    if (service === 'p2p' && handleSignaling(service, payload, ws)) return;
    if (service === 'call' && handleSignaling(service, payload, ws)) return;
    if (service === 'intercom' && handleIntercom(service, payload, ws)) return;
    if (service === 'status' && handleStatus(service, payload, ws)) return;
    if (service === 'push' && handlePush(service, payload, ws)) return;
    ws.send(JSON.stringify({ type: 'error', message: 'Unknown service or type' }));
  });

  ws.on('close', (code, reason) => {
    const commonCodes = {
      1000: '正常关闭',
      1001: '端点离开',
      1006: '异常关闭(非干净关闭)'
    };
    console.log(`连接已关闭。code：${code}，描述：${commonCodes[code] || '未知代码'}，原因： ${reason.toString()}`);

    offlineUser(userId);
    broadcastUserStatus(userId, false);
  });

  ws.on('error', (err) => {
    console.log('连接错误：', err);
    // 非致命错误且连接仍然活跃
    if (ws.readyState === WebSocket.OPEN && !isFatalError(err)) {
      console.log('连接保持活跃，继续使用');
      return;
    }

    try {
      // 确保关闭了
      ws.close();
    } catch (e) {
      console.log(`尝试关闭连接失败，原因：${e.message}`);
    }

    offlineUser(userId);
    broadcastUserStatus(userId, false);
  });
}

module.exports = { handleWSConnection }; 