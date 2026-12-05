import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "465"),
  secure: true, // SSL
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendOTPEmail(email: string, otp: string, name: string) {
  const mailOptions = {
    from: `"Kōzo Admin" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Your Kōzo Admin Login Code",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background: #ffffff;
              border: 1px solid #e0e0e0;
              border-radius: 8px;
              padding: 40px;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 32px;
              letter-spacing: 0.28em;
              color: #1a1a1a;
              font-weight: 300;
            }
            .tagline {
              font-size: 11px;
              letter-spacing: 0.2em;
              text-transform: uppercase;
              color: #b89a5a;
              margin-top: 5px;
            }
            .otp-code {
              background: #f5f5f5;
              border: 2px solid #F2E4B1;
              border-radius: 8px;
              padding: 20px;
              text-align: center;
              margin: 30px 0;
            }
            .otp-code h2 {
              margin: 0 0 10px 0;
              font-size: 42px;
              letter-spacing: 8px;
              color: #1a1a1a;
              font-weight: 600;
            }
            .otp-label {
              font-size: 12px;
              color: #666;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .message {
              color: #555;
              margin: 20px 0;
              font-size: 15px;
            }
            .warning {
              background: #fff9e6;
              border-left: 4px solid #F2E4B1;
              padding: 15px;
              margin: 20px 0;
              font-size: 13px;
              color: #666;
            }
            .footer {
              text-align: center;
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e0e0e0;
              font-size: 12px;
              color: #999;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">KŌZO</div>
              <div class="tagline">Admin Panel</div>
            </div>
            
            <p class="message">Hello <strong>${name}</strong>,</p>
            
            <p class="message">
              You are attempting to sign in to the Kōzo Admin Panel. 
              Please use the verification code below to complete your login:
            </p>
            
            <div class="otp-code">
              <div class="otp-label">Your verification code</div>
              <h2>${otp}</h2>
            </div>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong><br>
              This code will expire in <strong>10 minutes</strong>. 
              If you did not request this code, please ignore this email and ensure your account is secure.
            </div>
            
            <div class="footer">
              <p>Kōzo Los Angeles<br>
              8500 W Sunset Blvd, West Hollywood, CA 90069</p>
              <p style="margin-top: 15px;">This is an automated message. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Hello ${name},

You are attempting to sign in to the Kōzo Admin Panel.

Your verification code is: ${otp}

This code will expire in 10 minutes.

If you did not request this code, please ignore this email.

---
Kōzo Los Angeles
8500 W Sunset Blvd, West Hollywood, CA 90069
    `,
  };

  await transporter.sendMail(mailOptions);
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
