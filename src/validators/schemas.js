const { body, validationResult } = require('express-validator');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
}

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isString().isLength({ min: 6 }).withMessage('Password is required'),
  handleValidation,
];

const inquiryValidation = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name is required (2-120 chars)'),
  body('businessName').trim().isLength({ min: 1, max: 160 }).withMessage('Business name is required'),
  body('email').trim().isEmail().withMessage('Valid email address is required').normalizeEmail(),
  body('phone').trim().isLength({ min: 7, max: 40 }).withMessage('Valid phone number is required'),
  body('serviceInterested').trim().isLength({ min: 2, max: 160 }).withMessage('Please select a service'),
  body('estimatedBudget').optional({ nullable: true }).trim().isLength({ max: 100 }),
  body('projectDetails').trim().isLength({ min: 10, max: 4000 }).withMessage('Please share at least 10 characters about your project'),
  handleValidation,
];

const projectValidation = [
  body('title').trim().isLength({ min: 2, max: 180 }).withMessage('Project title is required'),
  body('slug').trim().matches(/^[a-z0-9-]+$/).withMessage('Slug must contain lowercase letters, numbers, and hyphens only'),
  body('clientName').trim().isLength({ min: 1, max: 150 }).withMessage('Client name is required'),
  body('categoryId').isUUID().withMessage('Valid categoryId is required'),
  body('summary').trim().isLength({ min: 5, max: 400 }).withMessage('Summary is required'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description is required'),
  body('coverMediaUrl').trim().isLength({ min: 1, max: 500 }).withMessage('Cover media URL is required'),
  handleValidation,
];

const serviceValidation = [
  body('numberLabel').trim().isLength({ min: 1, max: 10 }).withMessage('Number label is required'),
  body('title').trim().isLength({ min: 2, max: 150 }).withMessage('Service title is required'),
  body('slug').trim().matches(/^[a-z0-9-]+$/).withMessage('Slug must be lowercase alphanumeric with hyphens'),
  body('tagline').trim().isLength({ min: 5, max: 280 }).withMessage('Tagline is required'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description is required'),
  handleValidation,
];

const testimonialValidation = [
  body('clientName').trim().isLength({ min: 2, max: 120 }).withMessage('Client name is required'),
  body('companyName').trim().isLength({ min: 1, max: 140 }).withMessage('Company name is required'),
  body('quote').trim().isLength({ min: 10, max: 2000 }).withMessage('Quote is required'),
  handleValidation,
];

module.exports = {
  loginValidation,
  inquiryValidation,
  projectValidation,
  serviceValidation,
  testimonialValidation,
};
