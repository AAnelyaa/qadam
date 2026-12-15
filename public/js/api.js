'use strict';
// Shared JSON client: HTTP errors and unreachable server errors stay visible to users.
async function requestJson(url, options = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (response.status === 204) return null;
    let data;
    try { data = await response.json(); }
    catch (error) { throw new Error('The server returned an unreadable response. Open this site through the Node server at localhost:3000.'); }
    if (!response.ok) {
      const error = new Error(data.error || `Request failed (${response.status}).`);
      error.fields = data.fields || {};
      throw error;
    }
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The server took too long to respond. Please try again.');
    if (error instanceof TypeError) throw new Error('Cannot reach the server. Check that Node.js and PostgreSQL are running.');
    throw error;
  } finally { window.clearTimeout(timeout); }
}
