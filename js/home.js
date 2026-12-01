'use strict';

// E2 — Member 2: looping landscape slider, previous/next and keyboard arrows.
const slideChoices = [...document.querySelectorAll('.slide-choice')];
const hero = document.querySelector('.expedition-hero');
const slideCount = document.querySelector('#slide-count');
function showSlide(index) {
  const nextIndex = (index + slideChoices.length) % slideChoices.length;
  slideChoices[nextIndex].checked = true;
  slideCount.textContent = `${nextIndex + 1} / ${slideChoices.length}`;
}
function moveSlide(direction) {
  const currentIndex = slideChoices.findIndex((choice) => choice.checked);
  showSlide(currentIndex + direction);
}
document.querySelector('#previous-slide').addEventListener('click', () => moveSlide(-1));
document.querySelector('#next-slide').addEventListener('click', () => moveSlide(1));
slideChoices.forEach((choice, index) => {
  choice.addEventListener('change', () => showSlide(index));
});
hero.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveSlide(event.key === 'ArrowRight' ? 1 : -1);
  }
});
// Home selects the first slide; End selects the last slide.
hero.addEventListener('keydown', (event) => {
  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();

    showSlide(
      event.key === 'Home'
        ? 0
        : slideChoices.length - 1
    );
  }
});
