const KEY = "listings-v1";

export function readCache() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}

export async function fetchListings(tries = 2) {
  try {
    const r = await fetch("/api/listings", { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (error) {
    if (tries > 1) return fetchListings(tries - 1);
    throw error;
  }
}

export function writeCache(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full or private */ }
}
