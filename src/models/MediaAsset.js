const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MediaAsset = sequelize.define(
    'MediaAsset',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      filename: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      originalName: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'original_name',
      },
      mimeType: {
        type: DataTypes.STRING(120),
        allowNull: false,
        field: 'mime_type',
      },
      sizeBytes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'size_bytes',
      },
      url: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
      altText: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'alt_text',
      },
      uploadedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'uploaded_by',
      },
    },
    {
      tableName: 'media_assets',
      indexes: [{ fields: ['uploaded_by'] }, { fields: ['created_at'] }],
    }
  );

  return MediaAsset;
};
