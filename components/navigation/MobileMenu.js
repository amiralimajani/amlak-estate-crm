// Mobile menu toggle
import { $, $$ } from '../../utils/dom.js';

const menuToggle = $('#menuToggle');
const mobileMenu = $('#mobileMenu');
menuToggle.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('is-open');
  menuToggle.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
$$('.mobile-menu__link, .mobile-menu__cta').forEach(a => {
  a.addEventListener('click', () => {
    mobileMenu.classList.remove('is-open');
    menuToggle.classList.remove('is-open');
    document.body.style.overflow = '';
  });
});
