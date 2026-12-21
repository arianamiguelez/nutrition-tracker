// crypto.randomUUID only exists on secure pages (https or localhost), so fall
// back to getRandomValues when the app is opened over plain http.
export function createId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
