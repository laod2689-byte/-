const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const config = require('./config');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/banners'));
app.use('/api', require('./routes/notices'));
app.use('/api', require('./routes/red-culture'));
app.use('/api', require('./routes/village'));
app.use('/api', require('./routes/products'));
app.use('/api', require('./routes/service'));
app.use('/api', require('./routes/admin'));
app.use('/api', require('./routes/pay'));

// Health check
app.get('/api/ping', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`[Server] 红色乡村后端已启动 → http://localhost:${PORT}`);
  console.log(`[Server] 微信登录: ${config.secret !== '你的AppSecret' ? '✅ 已配置' : '⚠️ 未配置 AppSecret（server/config.js）'}`);
  console.log(`[Server] 微信支付: ${config.mch.mch_id !== '你的商户号' ? '✅ 已配置' : '⚠️ 未配置商户号，使用模拟支付'}`);
});
