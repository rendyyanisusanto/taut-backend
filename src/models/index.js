const sequelize = require('../config/database');

const User = require('./User');
const EmailVerification = require('./EmailVerification');
const PasswordReset = require('./PasswordReset');
const UserSession = require('./UserSession');
const Link = require('./Link');
const LinkClick = require('./LinkClick');
const BioPage = require('./BioPage');
const BioLink = require('./BioLink');
const BioLinkClick = require('./BioLinkClick');
const Theme = require('./Theme');
const UserTheme = require('./UserTheme');
const ThemeSettingDefinition = require('./ThemeSettingDefinition');
const QrCode = require('./QrCode');
const ReservedSlug = require('./ReservedSlug');

// Associations

// User -> EmailVerification (1:M or 1:1, usually 1:M for history)
User.hasMany(EmailVerification, { foreignKey: 'user_id', as: 'emailVerifications' });
EmailVerification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User -> PasswordReset
User.hasMany(PasswordReset, { foreignKey: 'user_id', as: 'passwordResets' });
PasswordReset.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User -> UserSession
User.hasMany(UserSession, { foreignKey: 'user_id', as: 'sessions' });
UserSession.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User -> Link
User.hasMany(Link, { foreignKey: 'user_id', as: 'links' });
Link.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Link -> LinkClick
Link.hasMany(LinkClick, { foreignKey: 'link_id', as: 'clicks' });
LinkClick.belongsTo(Link, { foreignKey: 'link_id', as: 'link' });

// User -> BioPage
User.hasMany(BioPage, { foreignKey: 'user_id', as: 'bioPages' });
BioPage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// BioPage -> BioLink
BioPage.hasMany(BioLink, { foreignKey: 'bio_page_id', as: 'links' });
BioLink.belongsTo(BioPage, { foreignKey: 'bio_page_id', as: 'bioPage' });

// BioLink -> BioLinkClick
BioLink.hasMany(BioLinkClick, { foreignKey: 'bio_link_id', as: 'clicks' });
BioLinkClick.belongsTo(BioLink, { foreignKey: 'bio_link_id', as: 'bioLink' });

// Theme -> BioPage
Theme.hasMany(BioPage, { foreignKey: 'theme_id', as: 'bioPages' });
BioPage.belongsTo(Theme, { foreignKey: 'theme_id', as: 'theme' });

// User <-> Theme (UserTheme)
User.belongsToMany(Theme, { through: UserTheme, foreignKey: 'user_id', otherKey: 'theme_id', as: 'themes' });
Theme.belongsToMany(User, { through: UserTheme, foreignKey: 'theme_id', otherKey: 'user_id', as: 'users' });

// Theme -> ThemeSettingDefinition
Theme.hasMany(ThemeSettingDefinition, { foreignKey: 'theme_id', as: 'settingDefinitions' });
ThemeSettingDefinition.belongsTo(Theme, { foreignKey: 'theme_id', as: 'theme' });

// User -> QrCode
User.hasMany(QrCode, { foreignKey: 'user_id', as: 'qrCodes' });
QrCode.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  User,
  EmailVerification,
  PasswordReset,
  UserSession,
  Link,
  LinkClick,
  BioPage,
  BioLink,
  BioLinkClick,
  Theme,
  UserTheme,
  ThemeSettingDefinition,
  QrCode,
  ReservedSlug
};
