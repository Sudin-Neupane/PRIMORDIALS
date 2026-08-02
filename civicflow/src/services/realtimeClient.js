/**
 * CivicFlow — Realtime client (STUB).
 * Simulates the WebSocket/SSE layer (WS /ws/reports/:id per the API contract)
 * with a tiny pub/sub emitter so the UI updates support/urgent counts and
 * status changes "live" without reloads. Swap in a real WebSocket or
 * EventSource connection later; keep `subscribe`/`emit` shapes.
 */

const listeners = new Map();

export const realtimeClient = {
  /** subscribe(channel, cb) → returns unsubscribe fn. Channels: 'report:{id}'. */
  subscribe(channel, cb) {
    if (!listeners.has(channel)) listeners.set(channel, new Set());
    listeners.get(channel).add(cb);
    return () => listeners.get(channel)?.delete(cb);
  },

  /** emit(channel, event) — event: { type, payload }. */
  emit(channel, event) {
    listeners.get(channel)?.forEach((cb) => cb(event));
  },

  /** Simulate a remote status/support update arriving on the wire. */
  simulateIncoming(channel, type, payload, delay = 1200) {
    setTimeout(() => this.emit(channel, { type, payload }), delay);
  },

  connect() {
    // Integration point: new WebSocket(REACT_APP_REALTIME_URL) + event routing.
    return Promise.resolve({ connected: true, mode: 'mock-emitter' });
  },
};
