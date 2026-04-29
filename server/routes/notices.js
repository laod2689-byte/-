const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/notices - 公告列表
router.get('/notices', (req, res) => {
  try {
    const notices = db.prepare('SELECT * FROM notices ORDER BY date DESC').all();
    res.json({ code: 0, data: notices });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

// POST /api/notices - 发布公告
router.post('/notices', (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ code: -1, msg: '标题和内容不能为空' });
    }
    const date = new Date().toISOString().slice(0, 10);
    const result = db.prepare('INSERT INTO notices (title, content, date) VALUES (?, ?, ?)').run(title, content, date);
    res.json({ code: 0, data: { id: result.lastInsertRowid, title, content, date } });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

router.delete('/notices/:id', (req, res) => {
  try {
    const { id } = req.params;
    const notices = db._getTable('notices');
    const nextNotices = notices.filter(item => String(item.id) !== String(id));
    if (nextNotices.length === notices.length) {
      return res.status(404).json({ code: -1, msg: '公告不存在' });
    }
    notices.length = 0;
    notices.push(...nextNotices);
    db._save();
    res.json({ code: 0, msg: '公告已删除' });
  } catch (err) {
    res.status(500).json({ code: -1, msg: err.message });
  }
});

module.exports = router;
