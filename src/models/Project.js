const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Project = sequelize.define(
    'Project',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING(180),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(200),
        allowNull: false,
        unique: true,
      },
      clientName: {
        type: DataTypes.STRING(150),
        allowNull: false,
        field: 'client_name',
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'category_id',
      },
      summary: {
        type: DataTypes.STRING(400),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      creativeApproach: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'creative_approach',
      },
      servicesDelivered: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'services_delivered',
      },
      coverMediaUrl: {
        type: DataTypes.STRING(500),
        allowNull: false,
        field: 'cover_media_url',
      },
      galleryMedia: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'gallery_media',
      },
      videoUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'video_url',
      },
      year: {
        type: DataTypes.STRING(10),
        allowNull: true,
      },
      location: {
        type: DataTypes.STRING(120),
        allowNull: true,
      },
      isFeatured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_featured',
      },
      isPublished: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_published',
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'sort_order',
      },
    },
    {
      tableName: 'projects',
      indexes: [
        { unique: true, fields: ['slug'] },
        { fields: ['category_id'] },
        { fields: ['is_published', 'is_featured'] },
      ],
    }
  );

  return Project;
};
