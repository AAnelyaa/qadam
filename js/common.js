'use strict';

// Shared storage helpers: blocked browser storage must not break other features.
const qadamStorage = {
  read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }
};

// R1 — Member 1: open/close navigation, close on links, Escape and desktop resize.
const burgerButton = document.querySelector('.js-burger');
const mainNavigation = document.querySelector('#main-nav');
function setMenuOpen(isOpen) {
  mainNavigation.classList.toggle('open', isOpen);
  burgerButton.setAttribute('aria-expanded', String(isOpen));
  burgerButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
}
burgerButton.addEventListener('click', () => {
  setMenuOpen(burgerButton.getAttribute('aria-expanded') !== 'true');
});
mainNavigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mainNavigation.classList.contains('open')) {
    setMenuOpen(false);
    burgerButton.focus();
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) setMenuOpen(false);
});

// R2 — Member 2: switch the body theme and remember the choice across pages.
const themeButton = document.querySelector('.theme-toggle');
function applyTheme(theme) {
  const isLight = theme === 'light';
  document.body.classList.toggle('light-theme', isLight);
  themeButton.textContent = isLight ? 'Dark mode' : 'Light mode';
  themeButton.setAttribute('aria-pressed', String(isLight));
  themeButton.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
}
// Use the system theme only when no valid preference is stored.
function getStartingTheme() {
  const savedTheme = qadamStorage.read('qadam-theme', null);

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

applyTheme(getStartingTheme());
themeButton.addEventListener('click', () => {
  const theme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
  applyTheme(theme);
  qadamStorage.write('qadam-theme', theme);
});

// E4 — Member 4: shared favourites counter; per-card controls are in destinations.js.
const savedValue = qadamStorage.read('qadam-favourites', []);
let savedDestinations = Array.isArray(savedValue)
  ? [...new Set(savedValue.filter((id) => Number.isInteger(id) && id >= 1 && id <= 8))]
  : [];
function updateSavedCount() {
  document.querySelector('#saved-count').textContent = String(savedDestinations.length);
}
updateSavedCount();
// Close the mobile menu when clicking outside the menu and its button.
document.addEventListener('click', (event) => {
  const isMenuOpen = mainNavigation.classList.contains('open');
  const clickedInsideMenu = mainNavigation.contains(event.target);
  const clickedBurger = burgerButton.contains(event.target);

  if (isMenuOpen && !clickedInsideMenu && !clickedBurger) {
    setMenuOpen(false);
  }
});
// Apply theme changes made in another tab of this site.
window.addEventListener('storage', (event) => {
  if (event.storageArea !== localStorage) {
    return;
  }

  if (event.key === 'qadam-theme' || event.key === null) {
    applyTheme(getStartingTheme());
  }
});
// Refresh favourites when another tab changes the saved IDs.
window.addEventListener('storage', (event) => {
  if (event.storageArea !== localStorage) {
    return;
  }

  if (
    event.key !== 'qadam-favourites' &&
    event.key !== null
  ) {
    return;
  }

  const stored = qadamStorage.read(
    'qadam-favourites',
    []
  );

  savedDestinations = Array.isArray(stored)
    ? [
        ...new Set(
          stored.filter((id) =>
            Number.isInteger(id) &&
            id >= 1 &&
            id <= 8
          )
        )
      ]
    : [];

  updateSavedCount();

  window.dispatchEvent(
    new Event('qadam:favourites-updated')
  );
});
