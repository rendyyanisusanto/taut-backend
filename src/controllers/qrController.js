const QRCode = require('qrcode');
const { QrCode } = require('../models');
const { sendResponse } = require('../utils/response');
const catchAsync = require('../utils/catchAsync');

exports.generateQrCode = catchAsync(async (req, res, next) => {
  const { source_value, type } = req.body;

  if (!source_value) {
    return sendResponse(res, 400, 'source_value is required');
  }

  // Generate QR Code data URL (PNG)
  const qrDataUrl = await QRCode.toDataURL(source_value, {
    width: 400,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff'
    }
  });

  // Optionally save to DB if user is logged in
  let qrRecord = null;
  if (req.user) {
    qrRecord = await QrCode.create({
      user_id: req.user.id,
      type: type || 'url',
      source_value,
      image_path: qrDataUrl // For simplicity, saving base64 to DB (can be heavy, best is save to S3 but PRD doesn't mention file storage)
    });
  }

  sendResponse(res, 201, 'QR Code generated', {
    id: qrRecord ? qrRecord.id : null,
    qrDataUrl
  });
});
