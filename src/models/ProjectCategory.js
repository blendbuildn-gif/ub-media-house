const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProjectCategory = sequelize.define(
    'ProjectCategory',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      slug: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'sort_order',
      },
    },
    {
      tableName: 'project_categories',
      indexes: [{ unique: true, fields: ['slug'] }],
    }
  );

  return ProjectCategory;
};
