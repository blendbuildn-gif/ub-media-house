import { apiRequest } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#loginForm');
  const errEl = document.querySelector('[data-login-error]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.className = 'form-status';
    errEl.textContent = '';

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Signing in...';

    try {
      await apiRequest('/api/auth/login', {
        method: 'POST',
        body: {
          email: form.email.value.trim(),
          password: form.password.value,
        },
      });
      window.location.href = '/admin';
    } catch (err) {
      errEl.className = 'form-status is-visible is-error';
      errEl.textContent = err.message || 'Invalid credentials.';
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });
});
