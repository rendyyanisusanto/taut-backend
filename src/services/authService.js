const crypto = require('crypto');
const { User, EmailVerification } = require('../models');
const { sendEmail } = require('../config/resend');
const { getVerificationTemplate } = require('../utils/emailTemplate');

class AuthService {
  /**
   * Register a new user and send verification email
   */
  async registerUser({ name, email, password }) {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw Object.assign(new Error('Email already in use'), { statusCode: 400 });
    }

    const user = await User.create({
      name,
      email,
      password,
      provider: 'manual',
      is_active: false,
      email_verified_at: null
    });

    // Generate token (32 bytes = 64 hex chars)
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    await EmailVerification.create({
      user_id: user.id,
      token: hashedToken,
      expired_at: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });

    const verifyUrl = `${process.env.FRONTEND_URL}/api/v1/auth/verify-email?token=${token}`;
    // Wait, the frontend URL should point directly to backend for the redirect, or the frontend page.
    // The prompt says: "GET /api/v1/auth/verify-email?token=... Process: find token... redirect to frontend success page".
    // So the verify endpoint is on the API. Let's point the email link to the backend router.
    const backendVerifyUrl = `${process.env.API_BASE_URL || 'http://localhost:4000'}/api/v1/auth/verify-email?token=${token}`;

    const htmlContent = getVerificationTemplate(backendVerifyUrl);

    try {
      await sendEmail({
        to: user.email,
        subject: 'Verify Your Email Address - Taut',
        html: htmlContent,
      });
    } catch (err) {
      console.error('Email sending failed:', err);
      // Clean up on email failure
      await EmailVerification.destroy({ where: { user_id: user.id } });
      await User.destroy({ where: { id: user.id } });
      throw Object.assign(new Error('There was an error sending the email. Try again later!'), { statusCode: 500 });
    }

    return user;
  }

  /**
   * Verify an email token and activate the user
   */
  async verifyEmailToken(token) {
    if (!token) {
      throw Object.assign(new Error('Token is required'), { statusCode: 400 });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const verification = await EmailVerification.findOne({ where: { token: hashedToken } });

    if (!verification || verification.expired_at < new Date() || verification.verified_at) {
      throw Object.assign(new Error('Token is invalid or has expired'), { statusCode: 400 });
    }

    const user = await User.findByPk(verification.user_id);
    if (!user) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }

    user.is_active = true;
    user.email_verified_at = new Date();
    await user.save({ validate: false });

    verification.verified_at = new Date();
    await verification.save();

    return user;
  }

  /**
   * Update User Profile (Settings)
   */
  async updateProfile(userId, { name, email }) {
    const user = await User.findByPk(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    if (email && email !== user.email) {
      const existing = await User.findOne({ where: { email } });
      if (existing) throw Object.assign(new Error('Email already in use'), { statusCode: 400 });
      user.email = email;
      // Note: If strict verification is needed, you could set user.is_active = false 
      // and re-send verification here. For now, we just update.
    }

    if (name) user.name = name;
    await user.save();
    return user;
  }

  /**
   * Update User Password (Settings)
   */
  async updatePassword(userId, currentPassword, newPassword) {
    const user = await User.findByPk(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) throw Object.assign(new Error('Incorrect current password'), { statusCode: 400 });

    user.password = newPassword;
    await user.save(); // The model's beforeUpdate hook hashes it automatically
    return user;
  }
}

module.exports = new AuthService();
