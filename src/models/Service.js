const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Service = sequelize.define(
    'Service',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      numberLabel: {
        type: DataTypes.STRING(10),
        allowNull: false,
        field: 'number_label',
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(160),
        allowNull: false,
        unique: true,
      },
      tagline: {
        type: DataTypes.STRING(280),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      deliverables: {
        type: DataTypes.JSONB,
        defaultValue: [],
      },
      businessBenefits: {
        type: DataTypes.JSONB,
        defaultValue: [],
        field: 'business_benefits',
      },
      referenceProjectSlug: {
        type: DataTypes.STRING(200),
        allowNull: true,
        field: 'reference_project_slug',
      },
      visualTheme: {
        type: DataTypes.STRING(40),
        defaultValue: 'editorial',
        field: 'visual_theme',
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
      tableName: 'services',
      indexes: [
        { unique: true, fields: ['slug'] },
        { fields: ['is_published', 'sort_order'] },
      ],
    }
  );

  return Service;
};
