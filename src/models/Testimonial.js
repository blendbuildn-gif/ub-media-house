const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Testimonial = sequelize.define(
    'Testimonial',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      clientName: {
        type: DataTypes.STRING(120),
        allowNull: false,
        field: 'client_name',
      },
      clientRole: {
        type: DataTypes.STRING(140),
        allowNull: true,
        field: 'client_role',
      },
      companyName: {
        type: DataTypes.STRING(140),
        allowNull: false,
        field: 'company_name',
      },
      quote: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      sourceLabel: {
        type: DataTypes.STRING(120),
        allowNull: true,
        field: 'source_label',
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
      tableName: 'testimonials',
      indexes: [{ fields: ['is_published', 'sort_order'] }],
    }
  );

  return Testimonial;
};
