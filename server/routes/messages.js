const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// GET /api/messages?room=general&limit=50
router.get('/', async (req, res) => {
  try {
    const room = req.query.room || 'general';
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);

    const messages = await Message.find({ room })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json(messages.reverse());
  } catch (err) {
    console.error('Error fetching messages:', err.message);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

module.exports = router;
