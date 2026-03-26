const { Theme, UserTheme, ThemeSettingDefinition } = require('../models');
const { sendResponse } = require('../utils/response');
const catchAsync = require('../utils/catchAsync');

exports.getAllThemes = catchAsync(async (req, res, next) => {
  const themes = await Theme.findAll({
    where: { is_active: true },
    order: [['sort_order', 'ASC']]
  });
  sendResponse(res, 200, 'Available themes', themes);
});

exports.getThemeBySlug = catchAsync(async (req, res, next) => {
  const { slug } = req.params;
  const theme = await Theme.findOne({ 
    where: { slug, is_active: true },
    include: [{ model: ThemeSettingDefinition, as: 'settingDefinitions' }]
  });

  if (!theme) return sendResponse(res, 404, 'Theme not found');

  sendResponse(res, 200, 'Theme details', theme);
});

exports.getMyThemes = catchAsync(async (req, res, next) => {
  // Free themes are implicitly owned by everyone, 
  // but if we want to store them, we can check UserThemes
  const userThemes = await UserTheme.findAll({
    where: { user_id: req.user.id }
  });

  const ownedThemeIds = userThemes.map(ut => ut.theme_id);

  const freeThemes = await Theme.findAll({ where: { is_free: true, is_active: true } });
  const additionalThemes = await Theme.findAll({ where: { id: ownedThemeIds, is_active: true } });

  // Merge uniquely
  const map = new Map();
  freeThemes.forEach(t => map.set(t.id, t));
  additionalThemes.forEach(t => map.set(t.id, t));

  sendResponse(res, 200, 'My themes', Array.from(map.values()));
});
