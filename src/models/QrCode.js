const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const QrCode = sequelize.define('QrCode', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  type: {
    type: DataTypes.STRING(30),
    allowNull: false,
    defaultValue: 'url',
  },
  source_value: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  image_path: {
    type: DataTypes.STRING(255),
    allowNull: true,
  }
}, {
  tableName: 'qr_codes',
  timestamps: true,
  updatedAt: false,
  underscored: true,
});

module.exports = QrCode;
