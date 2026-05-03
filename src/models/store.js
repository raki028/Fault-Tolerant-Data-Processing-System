const crypto = require('crypto');
const { getAggregates } = require('../services/aggregationService');

class InMemoryStore {
  constructor() {
    this.events = [];
    this.failed = [];
    this.dedupIndex = new Map();
  }

  _snapshot() {
    return {
      events: this.events.slice(),
      failed: this.failed.slice(),
      dedupIndex: new Map(this.dedupIndex)
    };
  }

  _restore(snapshot) {
    this.events = snapshot.events;
    this.failed = snapshot.failed;
    this.dedupIndex = snapshot.dedupIndex;
  }

  _createRecordId() {
    return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  recordFailed(rawEvent, reason) {
    const failedRecord = {
      id: this._createRecordId(),
      received_at: new Date().toISOString(),
      raw_event: rawEvent,
      reason
    };
    this.failed.push(failedRecord);
    return failedRecord;
  }

  writeEvent(normalizedEvent, fingerprint, options = {}) {
    const { simulateFailure } = options;
    if (this.dedupIndex.has(fingerprint)) {
      const existingId = this.dedupIndex.get(fingerprint);
      const existingEvent = this.events.find((item) => item.id === existingId);
      return { duplicate: true, event: existingEvent };
    }

    const snapshot = this._snapshot();
    try {
      const eventRecord = {
        id: this._createRecordId(),
        fingerprint,
        processed_at: new Date().toISOString(),
        ...normalizedEvent
      };

      if (simulateFailure) {
        throw new Error('Simulated database failure during write');
      }

      this.events.push(eventRecord);
      this.dedupIndex.set(fingerprint, eventRecord.id);
      return { duplicate: false, event: eventRecord };
    } catch (error) {
      this._restore(snapshot);
      throw error;
    }
  }

  getProcessedEvents() {
    return this.events.slice().sort((a, b) => a.processed_at.localeCompare(b.processed_at));
  }

  getFailedEvents() {
    return this.failed.slice().sort((a, b) => a.received_at.localeCompare(b.received_at));
  }

  queryAggregates(filters = {}) {
    return getAggregates(this.events, filters);
  }

  static buildFingerprint(normalizedEvent) {
    const stableString = (value) => {
      if (value === null || value === undefined) return String(value);
      if (Array.isArray(value)) return `[${value.map(stableString).join(',')}]`;
      if (typeof value === 'object') {
        return `{${Object.keys(value).sort().map((key) => `${key}:${stableString(value[key])}`).join(',')}}`;
      }
      return String(value);
    };

    const digest = crypto.createHash('sha256');
    digest.update(stableString({
      client_id: normalizedEvent.client_id,
      metric: normalizedEvent.metric,
      amount: normalizedEvent.amount,
      timestamp: normalizedEvent.timestamp,
      extra: normalizedEvent.raw_payload
    }));
    return digest.digest('hex');
  }
}

module.exports = {
  InMemoryStore,
};
