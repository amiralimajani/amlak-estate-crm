// DOM helpers shared across modules
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function toPersian(n) {
  return n.toLocaleString('fa-IR');
}

export function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('is-show'), 3200);
}
