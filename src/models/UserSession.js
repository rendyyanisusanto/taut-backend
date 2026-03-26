const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserSession = sequelize.define('UserSession', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  refresh_token: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  ip_address: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  user_agent: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  expired_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  revoked_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  last_used_at: {
    type: DataTypes.DATE,
    allowNull: true,
  }
}, {
  tableName: 'user_sessions',
  timestamps: true,
  updatedAt: false,
  underscored: true,
});

module.exports = UserSession;
