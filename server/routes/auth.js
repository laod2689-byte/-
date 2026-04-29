const express = require('express');
const router = express.Router();
const db = require('../db');
const config = require('../config');
const { httpsGet } = require('../wechat');

// 验证码配置
const INVITE_CODES = {
  villager: '888888',
  cadre: '666666'
};

// POST /api/auth/wechat-login — 微信登录（wx.login + 手机号验证码）
router.post('/auth/wechat-login', async (req, res) => {
  try {
    const { phone, role, code, wxCode, nickname, avatar } = req.body;

    if (!wxCode) {
      return res.status(400).json({ code: -1, msg: '缺少微信登录凭证' });
    }
    if (!phone || phone.length < 11) {
      return res.status(400).json({ code: -1, msg: '请输入正确的手机号' });
    }
    if (!role || !['villager', 'tourist', 'cadre'].includes(role)) {
      return res.status(400).json({ code: -1, msg: '角色无效' });
    }

    // 验证邀请码
    if ((role === 'villager' || role === 'cadre') && code !== INVITE_CODES[role]) {
      return res.status(400).json({ code: -1, msg: '验证码错误' });
    }

    // 调用微信 jscode2session 获取 openid
    let openid = null;
    try {
      const wxUrl = `https://api.weixin.qq.com/sns/jscode2session?appid=${config.appid}&secret=${config.secret}&js_code=${wxCode}&grant_type=authorization_code`;
      const wxResult = await httpsGet(wxUrl);
      if (wxResult.openid) {
        openid = wxResult.openid;
      } else {
        console.error('[微信登录] jscode2session 失败:', wxResult);
        // 不阻断流程，允许降级为手机号登录
      }
    } catch (e) {
      console.error('[微信登录] 请求微信接口失败:', e.message);
    }

    if (!openid) {
      return res.status(400).json({
        code: -1,
        msg: '微信授权失败，请检查 AppSecret 配置是否正确（server/config.js）'
      });
    }

    const users = db._getTable('users');

    // 先按 openid 查找
    let user = users.find(u => u.openid === openid);

    if (user) {
      // 已有微信用户，更新信息
      user.phone = phone;
      user.role = role;
      if (nickname) user.nickname = nickname;
      if (avatar) user.avatar = avatar;
      db._save();
      return res.json({ code: 0, data: user, msg: '登录成功' });
    }

    // 按手机号+角色查找
    user = users.find(u => u.phone === phone && u.role === role);

    if (user) {
      // 绑定微信 openid
      user.openid = openid;
      if (nickname) user.nickname = nickname;
      if (avatar) user.avatar = avatar;
      db._save();
      return res.json({ code: 0, data: user, msg: '微信绑定成功' });
    }

    // 新用户注册
    const id = db._nextId('users');
    const newUser = {
      id,
      openid,
      nickname: nickname || '游客' + phone.slice(-4),
      avatar: avatar || '',
      role,
      phone,
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };
    users.push(newUser);
    db._save();

    res.json({ code: 0, data: newUser, msg: '注册并登录成功' });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// POST /api/auth/login — 手机号+验证码登录（兼容旧版 + 游客快速登录）
router.post('/auth/login', (req, res) => {
  try {
    const { phone, role, code, openid } = req.body;

    if (!phone || phone.length < 11) {
      return res.status(400).json({ code: -1, msg: '请输入正确的手机号' });
    }
    if (!role || !['villager', 'tourist', 'cadre'].includes(role)) {
      return res.status(400).json({ code: -1, msg: '角色无效' });
    }

    // 验证邀请码
    if (role === 'villager' || role === 'cadre') {
      if (!code || code !== INVITE_CODES[role]) {
        return res.status(400).json({ code: -1, msg: '验证码错误' });
      }
    }

    const users = db._getTable('users');
    let user = users.find(u => u.phone === phone && u.role === role);

    if (!user) {
      if (role === 'tourist') {
        const id = db._nextId('users');
        const newUser = {
          id,
          openid: openid || null,
          nickname: '游客' + phone.slice(-4),
          avatar: '',
          role,
          phone,
          created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
        };
        users.push(newUser);
        db._save();
        return res.json({ code: 0, data: newUser });
      } else {
        return res.status(400).json({ code: -1, msg: '该手机号未注册，请先注册' });
      }
    }

    // 如果有 openid 且用户没有绑定，则绑定
    if (openid && !user.openid) {
      user.openid = openid;
      db._save();
    }

    res.json({ code: 0, data: user });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// POST /api/auth/register — 注册
router.post('/auth/register', (req, res) => {
  try {
    const { name, phone, role, code, openid } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ code: -1, msg: '请输入姓名' });
    }
    if (!phone || phone.length < 11) {
      return res.status(400).json({ code: -1, msg: '请输入正确的手机号' });
    }
    if (!['villager', 'tourist', 'cadre'].includes(role)) {
      return res.status(400).json({ code: -1, msg: '角色无效' });
    }

    if (role === 'villager' || role === 'cadre') {
      if (!code || code !== INVITE_CODES[role]) {
        return res.status(400).json({ code: -1, msg: '验证码错误' });
      }
    }

    const users = db._getTable('users');
    if (users.find(u => u.phone === phone)) {
      return res.status(400).json({ code: -1, msg: '该手机号已注册，请直接登录' });
    }

    const id = db._nextId('users');
    const user = {
      id,
      openid: openid || null,
      nickname: name.trim(),
      avatar: '',
      role,
      phone,
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };

    users.push(user);
    db._save();

    res.json({ code: 0, data: user });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/auth/user — 获取用户信息
router.get('/auth/user', (req, res) => {
  try {
    const { phone, openid } = req.query;
    const users = db._getTable('users');
    let user;
    if (openid) {
      user = users.find(u => u.openid === openid);
    }
    if (!user && phone) {
      user = users.find(u => u.phone === phone);
    }
    if (!user) {
      return res.status(404).json({ code: -1, msg: '用户不存在' });
    }
    // 统计村民数据
    let productCount = 0, orderCount = 0;
    if (user.role === 'villager') {
      const products = db._getTable('products');
      productCount = products.filter(p => p.farmer_phone === user.phone).length;
      const orders = db._getTable('orders');
      orderCount = orders.filter(o => o.seller_phone === user.phone).length;
    }
    res.json({ code: 0, data: { ...user, productCount, orderCount } });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

module.exports = router;
