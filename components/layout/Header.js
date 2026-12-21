// Header: scrolled state + hero background parallax
import { $ } from '../../utils/dom.js';

const header = $('#header');
window.addEventListener('scroll', () => {
  header.classList.toggle('is-scrolled', window.scrollY > 60);
  // parallax hero bg
  const bg = $('#heroBg');
  if (bg) bg.style.transform = `translateY(${window.scrollY * 0.35}px)`;
}, { passive: true });
