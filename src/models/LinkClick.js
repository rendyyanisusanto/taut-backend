const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LinkClick = sequelize.define('LinkClick', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  link_id: {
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
  country: {
    type: DataTypes.STRING(80),
    allowNull: true,
  },
  city: {
    type: DataTypes.STRING(80),
    allowNull: true,
  },
  clicked_at: {
    type: DataTypes.DATE,
    allowNull: false,
  }
}, {
  tableName: 'link_clicks',
  timestamps: false,
  underscored: true,
});

module.exports = LinkClick;
