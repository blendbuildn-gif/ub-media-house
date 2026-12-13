const { Sequelize } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = dbConfig.url
  ? new Sequelize(dbConfig.url, dbConfig)
  : new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, dbConfig);

const AdminUser = require('./AdminUser')(sequelize);
const ProjectCategory = require('./ProjectCategory')(sequelize);
const Project = require('./Project')(sequelize);
const Service = require('./Service')(sequelize);
const Inquiry = require('./Inquiry')(sequelize);
const Testimonial = require('./Testimonial')(sequelize);
const SiteSetting = require('./SiteSetting')(sequelize);
const MediaAsset = require('./MediaAsset')(sequelize);

// Associations
ProjectCategory.hasMany(Project, { foreignKey: 'categoryId', as: 'projects', onDelete: 'RESTRICT' });
Project.belongsTo(ProjectCategory, { foreignKey: 'categoryId', as: 'category' });

AdminUser.hasMany(MediaAsset, { foreignKey: 'uploadedBy', as: 'mediaAssets', onDelete: 'SET NULL' });
MediaAsset.belongsTo(AdminUser, { foreignKey: 'uploadedBy', as: 'uploader' });

AdminUser.hasMany(SiteSetting, { foreignKey: 'updatedBy', as: 'updatedSettings', onDelete: 'SET NULL' });
SiteSetting.belongsTo(AdminUser, { foreignKey: 'updatedBy', as: 'updater' });

module.exports = {
  sequelize,
  Sequelize,
  AdminUser,
  ProjectCategory,
  Project,
  Service,
  Inquiry,
  Testimonial,
  SiteSetting,
  MediaAsset,
};
