import { apiRequest } from './api.js';

async function initContact() {
  const form = document.querySelector('[data-inquiry-form]');
  const statusEl = document.querySelector('[data-form-status]');
  const serviceSelect = document.querySelector('#serviceInterested');

  // Pre-select service from query string (?service=...)
  const params = new URLSearchParams(window.location.search);
  const preService = params.get('service');
  if (preService && serviceSelect) {
    const opt = Array.from(serviceSelect.options).find((o) => o.value.toLowerCase() === preService.toLowerCase());
    if (opt) opt.selected = true;
  }

  if (!form || !statusEl) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting Brief...';
    statusEl.className = 'form-status';
    statusEl.textContent = '';

    const payload = {
      name: form.name.value.trim(),
      businessName: form.businessName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      serviceInterested: form.serviceInterested.value,
      estimatedBudget: form.estimatedBudget.value,
      projectDetails: form.projectDetails.value.trim(),
    };

    try {
      const res = await apiRequest('/api/inquiries', {
        method: 'POST',
        body: payload,
      });
      statusEl.className = 'form-status is-visible is-success';
      statusEl.textContent = res.message || 'Inquiry submitted successfully.';
      form.reset();
    } catch (err) {
      statusEl.className = 'form-status is-visible is-error';
      const detailMsg = err.details?.map((d) => d.message).join(' • ');
      statusEl.textContent = detailMsg || err.message || 'Unable to submit inquiry. Please check all fields.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

document.addEventListener('DOMContentLoaded', initContact);
