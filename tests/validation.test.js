'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateDestination, validateTrip, today, isDate } = require('../server/validation');
const validTrip = () => ({ name: 'Visitor', email: 'visitor@example.com', date: today(), guests: 2, message: 'A quiet walk.' });
test('server rejects empty and space-only names independently of browser', () => {
  assert.ok(validateTrip({ ...validTrip(), name: '   ' }).fields.name);
  assert.ok(validateTrip(null).fields.name);
  assert.ok(validateTrip([]).fields.name);
});
test('server validates real dates, past dates, email and integer guest boundaries', () => {
  assert.equal(isDate('2027-02-30'), false);
  assert.equal(isDate('2028-02-29'), true);
  assert.equal(isDate('2027-02-29'), false);
  assert.equal(isDate('0000-01-01'), false);
  for (const guests of [0, 11, 2.5, '2', null]) assert.ok(validateTrip({ ...validTrip(), guests }).fields.guests);
  for (const guests of [1, 10]) assert.deepEqual(validateTrip({ ...validTrip(), guests }).fields, {});
  assert.ok(validateTrip({ ...validTrip(), email: 'invalid' }).fields.email);
  assert.ok(validateTrip({ ...validTrip(), date: '2000-01-01' }).fields.date);
  assert.ok(validateTrip({ ...validTrip(), message: 'x'.repeat(301) }).fields.message);
});
test('destination validation rejects unknown categories, URLs/path traversal and short descriptions', () => {
  const base = { name: 'Almaty walk', category: 'city', image: 'assets/photos/almaty.jpg', description: 'A neighbourhood walking route.' };
  assert.deepEqual(validateDestination(base).fields, {});
  assert.ok(validateDestination({ ...base, image: '../../.env' }).fields.image);
  assert.ok(validateDestination({ ...base, image: 'javascript:alert(1)' }).fields.image);
  assert.ok(validateDestination({ ...base, category: 'other' }).fields.category);
  assert.ok(validateDestination({ ...base, description: 'tiny' }).fields.description);
});
