'use strict';
// Run explicitly against a disposable database; no application DB writes during normal npm test.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const { today } = require('../server/validation');
const enabled = process.env.QADAM_TEST_DATABASE === '1';
test('HTTP API, constraints, injection safety, and persistence after Node restart', { skip: !enabled }, async () => {
  const port = 3137;
  const origin = `http://127.0.0.1:${port}`;
  let child;
  function start() { child = spawn(process.execPath, [path.join(__dirname, '..', 'server/index.js')], { env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' }, stdio: 'ignore' }); }
  async function ready() {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      try { const response = await fetch(`${origin}/api/destinations`); if (response.ok) return; } catch (error) { /* poll startup */ }
      await delay(100);
    }
    throw new Error('Test server did not start.');
  }
  async function stop() {
    if (!child || child.exitCode !== null) return;
    const exited = new Promise((resolve) => child.once('exit', resolve));
    child.kill('SIGTERM');
    await exited;
  }
  const call = (route, options) => fetch(origin + route, options);
  const post = (route, value) => call(route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
  start();
  try {
    await ready();
    let response = await call('/api/destinations');
    assert.equal(response.status, 200);
    const initial = await response.json();
    assert.ok(initial.length >= 10);
    assert.ok(initial.every((item) => item.id && item.name && item.photoSource));
    response = await post('/api/destinations', {}); assert.equal(response.status, 400); assert.ok((await response.json()).fields.name);
    response = await post('/api/trip-requests', { name: ' ', email: 'broken', date: '2020-01-01', guests: 11 });
    assert.equal(response.status, 400); const errors = await response.json(); assert.ok(errors.fields.name && errors.fields.email && errors.fields.date && errors.fields.guests);
    response = await call('/api/destinations/abc', { method: 'DELETE' }); assert.equal(response.status, 400);
    response = await call('/api/destinations/2147483647', { method: 'DELETE' }); assert.equal(response.status, 404);
    response = await call('/api/destinations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' }); assert.equal(response.status, 400);
    const label = `Defence walk ${Date.now()}`;
    response = await post('/api/destinations', { name: label, category: 'city', image: 'assets/photos/almaty.jpg', description: 'A real route for the live demonstration in Almaty.' });
    assert.equal(response.status, 201); const created = await response.json();
    response = await post('/api/destinations', { name: label, category: 'city', image: 'assets/photos/almaty.jpg', description: 'A duplicate destination should be rejected.' }); assert.equal(response.status, 400);
    const attack = "Robert'); DROP TABLE destinations; --";
    response = await post('/api/trip-requests', { name: attack, email: 'test@example.com', date: today(), guests: 1, message: '<img src=x onerror=alert(1)>' });
    assert.equal(response.status, 201); const request = await response.json(); assert.equal(request.name, attack);
    await stop(); start(); await ready();
    response = await call('/api/destinations'); assert.ok((await response.json()).some((item) => item.id === created.id));
    response = await call('/api/trip-requests'); assert.ok((await response.json()).some((item) => item.id === request.id && item.name === attack));
    response = await call(`/api/destinations/${created.id}`, { method: 'DELETE' }); assert.equal(response.status, 204); assert.equal(await response.text(), '');
    response = await call(`/api/destinations/${created.id}`, { method: 'DELETE' }); assert.equal(response.status, 404);
    for (const route of ['/', '/destinations.html', '/experiences.html', '/journal.html', '/about.html', '/admin.html']) { response = await call(route); assert.equal(response.status, 200, route); }
    for (const route of ['/.env', '/database/schema.sql', '/server/db.js']) { response = await call(route); assert.notEqual(response.status, 200, route); }
  } finally { await stop(); }
});
