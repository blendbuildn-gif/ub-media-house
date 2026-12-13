import { apiRequest, escapeHtml } from './api.js';

async function initServices() {
  const container = document.querySelector('[data-services-list]');
  if (!container) return;

  try {
    const { services } = await apiRequest('/api/services');
    container.innerHTML = (services || [])
      .map((s, idx) => {
        const isDark = idx % 2 === 1;
        const deliverables = Array.isArray(s.deliverables) ? s.deliverables : [];
        const benefits = Array.isArray(s.businessBenefits) ? s.businessBenefits : [];

        return `
          <section id="${escapeHtml(s.slug)}" class="section ${isDark ? 'section--dark' : ''}">
            <div class="container">
              <div class="service-row" style="border-bottom:0; padding-block:0;">
                <div class="service-row__num">${escapeHtml(s.numberLabel)}</div>
                <div>
                  <span class="eyebrow">Core Capability</span>
                  <h2 class="display-title h2" style="margin-top:0.75rem;">${escapeHtml(s.title)}</h2>
                  <p class="lead" style="margin-top:1rem;">${escapeHtml(s.tagline)}</p>
                  <p style="margin-top:1rem; opacity:0.85;">${escapeHtml(s.description)}</p>
                  <div style="margin-top:1.75rem; display:flex; flex-wrap:wrap; gap:0.85rem;">
                    <a class="btn btn--primary" href="/contact?service=${encodeURIComponent(s.title)}">Inquire About This Service</a>
                    ${
                      s.referenceProjectSlug
                        ? `<a class="btn ${isDark ? 'btn--outline-light' : 'btn--outline'}" href="/work/${escapeHtml(s.referenceProjectSlug)}">View Reference Work</a>`
                        : ''
                    }
                  </div>
                </div>
                <div style="display:grid; gap:1.75rem;">
                  <div style="border:1px solid ${isDark ? 'var(--border-dark)' : 'var(--border-light)'}; padding:1.5rem;">
                    <h3 style="font-family:var(--font-display); font-size:var(--text-xs); letter-spacing:0.14em; text-transform:uppercase;">Deliverables</h3>
                    <ul class="service-row__list">
                      ${deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
                    </ul>
                  </div>
                  <div style="border:1px solid ${isDark ? 'var(--border-dark)' : 'var(--border-light)'}; padding:1.5rem;">
                    <h3 style="font-family:var(--font-display); font-size:var(--text-xs); letter-spacing:0.14em; text-transform:uppercase;">Business Benefits</h3>
                    <ul class="service-row__list">
                      ${benefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>
        `;
      })
      .join('');
  } catch (err) {
    container.innerHTML = `<div class="container section"><p class="lead">Unable to load services: ${escapeHtml(err.message)}</p></div>`;
  }
}

document.addEventListener('DOMContentLoaded', initServices);
