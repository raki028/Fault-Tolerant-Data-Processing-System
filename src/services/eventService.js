const { normalizeRawEvent } = require('./normalizationService');
const { createFingerprint } = require('../utils/fingerprint');
const { InMemoryStore } = require('../models/store');
const logger = require('./logger');

const store = new InMemoryStore();

const processIncomingEvent = (rawEvent, options = {}) => {
  if (!rawEvent || typeof rawEvent !== 'object' || Object.keys(rawEvent).length === 0) {
    logger.warn('Invalid event payload received', { rawEvent });
    return {
      status: 'error',
      code: 400,
      message: 'No event payload provided'
    };
  }

  const { normalized, errors } = normalizeRawEvent(rawEvent);
  if (errors.length > 0) {
    logger.warn('Event normalization failed', { errors, rawEvent });
    return {
      status: 'rejected',
      code: 422,
      errors,
      failed_record: store.recordFailed(rawEvent, errors.join('; '))
    };
  }

  const fingerprint = createFingerprint(normalized);
  try {
    const result = store.writeEvent(normalized, fingerprint, options);
    if (result.duplicate) {
      logger.info('Duplicate event detected and ignored', { fingerprint, eventId: result.event.id });
      return {
        status: 'duplicate_ignored',
        code: 200,
        message: 'Event already processed',
        event: result.event
      };
    }

    logger.info('Event processed successfully', { eventId: result.event.id, clientId: normalized.client_id });
    return {
      status: 'processed',
      code: 201,
      event: result.event
    };
  } catch (error) {
    logger.error('Event processing failed', { error: error.message, fingerprint });
    return {
      status: 'error',
      code: 500,
      message: 'Storage failure',
      reason: error.message,
      failed_record: store.recordFailed(rawEvent, error.message)
    };
  }
};

const getProcessedEvents = () => store.getProcessedEvents();
const getFailedEvents = () => store.getFailedEvents();
const getAggregates = (filters) => store.queryAggregates(filters);

module.exports = {
  processIncomingEvent,
  getProcessedEvents,
  getFailedEvents,
  getAggregates
};
