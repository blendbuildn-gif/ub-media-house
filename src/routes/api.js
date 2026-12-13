const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const publicController = require('../controllers/publicController');
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const {
  loginValidation,
  inquiryValidation,
  projectValidation,
  serviceValidation,
  testimonialValidation,
} = require('../validators/schemas');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many inquiries submitted from this IP. Please try again shortly.' },
});

// Health check
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ub-media-house', timestamp: new Date().toISOString() });
});

// Public APIs
router.get('/projects', publicController.getProjects);
router.get('/projects/:slug', publicController.getProjectBySlug);
router.get('/categories', publicController.getCategories);
router.get('/services', publicController.getServices);
router.get('/testimonials', publicController.getTestimonials);
router.get('/settings', publicController.getPublicSettings);
router.post('/inquiries', inquiryLimiter, inquiryValidation, publicController.createInquiry);

// Auth APIs
router.post('/auth/login', loginLimiter, loginValidation, authController.login);
router.post('/auth/logout', authController.logout);
router.get('/auth/me', requireAuth, authController.me);

// Protected Admin APIs
router.use('/admin', requireAuth, requireRole('super_admin', 'editor'));

router.get('/admin/dashboard', adminController.getDashboardStats);

router.get('/admin/projects', adminController.listAllProjects);
router.post('/admin/projects', projectValidation, adminController.createProject);
router.put('/admin/projects/:id', projectValidation, adminController.updateProject);
router.delete('/admin/projects/:id', adminController.deleteProject);

router.post('/admin/categories', adminController.createCategory);

router.get('/admin/services', adminController.listAllServices);
router.post('/admin/services', serviceValidation, adminController.createService);
router.put('/admin/services/:id', serviceValidation, adminController.updateService);
router.delete('/admin/services/:id', adminController.deleteService);

router.get('/admin/inquiries', adminController.listInquiries);
router.patch('/admin/inquiries/:id', adminController.updateInquiry);

router.get('/admin/testimonials', adminController.listAllTestimonials);
router.post('/admin/testimonials', testimonialValidation, adminController.createTestimonial);
router.put('/admin/testimonials/:id', testimonialValidation, adminController.updateTestimonial);
router.delete('/admin/testimonials/:id', adminController.deleteTestimonial);

router.put('/admin/settings/:key', adminController.updateSetting);

router.get('/admin/media', adminController.listMedia);
router.post('/admin/media/upload', upload.single('file'), adminController.uploadMedia);

module.exports = router;
