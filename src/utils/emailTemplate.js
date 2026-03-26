const getVerificationTemplate = (verifyUrl) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>Verify your email</title>
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        background-color: #f6f9fc;
        margin: 0;
        padding: 0;
      }
      .container {
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff;
        padding: 40px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        margin-top: 40px;
        margin-bottom: 40px;
      }
      .header {
        text-align: center;
        margin-bottom: 30px;
      }
      .logo {
        font-size: 28px;
        font-weight: bold;
        color: #2563eb;
        text-decoration: none;
      }
      .content {
        color: #4b5563;
        line-height: 1.6;
        font-size: 16px;
      }
      .title {
        color: #111827;
        font-size: 24px;
        font-weight: 700;
        margin-bottom: 20px;
        text-align: center;
      }
      .button-container {
        text-align: center;
        margin: 35px 0;
      }
      .button {
        background-color: #2563eb;
        color: #ffffff !important;
        text-decoration: none;
        padding: 14px 28px;
        border-radius: 6px;
        font-size: 16px;
        font-weight: 600;
        display: inline-block;
      }
      .fallback {
        font-size: 14px;
        color: #6b7280;
        word-break: break-all;
        margin-top: 30px;
        padding-top: 20px;
        border-top: 1px solid #e5e7eb;
      }
      .footer {
        text-align: center;
        margin-top: 30px;
        color: #9ca3af;
        font-size: 13px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <a href="https://taut.web.id" class="logo">taut.</a>
      </div>
      <div class="content">
        <h1 class="title">Verify your email</h1>
        <p>Thanks for signing up to Taut! We're excited to have you on board.</p>
        <p>Please click the button below to verify your email address and activate your account. This link will expire in 24 hours.</p>
        
        <div class="button-container">
          <a href="${verifyUrl}" class="button">Verify Email</a>
        </div>
        
        <p>If you didn't create an account, you can safely ignore this email.</p>
        
        <div class="fallback">
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <a href="${verifyUrl}" style="color: #2563eb;">${verifyUrl}</a>
        </div>
      </div>
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Taut Web. All rights reserved.</p>
      </div>
    </div>
  </body>
  </html>
  `;
};

module.exports = {
  getVerificationTemplate,
};
