const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReservedSlug = sequelize.define('ReservedSlug', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  slug: {
    type: DataTypes.STRING(80),
    allowNull: false,
    unique: true,
  },
  type: {
    type: DataTypes.STRING(30),
    allowNull: false,
    defaultValue: 'system',
  },
  note: {
    type: DataTypes.STRING(255),
    allowNull: true,
  }
}, {
  tableName: 'reserved_slugs',
  timestamps: true,
  updatedAt: false,
  underscored: true,
});

module.exports = ReservedSlug;
