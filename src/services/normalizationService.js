const normalizeTimestamp = (value) => {
  if (value === null || value === undefined || value === '') return null;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }

  if (typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const dateOnly = /^([0-9]{4})[\/-]([0-9]{2})[\/-]([0-9]{2})$/;
  const compactDate = /^([0-9]{4})([0-9]{2})([0-9]{2})$/;

  let match = trimmed.match(dateOnly);
  if (match) {
    const [, year, month, day] = match;
    return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).toISOString();
  }

  match = trimmed.match(compactDate);
  if (match) {
    const [, year, month, day] = match;
    return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).toISOString();
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
};

const normalizeAmount = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const pickField = (source, candidates) => {
  if (!source || typeof source !== 'object') return undefined;
  for (const candidate of candidates) {
    if (candidate in source && source[candidate] !== undefined && source[candidate] !== null) {
      return source[candidate];
    }
  }
  return undefined;
};

const flattenUnknownFields = (source, knownKeys = []) => {
  if (!source || typeof source !== 'object') return {};
  return Object.keys(source).reduce((acc, key) => {
    if (!knownKeys.includes(key)) {
      acc[key] = source[key];
    }
    return acc;
  }, {});
};

const normalizeRawEvent = (rawEvent) => {
  const source = rawEvent && typeof rawEvent === 'object' ? rawEvent : {};
  const payload = source.payload && typeof source.payload === 'object' ? source.payload : source;

  const client_id = pickField(source, ['source', 'client', 'client_id', 'tenant'])
    || pickField(payload, ['source', 'client', 'client_id', 'tenant']);

  const metric = pickField(payload, ['metric', 'type', 'event', 'name', 'measurement']);
  const amountValue = pickField(payload, ['amount', 'value', 'quantity', 'qty', 'count']);
  const timestampValue = pickField(payload, ['timestamp', 'time', 'date', 'created_at', 'ts']);

  const amount = normalizeAmount(amountValue);
  const timestamp = normalizeTimestamp(timestampValue);

  const errors = [];
  if (!client_id) errors.push('missing client_id/source');
  if (!metric) errors.push('missing metric');
  if (amount === null) errors.push('missing or invalid amount');
  if (!timestamp) errors.push('missing or invalid timestamp');

  const coreFields = ['client_id', 'metric', 'amount', 'timestamp'];
  const topLevelExtra = flattenUnknownFields(source, ['payload', ...coreFields]);
  const payloadExtra = flattenUnknownFields(payload, ['metric', 'amount', 'timestamp', 'type', 'event', 'value', 'quantity', 'qty', 'count']);

  return {
    normalized: {
      client_id: client_id || null,
      metric: metric || null,
      amount,
      timestamp,
      normalization_version: 'v1',
      raw_payload: payload,
      raw_event: rawEvent
    },
    errors,
    extra: {
      top_level: topLevelExtra,
      payload: payloadExtra
    }
  };
};

module.exports = {
  normalizeRawEvent,
};
