'use strict';

const tripForm = document.querySelector('#trip-form');
const nameField = document.querySelector('#traveller-name');
const emailField = document.querySelector('#traveller-email');
const dateField = document.querySelector('#trip-date');
const guestsField = document.querySelector('#trip-guests');
const messageField = document.querySelector('#trip-message');
const messageCounter = document.querySelector('#message-count');
const formStatus = document.querySelector('#form-status');

// R4 — Member 4: validate locally, show field errors, clear only a valid form.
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
  if (Number.isNaN(date.getTime())) return false;
  const parts = value.split('-').map(Number);
  const isRealDate = date.getFullYear() === parts[0] &&
    date.getMonth() + 1 === parts[1] && date.getDate() === parts[2];
  return isRealDate && value >= todayDate();
}
function validateForm(event) {
  event.preventDefault();
  dateField.min = todayDate();
  const guests = Number(guestsField.value);
  const checks = [
    [nameField, 'name-error', nameField.value.trim() === '' ? 'Please enter your name.' : ''],
    [emailField, 'email-error', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim()) ? '' : 'Enter an email like name@mail.kz.'],
    [dateField, 'date-error', isValidTravelDate(dateField.value) ? '' : 'Choose a real date from today on.'],
    [guestsField, 'guests-error', Number.isInteger(guests) && guests >= 1 && guests <= 10 ? '' : 'Choose a whole number of travellers from 1 to 10.'],
 [
  messageField,
  'message-error',
  messageField.value.length <= messageField.maxLength
    ? ''
    : `Use no more than ${messageField.maxLength} characters.`
]
  ];
  checks.forEach(([field, id, message]) => showFieldError(field, id, message));
  const firstError = checks.find((check) => check[2] !== '');
  if (firstError) {
    formStatus.textContent = 'Please correct the highlighted fields.';
    formStatus.classList.remove('success');
    firstError[0].focus();
    return;
  }
  formStatus.textContent = `Thanks, ${nameField.value.trim()}! Your demo plan is valid. No booking was made and no data was sent.`;
  formStatus.classList.add('success');
  tripForm.reset();
  updateCharacterCount();
}
tripForm.addEventListener('submit', validateForm);
tripForm.addEventListener('input', () => {
  formStatus.textContent = '';
  formStatus.classList.remove('success');
});

// E6 — Member 5: live count and near-limit warning on the optional message.
// Read the character limit from the HTML textarea.
function updateCharacterCount() {
  const length = messageField.value.length;

  const limit = messageField.maxLength > 0
    ? messageField.maxLength
    : 300;

  const nearLimit =
    length >= Math.ceil(limit * 0.9);

  messageCounter.textContent =
    `${length} / ${limit}${nearLimit ? ' — approaching the limit' : ''}`;

  messageCounter.classList.toggle(
    'near-limit',
    nearLimit
  );
}
}
messageField.addEventListener('input', updateCharacterCount);
updateCharacterCount();
// Recheck an invalid field while the visitor corrects it.
const fieldErrorIds = new Map([
  [nameField, 'name-error'],
  [emailField, 'email-error'],
  [dateField, 'date-error'],
  [guestsField, 'guests-error'],
  [messageField, 'message-error']
]);

tripForm.addEventListener('input', (event) => {
  const field = event.target;

  if (!fieldErrorIds.has(field)) {
    return;
  }

  if (field.getAttribute('aria-invalid') !== 'true') {
    return;
  }

  let error = '';

  if (
    field === nameField &&
    field.value.trim() === ''
  ) {
    error = 'Please enter your name.';
  } else if (
    field === emailField &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
  ) {
    error = 'Enter an email like name@mail.kz.';
  } else if (
    field === dateField &&
    !isValidTravelDate(field.value)
  ) {
    error = 'Choose a real date from today on.';
  } else if (field === guestsField) {
    const guests = Number(field.value);

    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > 10
    ) {
      error =
        'Choose a whole number of travellers from 1 to 10.';
    }
  } else if (
    field === messageField &&
    field.value.length > field.maxLength
  ) {
    error =
      `Use no more than ${field.maxLength} characters.`;
  }

  showFieldError(
    field,
    fieldErrorIds.get(field),
    error
  );
});
// Update after the browser finishes resetting the form controls.
tripForm.addEventListener('reset', () => {
  window.requestAnimationFrame(updateCharacterCount);
});
