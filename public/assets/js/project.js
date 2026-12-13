import { apiRequest, escapeHtml } from './api.js';

async function initProjectDetail() {
  const root = document.querySelector('[data-project-root]');
  if (!root) return;

  const slug = window.location.pathname.replace(/^\/work\//, '').replace(/\/$/, '');
  if (!slug) {
    root.innerHTML = '<div class="container section"><p class="lead">Project not specified.</p></div>';
    return;
  }

  try {
    const { project, related } = await apiRequest(`/api/projects/${encodeURIComponent(slug)}`);
    document.title = `${project.title} — UB Media House`;

    const services = Array.isArray(project.servicesDelivered) ? project.servicesDelivered : [];
    const gallery = Array.isArray(project.galleryMedia) ? project.galleryMedia : [];

    root.innerHTML = `
      <section class="inner-hero">
        <div class="container">
          <span class="eyebrow">${escapeHtml(project.category?.name || 'Case Study')}</span>
          <h1 class="display-title h1">${escapeHtml(project.title)}</h1>
          <p class="lead" style="margin-top:1.25rem; max-width:65ch;">${escapeHtml(project.summary)}</p>
          <div class="project-hero-media">
            ${
              project.videoUrl
                ? `<video src="${escapeHtml(project.videoUrl)}" poster="${escapeHtml(project.coverMediaUrl)}" controls playsinline></video>`
                : `<img src="${escapeHtml(project.coverMediaUrl)}" alt="${escapeHtml(project.title)}" />`
            }
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="project-meta-bar">
            <div>
              <div class="project-meta-bar__label">Client</div>
              <div class="project-meta-bar__val">${escapeHtml(project.clientName)}</div>
            </div>
            <div>
              <div class="project-meta-bar__label">Location</div>
              <div class="project-meta-bar__val">${escapeHtml(project.location || 'India')}</div>
            </div>
            <div>
              <div class="project-meta-bar__label">Year</div>
              <div class="project-meta-bar__val">${escapeHtml(project.year || '2026')}</div>
            </div>
            <div>
              <div class="project-meta-bar__label">Services Delivered</div>
              <div class="project-meta-bar__val">${escapeHtml(services.join(' / ') || 'Creative Production')}</div>
            </div>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:3rem; margin-top:3rem;">
            <div>
              <span class="eyebrow">Project Overview</span>
              <h2 class="display-title h3" style="margin-top:0.75rem;">The Brief & Story</h2>
              <p style="margin-top:1rem; color:var(--muted);">${escapeHtml(project.description)}</p>
            </div>
            <div>
              <span class="eyebrow">Creative Approach</span>
              <h2 class="display-title h3" style="margin-top:0.75rem;">How We Built It</h2>
              <p style="margin-top:1rem; color:var(--muted);">${escapeHtml(project.creativeApproach || 'Strategic direction paired with high-craft execution.')}</p>
            </div>
          </div>

          ${
            gallery.length > 1
              ? `
            <div style="margin-top:4rem;">
              <span class="eyebrow">Visual Frames</span>
              <div class="portfolio-grid" style="margin-top:1.5rem;">
                ${gallery.map((img) => `<div class="portfolio-card"><div class="portfolio-card__media"><img src="${escapeHtml(img)}" alt="${escapeHtml(project.title)} frame" loading="lazy" /></div></div>`).join('')}
              </div>
            </div>
          `
              : ''
          }

          ${
            related && related.length
              ? `
            <div style="margin-top:5rem; padding-top:3rem; border-top:1px solid var(--border-light);">
              <span class="eyebrow">More Work</span>
              <h2 class="display-title h3" style="margin-top:0.75rem; margin-bottom:2rem;">Continue Exploring</h2>
              <div class="portfolio-grid">
                ${related
                  .map(
                    (r) => `
                  <article class="portfolio-card">
                    <a href="/work/${escapeHtml(r.slug)}">
                      <div class="portfolio-card__media">
                        <img src="${escapeHtml(r.coverMediaUrl)}" alt="${escapeHtml(r.title)}" loading="lazy" />
                      </div>
                      <div class="portfolio-card__body">
                        <div class="portfolio-card__meta"><span>${escapeHtml(r.clientName)}</span><span>${escapeHtml(r.year || '')}</span></div>
                        <h3 class="portfolio-card__title">${escapeHtml(r.title)}</h3>
                      </div>
                    </a>
                  </article>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }
        </div>
      </section>
    `;
  } catch (err) {
    root.innerHTML = `<div class="container section"><h1 class="display-title h2">Project Not Found</h1><p class="lead" style="margin-top:1rem;">${escapeHtml(err.message)}</p><a class="btn btn--dark" style="margin-top:1.5rem;" href="/work">Back to Portfolio</a></div>`;
  }
}

document.addEventListener('DOMContentLoaded', initProjectDetail);
