import { Resend } from 'resend';

export class EmailService {
  private resend: Resend | null = null;
  private readonly fromEmail = 'CivilTrack Pro <onboarding@resend.dev>'; // Resend test email or actual domain

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      this.resend = new Resend(apiKey);
    } else {
      console.warn('RESEND_API_KEY is not set. Email service will run in mock mode.');
    }
  }

  private getBaseHtml(title: string, content: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f8fafc;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
      color: #334155;
    }
    .container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    .header {
      background-color: #ffffff;
      padding: 32px 40px;
      text-align: center;
      border-bottom: 1px solid #f1f5f9;
    }
    .logo {
      color: #2563eb;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 1px;
      text-decoration: none;
      text-transform: uppercase;
    }
    .content {
      padding: 40px;
    }
    h1 {
      color: #0f172a;
      font-size: 24px;
      font-weight: 700;
      margin-top: 0;
      margin-bottom: 24px;
    }
    p {
      font-size: 16px;
      line-height: 1.6;
      margin-top: 0;
      margin-bottom: 16px;
    }
    ul {
      margin-top: 0;
      margin-bottom: 24px;
      padding-left: 20px;
    }
    li {
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 8px;
    }
    .button-container {
      text-align: center;
      margin: 32px 0;
    }
    .button {
      display: inline-block;
      background-color: #2563eb;
      color: #ffffff;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      transition: background-color 0.2s;
    }
    .button:hover {
      background-color: #1d4ed8;
    }
    .footer {
      background-color: #f8fafc;
      padding: 32px 40px;
      text-align: center;
      border-top: 1px solid #f1f5f9;
    }
    .footer p {
      font-size: 14px;
      color: #64748b;
      margin-bottom: 8px;
    }
    .footer a {
      color: #2563eb;
      text-decoration: none;
    }
    .footer a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">CivilTrack Pro</div>
    </div>
    <div class="content">
      ${content}
      <p>Thank you for your trust.</p>
      <p>We wish you great success in your projects.</p>
      <br/>
      <p>Best regards,<br/>
      Team Eagle30.6<br/>
      CivilTrack Pro<br/>
      Professional Construction Project Management Platform</p>
    </div>
    <div class="footer">
      <p><strong>CivilTrack Pro</strong><br/>
      Developed by Team Eagle30.6</p>
      <p>&copy; All Rights Reserved</p>
      <p>
        <a href="#">Website</a> | <a href="mailto:support@civiltrackpro.com">Support Email</a>
      </p>
    </div>
  </div>
</body>
</html>
    `;
  }

  private async sendWithRetry(options: any, maxRetries = 3): Promise<boolean> {
    if (!this.resend) {
      console.log('Mock: Email sent to', options.to, 'Subject:', options.subject);
      return true;
    }

    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const { error } = await this.resend.emails.send(options);
        if (error) {
          throw new Error(error.message);
        }
        return true;
      } catch (error) {
        attempt++;
        console.error(`Error sending email (attempt ${attempt}/${maxRetries}):`, error);
        if (attempt >= maxRetries) {
          return false;
        }
        // Wait before retrying (exponential backoff: 500ms, 1000ms, etc.)
        await new Promise(resolve => setTimeout(resolve, 500 * Math.pow(2, attempt - 1)));
      }
    }
    return false;
  }

  public async sendWelcomeEmail(toEmail: string, fullName: string): Promise<boolean> {
    const greetingName = `Mr./Mrs. ${fullName}`;

    const innerContent = `
      <h1>Welcome to CivilTrack Pro!</h1>
      <p>Dear ${greetingName},</p>
      <p>Thank you for choosing CivilTrack Pro.</p>
      <p>We are delighted to welcome you to our professional construction project management platform.</p>
      <p>Your account has been successfully created.</p>
      <p>With CivilTrack Pro, you can efficiently manage:</p>
      <ul>
        <li>Construction Projects</li>
        <li>Bill of Quantities (BOQ)</li>
        <li>Planning</li>
        <li>Daily Site Reports</li>
        <li>Project Analysis</li>
        <li>Professional Reports</li>
        <li>Documents</li>
        <li>Notifications</li>
        <li>Team Collaboration</li>
      </ul>
      <p>We hope CivilTrack Pro will help you manage your projects more efficiently.</p>
    `;

    const htmlContent = this.getBaseHtml("Welcome to CivilTrack Pro!", innerContent);

    try {
      return await this.sendWithRetry({
        from: this.fromEmail,
        to: toEmail,
        subject: "Welcome to CivilTrack Pro!",
        html: htmlContent
      });
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return false; // Return false but don't throw to not block registration
    }
  }

  public async sendVerificationEmail(toEmail: string, fullName: string, verificationToken: string): Promise<boolean> {
    const verificationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/auth/verify-email?token=${verificationToken}`;
    const greetingName = `Mr./Mrs. ${fullName}`;

    const innerContent = `
      <h1>Verify your Email</h1>
      <p>Dear ${greetingName},</p>
      <p>Please verify your email address to continue using CivilTrack Pro.</p>
      <div class="button-container">
        <a href="${verificationUrl}" class="button">Verify My Email</a>
      </div>
      <p>This link will expire in 24 hours.</p>
    `;

    const htmlContent = this.getBaseHtml("Verify your Email - CivilTrack Pro", innerContent);

    try {
      return await this.sendWithRetry({
        from: this.fromEmail,
        to: toEmail,
        subject: "Verify your email address",
        html: htmlContent
      });
    } catch (error) {
      console.error('Error sending verification email:', error);
      return false;
    }
  }

  public async sendResetPasswordEmail(toEmail: string, fullName: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${process.env.APP_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`;
    const greetingName = `Mr./Mrs. ${fullName}`;

    const innerContent = `
      <h1>Reset your Password</h1>
      <p>Dear ${greetingName},</p>
      <p>We received a request to reset your password for your CivilTrack Pro account.</p>
      <div class="button-container">
        <a href="${resetUrl}" class="button">Reset Password</a>
      </div>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `;

    const htmlContent = this.getBaseHtml("Reset your Password - CivilTrack Pro", innerContent);

    try {
      return await this.sendWithRetry({
        from: this.fromEmail,
        to: toEmail,
        subject: "Reset your password",
        html: htmlContent
      });
    } catch (error) {
      console.error('Error sending reset password email:', error);
      return false;
    }
  }
  public async sendNotificationEmail(toEmail: string, fullName: string, subject: string, message: string): Promise<boolean> {
    const greetingName = `Mr./Mrs. ${fullName}`;

    const innerContent = `
      <h1>${subject}</h1>
      <p>Dear ${greetingName},</p>
      <p>${message}</p>
    `;

    const htmlContent = this.getBaseHtml(subject, innerContent);

    try {
      return await this.sendWithRetry({
        from: this.fromEmail,
        to: toEmail,
        subject: subject,
        html: htmlContent
      });
    } catch (error) {
      console.error('Error sending notification email:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();
