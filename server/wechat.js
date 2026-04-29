// 微信服务端 API 封装
const https = require('https');
const crypto = require('crypto');

// 发起 HTTPS GET 请求
function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); }
        catch (e) { reject(new Error(`JSON解析失败: ${body.slice(0, 200)}`)); }
      });
    }).on('error', reject);
  });
}

// 发起 HTTPS POST 请求（XML body）
function httpsPostXml(url, xml) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const req = https.request({
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: { 'Content-Type': 'text/xml; charset=utf-8', 'Content-Length': Buffer.byteLength(xml, 'utf-8') }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(body));
    });
    req.on('error', reject);
    req.write(xml, 'utf-8');
    req.end();
  });
}

// XML → JS 对象（简易解析）
function parseXml(xml) {
  const result = {};
  const regex = /<(\w+)><!\[CDATA\[(.*?)\]\]><\/\1>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    result[match[1]] = match[2];
  }
  // 也匹配非 CDATA 的标签
  const regex2 = /<(\w+)>([^<]+)<\/\1>/g;
  while ((match = regex2.exec(xml)) !== null) {
    if (!(match[1] in result)) result[match[1]] = match[2];
  }
  return result;
}

// JS 对象 → XML（简易构建）
function buildXml(obj) {
  let xml = '<xml>';
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val != null) {
      xml += `<${key}><![CDATA[${val}]]></${key}>`;
    }
  }
  xml += '</xml>';
  return xml;
}

// 生成随机字符串
function nonceStr(length = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// 生成微信支付签名（MD5）
function signPay(params, key) {
  // 按 key 的 ASCII 排序
  const sortedKeys = Object.keys(params).sort();
  const str = sortedKeys
    .filter(k => params[k] != null && params[k] !== '')
    .map(k => `${k}=${params[k]}`)
    .join('&');
  const stringSignTemp = `${str}&key=${key}`;
  return crypto.createHash('md5').update(stringSignTemp, 'utf-8').digest('hex').toUpperCase();
}

module.exports = { httpsGet, httpsPostXml, parseXml, buildXml, nonceStr, signPay };
