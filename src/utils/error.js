// 判断是否为 websocket 致命错误
export function isFatalError(err) {
  return [
    'ECONNRESET', 
    'ETIMEDOUT',
    'EPIPE',
    'ENETDOWN'
  ].includes(err.code);
}
