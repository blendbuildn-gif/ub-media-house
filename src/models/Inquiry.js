const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Inquiry = sequelize.define(
    'Inquiry',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      businessName: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: 'business_name',
      },
      email: {
        type: DataTypes.STRING(180),
        allowNull: false,
        validate: { isEmail: true },
      },
      phone: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      serviceInterested: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: 'service_interested',
      },
      estimatedBudget: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'estimated_budget',
      },
      projectDetails: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'project_details',
      },
      status: {
        type: DataTypes.ENUM('new', 'in_review', 'contacted', 'proposal_sent', 'closed'),
        defaultValue: 'new',
        allowNull: false,
      },
      internalNotes: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'internal_notes',
      },
    },
    {
      tableName: 'inquiries',
      indexes: [
        { fields: ['status'] },
        { fields: ['created_at'] },
      ],
    }
  );

  return Inquiry;
};
