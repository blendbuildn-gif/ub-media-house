'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('admin_users', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      role: { type: Sequelize.ENUM('super_admin', 'editor'), defaultValue: 'super_admin', allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      last_login_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('project_categories', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      name: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      slug: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      sort_order: { type: Sequelize.INTEGER, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('projects', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      title: { type: Sequelize.STRING(180), allowNull: false },
      slug: { type: Sequelize.STRING(200), allowNull: false, unique: true },
      client_name: { type: Sequelize.STRING(150), allowNull: false },
      category_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'project_categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      summary: { type: Sequelize.STRING(400), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      creative_approach: { type: Sequelize.TEXT, allowNull: true },
      services_delivered: { type: Sequelize.JSONB, defaultValue: [] },
      cover_media_url: { type: Sequelize.STRING(500), allowNull: false },
      gallery_media: { type: Sequelize.JSONB, defaultValue: [] },
      video_url: { type: Sequelize.STRING(500), allowNull: true },
      year: { type: Sequelize.STRING(10), allowNull: true },
      location: { type: Sequelize.STRING(120), allowNull: true },
      is_featured: { type: Sequelize.BOOLEAN, defaultValue: false },
      is_published: { type: Sequelize.BOOLEAN, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('services', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      number_label: { type: Sequelize.STRING(10), allowNull: false },
      title: { type: Sequelize.STRING(150), allowNull: false },
      slug: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      tagline: { type: Sequelize.STRING(280), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      deliverables: { type: Sequelize.JSONB, defaultValue: [] },
      business_benefits: { type: Sequelize.JSONB, defaultValue: [] },
      reference_project_slug: { type: Sequelize.STRING(200), allowNull: true },
      visual_theme: { type: Sequelize.STRING(40), defaultValue: 'editorial' },
      is_published: { type: Sequelize.BOOLEAN, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('inquiries', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      business_name: { type: Sequelize.STRING(160), allowNull: false },
      email: { type: Sequelize.STRING(180), allowNull: false },
      phone: { type: Sequelize.STRING(40), allowNull: false },
      service_interested: { type: Sequelize.STRING(160), allowNull: false },
      estimated_budget: { type: Sequelize.STRING(100), allowNull: true },
      project_details: { type: Sequelize.TEXT, allowNull: false },
      status: {
        type: Sequelize.ENUM('new', 'in_review', 'contacted', 'proposal_sent', 'closed'),
        defaultValue: 'new',
        allowNull: false,
      },
      internal_notes: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('testimonials', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      client_name: { type: Sequelize.STRING(120), allowNull: false },
      client_role: { type: Sequelize.STRING(140), allowNull: true },
      company_name: { type: Sequelize.STRING(140), allowNull: false },
      quote: { type: Sequelize.TEXT, allowNull: false },
      source_label: { type: Sequelize.STRING(120), allowNull: true },
      is_published: { type: Sequelize.BOOLEAN, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('site_settings', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      key: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      value: { type: Sequelize.JSONB, allowNull: false },
      group_name: { type: Sequelize.STRING(60), defaultValue: 'general' },
      updated_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'admin_users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('media_assets', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      filename: { type: Sequelize.STRING(255), allowNull: false },
      original_name: { type: Sequelize.STRING(255), allowNull: false },
      mime_type: { type: Sequelize.STRING(120), allowNull: false },
      size_bytes: { type: Sequelize.INTEGER, allowNull: false },
      url: { type: Sequelize.STRING(500), allowNull: false },
      alt_text: { type: Sequelize.STRING(255), allowNull: true },
      uploaded_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'admin_users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.addIndex('projects', ['category_id']);
    await queryInterface.addIndex('projects', ['is_published', 'is_featured']);
    await queryInterface.addIndex('services', ['is_published', 'sort_order']);
    await queryInterface.addIndex('inquiries', ['status']);
    await queryInterface.addIndex('inquiries', ['created_at']);
    await queryInterface.addIndex('testimonials', ['is_published', 'sort_order']);
    await queryInterface.addIndex('site_settings', ['group_name']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('media_assets');
    await queryInterface.dropTable('site_settings');
    await queryInterface.dropTable('testimonials');
    await queryInterface.dropTable('inquiries');
    await queryInterface.dropTable('services');
    await queryInterface.dropTable('projects');
    await queryInterface.dropTable('project_categories');
    await queryInterface.dropTable('admin_users');
  },
};
