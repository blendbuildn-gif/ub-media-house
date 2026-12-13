const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');

const env = require('./config/env');
const apiRoutes = require('./routes/api');
const seoRoutes = require('./routes/seo');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const PAGES_DIR = path.join(PUBLIC_DIR, 'pages');

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://cdnjs.cloudflare.com', 'https://unpkg.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        mediaSrc: ["'self'", 'blob:'],
        connectSrc: ["'self'"],
      },
    },
  })
);

app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static assets with sensible caching
app.use(
  '/assets',
  express.static(path.join(PUBLIC_DIR, 'assets'), {
    maxAge: env.isProd ? '7d' : '0',
    etag: true,
  })
);
app.use('/uploads', express.static(path.join(PUBLIC_DIR, 'uploads'), { maxAge: '7d' }));

// SEO routes
app.use('/', seoRoutes);

// API routes
app.use('/api', apiRoutes);

// Server-side guard for /admin page
function guardAdminPage(req, res, next) {
  const token = req.cookies?.[env.cookieName];
  if (!token) {
    return res.redirect('/admin/login');
  }
  try {
    jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return res.redirect('/admin/login');
  }
}

// Clean page routes
app.get('/', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
app.get('/about', (_req, res) => res.sendFile(path.join(PAGES_DIR, 'about.html')));
app.get('/services', (_req, res) => res.sendFile(path.join(PAGES_DIR, 'services.html')));
app.get('/work', (_req, res) => res.sendFile(path.join(PAGES_DIR, 'work.html')));
app.get('/work/:slug', (_req, res) => res.sendFile(path.join(PAGES_DIR, 'project.html')));
app.get('/process', (_req, res) => res.sendFile(path.join(PAGES_DIR, 'process.html')));
app.get('/contact', (_req, res) => res.sendFile(path.join(PAGES_DIR, 'contact.html')));
app.get('/admin/login', (_req, res) => res.sendFile(path.join(PAGES_DIR, 'admin-login.html')));
app.get('/admin', guardAdminPage, (_req, res) => res.sendFile(path.join(PAGES_DIR, 'admin.html')));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
