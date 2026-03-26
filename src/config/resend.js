const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (options) => {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.MAIL_FROM || 'Taut Web <noreply@taut.web.id>',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || 'Please enable HTML to view this email.',
    });
    if (error) {
      throw new Error(error.message || 'Resend failed');
    }
    return data;
  } catch (error) {
    console.error('Error sending email through Resend:', error);
    throw error;
  }
};

module.exports = {
  resend,
  sendEmail,
};
