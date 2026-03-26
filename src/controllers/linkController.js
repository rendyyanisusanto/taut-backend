const { nanoid } = require('nanoid');
const { Link, LinkClick, ReservedSlug } = require('../models');
const { sendResponse } = require('../utils/response');
const catchAsync = require('../utils/catchAsync');
const crypto = require('crypto');

const generateUniqueSlug = async (length = 6) => {
  let slug;
  let isUnique = false;
  while (!isUnique) {
    slug = nanoid(length);
    const existing = await Link.findOne({ where: { slug } });
    const reserved = await ReservedSlug.findOne({ where: { slug } });
    if (!existing && !reserved) {
      isUnique = true;
    }
  }
  return slug;
};

exports.createGuestLink = catchAsync(async (req, res, next) => {
  const { original_url } = req.body;

  const slug = await generateUniqueSlug(6);

  const link = await Link.create({
    original_url,
    slug,
    is_custom: false,
    click_count: 0
  });

  sendResponse(res, 201, 'Shortlink created successfully', link);
});

exports.createUserLink = catchAsync(async (req, res, next) => {
  const { original_url, custom_slug, title, description } = req.body;
  let slug = custom_slug;
  let is_custom = false;

  if (slug) {
    slug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
    const reserved = await ReservedSlug.findOne({ where: { slug } });
    if (reserved) return sendResponse(res, 400, 'This slug is reserved');
    
    const existing = await Link.findOne({ where: { slug } });
    if (existing) return sendResponse(res, 400, 'Custom slug already exists');
    is_custom = true;
  } else {
    slug = await generateUniqueSlug(6);
  }

  const link = await Link.create({
    user_id: req.user.id,
    original_url,
    slug,
    title,
    description,
    is_custom,
    click_count: 0
  });

  sendResponse(res, 201, 'Shortlink created successfully', link);
});

exports.getLinks = catchAsync(async (req, res, next) => {
  const links = await Link.findAll({
    where: { user_id: req.user.id },
    order: [['created_at', 'DESC']]
  });
  sendResponse(res, 200, 'User links', links);
});

exports.updateLink = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, is_active } = req.body;

  const link = await Link.findOne({ where: { id, user_id: req.user.id } });
  if (!link) return sendResponse(res, 404, 'Link not found');

  if (title !== undefined) link.title = title;
  if (description !== undefined) link.description = description;
  if (is_active !== undefined) link.is_active = is_active;

  await link.save();
  sendResponse(res, 200, 'Link updated', link);
});

exports.deleteLink = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const link = await Link.findOne({ where: { id, user_id: req.user.id } });
  
  if (!link) return sendResponse(res, 404, 'Link not found');

  await link.destroy();
  sendResponse(res, 200, 'Link deleted');
});

exports.redirectLink = catchAsync(async (req, res, next) => {
  const { slug } = req.params;

  const link = await Link.findOne({ where: { slug, is_active: true } });
  if (!link) {
    return res.status(404).json({ message: 'URL not found or inactive' });
  }

  // Check Expiry
  if (link.expires_at && link.expires_at < new Date()) {
    return res.status(410).json({ message: 'This link has expired' });
  }

  // Asynchronous link click logging to not delay redirect
  const parser = require('ua-parser-js');
  const ua = parser(req.headers['user-agent']);
  
  // Basic Hash IP
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const ip_hash = crypto.createHash('sha256').update(ip || '0.0.0.0').digest('hex');

  LinkClick.create({
    link_id: link.id,
    referer: req.headers.referer || null,
    user_agent: req.headers['user-agent'] || null,
    device_type: ua.device.type || 'desktop',
    browser: ua.browser.name || 'unknown',
    os: ua.os.name || 'unknown',
    ip_hash,
    clicked_at: new Date()
  }).catch(err => console.error('LinkClick tracking error', err));

  link.click_count += 1;
  link.save({ validate: false }).catch(err => console.error(err));

  res.redirect(302, link.original_url);
});
