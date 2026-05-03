const filterEvents = (events, filters = {}) => {
  const { client_id, from, to } = filters;
  const fromTime = from ? new Date(from).getTime() : null;
  const toTime = to ? new Date(to).getTime() : null;

  return events.filter((event) => {
    if (client_id && event.client_id !== client_id) return false;
    const eventTs = new Date(event.timestamp).getTime();
    if (fromTime !== null && eventTs < fromTime) return false;
    if (toTime !== null && eventTs > toTime) return false;
    return true;
  });
};

const getAggregates = (events, filters = {}) => {
  const filtered = filterEvents(events, filters);

  return filtered.reduce(
    (totals, event) => {
      totals.count += 1;
      totals.amount_total += event.amount;
      totals.by_client[event.client_id] = (totals.by_client[event.client_id] || 0) + event.amount;
      totals.by_metric[event.metric] = (totals.by_metric[event.metric] || 0) + event.amount;
      return totals;
    },
    {
      count: 0,
      amount_total: 0,
      by_client: {},
      by_metric: {}
    }
  );
};

module.exports = {
  getAggregates,
};
