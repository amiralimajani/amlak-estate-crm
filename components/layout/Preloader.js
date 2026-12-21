// Preloader behaviour: hide overlay after first load
import { $ } from '../../utils/dom.js';

window.addEventListener('load', () => {
  setTimeout(() => $('#preloader').classList.add('is-hidden'), 900);
});
