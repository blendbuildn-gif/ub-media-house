const express = require('express');
const env = require('../config/env');
const { Project } = require('../models');

const router = express.Router();

router.get('/robots.txt', (_req, res) => {
  res.type('text/plain');
  res.send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${env.appUrl}/sitemap.xml\n`
  );
});

router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const staticPages = ['/', '/about', '/services', '/work', '/process', '/contact'];
    const projects = await Project.findAll({
      where: { isPublished: true },
      attributes: ['slug', 'updatedAt'],
    });

    const urls = [
      ...staticPages.map((p) => ({
        loc: `${env.appUrl}${p}`,
        lastmod: new Date().toISOString().split('T')[0],
        priority: p === '/' ? '1.0' : '0.8',
      })),
      ...projects.map((proj) => ({
        loc: `${env.appUrl}/work/${proj.slug}`,
        lastmod: new Date(proj.updatedAt).toISOString().split('T')[0],
        priority: '0.7',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;

    res.type('application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
