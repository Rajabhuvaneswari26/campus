import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendOTP(email: string, code: string) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'CEG Connect - Your OTP Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #36B3A1, #6B5A5A); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">CEG Connect</h1>
          <p style="color: white; margin: 5px 0 0 0;">Connect. Collaborate. Celebrate.</p>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #333;">Your OTP Code</h2>
          <p>Use this code to verify your email address:</p>
          <div style="background: #36B3A1; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 3px; border-radius: 8px; margin: 20px 0;">
            ${code}
          </div>
          <p style="color: #666; font-size: 14px;">This code will expire in 5 minutes.</p>
        </div>
        <div style="background: #6B5A5A; color: white; padding: 15px; text-align: center; font-size: 12px;">
          © 2024 CEG Connect. All rights reserved.
        </div>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}

export default transporter;
