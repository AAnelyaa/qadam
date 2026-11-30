'use strict';

// E5 — Member 5: opening one FAQ answer closes all other answers.
const faqItems = [...document.querySelectorAll('.faq details')];
faqItems.forEach((item) => {
  const summary = item.querySelector('summary');
  summary.addEventListener('click', (event) => {
    event.preventDefault();
    const shouldOpen = !item.open;
    faqItems.forEach((otherItem) => { otherItem.open = false; });
    item.open = shouldOpen;
  });
});
