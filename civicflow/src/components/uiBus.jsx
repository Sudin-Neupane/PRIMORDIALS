/**
 * CivicFlow — uiBus: minimal module-level event bus.
 * Lets sidebar items open header/drawer panels without prop drilling or a
 * heavy context (e.g. Notifications bell drawer, Saved drawer).
 */

const listeners = {};

export const uiBus = {
  on(evt, cb) {
    (listeners[evt] ||= new Set()).add(cb);
    return () => listeners[evt]?.delete(cb);
  },
  emit(evt, data) {
    listeners[evt]?.forEach((cb) => cb(data));
  },
};
