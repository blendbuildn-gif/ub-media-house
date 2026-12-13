import { apiRequest, escapeHtml } from './api.js';

async function initAbout() {
  const statsWrap = document.querySelector('[data-about-stats]');
  const teamWrap = document.querySelector('[data-about-team]');

  try {
    const { settings } = await apiRequest('/api/settings');
    const homeContent = settings?.homepage_content || {};
    const team = Array.isArray(settings?.team_members) ? settings.team_members : [];
    const stats = Array.isArray(homeContent.verifiedStats) ? homeContent.verifiedStats : [];

    if (statsWrap && stats.length) {
      statsWrap.innerHTML = stats
        .map(
          (st) => `
          <div class="stat-cell">
            <div class="stat-cell__value">${escapeHtml(st.value)}</div>
            <div class="stat-cell__label">${escapeHtml(st.label)}</div>
          </div>
        `
        )
        .join('');
    }

    if (teamWrap && team.length) {
      teamWrap.innerHTML = team
        .map(
          (m) => `
          <article class="team-card">
            <div class="team-card__role">${escapeHtml(m.role)}</div>
            <h3 class="display-title h3">${escapeHtml(m.name)}</h3>
            <p style="margin-top:0.75rem; color:var(--muted); font-size:var(--text-sm);">${escapeHtml(m.bio)}</p>
          </article>
        `
        )
        .join('');
    }
  } catch (err) {
    console.error('About hydration error:', err);
  }
}

document.addEventListener('DOMContentLoaded', initAbout);
