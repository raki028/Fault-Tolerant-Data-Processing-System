const express = require('express');
const {
  submitEvent,
  listProcessed,
  listFailed,
  getAggregates,
  getConfig
} = require('../controllers/eventController');

const router = express.Router();
const config = require('../config');

router.get('/health', (req, res) => res.status(200).json({
  status: 'ok',
  timestamp: new Date().toISOString(),
  uptime: process.uptime(),
  environment: config.env,
  version: '1.0.0'
}));
router.post('/events', submitEvent);
router.get('/events', listProcessed);
router.get('/failed', listFailed);
router.get('/aggregates', getAggregates);
router.get('/config', getConfig);

module.exports = router;
