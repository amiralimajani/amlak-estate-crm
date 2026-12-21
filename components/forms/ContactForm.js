// Contact form: client-side validation and submit simulation
import { $, showToast } from '../../utils/dom.js';
import { validateForm } from '../../utils/validation.js';

$('#contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (!validateForm(form)) return;
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'در حال ارسال…';
  setTimeout(() => {
    btn.disabled = false; btn.textContent = 'ارسال درخواست';
    form.reset();
    $('#formSuccess').hidden = false;
    showToast('درخواست شما ثبت شد');
    setTimeout(() => { $('#formSuccess').hidden = true; }, 5000);
  }, 1200);
});
