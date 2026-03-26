const { BioPage, BioLink, Theme, BioLinkClick } = require('../models');
const { sendResponse } = require('../utils/response');
const catchAsync = require('../utils/catchAsync');
const crypto = require('crypto');

exports.getMyBio = catchAsync(async (req, res, next) => {
  const bio = await BioPage.findOne({
    where: { user_id: req.user.id },
    include: [
      { model: BioLink, as: 'links' },
      { model: Theme, as: 'theme' }
    ]
  });
  
  sendResponse(res, 200, 'User bio page', bio);
});

exports.createOrUpdateBio = catchAsync(async (req, res, next) => {
  const { username, title, description, avatar, theme_id, custom_css_enabled, theme_config_json, is_active } = req.body;

  let bio = await BioPage.findOne({ where: { user_id: req.user.id } });

  if (username && bio && bio.username !== username) {
    const existingUsername = await BioPage.findOne({ where: { username } });
    if (existingUsername) return sendResponse(res, 400, 'Username already taken');
  } else if (username && !bio) {
    const existingUsername = await BioPage.findOne({ where: { username } });
    if (existingUsername) return sendResponse(res, 400, 'Username already taken');
  }

  if (bio) {
    // Update
    if (username) bio.username = username;
    if (title) bio.title = title;
    if (description !== undefined) bio.description = description;
    if (avatar !== undefined) bio.avatar = avatar;
    if (theme_id !== undefined) bio.theme_id = theme_id;
    if (custom_css_enabled !== undefined) bio.custom_css_enabled = custom_css_enabled;
    if (theme_config_json !== undefined) bio.theme_config_json = theme_config_json;
    if (is_active !== undefined) bio.is_active = is_active;
    await bio.save();
  } else {
    // Create
    if (!username || !title) return sendResponse(res, 400, 'Username and title are required for a new bio page');
    bio = await BioPage.create({
      user_id: req.user.id,
      username,
      title,
      description,
      avatar,
      theme_id,
      custom_css_enabled,
      theme_config_json,
      is_active
    });
  }

  sendResponse(res, 200, 'Bio page saved', bio);
});

exports.uploadAvatar = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return sendResponse(res, 400, 'Please upload a file');
  }
  
  const port = process.env.PORT || 4000;
  // If in production, you might want to use a real domain or env var for API base URL
  const baseUrl = process.env.API_BASE_URL || `http://localhost:${port}`;
  const avatarUrl = `${baseUrl}/uploads/avatars/${req.file.filename}`;
  
  sendResponse(res, 200, 'Avatar uploaded successfully', { url: avatarUrl });
});

exports.getPublicBio = catchAsync(async (req, res, next) => {
  const { username } = req.params;

  const bio = await BioPage.findOne({
    where: { username, is_active: true },
    include: [
      {
        model: BioLink,
        as: 'links',
        where: { is_active: true },
        required: false
      },
      { model: Theme, as: 'theme' }
    ],
    order: [[{ model: BioLink, as: 'links' }, 'position', 'ASC']]
  });

  if (!bio) return sendResponse(res, 404, 'Bio page not found or inactive');

  sendResponse(res, 200, 'Public bio page', bio);
});

/* --- BIO LINKS --- */

exports.addBioLink = catchAsync(async (req, res, next) => {
  const bio = await BioPage.findOne({ where: { user_id: req.user.id } });
  if (!bio) return sendResponse(res, 404, 'Bio page not found. Please create a bio page first.');

  const { title, url, icon, position, is_active } = req.body;

  const link = await BioLink.create({
    bio_page_id: bio.id,
    title,
    url,
    icon,
    position: position || 0,
    is_active: is_active !== undefined ? is_active : true
  });

  sendResponse(res, 201, 'Bio link added', link);
});

exports.updateBioLink = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title, url, icon, position, is_active } = req.body;

  const link = await BioLink.findOne({
    where: { id },
    include: [{ model: BioPage, as: 'bioPage', where: { user_id: req.user.id } }]
  });

  if (!link) return sendResponse(res, 404, 'Bio link not found');

  if (title) link.title = title;
  if (url) link.url = url;
  if (icon !== undefined) link.icon = icon;
  if (position !== undefined) link.position = position;
  if (is_active !== undefined) link.is_active = is_active;

  await link.save();
  sendResponse(res, 200, 'Bio link updated', link);
});

exports.deleteBioLink = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const link = await BioLink.findOne({
    where: { id },
    include: [{ model: BioPage, as: 'bioPage', where: { user_id: req.user.id } }]
  });

  if (!link) return sendResponse(res, 404, 'Bio link not found');
  
  await link.destroy();
  sendResponse(res, 200, 'Bio link deleted');
});

// Used to reorder multiple links at once
exports.reorderBioLinks = catchAsync(async (req, res, next) => {
  const { linkOrders } = req.body; // Array of { id, position }
  
  const bio = await BioPage.findOne({ where: { user_id: req.user.id } });
  if (!bio) return sendResponse(res, 404, 'Bio page not found');

  // Typically we should do this in a transaction, but a simple loop is fine for now
  for (const lo of linkOrders) {
    await BioLink.update(
      { position: lo.position },
      { where: { id: lo.id, bio_page_id: bio.id } }
    );
  }

  sendResponse(res, 200, 'Bio links reordered successfully');
});

exports.logBioLinkClick = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const link = await BioLink.findByPk(id);
  if (!link) return res.status(404).json({ message: 'Link not found' });

  const parser = require('ua-parser-js');
  const ua = parser(req.headers['user-agent']);
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const ip_hash = crypto.createHash('sha256').update(ip || '0.0.0.0').digest('hex');

  BioLinkClick.create({
    bio_link_id: link.id,
    referer: req.headers.referer || null,
    user_agent: req.headers['user-agent'] || null,
    device_type: ua.device.type || 'desktop',
    browser: ua.browser.name || 'unknown',
    os: ua.os.name || 'unknown',
    ip_hash,
    clicked_at: new Date()
  }).catch(err => console.error('BioLinkClick tracking error', err));

  link.click_count += 1;
  await link.save({ validate: false });

  // Do not redirect here; this is an API call for tracking on click
  sendResponse(res, 200, 'Click recorded');
});
