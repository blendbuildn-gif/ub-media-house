/**
 * Zero-dependency local verification server for environments without npm_modules or PostgreSQL.
 * Implements the exact HTTP page routing, SEO endpoints, cookie auth, and REST API contract
 * used by the production Express + PostgreSQL + Sequelize server in src/app.js.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = parseInt(process.env.PORT || '3000', 10);
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const PAGES_DIR = path.join(PUBLIC_DIR, 'pages');
const SECRET = process.env.JWT_SECRET || 'sandbox_local_verification_secret';
const COOKIE_NAME = process.env.COOKIE_NAME || 'ub_admin_token';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), derived);
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 86400000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (sig !== expected) return null;
  const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (parsed.exp < Date.now()) return null;
  return parsed;
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  return Object.fromEntries(
    raw.split(';').map((c) => c.trim().split('=')).filter(([k]) => k).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))])
  );
}

function createInitialStore() {
  const categories = [
    { id: '11111111-1111-4111-8111-111111111101', name: 'Event Coverage', slug: 'event-coverage', sortOrder: 1 },
    { id: '11111111-1111-4111-8111-111111111102', name: 'Brand Campaigns', slug: 'brand-campaigns', sortOrder: 2 },
    { id: '11111111-1111-4111-8111-111111111103', name: 'Video & BTS Production', slug: 'video-bts-production', sortOrder: 3 },
    { id: '11111111-1111-4111-8111-111111111104', name: 'Social & Content Systems', slug: 'social-content-systems', sortOrder: 4 },
  ];
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  return {
    adminUsers: [
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
        name: 'UB Media Admin',
        email: process.env.ADMIN_EMAIL || 'admin@ubmediahouse.in',
        passwordHash: hashPassword(process.env.ADMIN_PASSWORD || 'ChangeMe!UB2026'),
        role: 'super_admin',
        isActive: true,
      },
    ],
    categories,
    projects: [
      {
        id: '22222222-2222-4222-8222-222222222201',
        title: 'IMPA 2026 — Jaipur to Delhi On-Ground Coverage',
        slug: 'impa-event-jaipur-to-delhi',
        clientName: 'IMPA',
        categoryId: categories[0].id,
        category: catMap[categories[0].id],
        summary: 'Multi-city on-ground event production, real-time social coverage, and highlight storytelling from Jaipur to Delhi.',
        description: 'Comprehensive on-ground media production covering the IMPA 2026 summit from Jaipur to Delhi.',
        creativeApproach: 'Agile two-unit shoot-and-edit workflow on location.',
        servicesDelivered: ['Video Production', 'Content Creation & Production', 'Social Media Management'],
        coverMediaUrl: '/assets/images/portfolio/impa-event-coverage.jpg',
        galleryMedia: ['/assets/images/portfolio/impa-event-coverage.jpg'],
        videoUrl: null,
        year: '2026',
        location: 'Jaipur — Delhi, India',
        isFeatured: true,
        isPublished: true,
        sortOrder: 1,
      },
      {
        id: '22222222-2222-4222-8222-222222222202',
        title: 'A Day Behind The Scenes — Studio & Boardroom Production',
        slug: 'behind-the-scenes-production',
        clientName: 'UB Media House Production',
        categoryId: categories[2].id,
        category: catMap[categories[2].id],
        summary: 'Raw, kinetic behind-the-scenes documentation showcasing gimbal cinematography, client briefings, and set execution.',
        description: 'An inside look at how UB Media House moves from strategy room alignment to stabilized camera execution on set.',
        creativeApproach: 'Editorial split-frame layouts with candid production footage.',
        servicesDelivered: ['Video Production', 'Content Creation & Production'],
        coverMediaUrl: '/assets/images/portfolio/bts-production-day.jpg',
        galleryMedia: ['/assets/images/portfolio/bts-production-day.jpg'],
        videoUrl: null,
        year: '2026',
        location: 'Jaipur, Rajasthan',
        isFeatured: true,
        isPublished: true,
        sortOrder: 2,
      },
      {
        id: '22222222-2222-4222-8222-222222222203',
        title: 'The Karchi — Culinary Brand Content & Identity',
        slug: 'the-karchi-brand-content',
        clientName: 'The Karchi',
        categoryId: categories[3].id,
        category: catMap[categories[3].id],
        summary: 'Visual storytelling and social-first content production crafted for The Karchi.',
        description: 'Dedicated social media content and brand storytelling series for The Karchi.',
        creativeApproach: 'Tactile visual framing and consistent grid rhythm.',
        servicesDelivered: ['Content Creation & Production', 'Social Media Management', 'Digital Branding'],
        coverMediaUrl: '/assets/images/ig-profile-ref.jpg',
        galleryMedia: ['/assets/images/ig-profile-ref.jpg'],
        videoUrl: null,
        year: '2025',
        location: 'Jaipur, Rajasthan',
        isFeatured: true,
        isPublished: true,
        sortOrder: 3,
      },
      {
        id: '22222222-2222-4222-8222-222222222204',
        title: 'Garba & Festive Campaigns — Seasonal Cultural Series',
        slug: 'garba-festive-campaigns',
        clientName: 'Festive Brand Activations',
        categoryId: categories[1].id,
        category: catMap[categories[1].id],
        summary: 'High-energy festive campaign edits and cultural storytelling built for seasonal audience engagement.',
        description: 'Seasonal Garba and Festive campaign series combining vibrant cultural energy with sharp digital pacing.',
        creativeApproach: 'Rhythmic edit structures and bold typographic hooks.',
        servicesDelivered: ['Creative Campaigns', 'Video Production', 'Social Media Marketing'],
        coverMediaUrl: '/assets/images/portfolio/four-years-hustle.jpg',
        galleryMedia: ['/assets/images/portfolio/four-years-hustle.jpg'],
        videoUrl: null,
        year: '2025',
        location: 'Across India',
        isFeatured: true,
        isPublished: true,
        sortOrder: 4,
      },
      {
        id: '22222222-2222-4222-8222-222222222205',
        title: 'Client Feedback & Agency Positioning Series',
        slug: 'client-feedback-positioning-series',
        clientName: 'UB Media House',
        categoryId: categories[3].id,
        category: catMap[categories[3].id],
        summary: 'Direct-to-camera client feedback reels and strategic agency positioning content from @ub_media_house.',
        description: 'Transparent content series featuring client voices alongside agency philosophy.',
        creativeApproach: 'Clean, high-retention social narratives.',
        servicesDelivered: ['Brand Strategy', 'Content Creation & Production'],
        coverMediaUrl: '/assets/images/portfolio/client-feedback-reel.jpg',
        galleryMedia: ['/assets/images/portfolio/client-feedback-reel.jpg', '/assets/images/portfolio/five-reasons-agency.jpg'],
        videoUrl: null,
        year: '2026',
        location: 'Jaipur, Rajasthan',
        isFeatured: false,
        isPublished: true,
        sortOrder: 5,
      },
    ],
    services: [
      { id: '33333333-3333-4333-8333-333333333301', numberLabel: '01', title: 'Content Creation & Production', slug: 'content-creation-production', tagline: 'Scroll-stopping visual systems engineered for modern feeds and brand recall.', description: 'We conceptualize, script, shoot, and edit bespoke photo and short-form video content tailored to your brand voice.', deliverables: ['Monthly Content Calendars', 'Short-Form Reels & Editorial Carousels', 'On-Location Brand Shoots', 'Art Direction & Copywriting'], businessBenefits: ['Consistent, high-craft brand presence', 'Stronger audience retention', 'Cohesive visual language'], referenceProjectSlug: 'the-karchi-brand-content', isPublished: true, sortOrder: 1 },
      { id: '33333333-3333-4333-8333-333333333302', numberLabel: '02', title: 'Social Media Management', slug: 'social-media-management', tagline: 'End-to-end channel stewardship that turns passive followers into active brand communities.', description: 'From content scheduling and grid architecture to community management, we manage your brand channels with strategic discipline.', deliverables: ['Channel Strategy & Positioning', 'Publishing & Grid Curation', 'Community & DM Engagement', 'Monthly Performance Reviews'], businessBenefits: ['Zero operational overhead', 'Steady organic authority', 'Faster cultural response'], referenceProjectSlug: 'client-feedback-positioning-series', isPublished: true, sortOrder: 2 },
      { id: '33333333-3333-4333-8333-333333333303', numberLabel: '03', title: 'Performance Marketing', slug: 'performance-marketing', tagline: 'Data-backed paid acquisition built to convert creative attention into measurable pipeline.', description: 'We pair sharp creative testing with disciplined Meta and Google ad architecture for real business growth.', deliverables: ['Meta & Google Ads Management', 'Creative A/B Testing Frameworks', 'Funnel & Landing Page Alignment', 'Transparent Attribution Reporting'], businessBenefits: ['Lower wasted ad spend', 'Scalable lead generation', 'Clear campaign ROI visibility'], referenceProjectSlug: 'garba-festive-campaigns', isPublished: true, sortOrder: 3 },
      { id: '33333333-3333-4333-8333-333333333304', numberLabel: '04', title: 'Digital Branding', slug: 'digital-branding', tagline: 'Turning ambitious businesses into unmistakable, category-defining brands.', description: 'We define how your brand looks, speaks, and feels across every digital touchpoint.', deliverables: ['Brand Strategy & Positioning', 'Visual Identity Systems', 'Typography & Color Architecture', 'Digital Brand Guidelines'], businessBenefits: ['Instant market differentiation', 'Higher perceived brand value', 'Unified team execution'], referenceProjectSlug: 'the-karchi-brand-content', isPublished: true, sortOrder: 4 },
      { id: '33333333-3333-4333-8333-333333333305', numberLabel: '05', title: 'Creative Campaigns', slug: 'creative-campaigns', tagline: 'High-impact seasonal, launch, and cultural campaigns designed to own the conversation.', description: 'We architect integrated campaigns that capture attention across India.', deliverables: ['Campaign Concept & Big Idea', 'Multi-Format Launch Assets', 'Event & On-Ground Activations', 'Cross-Channel Rollout Playbook'], businessBenefits: ['Peak visibility during launches', 'Memorable storytelling', 'Synchronized creative and paid execution'], referenceProjectSlug: 'impa-event-jaipur-to-delhi', isPublished: true, sortOrder: 5 },
      { id: '33333333-3333-4333-8333-333333333306', numberLabel: '06', title: 'Video Production', slug: 'video-production', tagline: 'Cinematic commercial, automotive, and behind-the-scenes production built for impact.', description: 'From storyboarding to stabilized gimbal shoots, lighting, and color-graded post-production.', deliverables: ['Commercial & Brand Films', 'Automotive & Product Shoots', 'Event & BTS Coverage', 'Color Grading & Post-Production'], businessBenefits: ['Elevated production value', 'Versatile cuts for web and ads', 'Agile pan-India crew'], referenceProjectSlug: 'behind-the-scenes-production', isPublished: true, sortOrder: 6 },
    ],
    inquiries: [],
    testimonials: [],
    settings: {
      brand_identity: { brandName: 'UB Media House', tagline: 'Turning Businesses into Brands.', logoUrl: '/assets/images/ub-logo.png', location: 'Jaipur, Rajasthan, India', serviceArea: 'Working Across India' },
      contact_info: { email: 'hello@ubmediahouse.in', phone: '+91 98290 00000', whatsappNumber: '919829000000', whatsappMessage: 'Hi UB Media House, I would like to discuss a brand project.', instagramHandle: '@ub_media_house', instagramUrl: 'https://www.instagram.com/ub_media_house/', address: 'Jaipur, Rajasthan, India', serviceArea: 'Working Across India' },
      seo_defaults: { siteTitle: 'UB Media House — Creative Digital Agency | Turning Businesses into Brands', metaDescription: 'UB Media House is a Jaipur-based creative digital & performance marketing agency working across India.' },
      homepage_content: {
        heroHeadline: "WE DON'T JUST CREATE CONTENT.\nWE BUILD BRANDS THAT MOVE.",
        brandStatement: 'Strategy. Creativity. Execution. Growth.',
        verifiedStats: [
          { label: 'Years of Hustle', value: '4+' },
          { label: 'Published Instagram Works', value: '64+' },
          { label: 'Service Footprint', value: 'Pan-India' },
        ],
      },
      team_members: [
        { name: 'Founding Creative Direction', role: 'Strategy & Brand Leadership', bio: 'Leading creative direction, brand positioning, and pan-India client partnerships from Jaipur.' },
        { name: 'Production & Cinematography Unit', role: 'Video, Gimbal & On-Ground Coverage', bio: 'Executing commercial shoots, automotive BTS, and multi-city event coverage across India.' },
        { name: 'Performance & Social Growth Unit', role: 'Paid Media & Channel Management', bio: 'Turning creative assets into measurable audience growth and conversion pipelines.' },
      ],
    },
  };
}

let store = createInitialStore();

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders });
  res.end(JSON.stringify(data));
}

function serveFile(res, filePath, status = 200) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(status, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    return res.end(content);
  });
}

function getAuthUser(req) {
  const cookies = parseCookies(req);
  const decoded = verifyToken(cookies[COOKIE_NAME]);
  if (!decoded) return null;
  return store.adminUsers.find((u) => u.id === decoded.sub && u.isActive) || null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  const method = req.method;

  try {
    // Static assets
    if (pathname.startsWith('/assets/') || pathname.startsWith('/uploads/')) {
      const target = path.resolve(PUBLIC_DIR, `.${pathname}`);
      if (!target.startsWith(PUBLIC_DIR)) return sendJson(res, 403, { error: 'Forbidden' });
      return serveFile(res, target);
    }

    // SEO
    if (pathname === '/robots.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end('User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: http://localhost:3000/sitemap.xml\n');
    }
    if (pathname === '/sitemap.xml') {
      const urls = ['/', '/about', '/services', '/work', '/process', '/contact', ...store.projects.filter((p) => p.isPublished).map((p) => `/work/${p.slug}`)];
      res.writeHead(200, { 'Content-Type': 'application/xml' });
      return res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>http://localhost:${PORT}${u}</loc></url>`).join('')}</urlset>`);
    }

    // API routes
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, { status: 'ok', mode: 'sandbox-verification' });
    }

    if (pathname === '/api/projects' && method === 'GET') {
      let list = store.projects.filter((p) => p.isPublished);
      if (url.searchParams.get('featured') === 'true') list = list.filter((p) => p.isFeatured);
      return sendJson(res, 200, { projects: list });
    }

    if (pathname.startsWith('/api/projects/') && method === 'GET') {
      const slug = pathname.replace('/api/projects/', '');
      const project = store.projects.find((p) => p.slug === slug && p.isPublished);
      if (!project) return sendJson(res, 404, { error: 'Project not found' });
      const related = store.projects.filter((p) => p.isPublished && p.id !== project.id).slice(0, 2);
      return sendJson(res, 200, { project, related });
    }

    if (pathname === '/api/categories' && method === 'GET') {
      return sendJson(res, 200, { categories: store.categories });
    }

    if (pathname === '/api/services' && method === 'GET') {
      return sendJson(res, 200, { services: store.services.filter((s) => s.isPublished) });
    }

    if (pathname === '/api/testimonials' && method === 'GET') {
      return sendJson(res, 200, { testimonials: store.testimonials.filter((t) => t.isPublished) });
    }

    if (pathname === '/api/settings' && method === 'GET') {
      return sendJson(res, 200, { settings: store.settings });
    }

    if (pathname === '/api/inquiries' && method === 'POST') {
      const body = await readJsonBody(req);
      if (!body.name || !body.businessName || !body.email || !body.phone || !body.projectDetails || body.projectDetails.length < 10) {
        return sendJson(res, 400, { error: 'Validation failed. Please complete all required fields.' });
      }
      const inq = { id: crypto.randomUUID(), ...body, status: 'new', internalNotes: '', createdAt: new Date().toISOString() };
      store.inquiries.unshift(inq);
      return sendJson(res, 201, { message: 'Your inquiry has been received. Our Jaipur team will review your brief and respond shortly.', inquiryId: inq.id });
    }

    // Auth
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await readJsonBody(req);
      const user = store.adminUsers.find((u) => u.email === body.email);
      if (!user || !verifyPassword(body.password || '', user.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid email or password' });
      }
      const token = signToken({ sub: user.id, role: user.role });
      return sendJson(
        res,
        200,
        { user: { id: user.id, name: user.name, email: user.email, role: user.role } },
        { 'Set-Cookie': `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/` }
      );
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; Max-Age=0; Path=/` });
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Authentication required' });
      return sendJson(res, 200, { user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    }

    // Protected Admin APIs
    if (pathname.startsWith('/api/admin/')) {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Authentication required' });

      if (pathname === '/api/admin/dashboard' && method === 'GET') {
        return sendJson(res, 200, {
          stats: {
            totalInquiries: store.inquiries.length,
            newInquiries: store.inquiries.filter((i) => i.status === 'new').length,
            totalProjects: store.projects.length,
            publishedProjects: store.projects.filter((p) => p.isPublished).length,
            totalServices: store.services.length,
            totalTestimonials: store.testimonials.length,
          },
        });
      }

      if (pathname === '/api/admin/projects' && method === 'GET') return sendJson(res, 200, { projects: store.projects });
      if (pathname === '/api/admin/projects' && method === 'POST') {
        const body = await readJsonBody(req);
        const cat = store.categories.find((c) => c.id === body.categoryId) || store.categories[0];
        const proj = { id: crypto.randomUUID(), ...body, category: cat };
        store.projects.push(proj);
        return sendJson(res, 201, { project: proj });
      }
      if (pathname.startsWith('/api/admin/projects/') && method === 'PUT') {
        const id = pathname.replace('/api/admin/projects/', '');
        const idx = store.projects.findIndex((p) => p.id === id);
        if (idx === -1) return sendJson(res, 404, { error: 'Not found' });
        const body = await readJsonBody(req);
        const cat = store.categories.find((c) => c.id === body.categoryId) || store.projects[idx].category;
        store.projects[idx] = { ...store.projects[idx], ...body, category: cat };
        return sendJson(res, 200, { project: store.projects[idx] });
      }
      if (pathname.startsWith('/api/admin/projects/') && method === 'DELETE') {
        const id = pathname.replace('/api/admin/projects/', '');
        store.projects = store.projects.filter((p) => p.id !== id);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/admin/services' && method === 'GET') return sendJson(res, 200, { services: store.services });
      if (pathname === '/api/admin/services' && method === 'POST') {
        const body = await readJsonBody(req);
        const svc = { id: crypto.randomUUID(), isPublished: true, ...body };
        store.services.push(svc);
        return sendJson(res, 201, { service: svc });
      }
      if (pathname.startsWith('/api/admin/services/') && method === 'PUT') {
        const id = pathname.replace('/api/admin/services/', '');
        const idx = store.services.findIndex((s) => s.id === id);
        if (idx === -1) return sendJson(res, 404, { error: 'Not found' });
        const body = await readJsonBody(req);
        store.services[idx] = { ...store.services[idx], ...body };
        return sendJson(res, 200, { service: store.services[idx] });
      }
      if (pathname.startsWith('/api/admin/services/') && method === 'DELETE') {
        const id = pathname.replace('/api/admin/services/', '');
        store.services = store.services.filter((s) => s.id !== id);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/admin/inquiries' && method === 'GET') {
        let list = store.inquiries;
        const st = url.searchParams.get('status');
        const q = (url.searchParams.get('search') || '').toLowerCase();
        if (st && st !== 'all') list = list.filter((i) => i.status === st);
        if (q) list = list.filter((i) => `${i.name} ${i.businessName} ${i.email}`.toLowerCase().includes(q));
        return sendJson(res, 200, { inquiries: list });
      }
      if (pathname.startsWith('/api/admin/inquiries/') && method === 'PATCH') {
        const id = pathname.replace('/api/admin/inquiries/', '');
        const idx = store.inquiries.findIndex((i) => i.id === id);
        if (idx === -1) return sendJson(res, 404, { error: 'Not found' });
        const body = await readJsonBody(req);
        store.inquiries[idx] = { ...store.inquiries[idx], ...body };
        return sendJson(res, 200, { inquiry: store.inquiries[idx] });
      }

      if (pathname === '/api/admin/testimonials' && method === 'GET') return sendJson(res, 200, { testimonials: store.testimonials });
      if (pathname === '/api/admin/testimonials' && method === 'POST') {
        const body = await readJsonBody(req);
        const t = { id: crypto.randomUUID(), ...body };
        store.testimonials.push(t);
        return sendJson(res, 201, { testimonial: t });
      }
      if (pathname.startsWith('/api/admin/testimonials/') && method === 'DELETE') {
        const id = pathname.replace('/api/admin/testimonials/', '');
        store.testimonials = store.testimonials.filter((t) => t.id !== id);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname.startsWith('/api/admin/settings/') && method === 'PUT') {
        const key = pathname.replace('/api/admin/settings/', '');
        const body = await readJsonBody(req);
        store.settings[key] = body.value;
        return sendJson(res, 200, { setting: { key, value: body.value } });
      }
    }

    // HTML Page Routes
    if (pathname === '/') return serveFile(res, path.join(PUBLIC_DIR, 'index.html'));
    if (pathname === '/about') return serveFile(res, path.join(PAGES_DIR, 'about.html'));
    if (pathname === '/services') return serveFile(res, path.join(PAGES_DIR, 'services.html'));
    if (pathname === '/work') return serveFile(res, path.join(PAGES_DIR, 'work.html'));
    if (pathname.startsWith('/work/')) return serveFile(res, path.join(PAGES_DIR, 'project.html'));
    if (pathname === '/process') return serveFile(res, path.join(PAGES_DIR, 'process.html'));
    if (pathname === '/contact') return serveFile(res, path.join(PAGES_DIR, 'contact.html'));
    if (pathname === '/admin/login') return serveFile(res, path.join(PAGES_DIR, 'admin-login.html'));
    if (pathname === '/admin') {
      if (!getAuthUser(req)) {
        res.writeHead(302, { Location: '/admin/login' });
        return res.end();
      }
      return serveFile(res, path.join(PAGES_DIR, 'admin.html'));
    }

    return serveFile(res, path.join(PAGES_DIR, '404.html'), 404);
  } catch (err) {
    return sendJson(res, 500, { error: err.message });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Sandbox verification server listening on http://localhost:${PORT}`);
  });
}

module.exports = { server };
