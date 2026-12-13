import { apiRequest, escapeHtml } from './api.js';

let categories = [];
let projects = [];
let services = [];
let inquiries = [];
let testimonials = [];
let settings = {};

function showPanel(name) {
  document.querySelectorAll('.admin-nav__btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.panel === name);
  });
  document.querySelectorAll('.admin-panel').forEach((p) => {
    p.classList.toggle('is-active', p.id === `panel-${name}`);
  });
}

function setBanner(msg, isError = false) {
  const el = document.querySelector('[data-admin-banner]');
  if (!el) return;
  el.textContent = msg;
  el.className = `form-status is-visible ${isError ? 'is-error' : 'is-success'}`;
  setTimeout(() => {
    el.className = 'form-status';
  }, 4500);
}

async function loadAllAdminData() {
  const [dashRes, projRes, catRes, svcRes, inqRes, testRes, setRes] = await Promise.all([
    apiRequest('/api/admin/dashboard'),
    apiRequest('/api/admin/projects'),
    apiRequest('/api/categories'),
    apiRequest('/api/admin/services'),
    apiRequest('/api/admin/inquiries'),
    apiRequest('/api/admin/testimonials'),
    apiRequest('/api/settings'),
  ]);

  projects = projRes.projects || [];
  categories = catRes.categories || [];
  services = svcRes.services || [];
  inquiries = inqRes.inquiries || [];
  testimonials = testRes.testimonials || [];
  settings = setRes.settings || {};

  renderStats(dashRes.stats || {});
  renderCategoriesSelect();
  renderProjectsTable();
  renderServicesTable();
  renderInquiriesTable();
  renderTestimonialsTable();
  populateSettingsForms();
}

function renderStats(stats) {
  const map = {
    totalInquiries: stats.totalInquiries ?? 0,
    newInquiries: stats.newInquiries ?? 0,
    totalProjects: stats.totalProjects ?? 0,
    publishedProjects: stats.publishedProjects ?? 0,
    totalServices: stats.totalServices ?? 0,
    totalTestimonials: stats.totalTestimonials ?? 0,
  };
  Object.entries(map).forEach(([k, v]) => {
    const el = document.querySelector(`[data-kpi="${k}"]`);
    if (el) el.textContent = String(v);
  });
}

function renderCategoriesSelect() {
  const sel = document.querySelector('#projCategoryId');
  if (!sel) return;
  sel.innerHTML = categories.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
}

function renderProjectsTable() {
  const tbody = document.querySelector('[data-projects-tbody]');
  if (!tbody) return;
  tbody.innerHTML = projects
    .map(
      (p) => `
      <tr>
        <td><strong>${escapeHtml(p.title)}</strong><br><small>${escapeHtml(p.clientName)} • ${escapeHtml(p.slug)}</small></td>
        <td>${escapeHtml(p.category?.name || '-')}</td>
        <td><span class="badge ${p.isPublished ? 'badge--blue' : ''}">${p.isPublished ? 'Published' : 'Draft'}</span></td>
        <td>
          <button type="button" class="btn btn--outline" style="padding:0.4rem 0.7rem; min-height:34px;" data-edit-project="${escapeHtml(p.id)}">Edit</button>
          <button type="button" class="btn btn--outline" style="padding:0.4rem 0.7rem; min-height:34px;" data-toggle-publish="${escapeHtml(p.id)}">${p.isPublished ? 'Unpublish' : 'Publish'}</button>
          <button type="button" class="btn btn--outline" style="padding:0.4rem 0.7rem; min-height:34px; color:#B71C1C;" data-delete-project="${escapeHtml(p.id)}">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function renderServicesTable() {
  const tbody = document.querySelector('[data-services-tbody]');
  if (!tbody) return;
  tbody.innerHTML = services
    .map(
      (s) => `
      <tr>
        <td><strong>${escapeHtml(s.numberLabel)}</strong></td>
        <td><strong>${escapeHtml(s.title)}</strong><br><small>${escapeHtml(s.tagline)}</small></td>
        <td>
          <button type="button" class="btn btn--outline" style="padding:0.4rem 0.7rem; min-height:34px;" data-edit-service="${escapeHtml(s.id)}">Edit</button>
          <button type="button" class="btn btn--outline" style="padding:0.4rem 0.7rem; min-height:34px; color:#B71C1C;" data-delete-service="${escapeHtml(s.id)}">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function renderInquiriesTable(list = inquiries) {
  const tbody = document.querySelector('[data-inquiries-tbody]');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5">No inquiries match the current filter.</td></tr>';
    return;
  }
  tbody.innerHTML = list
    .map(
      (inq) => `
      <tr>
        <td><strong>${escapeHtml(inq.name)}</strong><br><small>${escapeHtml(inq.businessName)}</small></td>
        <td>${escapeHtml(inq.email)}<br><small>${escapeHtml(inq.phone)}</small></td>
        <td><strong>${escapeHtml(inq.serviceInterested)}</strong><br><small>Budget: ${escapeHtml(inq.estimatedBudget || 'Not specified')}</small><br><small>${escapeHtml(inq.projectDetails)}</small></td>
        <td>
          <select data-inq-status="${escapeHtml(inq.id)}" style="padding:0.4rem; border:1px solid var(--border-light);">
            ${['new', 'in_review', 'contacted', 'proposal_sent', 'closed']
              .map((st) => `<option value="${st}" ${inq.status === st ? 'selected' : ''}>${st}</option>`)
              .join('')}
          </select>
        </td>
        <td>
          <textarea data-inq-notes="${escapeHtml(inq.id)}" rows="2" style="width:180px; padding:0.4rem; border:1px solid var(--border-light);">${escapeHtml(inq.internalNotes || '')}</textarea><br>
          <button type="button" class="btn btn--dark" style="padding:0.35rem 0.7rem; min-height:32px; margin-top:0.35rem;" data-save-inquiry="${escapeHtml(inq.id)}">Save</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function renderTestimonialsTable() {
  const tbody = document.querySelector('[data-testimonials-tbody]');
  if (!tbody) return;
  if (!testimonials.length) {
    tbody.innerHTML = '<tr><td colspan="4">No testimonials added yet. Add only real client feedback.</td></tr>';
    return;
  }
  tbody.innerHTML = testimonials
    .map(
      (t) => `
      <tr>
        <td><strong>${escapeHtml(t.clientName)}</strong><br><small>${escapeHtml(t.companyName)}</small></td>
        <td>${escapeHtml(t.quote)}</td>
        <td><span class="badge ${t.isPublished ? 'badge--blue' : ''}">${t.isPublished ? 'Published' : 'Hidden'}</span></td>
        <td>
          <button type="button" class="btn btn--outline" style="padding:0.4rem 0.7rem; min-height:34px; color:#B71C1C;" data-delete-testimonial="${escapeHtml(t.id)}">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function populateSettingsForms() {
  const contact = settings.contact_info || {};
  const brand = settings.brand_identity || {};
  const seo = settings.seo_defaults || {};
  const home = settings.homepage_content || {};

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val ?? '';
  };
  setVal('setBrandLogo', brand.logoUrl || '/assets/images/ub-logo.png');
  setVal('setContactEmail', contact.email || '');
  setVal('setContactPhone', contact.phone || '');
  setVal('setWhatsapp', contact.whatsappNumber || '');
  setVal('setInstagramUrl', contact.instagramUrl || '');
  setVal('setAddress', contact.address || '');
  setVal('setSeoTitle', seo.siteTitle || '');
  setVal('setSeoDesc', seo.metaDescription || '');
  setVal('setHeroHeadline', home.heroHeadline || '');
  setVal('setBrandStatement', home.brandStatement || '');
}

async function initAdmin() {
  try {
    const me = await apiRequest('/api/auth/me');
    const userLabel = document.querySelector('[data-admin-user]');
    if (userLabel) userLabel.textContent = `${me.user.name} (${me.user.email})`;
  } catch {
    window.location.href = '/admin/login';
    return;
  }

  // Navigation tabs
  document.querySelectorAll('.admin-nav__btn').forEach((btn) => {
    btn.addEventListener('click', () => showPanel(btn.dataset.panel));
  });

  // Logout
  document.querySelector('[data-logout-btn]')?.addEventListener('click', async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  });

  // Media upload helper
  document.querySelector('#mediaUploadInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiRequest('/api/admin/media/upload', { method: 'POST', body: fd });
      document.querySelector('#projCoverUrl').value = res.asset.url;
      setBanner(`Uploaded ${res.asset.originalName} -> ${res.asset.url}`);
    } catch (err) {
      setBanner(err.message, true);
    }
  });

  // Project form submit
  document.querySelector('#projectForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const id = f.projectId.value;
    const payload = {
      title: f.title.value.trim(),
      slug: f.slug.value.trim(),
      clientName: f.clientName.value.trim(),
      categoryId: f.categoryId.value,
      summary: f.summary.value.trim(),
      description: f.description.value.trim(),
      creativeApproach: f.creativeApproach.value.trim(),
      servicesDelivered: f.servicesDelivered.value.split(',').map((s) => s.trim()).filter(Boolean),
      coverMediaUrl: f.coverMediaUrl.value.trim(),
      videoUrl: f.videoUrl.value.trim() || null,
      year: f.year.value.trim() || '2026',
      location: f.location.value.trim() || 'Jaipur, Rajasthan',
      isFeatured: f.isFeatured.checked,
      isPublished: f.isPublished.checked,
    };

    try {
      if (id) {
        await apiRequest(`/api/admin/projects/${id}`, { method: 'PUT', body: payload });
        setBanner('Project updated successfully.');
      } else {
        await apiRequest('/api/admin/projects', { method: 'POST', body: payload });
        setBanner('Project created successfully.');
      }
      f.reset();
      f.projectId.value = '';
      await loadAllAdminData();
    } catch (err) {
      setBanner(err.message, true);
    }
  });

  // Project table actions
  document.querySelector('[data-projects-tbody]')?.addEventListener('click', async (e) => {
    const editId = e.target.dataset.editProject;
    const toggleId = e.target.dataset.togglePublish;
    const delId = e.target.dataset.deleteProject;

    if (editId) {
      const p = projects.find((x) => x.id === editId);
      if (!p) return;
      const f = document.querySelector('#projectForm');
      f.projectId.value = p.id;
      f.title.value = p.title;
      f.slug.value = p.slug;
      f.clientName.value = p.clientName;
      f.categoryId.value = p.categoryId;
      f.summary.value = p.summary;
      f.description.value = p.description;
      f.creativeApproach.value = p.creativeApproach || '';
      f.servicesDelivered.value = (p.servicesDelivered || []).join(', ');
      f.coverMediaUrl.value = p.coverMediaUrl;
      f.videoUrl.value = p.videoUrl || '';
      f.year.value = p.year || '';
      f.location.value = p.location || '';
      f.isFeatured.checked = Boolean(p.isFeatured);
      f.isPublished.checked = Boolean(p.isPublished);
      f.scrollIntoView({ behavior: 'smooth' });
    } else if (toggleId) {
      const p = projects.find((x) => x.id === toggleId);
      if (!p) return;
      await apiRequest(`/api/admin/projects/${p.id}`, {
        method: 'PUT',
        body: { ...p, isPublished: !p.isPublished },
      });
      setBanner(`Project ${!p.isPublished ? 'published' : 'unpublished'}.`);
      await loadAllAdminData();
    } else if (delId) {
      await apiRequest(`/api/admin/projects/${delId}`, { method: 'DELETE' });
      setBanner('Project deleted.');
      await loadAllAdminData();
    }
  });

  // Service form submit
  document.querySelector('#serviceForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const id = f.serviceId.value;
    const payload = {
      numberLabel: f.numberLabel.value.trim(),
      title: f.title.value.trim(),
      slug: f.slug.value.trim(),
      tagline: f.tagline.value.trim(),
      description: f.description.value.trim(),
      deliverables: f.deliverables.value.split(',').map((s) => s.trim()).filter(Boolean),
      businessBenefits: f.businessBenefits.value.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (id) {
        await apiRequest(`/api/admin/services/${id}`, { method: 'PUT', body: payload });
        setBanner('Service updated.');
      } else {
        await apiRequest('/api/admin/services', { method: 'POST', body: payload });
        setBanner('Service created.');
      }
      f.reset();
      f.serviceId.value = '';
      await loadAllAdminData();
    } catch (err) {
      setBanner(err.message, true);
    }
  });

  document.querySelector('[data-services-tbody]')?.addEventListener('click', async (e) => {
    const editId = e.target.dataset.editService;
    const delId = e.target.dataset.deleteService;
    if (editId) {
      const s = services.find((x) => x.id === editId);
      if (!s) return;
      const f = document.querySelector('#serviceForm');
      f.serviceId.value = s.id;
      f.numberLabel.value = s.numberLabel;
      f.title.value = s.title;
      f.slug.value = s.slug;
      f.tagline.value = s.tagline;
      f.description.value = s.description;
      f.deliverables.value = (s.deliverables || []).join(', ');
      f.businessBenefits.value = (s.businessBenefits || []).join(', ');
      f.scrollIntoView({ behavior: 'smooth' });
    } else if (delId) {
      await apiRequest(`/api/admin/services/${delId}`, { method: 'DELETE' });
      setBanner('Service deleted.');
      await loadAllAdminData();
    }
  });

  // Inquiries filter & save
  const filterInquiries = async () => {
    const status = document.querySelector('#inqFilterStatus')?.value || 'all';
    const search = document.querySelector('#inqSearchInput')?.value.trim() || '';
    const res = await apiRequest(`/api/admin/inquiries?status=${encodeURIComponent(status)}&search=${encodeURIComponent(search)}`);
    inquiries = res.inquiries || [];
    renderInquiriesTable(inquiries);
  };
  document.querySelector('#inqFilterStatus')?.addEventListener('change', filterInquiries);
  document.querySelector('#inqSearchInput')?.addEventListener('input', filterInquiries);

  document.querySelector('[data-inquiries-tbody]')?.addEventListener('click', async (e) => {
    const id = e.target.dataset.saveInquiry;
    if (!id) return;
    const status = document.querySelector(`[data-inq-status="${id}"]`)?.value;
    const internalNotes = document.querySelector(`[data-inq-notes="${id}"]`)?.value;
    await apiRequest(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: { status, internalNotes },
    });
    setBanner('Inquiry updated.');
    await loadAllAdminData();
  });

  // Testimonials form & delete
  document.querySelector('#testimonialForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      await apiRequest('/api/admin/testimonials', {
        method: 'POST',
        body: {
          clientName: f.clientName.value.trim(),
          clientRole: f.clientRole.value.trim(),
          companyName: f.companyName.value.trim(),
          quote: f.quote.value.trim(),
          isPublished: true,
        },
      });
      f.reset();
      setBanner('Testimonial added.');
      await loadAllAdminData();
    } catch (err) {
      setBanner(err.message, true);
    }
  });

  document.querySelector('[data-testimonials-tbody]')?.addEventListener('click', async (e) => {
    const delId = e.target.dataset.deleteTestimonial;
    if (!delId) return;
    await apiRequest(`/api/admin/testimonials/${delId}`, { method: 'DELETE' });
    setBanner('Testimonial deleted.');
    await loadAllAdminData();
  });

  // Settings form
  document.querySelector('#settingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      await Promise.all([
        apiRequest('/api/admin/settings/brand_identity', {
          method: 'PUT',
          body: {
            groupName: 'brand',
            value: {
              ...(settings.brand_identity || {}),
              logoUrl: f.setBrandLogo.value.trim(),
            },
          },
        }),
        apiRequest('/api/admin/settings/contact_info', {
          method: 'PUT',
          body: {
            groupName: 'contact',
            value: {
              ...(settings.contact_info || {}),
              email: f.setContactEmail.value.trim(),
              phone: f.setContactPhone.value.trim(),
              whatsappNumber: f.setWhatsapp.value.trim(),
              instagramUrl: f.setInstagramUrl.value.trim(),
              address: f.setAddress.value.trim(),
            },
          },
        }),
        apiRequest('/api/admin/settings/seo_defaults', {
          method: 'PUT',
          body: {
            groupName: 'seo',
            value: {
              ...(settings.seo_defaults || {}),
              siteTitle: f.setSeoTitle.value.trim(),
              metaDescription: f.setSeoDesc.value.trim(),
            },
          },
        }),
        apiRequest('/api/admin/settings/homepage_content', {
          method: 'PUT',
          body: {
            groupName: 'homepage',
            value: {
              ...(settings.homepage_content || {}),
              heroHeadline: f.setHeroHeadline.value.trim(),
              brandStatement: f.setBrandStatement.value.trim(),
            },
          },
        }),
      ]);
      setBanner('Website settings saved.');
      await loadAllAdminData();
    } catch (err) {
      setBanner(err.message, true);
    }
  });

  await loadAllAdminData();
}

document.addEventListener('DOMContentLoaded', initAdmin);
