import { apiRequest, escapeHtml } from './api.js';

async function initHome() {
  const workGrid = document.querySelector('[data-home-work]');
  const servicesList = document.querySelector('[data-home-services]');
  const testimonialsWrap = document.querySelector('[data-home-testimonials]');

  try {
    const [projectsRes, servicesRes, testimonialsRes] = await Promise.all([
      apiRequest('/api/projects?featured=true'),
      apiRequest('/api/services'),
      apiRequest('/api/testimonials'),
    ]);

    if (workGrid && projectsRes.projects) {
      const items = projectsRes.projects.slice(0, 4);
      workGrid.innerHTML = items
        .map((p, idx) => {
          const wide = idx === 0 ? 'portfolio-card--wide' : '';
          const catName = p.category?.name || 'Campaign';
          return `
            <article class="portfolio-card ${wide}">
              <a href="/work/${escapeHtml(p.slug)}" aria-label="View project: ${escapeHtml(p.title)}">
                <div class="portfolio-card__media">
                  <img src="${escapeHtml(p.coverMediaUrl)}" alt="${escapeHtml(p.title)}" loading="${idx === 0 ? 'eager' : 'lazy'}" />
                  <div class="portfolio-card__overlay">
                    <span class="portfolio-card__tag">${escapeHtml(catName)}</span>
                    <span>${escapeHtml(p.year || '')}</span>
                  </div>
                </div>
                <div class="portfolio-card__body">
                  <div class="portfolio-card__meta">
                    <span>${escapeHtml(p.clientName)}</span>
                    <span>${escapeHtml(p.location || 'India')}</span>
                  </div>
                  <h3 class="portfolio-card__title">${escapeHtml(p.title)}</h3>
                  <p class="portfolio-card__summary">${escapeHtml(p.summary)}</p>
                </div>
              </a>
            </article>
          `;
        })
        .join('');
    }

    if (servicesList && servicesRes.services) {
      servicesList.innerHTML = servicesRes.services
        .map(
          (s) => `
          <article class="service-row">
            <div class="service-row__num">${escapeHtml(s.numberLabel)}</div>
            <div>
              <h3 class="h3">${escapeHtml(s.title)}</h3>
              <p class="lead" style="margin-top:0.5rem;">${escapeHtml(s.tagline)}</p>
            </div>
            <div>
              <p>${escapeHtml(s.description)}</p>
              <div style="margin-top:1.1rem;">
                <a class="btn btn--outline-light" href="/services#${escapeHtml(s.slug)}">Explore Service</a>
              </div>
            </div>
          </article>
        `
        )
        .join('');
    }

    if (testimonialsWrap && testimonialsRes.testimonials) {
      if (testimonialsRes.testimonials.length === 0) {
        testimonialsWrap.innerHTML = `
          <div class="testimonial-card" style="grid-column: 1 / -1;">
            <p class="lead">Client testimonials are managed directly by UB Media House and published here only when verified and supplied by brand partners.</p>
            <div style="display:flex; gap:1rem; flex-wrap:wrap;">
              <a href="/work/client-feedback-positioning-series" class="btn btn--dark">View Client Feedback Series</a>
              <a href="/contact" class="btn btn--outline">Partner With Us</a>
            </div>
          </div>
        `;
      } else {
        testimonialsWrap.innerHTML = testimonialsRes.testimonials
          .map(
            (t) => `
            <blockquote class="testimonial-card">
              <p class="testimonial-card__quote">"${escapeHtml(t.quote)}"</p>
              <footer class="testimonial-card__author">
                <strong>${escapeHtml(t.clientName)}</strong>
                ${t.clientRole ? ` — ${escapeHtml(t.clientRole)}` : ''}, ${escapeHtml(t.companyName)}
              </footer>
            </blockquote>
          `
          )
          .join('');
      }
    }
  } catch (err) {
    console.error('Home hydration error:', err);
  }
}

document.addEventListener('DOMContentLoaded', initHome);
