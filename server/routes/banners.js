const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/banners - 轮播图列表
router.get('/banners', (req, res) => {
  try {
    const banners = db.prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order').all();
    res.json({ code: 0, data: banners });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

module.exports = router;
