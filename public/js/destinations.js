'use strict';

let destinations = [];
let catalogueReady = false;

const cardsContainer = document.querySelector('#destination-cards');
const searchInput = document.querySelector('#destination-search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#destination-sort');
const savedOnly = document.querySelector('#saved-only');
const catalogStatus = document.querySelector('#catalog-status');
const destinationDialog = document.querySelector('#destination-dialog');
let modalOpener = null;

// E1 — Member 1: native modal with close button, backdrop click and Escape.
function openDestination(item, opener) {
  modalOpener = opener;
  document.querySelector('#dialog-title').textContent = item.name;
  document.querySelector('#dialog-description').textContent = item.description;
  document.querySelector('#dialog-category').textContent = item.category;
  const image = document.querySelector('#dialog-image');
  image.src = item.image;
  image.alt = `Photograph of ${item.name}`;
  document.querySelector('#dialog-photo-credit').replaceChildren(createPhotoCredit(item));
  destinationDialog.showModal();
  document.body.classList.add('modal-open');
}
function closeDestination() {
  destinationDialog.close();
}
document.querySelector('#close-dialog').addEventListener('click', closeDestination);
destinationDialog.addEventListener('click', (event) => {
  const bounds = destinationDialog.getBoundingClientRect();
  if (event.target === destinationDialog &&
      (event.clientX < bounds.left || event.clientX > bounds.right ||
       event.clientY < bounds.top || event.clientY > bounds.bottom)) closeDestination();
});
destinationDialog.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  if (modalOpener && modalOpener.isConnected) modalOpener.focus();
});

// E4 — Member 4: toggle a favourite, save IDs and update the header counter.
function toggleFavourite(id, button) {
  const wasSaved = savedDestinations.includes(id);
  savedDestinations = wasSaved
    ? savedDestinations.filter((savedId) => savedId !== id)
    : [...savedDestinations, id];
  qadamStorage.write('qadam-favourites', savedDestinations);
  updateSavedCount();
  if (savedOnly.checked) {
    renderCards();
    savedOnly.focus();
  } else {
    updateFavouriteButton(button, id);
  }
}
function updateFavouriteButton(button, id) {
  const isSaved = savedDestinations.includes(id);
  const item = destinations.find((entry) => entry.id === id);
  button.textContent = isSaved ? 'Saved ✓' : 'Save +';
  button.classList.toggle('is-saved', isSaved);
  button.setAttribute('aria-pressed', String(isSaved));
  button.setAttribute('aria-label', `${isSaved ? 'Unsave' : 'Save'} ${item.name}`);
}

// Image attribution is part of each photo card, with author, source and licence.
function createPhotoCredit(item) {
  const credit = document.createElement('p');
  credit.className = 'photo-credit';
  const sourceLink = document.createElement('a');
  sourceLink.href = item.photoSource;
  sourceLink.target = '_blank';
  sourceLink.rel = 'noopener noreferrer';
  sourceLink.textContent = `Photo: ${item.photoAuthor}`;
  const licenseLink = document.createElement('a');
  licenseLink.href = item.photoLicenseUrl || item.photoSource;
  licenseLink.target = '_blank';
  licenseLink.rel = 'noopener noreferrer';
  licenseLink.textContent = item.photoLicense;
  credit.append(sourceLink, document.createTextNode(' · '), licenseLink);
  return credit;
}

// R3 — Member 3: create cards from data, combine search/category and show no results.
function createDestinationCard(item) {
  const card = document.createElement('article');
  card.className = 'destination-card';
  const image = document.createElement('img');
  image.src = item.image;
  image.alt = `Photograph of ${item.name}`;
  image.loading = 'lazy';
  const content = document.createElement('div');
  content.className = 'card-content';
  const category = document.createElement('p');
  category.className = 'eyebrow';
  category.textContent = item.category;
  const title = document.createElement('h3');
  title.textContent = item.name;
  const description = document.createElement('p');
  description.textContent = item.description;
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const detailsButton = document.createElement('button');
  detailsButton.type = 'button';
  detailsButton.className = 'details-button';
  detailsButton.textContent = 'Explore details';
  detailsButton.setAttribute('aria-label', `Explore ${item.name}`);
  detailsButton.addEventListener('click', () => openDestination(item, detailsButton));
  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'save-button';
  updateFavouriteButton(saveButton, item.id);
  saveButton.addEventListener('click', () => toggleFavourite(item.id, saveButton));
  actions.append(detailsButton, saveButton);
  content.append(category, title, description, actions, createPhotoCredit(item));
  card.append(image, content);
  return card;
}
function renderCards() {
  if (!catalogueReady) return;
  const query = searchInput.value.trim().toLowerCase();
  const filtered = destinations.filter((item) => {
    const matchesQuery = `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(query);
    const matchesCategory = categoryFilter.value === 'all' || item.category === categoryFilter.value;
    return matchesQuery && matchesCategory && (!savedOnly.checked || savedDestinations.includes(item.id));
  });
  sortDestinations(filtered);
  cardsContainer.replaceChildren();
  filtered.forEach((item) => cardsContainer.append(createDestinationCard(item)));
  catalogStatus.textContent = filtered.length === 0
    ? 'No destinations found. Try another search or change your filters.'
    : `${filtered.length} destination${filtered.length === 1 ? '' : 's'} to explore`;
}
searchInput.addEventListener('input', renderCards);
categoryFilter.addEventListener('change', renderCards);
savedOnly.addEventListener('change', renderCards);

// E3 — Member 3: sort the filtered cards by name in either direction.
function sortDestinations(items) {
  const direction = sortSelect.value === 'desc' ? -1 : 1;
  items.sort((first, second) => direction * first.name.localeCompare(second.name, 'en'));
}
// Save the sorting choice whenever the visitor changes it.
sortSelect.addEventListener('change', () => {
  qadamStorage.write('qadam-sort', sortSelect.value);

  renderCards();
});

// Restore the saved sorting choice before creating the first cards.
const savedSort = qadamStorage.read('qadam-sort', 'asc');

sortSelect.value = savedSort === 'desc'
  ? 'desc'
  : 'asc';

// Reset the catalogue controls without reloading the page.
const resetFiltersButton = document.createElement('button');

resetFiltersButton.type = 'button';
resetFiltersButton.className = 'theme-toggle';
resetFiltersButton.textContent = 'Reset filters';

document
  .querySelector('.catalog-toolbar')
  .append(resetFiltersButton);

resetFiltersButton.addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = 'all';
  sortSelect.value = 'asc';
  savedOnly.checked = false;

  qadamStorage.write('qadam-sort', 'asc');

  renderCards();
  searchInput.focus();
});
// Show a local illustration if a destination photo cannot load.
function usePhotoFallback(event) {
  const image = event.target;

  if (image.tagName !== 'IMG') {
    return;
  }

  if (image.getAttribute('src') === 'assets/steppe.svg') {
    return;
  }

  image.src = 'assets/steppe.svg';

  image.alt =
    'Photo unavailable. Showing a landscape illustration.';
}

cardsContainer.addEventListener(
  'error',
  usePhotoFallback,
  true
);

document
  .querySelector('#dialog-image')
  .addEventListener('error', usePhotoFallback);
// Refresh visible cards after favourites change in another tab.
window.addEventListener(
  'qadam:favourites-updated',
  renderCards
);

// Final: the catalogue comes only from PostgreSQL through the Express API.
const catalogueActions = document.createElement('div');
catalogueActions.className = 'catalogue-load-actions';
const refreshCatalogue = document.createElement('button');
refreshCatalogue.type = 'button';
refreshCatalogue.className = 'theme-toggle';
refreshCatalogue.textContent = 'Refresh destinations';
catalogueActions.append(refreshCatalogue);
catalogStatus.after(catalogueActions);
async function loadDestinations() {
  catalogueReady = false;
  cardsContainer.replaceChildren();
  cardsContainer.setAttribute('aria-busy', 'true');
  catalogStatus.classList.remove('error-text');
  catalogStatus.textContent = 'Loading destinations…';
  refreshCatalogue.disabled = true;
  try {
    const data = await requestJson('/api/destinations');
    if (!Array.isArray(data)) throw new Error('The server did not return a destination list.');
    destinations = data;
    catalogueReady = true;
    renderCards();
  } catch (error) {
    catalogStatus.textContent = error.message;
    catalogStatus.classList.add('error-text');
  } finally {
    cardsContainer.setAttribute('aria-busy', 'false');
    refreshCatalogue.disabled = false;
  }
}
refreshCatalogue.addEventListener('click', loadDestinations);
loadDestinations();
