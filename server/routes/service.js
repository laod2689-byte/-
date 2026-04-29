const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/services - 便民服务分类
router.get('/services', (req, res) => {
  try {
    const services = db.prepare('SELECT * FROM services ORDER BY sort_order').all();
    res.json({ code: 0, data: services });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/policies - 政策列表
router.get('/policies', (req, res) => {
  try {
    const policies = db.prepare('SELECT * FROM policies ORDER BY date DESC').all();
    res.json({ code: 0, data: policies });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// POST /api/repairs - 提交报修
router.post('/repairs', (req, res) => {
  try {
    const { reporter_name, reporter_phone, type, description } = req.body;
    if (!reporter_phone || !type || !description) {
      return res.status(400).json({ code: -1, msg: '请填写完整信息' });
    }
    const result = db.prepare(
      'INSERT INTO repair_requests (reporter_name, reporter_phone, type, description) VALUES (?, ?, ?, ?)'
    ).run(reporter_name || '', reporter_phone, type, description);
    res.json({ code: 0, data: { id: result.lastInsertRowid } });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/repairs - 查询报修
router.get('/repairs', (req, res) => {
  try {
    const repairs = db.prepare('SELECT * FROM repair_requests ORDER BY created_at DESC').all();
    res.json({ code: 0, data: repairs });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

module.exports = router;
