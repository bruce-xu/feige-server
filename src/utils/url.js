/**
 * 解析任意 URL 的查询参数
 * @param {string} url - 待解析的 URL（默认为当前页面 URL）
 * @returns {Object} 参数键值对对象
 */
function parseUrlParams(url) {
  const params = {};
  const regex = /[?&]([^=#]+)=([^&#]*)/g;
  let match;

  while ((match = regex.exec(url))) {
    params[decodeURIComponent(match[1])] = decodeURIComponent(match[2]);
  }

  return params;
}

module.exports = { parseUrlParams };