// ================================================================
// EMAIL UTILITY - FIXED
// ================================================================

const nodemailer = require("nodemailer");

// ================================================================
// CREATE TRANSPORTER - Using PORT 465 (SSL)
// ================================================================

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT) || 465,
    secure: true, //Use true for port 465
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    //Add these for stability
    tls: {
      rejectUnauthorized: false,
    },
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 30000,
  });
};

// ================================================================
// SEND EMAIL
// ================================================================

const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `${process.env.EMAIL_FROM || "SHOP.CO"} <${
        process.env.EMAIL_USER
      }>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
    console.log("Message ID:", info.messageId);
    return info;
  } catch (error) {
    console.error("Email error:", error.message);
    throw new Error(error.message || "Email could not be sent");
  }
};

// ================================================================
// SEND PASSWORD RESET EMAIL
// ================================================================

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; padding: 0; background: #ffffff; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: #000000; padding: 30px 20px; text-align: center; }
        .header h1 { color: #ffffff; font-size: 28px; font-weight: bold; margin: 0; letter-spacing: 2px; }
        .header h1 span { color: #3b82f6; }
        .content { padding: 40px 30px; background: #ffffff; }
        .content h2 { color: #1a1a1a; font-size: 24px; margin-top: 0; margin-bottom: 16px; }
        .content p { color: #4a4a4a; font-size: 16px; margin-bottom: 16px; }
        .button-container { text-align: center; margin: 30px 0 20px; }
        .button { display: inline-block; background: #000000; color: #ffffff !important; padding: 14px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; transition: background 0.3s ease; }
        .button:hover { background: #1a1a1a; }
        .divider { border-top: 1px solid #e5e7eb; margin: 30px 0 20px; }
        .footer { padding: 20px 30px; background: #f9fafb; text-align: center; border-top: 1px solid #e5e7eb; }
        .footer p { color: #6b7280; font-size: 12px; margin: 4px 0; }
        .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 4px; margin: 16px 0; font-size: 14px; }
        .warning p { margin: 0; color: #92400e; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>SHOP<span>.</span>CO</h1>
        </div>
        <div class="content">
          <h2>Reset Your Password</h2>
          <p>Hi <strong>${user.name}</strong>,</p>
          <p>We received a request to reset the password for your SHOP.CO account. Click the button below to create a new password.</p>
          <div class="button-container">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </div>
          <div class="warning">
            <p>This link will expire in <strong>1 hour</strong>.</p>
          </div>
          <p>If you didn't request this, please ignore this email. Your password will remain unchanged.</p>
          <div class="divider"></div>
          <p style="font-size: 14px; color: #6b7280;">
            Having trouble? Copy and paste this link into your browser:
            <br>
            <a href="${resetUrl}" style="color: #3b82f6; word-break: break-all;">${resetUrl}</a>
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} SHOP.CO. All rights reserved.</p>
          <p style="font-size: 11px; color: #9ca3af;">
            This is an automated message, please do not reply to this email.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: user.email,
    subject: "Reset Your Password - SHOP.CO",
    html,
  });
};

// ================================================================
// SEND WELCOME EMAIL (Optional)
// ================================================================

const sendWelcomeEmail = async (user) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; padding: 0; background: #ffffff; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: #000000; padding: 30px 20px; text-align: center; }
        .header h1 { color: #ffffff; font-size: 28px; font-weight: bold; margin: 0; letter-spacing: 2px; }
        .header h1 span { color: #3b82f6; }
        .content { padding: 40px 30px; background: #ffffff; }
        .content h2 { color: #1a1a1a; font-size: 24px; margin-top: 0; margin-bottom: 16px; }
        .content p { color: #4a4a4a; font-size: 16px; margin-bottom: 16px; }
        .button { display: inline-block; background: #000000; color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; }
        .footer { padding: 20px 30px; background: #f9fafb; text-align: center; border-top: 1px solid #e5e7eb; }
        .footer p { color: #6b7280; font-size: 12px; margin: 4px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>SHOP<span>.</span>CO</h1>
        </div>
        <div class="content">
          <h2>Welcome to SHOP.CO, ${user.name}!</h2>
          <p>We're thrilled to have you on board!</p>
          <p>Start exploring our collection of premium fashion items curated just for you.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${
              process.env.FRONTEND_URL
            }" style="display: inline-block; background: #000000; color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 8px; font-weight: 600;">Start Shopping</a>
          </div>
          <p style="font-size: 14px; color: #6b7280;">Happy shopping! 🛍️</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} SHOP.CO. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: user.email,
    subject: "Welcome to SHOP.CO!",
    html,
  });
};

// ================================================================
// EXPORT
// ================================================================

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
};
