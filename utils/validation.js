export function validateForm(form) {
  let ok = true;
  const name = form.querySelector('#name');
  const phone = form.querySelector('#phone');
  const email = form.querySelector('#email');
  const message = form.querySelector('#message');

  const setError = (field, msg) => {
    const span = form.querySelector(`[data-error="${field}"]`);
    if (span) span.textContent = msg;
  };
  // clear
  ['name', 'phone', 'email', 'message'].forEach((f) => setError(f, ''));

  if (!name.value.trim() || name.value.trim().length < 3) {
    setError('name', 'نام باید حداقل ۳ کاراکتر باشد');
    ok = false;
  }
  const phoneVal = phone.value.replace(/\s/g, '');
  if (!/^09\d{9}$/.test(phoneVal)) {
    setError('phone', 'شماره تماس معتبر نیست (۰۹xxxxxxxxx)');
    ok = false;
  }
  if (email.value && !isValidEmail(email.value)) {
    setError('email', 'ایمیل معتبر نیست');
    ok = false;
  }
  if (!message.value.trim() || message.value.trim().length < 10) {
    setError('message', 'پیام باید حداقل ۱۰ کاراکتر باشد');
    ok = false;
  }
  return ok;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
