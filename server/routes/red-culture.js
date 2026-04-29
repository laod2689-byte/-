const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/red-knowledge/random - 随机红色知识
router.get('/red-knowledge/random', (req, res) => {
  try {
    const row = db.getRandom('red_knowledge');
    res.json({ code: 0, data: row || { text: '传承红色基因，弘扬革命精神。', source: '党史' } });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/red-sites - 红色遗址列表
router.get('/red-sites', (req, res) => {
  try {
    const sites = db.prepare('SELECT * FROM red_sites ORDER BY id').all();
    res.json({ code: 0, data: sites });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/red-stories - 红色故事列表
router.get('/red-stories', (req, res) => {
  try {
    const stories = db.prepare('SELECT * FROM red_stories ORDER BY id').all();
    res.json({ code: 0, data: stories });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/red-medias - 红色影音列表
router.get('/red-medias', (req, res) => {
  try {
    const medias = db.prepare('SELECT * FROM red_medias ORDER BY id').all();
    res.json({ code: 0, data: medias });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// POST /api/checkins - 红色打卡
router.post('/checkins', (req, res) => {
  try {
    const { site_name, message } = req.body;
    if (!site_name) {
      return res.status(400).json({ code: -1, msg: '请选择打卡遗址' });
    }
    const result = db.prepare('INSERT INTO checkins (site_name, message) VALUES (?, ?)').run(site_name, message || '');
    res.json({ code: 0, data: { id: result.lastInsertRowid, site_name, message } });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/checkins - 查询打卡记录
router.get('/checkins', (req, res) => {
  try {
    const records = db.prepare('SELECT * FROM checkins ORDER BY created_at DESC').all();
    res.json({ code: 0, data: records });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

module.exports = router;
