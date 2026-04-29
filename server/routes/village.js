const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/village-data - 村情数据
router.get('/village-data', (req, res) => {
  try {
    const data = db.prepare('SELECT * FROM village_data ORDER BY updated_at DESC LIMIT 1').get();
    res.json({ code: 0, data: data || {} });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/village-affairs - 村务公开
router.get('/village-affairs', (req, res) => {
  try {
    const affairs = db.prepare('SELECT * FROM village_affairs ORDER BY date DESC').all();
    res.json({ code: 0, data: affairs });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// GET /api/party-members - 党员列表
router.get('/party-members', (req, res) => {
  try {
    const members = db.prepare('SELECT * FROM party_members ORDER BY id').all();
    res.json({ code: 0, data: members });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

module.exports = router;
