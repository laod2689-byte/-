// ===== 红色乡村小程序 · 配置文件 =====
// 请将下方占位符替换为你的真实配置

module.exports = {
  // 微信小程序
  appid: 'wx79cedefc57bb8d1b',
  secret: process.env.WX_APPSECRET || '你的AppSecret（在小程序后台→开发→开发管理→开发设置中查看）',

  // 微信支付（商户）
  mch: {
    mch_id: process.env.WX_MCH_ID || '你的商户号',
    key: process.env.WX_MCH_KEY || '你的商户API密钥',
    // 支付结果通知地址（必须是公网可访问的 HTTPS 地址）
    notify_url: process.env.WX_NOTIFY_URL || 'https://your-domain.com/api/pay/notify'
  }
};
