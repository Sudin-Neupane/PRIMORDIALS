/**
 * CivicFlow — env helper.
 * Reads REACT_APP_* / VITE_* variables from Vite's import.meta.env (with a
 * process.env fallback for Node contexts). Defaults keep the demo working
 * without any .env file.
 */

export function getEnv(key, fallback = '') {
  try {
    const meta = typeof import.meta !== 'undefined' ? import.meta.env : {};
    const bare = key.replace(/^REACT_APP_/, '');
    return meta[key] ?? meta[`VITE_${bare}`] ?? meta[`REACT_APP_${bare}`] ?? process.env?.[key] ?? fallback;
  } catch {
    return fallback;
  }
}
