// Exports a portfolio as a single self-contained HTML file. This is the honest
// stand-in for a hosted public profile in the frontend-only MVP: the user can
// publish the file on any static host. No data is sent anywhere by TalentIQ.

import type { Portfolio, Profile } from '../../types/models';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildPortfolioHtml(portfolio: Portfolio, profile: Profile): string {
  const list = (items: string[]) => items.map((i) => `<li>${esc(i)}</li>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(profile.fullName)} – Portfolio</title>
<style>
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f8fafc;color:#0f172a;line-height:1.6}
  main{max-width:760px;margin:0 auto;padding:40px 20px}
  h1{margin:0;font-size:2rem;color:#0b1b38}
  .headline{color:#1f5eff;font-weight:600;margin:4px 0 16px}
  section{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:20px 22px;margin-top:16px}
  h2{font-size:.8rem;text-transform:uppercase;letter-spacing:.12em;color:#0b1b38;margin:0 0 10px}
  ul{margin:0;padding-left:20px}
  .chips{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:6px}
  .chips li{background:#eef3ff;color:#1f3a7a;border-radius:999px;padding:3px 10px;font-size:.85rem}
  a{color:#1f5eff}
  footer{margin-top:24px;font-size:.75rem;color:#64748b;text-align:center}
</style>
</head>
<body>
<main>
  <h1>${esc(profile.fullName)}</h1>
  <p class="headline">${esc(portfolio.headline || profile.headline)}</p>
  <p>${esc(portfolio.bio)}</p>
  ${portfolio.skills.length ? `<section><h2>Skills</h2><ul class="chips">${list(portfolio.skills)}</ul></section>` : ''}
  ${portfolio.achievements.length ? `<section><h2>Achievements</h2><ul>${list(portfolio.achievements)}</ul></section>` : ''}
  ${portfolio.projects.length ? `<section><h2>Projects</h2>${portfolio.projects
    .map((p) => `<h3 style="margin:8px 0 2px;font-size:1rem">${esc(p.name)}</h3><p style="margin:0">${esc(p.description)}</p>${p.url ? `<p style="margin:2px 0 0"><a href="${esc(p.url)}" rel="noopener">${esc(p.url)}</a></p>` : ''}`)
    .join('')}</section>` : ''}
  ${portfolio.certifications.length ? `<section><h2>Certifications</h2><ul>${list(portfolio.certifications)}</ul></section>` : ''}
  ${portfolio.links.length ? `<section><h2>Links</h2><ul>${portfolio.links.map((l) => `<li><a href="${esc(l.url)}" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul></section>` : ''}
  <footer>Exported from TalentIQ by IndustrCons · Demo data may be included.</footer>
</main>
</body>
</html>`;
}

export function downloadPortfolioHtml(portfolio: Portfolio, profile: Profile) {
  const blob = new Blob([buildPortfolioHtml(portfolio, profile)], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${portfolio.slug || 'portfolio'}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
