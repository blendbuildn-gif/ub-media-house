const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SiteSetting = sequelize.define(
    'SiteSetting',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      key: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
      },
      value: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      groupName: {
        type: DataTypes.STRING(60),
        defaultValue: 'general',
        field: 'group_name',
      },
      updatedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'updated_by',
      },
    },
    {
      tableName: 'site_settings',
      indexes: [
        { unique: true, fields: ['key'] },
        { fields: ['group_name'] },
      ],
    }
  );

  return SiteSetting;
};
