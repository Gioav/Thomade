const express = require('express');
const { getSessionInfo } = require('../services/stripeService');
const logger = require('../utils/logger');
const router = express.Router();

router.get('/:sessionId', async (req, res) => {
  const { sessionId } = req.params;

  try {
    const info = await getSessionInfo(sessionId);
    res.json({ sellerId: info.sellerId, status: info.status });
  } catch (err) {
    logger.error('Get session error:', err);
    res.status(500).json({ error: 'Failed to retrieve session info' });
  }
});

module.exports = router;
