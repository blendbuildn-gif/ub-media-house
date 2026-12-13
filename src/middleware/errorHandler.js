const env = require('../config/env');

function notFoundHandler(req, res) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  return res.status(404).sendFile('404.html', { root: require('path').resolve(__dirname, '../../public/pages') });
}

function errorHandler(err, req, res, _next) {
  console.error('[Server Error]', err.message);
  if (!env.isProd) {
    console.error(err.stack);
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'A record with that unique value already exists.' });
  }
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: err.errors.map((e) => e.message).join(', ') });
  }

  const status = err.statusCode || 500;
  return res.status(status).json({
    error: status === 500 && env.isProd ? 'Internal server error' : err.message || 'Internal server error',
  });
}

module.exports = { notFoundHandler, errorHandler };
