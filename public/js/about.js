'use strict';
const tripForm = document.querySelector('#trip-form');
const nameField = document.querySelector('#traveller-name');
const emailField = document.querySelector('#traveller-email');
const dateField = document.querySelector('#trip-date');
const guestsField = document.querySelector('#trip-guests');
const messageField = document.querySelector('#trip-message');
const messageCounter = document.querySelector('#message-count');
const formStatus = document.querySelector('#form-status');
const submitTrip = tripForm.querySelector('button[type="submit"]');
const fieldErrorIds = new Map([
  [nameField, 'name-error'], [emailField, 'email-error'], [dateField, 'date-error'],
  [guestsField, 'guests-error'], [messageField, 'message-error']
]);
let submitting = false;
function todayDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
dateField.min = todayDate();
function showFieldError(field, errorId, message) {
  document.querySelector(`#${errorId}`).textContent = message;
  field.setAttribute('aria-invalid', String(message.length > 0));
  field.classList.toggle('invalid', message.length > 0);
}
function isValidTravelDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  const parts = value.split('-').map(Number);
  return !Number.isNaN(date.getTime()) && date.getFullYear() === parts[0] &&
    date.getMonth() + 1 === parts[1] && date.getDate() === parts[2] && value >= todayDate();
}
function fieldError(field) {
  if (field === nameField) return field.value.trim().length > 0 && field.value.trim().length <= 100 ? '' : 'Enter your name using no more than 100 characters.';
  if (field === emailField) return field.value.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()) ? '' : 'Enter an email like name@mail.kz.';
  if (field === dateField) return isValidTravelDate(field.value) ? '' : 'Choose a real date from today on.';
  if (field === guestsField) {
    const guests = Number(field.value);
    return Number.isInteger(guests) && guests >= 1 && guests <= 10 ? '' : 'Choose a whole number of travellers from 1 to 10.';
  }
  return field.value.length <= field.maxLength ? '' : `Use no more than ${field.maxLength} characters.`;
}
// R4 + Final: browser validation first, then POST; reset only after confirmed DB success.
async function validateForm(event) {
  event.preventDefault();
  if (submitting) return;
  dateField.min = todayDate();
  formStatus.classList.remove('success', 'error-text');
  let firstInvalid = null;
  fieldErrorIds.forEach((id, field) => {
    const message = fieldError(field);
    showFieldError(field, id, message);
    if (message && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) {
    formStatus.textContent = 'Please correct the highlighted fields.';
    firstInvalid.focus();
    return;
  }
  const payload = {
    name: nameField.value.trim(), email: emailField.value.trim(), date: dateField.value,
    guests: Number(guestsField.value), message: messageField.value.trim()
  };
  submitting = true;
  submitTrip.disabled = true;
  tripForm.setAttribute('aria-busy', 'true');
  formStatus.textContent = 'Saving your travel request…';
  try {
    const saved = await requestJson('/api/trip-requests', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    tripForm.reset();
    updateCharacterCount();
    formStatus.textContent = `Thank you, ${saved.name}. Request #${saved.id} was saved. Our team can now review it. This is not a confirmed booking.`;
    formStatus.classList.add('success');
  } catch (error) {
    const names = new Map([['name', nameField], ['email', emailField], ['date', dateField], ['guests', guestsField], ['message', messageField]]);
    let serverInvalid = null;
    Object.entries(error.fields || {}).forEach(([key, message]) => {
      const field = names.get(key);
      if (field && typeof message === 'string') {
        showFieldError(field, fieldErrorIds.get(field), message);
        if (!serverInvalid) serverInvalid = field;
      }
    });
    formStatus.textContent = error.message;
    formStatus.classList.add('error-text');
    if (serverInvalid) serverInvalid.focus();
  } finally {
    submitting = false;
    submitTrip.disabled = false;
    tripForm.setAttribute('aria-busy', 'false');
  }
}
tripForm.addEventListener('submit', validateForm);
tripForm.addEventListener('input', (event) => {
  const field = event.target;
  if (fieldErrorIds.has(field) && field.getAttribute('aria-invalid') === 'true') {
    showFieldError(field, fieldErrorIds.get(field), fieldError(field));
  }
  if (!submitting) { formStatus.textContent = ''; formStatus.classList.remove('success', 'error-text'); }
});
// E6: the message counter is retained and takes its limit from HTML.
function updateCharacterCount() {
  const length = messageField.value.length;
  const limit = messageField.maxLength > 0 ? messageField.maxLength : 300;
  const nearLimit = length >= Math.ceil(limit * 0.9);
  messageCounter.textContent = `${length} / ${limit}${nearLimit ? ' — approaching the limit' : ''}`;
  messageCounter.classList.toggle('near-limit', nearLimit);
}
messageField.addEventListener('input', updateCharacterCount);
tripForm.addEventListener('reset', () => window.requestAnimationFrame(updateCharacterCount));
updateCharacterCount();
