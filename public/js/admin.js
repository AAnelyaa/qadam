'use strict';
const requestList = document.querySelector('#request-list');
const requestStatus = document.querySelector('#requests-status');
const cardList = document.querySelector('#admin-card-list');
const cardsStatus = document.querySelector('#admin-cards-status');
const addForm = document.querySelector('#destination-form');
const formStatus = document.querySelector('#admin-form-status');
const saveButton = document.querySelector('#save-destination');
const refreshButton = document.querySelector('#refresh-admin');
const adminFields = new Map(['name', 'category', 'image', 'description'].map((key) => [key, document.querySelector(`#admin-${key}`)]));
function textElement(tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = String(text);
  if (className) element.className = className;
  return element;
}
function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('error-text', isError);
}
// Only DOM creation + textContent: visitor strings are never interpreted as HTML.
async function loadRequests() {
  setStatus(requestStatus, 'Loading travel requests…');
  requestList.replaceChildren();
  document.querySelector('#request-count').textContent = '';
  try {
    const requests = await requestJson('/api/trip-requests');
    if (!Array.isArray(requests)) throw new Error('Invalid request list received.');
    document.querySelector('#request-count').textContent = String(requests.length);
    setStatus(requestStatus, requests.length ? 'Newest requests first.' : 'No requests yet. Submit the form on Our team to create one.');
    requests.forEach((request) => {
      const article = document.createElement('article');
      article.className = 'request-card';
      const header = document.createElement('div');
      header.className = 'request-heading';
      header.append(textElement('h3', request.name), textElement('span', `#${request.id}`, 'request-id'));
      article.append(header, textElement('p', request.email),
        textElement('p', `${request.date} · ${request.guests} traveller${request.guests === 1 ? '' : 's'}`),
        textElement('p', request.message || 'No message provided.', 'request-message'),
        textElement('time', new Date(request.createdAt).toLocaleString(), 'request-time'));
      requestList.append(article);
    });
  } catch (error) { setStatus(requestStatus, error.message, true); }
}
async function loadAdminCards() {
  setStatus(cardsStatus, 'Loading destinations…');
  cardList.replaceChildren();
  document.querySelector('#destination-count').textContent = '';
  try {
    const cards = await requestJson('/api/destinations');
    if (!Array.isArray(cards)) throw new Error('Invalid destination list received.');
    document.querySelector('#destination-count').textContent = String(cards.length);
    setStatus(cardsStatus, cards.length ? '' : 'No destinations. Add one using the form.');
    cards.forEach((card) => {
      const article = document.createElement('article');
      article.className = 'admin-destination';
      const image = document.createElement('img');
      image.src = card.image;
      image.alt = `Photograph for ${card.name}`;
      image.loading = 'lazy';
      const description = document.createElement('div');
      description.append(textElement('h3', card.name), textElement('p', `${card.category} · ID ${card.id}`));
      const remove = textElement('button', 'Delete', 'delete-button');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Delete ${card.name}`);
      remove.addEventListener('click', async () => {
        if (!window.confirm(`Delete ${card.name} from the catalogue? Travel requests will be kept.`)) return;
        remove.disabled = true;
        try {
          await requestJson(`/api/destinations/${card.id}`, { method: 'DELETE' });
          await loadAdminCards();
          setStatus(cardsStatus, `${card.name} was deleted.`);
        } catch (error) { setStatus(cardsStatus, error.message, true); remove.disabled = false; }
      });
      article.append(image, description, remove);
      cardList.append(article);
    });
  } catch (error) { setStatus(cardsStatus, error.message, true); }
}
function showAdminErrors(fields) {
  let first = null;
  adminFields.forEach((field, key) => {
    const message = typeof fields[key] === 'string' ? fields[key] : '';
    document.querySelector(`#admin-${key}-error`).textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
    field.classList.toggle('invalid', Boolean(message));
    if (message && !first) first = field;
  });
  if (first) first.focus();
}
// Server validation is authoritative; browser checks give immediate field feedback.
addForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (saveButton.disabled) return;
  const payload = Object.fromEntries([...adminFields].map(([key, field]) => [key, field.value.trim()]));
  const fields = {};
  if (payload.name.length < 2 || payload.name.length > 100) fields.name = 'Use 2–100 characters.';
  if (!payload.category) fields.category = 'Choose a landscape.';
  if (!payload.image) fields.image = 'Choose a photograph.';
  if (payload.description.length < 10 || payload.description.length > 1000) fields.description = 'Use 10–1000 characters.';
  showAdminErrors(fields);
  if (Object.keys(fields).length) { setStatus(formStatus, 'Correct the highlighted fields.', true); return; }
  saveButton.disabled = true;
  setStatus(formStatus, 'Saving destination…');
  try {
    const created = await requestJson('/api/destinations', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    addForm.reset();
    setStatus(formStatus, `${created.name} was saved. Refresh Destinations to see it.`);
    await loadAdminCards();
  } catch (error) {
    showAdminErrors(error.fields || {});
    setStatus(formStatus, error.message, true);
  } finally { saveButton.disabled = false; }
});
async function refreshAdmin() {
  refreshButton.disabled = true;
  await Promise.all([loadRequests(), loadAdminCards()]);
  refreshButton.disabled = false;
}
refreshButton.addEventListener('click', refreshAdmin);
refreshAdmin();
