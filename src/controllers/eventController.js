const eventService = require('../services/eventService');

const submitEvent = (req, res) => {
  const result = eventService.processIncomingEvent(req.body, {
    simulateFailure: req.query.simulateFailure === 'true' || req.body?.simulateFailure === true
  });

  return res.status(result.code).json(result);
};

const listProcessed = (req, res) => {
  res.json({ events: eventService.getProcessedEvents() });
};

const listFailed = (req, res) => {
  res.json({ failed: eventService.getFailedEvents() });
};

const getAggregates = (req, res) => {
  const filters = {
    client_id: req.query.client_id,
    from: req.query.from,
    to: req.query.to
  };

  res.json({ aggregates: eventService.getAggregates(filters) });
};

const getConfig = (req, res) => {
  res.json({ normalization_version: 'v1', required_fields: ['client_id', 'metric', 'amount', 'timestamp'] });
};

module.exports = {
  submitEvent,
  listProcessed,
  listFailed,
  getAggregates,
  getConfig
};
