const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserTheme = sequelize.define('UserTheme', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  theme_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  source: {
    type: DataTypes.STRING(30),
    allowNull: false,
    defaultValue: 'free',
  },
  owned_at: {
    type: DataTypes.DATE,
    allowNull: false,
  }
}, {
  tableName: 'user_themes',
  timestamps: true,
  updatedAt: false,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'theme_id']
    }
  ]
});

module.exports = UserTheme;
