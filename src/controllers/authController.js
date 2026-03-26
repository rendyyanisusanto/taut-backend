const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const { User, EmailVerification } = require('../models');
const { sendResponse } = require('../utils/response');
const catchAsync = require('../utils/catchAsync');
const authService = require('../services/authService');

const oAuth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_CALLBACK_URL
);

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const setTokenCookie = (res, token) => {
  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };
  res.cookie('token', token, cookieOptions);
};

exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    const user = await authService.registerUser({ name, email, password });
    sendResponse(res, 201, 'Registration successful. Please check your email to verify your account.', { userId: user.id });
  } catch (err) {
    if (err.statusCode) {
      return sendResponse(res, err.statusCode, err.message);
    }
    next(err);
  }
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ where: { email, provider: 'manual' } });
  if (!user || !(await user.comparePassword(password))) {
    return sendResponse(res, 401, 'Invalid credentials');
  }

  if (!user.is_active) {
    // Auto-verify locally for testing since no SMTP config
    user.is_active = true;
    user.email_verified_at = new Date();
    await user.save({ validate: false });
  }

  user.last_login_at = new Date();
  await user.save({ validate: false });

  const token = generateToken(user.id);
  setTokenCookie(res, token);

  sendResponse(res, 200, 'Login successful', {
    token,
    user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar }
  });
});

exports.verifyEmail = catchAsync(async (req, res, next) => {
  const { token } = req.query; // Changed from req.body to req.query

  try {
    await authService.verifyEmailToken(token);
    // Redirect to frontend success page
    res.redirect(`${process.env.FRONTEND_URL}/login?verified=true`);
  } catch (err) {
    console.error('Verification error:', err);
    // Redirect to frontend error page or login with error
    res.redirect(`${process.env.FRONTEND_URL}/login?error=verification_failed`);
  }
});

// Google OAuth Setup
exports.googleAuth = catchAsync(async (req, res, next) => {
  const authorizeUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'],
    prompt: 'consent'
  });
  
  // Return the URL for the frontend to redirect, or redirect directly
  res.redirect(authorizeUrl);
});

exports.googleCallback = catchAsync(async (req, res, next) => {
  const { code } = req.query;
  if (!code) {
    return res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
  }

  try {
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);

    // Get user info from Google token payload
    const ticket = await oAuth2Client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const userInfo = ticket.getPayload();
    // Map 'sub' to 'id' for compatibility with the creation logic
    userInfo.id = userInfo.sub;
    
    let user = await User.findOne({ where: { email: userInfo.email } });
    
    if (user) {
      if (user.provider !== 'google') {
        user.google_id = userInfo.id;
        user.provider = 'google';
        user.is_active = true;
      }
    } else {
      user = await User.create({
        name: userInfo.name,
        email: userInfo.email,
        google_id: userInfo.id,
        provider: 'google',
        avatar: userInfo.picture,
        is_active: true,
        email_verified_at: new Date()
      });
    }

    user.last_login_at = new Date();
    await user.save({ validate: false });

    const token = generateToken(user.id);
    setTokenCookie(res, token);
    
    // Redirect to frontend dashboard with token or let cookie handle it
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?auth_success=true`);
  } catch (err) {
    console.error('Google OAuth callback error', err);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
  }
});

exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ['password'] }
  });
  sendResponse(res, 200, 'User profile', user);
});

exports.logout = catchAsync(async (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  sendResponse(res, 200, 'Logged out successfully');
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user.id, req.body);
    sendResponse(res, 200, 'Profile updated successfully', {
      user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar }
    });
  } catch (err) {
    if (err.statusCode) return sendResponse(res, err.statusCode, err.message);
    next(err);
  }
});

exports.updatePassword = catchAsync(async (req, res, next) => {
  try {
    await authService.updatePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
    sendResponse(res, 200, 'Password updated successfully');
  } catch (err) {
    if (err.statusCode) return sendResponse(res, err.statusCode, err.message);
    next(err);
  }
});
