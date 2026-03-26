const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ThemeSettingDefinition = sequelize.define('ThemeSettingDefinition', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  theme_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  field_key: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  field_label: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  field_type: {
    type: DataTypes.STRING(30),
    allowNull: false,
  },
  default_value: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  options_json: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  is_required: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  }
}, {
  tableName: 'theme_setting_definitions',
  timestamps: true,
  underscored: true,
});

module.exports = ThemeSettingDefinition;
