const {
  Project,
  ProjectCategory,
  Service,
  Testimonial,
  SiteSetting,
  Inquiry,
} = require('../models');

async function getProjects(req, res, next) {
  try {
    const { category, featured } = req.query;
    const where = { isPublished: true };
    if (featured === 'true') where.isFeatured = true;

    const include = [
      {
        model: ProjectCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
        ...(category && category !== 'all' ? { where: { slug: category } } : {}),
      },
    ];

    const projects = await Project.findAll({
      where,
      include,
      order: [
        ['sortOrder', 'ASC'],
        ['createdAt', 'DESC'],
      ],
    });

    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

async function getProjectBySlug(req, res, next) {
  try {
    const project = await Project.findOne({
      where: { slug: req.params.slug, isPublished: true },
      include: [{ model: ProjectCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const related = await Project.findAll({
      where: { isPublished: true },
      include: [{ model: ProjectCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
      order: [['sortOrder', 'ASC']],
      limit: 3,
    });

    return res.json({
      project,
      related: related.filter((p) => p.id !== project.id).slice(0, 2),
    });
  } catch (err) {
    return next(err);
  }
}

async function getCategories(_req, res, next) {
  try {
    const categories = await ProjectCategory.findAll({
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
    });
    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
}

async function getServices(_req, res, next) {
  try {
    const services = await Service.findAll({
      where: { isPublished: true },
      order: [['sortOrder', 'ASC'], ['numberLabel', 'ASC']],
    });
    return res.json({ services });
  } catch (err) {
    return next(err);
  }
}

async function getTestimonials(_req, res, next) {
  try {
    const testimonials = await Testimonial.findAll({
      where: { isPublished: true },
      order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']],
    });
    return res.json({ testimonials });
  } catch (err) {
    return next(err);
  }
}

async function getPublicSettings(_req, res, next) {
  try {
    const rows = await SiteSetting.findAll();
    const settings = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

async function createInquiry(req, res, next) {
  try {
    const {
      name,
      businessName,
      email,
      phone,
      serviceInterested,
      estimatedBudget,
      projectDetails,
    } = req.body;

    const inquiry = await Inquiry.create({
      name,
      businessName,
      email,
      phone,
      serviceInterested,
      estimatedBudget: estimatedBudget || null,
      projectDetails,
      status: 'new',
    });

    return res.status(201).json({
      message: 'Your inquiry has been received. Our Jaipur team will review your brief and respond shortly.',
      inquiryId: inquiry.id,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProjects,
  getProjectBySlug,
  getCategories,
  getServices,
  getTestimonials,
  getPublicSettings,
  createInquiry,
};
