const router = require('express').Router();
const auth = require('../middleware/auth');
const History = require('../models/History');

// GET /api/history
router.get('/', auth, async (req, res) => {
  try {
    const items = await History.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('-input.resumeText');
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history.' });
  }
});

// DELETE /api/history/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await History.deleteOne({ _id: req.params.id, userId: req.user._id });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete.' });
  }
});

module.exports = router;
