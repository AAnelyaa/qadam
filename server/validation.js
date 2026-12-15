'use strict';
const photoLibrary = require('./photo-library.json');
const categories = new Set(['city', 'water', 'mountain', 'canyon']);

function today() {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: process.env.APP_TIMEZONE || 'Asia/Qyzylorda',
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
function text(value) { return typeof value === 'string' ? value.trim() : ''; }
function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const year = Number(value.slice(0, 4));
  if (year < 1000 || year > 9999) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function validateDestination(body) {
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const value = {
    name: text(input.name), category: text(input.category),
    image: text(input.image), description: text(input.description)
  };
  const fields = {};
  if (value.name.length < 2 || value.name.length > 100) fields.name = 'Name must contain 2–100 characters.';
  if (!categories.has(value.category)) fields.category = 'Choose city, water, mountain or canyon.';
  if (!Object.hasOwn(photoLibrary, value.image)) fields.image = 'Choose one of the included destination photos.';
  if (value.description.length < 10 || value.description.length > 1000) fields.description = 'Description must contain 10–1000 characters.';
  return { value, fields };
}
function validateTrip(body) {
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const value = {
    name: text(input.name), email: text(input.email), date: text(input.date),
    guests: input.guests, message: text(input.message)
  };
  const fields = {};
  if (!value.name || value.name.length > 100) fields.name = 'Enter your name using no more than 100 characters.';
  if (value.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) fields.email = 'Enter an email like name@mail.kz.';
  if (!isDate(value.date) || value.date < today()) fields.date = 'Choose a real travel date from today on.';
  if (!Number.isInteger(value.guests) || value.guests < 1 || value.guests > 10) fields.guests = 'Choose a whole number of travellers from 1 to 10.';
  if (input.message !== undefined && typeof input.message !== 'string') fields.message = 'Message must be text.';
  else if (typeof input.message === 'string' && input.message.length > 300) fields.message = 'Use no more than 300 characters.';
  return { value, fields };
}
module.exports = { validateDestination, validateTrip, today, isDate };
