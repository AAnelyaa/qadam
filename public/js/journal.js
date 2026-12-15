'use strict';

// Keep one FAQ answer open for clicks and other toggle actions.
const faqItems = [
  ...document.querySelectorAll('.faq details')
];

faqItems.forEach((item) => {
  const summary = item.querySelector('summary');

  summary.addEventListener('click', (event) => {
    event.preventDefault();

    const shouldOpen = !item.open;

    faqItems.forEach((other) => {
      other.open = false;
    });

    item.open = shouldOpen;
  });

  item.addEventListener('toggle', () => {
    if (!item.open) {
      return;
    }

    faqItems.forEach((other) => {
      if (other !== item) {
        other.open = false;
      }
    });
  });
});
