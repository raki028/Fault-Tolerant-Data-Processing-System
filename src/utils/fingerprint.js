const crypto = require('crypto');

const stableSerialize = (value) => {
  if (value === null || value === undefined) return String(value);
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(',')}]`;
  if (typeof value === 'object') {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${key}:${stableSerialize(value[key])}`)
      .join(',')}}`;
  }
  return String(value);
};

const createFingerprint = (normalizedEvent) => {
  const payload = {
    client_id: normalizedEvent.client_id,
    metric: normalizedEvent.metric,
    amount: normalizedEvent.amount,
    timestamp: normalizedEvent.timestamp,
    extra: normalizedEvent.raw_payload
  };

  return crypto.createHash('sha256').update(stableSerialize(payload)).digest('hex');
};

module.exports = {
  createFingerprint,
};
