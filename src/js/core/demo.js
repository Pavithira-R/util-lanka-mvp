import { STORAGE_KEYS, removeKeys } from "./storage.js";

/** Everything the demo saves in the browser. */
export const DEMO_STORAGE_KEYS = Object.values(STORAGE_KEYS);

/** Clears all saved demo state, so the site starts again from the seed data. */
export function resetDemoData() {
  removeKeys(DEMO_STORAGE_KEYS);
}
