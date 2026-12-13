import { apiRequest, escapeHtml } from './api.js';

let allProjects = [];

function renderProjects(list, container) {
  if (!list.length) {
    container.innerHTML = '<p class="lead">No projects found in this category yet.</p>';
    return;
  }

  container.innerHTML = list
    .map(
      (p, idx) => `
      <article class="portfolio-card ${idx === 0 ? 'portfolio-card--wide' : ''}">
        <a href="/work/${escapeHtml(p.slug)}">
          <div class="portfolio-card__media">
            <img src="${escapeHtml(p.coverMediaUrl)}" alt="${escapeHtml(p.title)}" loading="lazy" />
            <div class="portfolio-card__overlay">
              <span class="portfolio-card__tag">${escapeHtml(p.category?.name || 'Project')}</span>
              <span>${p.videoUrl ? 'VIDEO PREVIEW' : escapeHtml(p.year || '')}</span>
            </div>
          </div>
          <div class="portfolio-card__body">
            <div class="portfolio-card__meta">
              <span>${escapeHtml(p.clientName)}</span>
              <span>${escapeHtml(p.location || 'India')}</span>
            </div>
            <h2 class="portfolio-card__title">${escapeHtml(p.title)}</h2>
            <p class="portfolio-card__summary">${escapeHtml(p.summary)}</p>
          </div>
        </a>
      </article>
    `
    )
    .join('');
}

async function initWork() {
  const filterWrap = document.querySelector('[data-work-filters]');
  const grid = document.querySelector('[data-work-grid]');
  if (!filterWrap || !grid) return;

  try {
    const [catRes, projRes] = await Promise.all([
      apiRequest('/api/categories'),
      apiRequest('/api/projects'),
    ]);

    allProjects = projRes.projects || [];
    const categories = catRes.categories || [];

    filterWrap.innerHTML = [
      `<button type="button" class="filter-btn is-active" data-filter="all">All Work (${allProjects.length})</button>`,
      ...categories.map(
        (c) => `<button type="button" class="filter-btn" data-filter="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</button>`
      ),
    ].join('');

    renderProjects(allProjects, grid);

    filterWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      filterWrap.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      const slug = btn.dataset.filter;
      const filtered = slug === 'all' ? allProjects : allProjects.filter((p) => p.category?.slug === slug);
      renderProjects(filtered, grid);
    });
  } catch (err) {
    grid.innerHTML = `<p class="lead">Unable to load portfolio right now: ${escapeHtml(err.message)}</p>`;
  }
}

document.addEventListener('DOMContentLoaded', initWork);
