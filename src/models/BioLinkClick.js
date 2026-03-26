const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BioLinkClick = sequelize.define('BioLinkClick', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  bio_link_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  referer: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  user_agent: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  device_type: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  browser: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  os: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  ip_hash: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  clicked_at: {
    type: DataTypes.DATE,
    allowNull: false,
  }
}, {
  tableName: 'bio_link_clicks',
  timestamps: false,
  underscored: true,
});

module.exports = BioLinkClick;
