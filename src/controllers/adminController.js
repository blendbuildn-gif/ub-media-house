const { Op } = require('sequelize');
const {
  Project,
  ProjectCategory,
  Service,
  Inquiry,
  Testimonial,
  SiteSetting,
  MediaAsset,
} = require('../models');

async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalInquiries,
      newInquiries,
      totalProjects,
      publishedProjects,
      totalServices,
      totalTestimonials,
    ] = await Promise.all([
      Inquiry.count(),
      Inquiry.count({ where: { status: 'new' } }),
      Project.count(),
      Project.count({ where: { isPublished: true } }),
      Service.count(),
      Testimonial.count(),
    ]);

    return res.json({
      stats: {
        totalInquiries,
        newInquiries,
        totalProjects,
        publishedProjects,
        totalServices,
        totalTestimonials,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// Projects CRUD
async function listAllProjects(_req, res, next) {
  try {
    const projects = await Project.findAll({
      include: [{ model: ProjectCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
      order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']],
    });
    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
}

async function createProject(req, res, next) {
  try {
    const project = await Project.create(req.body);
    return res.status(201).json({ project });
  } catch (err) {
    return next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    await project.update(req.body);
    return res.json({ project });
  } catch (err) {
    return next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    await project.destroy();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

// Categories CRUD
async function createCategory(req, res, next) {
  try {
    const category = await ProjectCategory.create(req.body);
    return res.status(201).json({ category });
  } catch (err) {
    return next(err);
  }
}

// Services CRUD
async function listAllServices(_req, res, next) {
  try {
    const services = await Service.findAll({ order: [['sortOrder', 'ASC'], ['numberLabel', 'ASC']] });
    return res.json({ services });
  } catch (err) {
    return next(err);
  }
}

async function createService(req, res, next) {
  try {
    const service = await Service.create(req.body);
    return res.status(201).json({ service });
  } catch (err) {
    return next(err);
  }
}

async function updateService(req, res, next) {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    await service.update(req.body);
    return res.json({ service });
  } catch (err) {
    return next(err);
  }
}

async function deleteService(req, res, next) {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    await service.destroy();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

// Inquiries management
async function listInquiries(req, res, next) {
  try {
    const { status, search } = req.query;
    const where = {};
    if (status && status !== 'all') where.status = status;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { businessName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { serviceInterested: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const inquiries = await Inquiry.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });
    return res.json({ inquiries });
  } catch (err) {
    return next(err);
  }
}

async function updateInquiry(req, res, next) {
  try {
    const inquiry = await Inquiry.findByPk(req.params.id);
    if (!inquiry) return res.status(404).json({ error: 'Inquiry not found' });
    const { status, internalNotes } = req.body;
    await inquiry.update({
      ...(status ? { status } : {}),
      ...(internalNotes !== undefined ? { internalNotes } : {}),
    });
    return res.json({ inquiry });
  } catch (err) {
    return next(err);
  }
}

// Testimonials CRUD
async function listAllTestimonials(_req, res, next) {
  try {
    const testimonials = await Testimonial.findAll({ order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']] });
    return res.json({ testimonials });
  } catch (err) {
    return next(err);
  }
}

async function createTestimonial(req, res, next) {
  try {
    const testimonial = await Testimonial.create(req.body);
    return res.status(201).json({ testimonial });
  } catch (err) {
    return next(err);
  }
}

async function updateTestimonial(req, res, next) {
  try {
    const testimonial = await Testimonial.findByPk(req.params.id);
    if (!testimonial) return res.status(404).json({ error: 'Testimonial not found' });
    await testimonial.update(req.body);
    return res.json({ testimonial });
  } catch (err) {
    return next(err);
  }
}

async function deleteTestimonial(req, res, next) {
  try {
    const testimonial = await Testimonial.findByPk(req.params.id);
    if (!testimonial) return res.status(404).json({ error: 'Testimonial not found' });
    await testimonial.destroy();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

// Settings management
async function updateSetting(req, res, next) {
  try {
    const { key } = req.params;
    const { value, groupName } = req.body;
    const [setting, created] = await SiteSetting.findOrCreate({
      where: { key },
      defaults: { key, value, groupName: groupName || 'general', updatedBy: req.adminUser.id },
    });
    if (!created) {
      await setting.update({ value, updatedBy: req.adminUser.id });
    }
    return res.json({ setting });
  } catch (err) {
    return next(err);
  }
}

// Media upload
async function uploadMedia(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const asset = await MediaAsset.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      url: `/uploads/${req.file.filename}`,
      altText: req.body.altText || req.file.originalname,
      uploadedBy: req.adminUser.id,
    });
    return res.status(201).json({ asset });
  } catch (err) {
    return next(err);
  }
}

async function listMedia(_req, res, next) {
  try {
    const assets = await MediaAsset.findAll({ order: [['createdAt', 'DESC']], limit: 100 });
    return res.json({ assets });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardStats,
  listAllProjects,
  createProject,
  updateProject,
  deleteProject,
  createCategory,
  listAllServices,
  createService,
  updateService,
  deleteService,
  listInquiries,
  updateInquiry,
  listAllTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  updateSetting,
  uploadMedia,
  listMedia,
};
