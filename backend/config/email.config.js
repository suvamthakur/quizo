const nodemailer = require('nodemailer');

/**
 * Email configuration for sending notifications
 */

// Create a transporter object using the default SMTP transport
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.NODEMAILER_USER,
    pass: process.env.NODEMAILER_PASS,
  },
});

/**
 * Send an email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text email content
 * @param {string} options.html - HTML email content
 * @returns {Promise<Object>} - Nodemailer info object
 */
const sendEmail = async (options) => {
  const mailOptions = {
    from: process.env.NODEMAILER_USER || 'Live Quiz App <noreply@livequizapp.com>',
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  };

  return await transporter.sendMail(mailOptions);
};

module.exports = { transporter, sendEmail };