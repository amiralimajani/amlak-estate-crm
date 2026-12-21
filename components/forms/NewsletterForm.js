// Newsletter signup
import { showToast } from '../../utils/dom.js';

$('#newsletterForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = e.target.querySelector('input');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
    showToast('ایمیل معتبر نیست');
    return;
  }
  input.value = '';
  showToast('عضویت شما با موفقیت ثبت شد');
});
