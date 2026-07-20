import { Router } from 'express';
import { emailService } from '../services/email/EmailService';

const router = Router();

// Store tokens in memory for demonstration purposes
// In production, these should be saved in a database linked to the user
const verificationTokens = new Map<string, string>(); // token -> email

router.post('/send-welcome', async (req, res) => {
  const { email, name } = req.body;
  
  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name are required' });
  }

  // Generate a random token
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  
  // Store token
  verificationTokens.set(token, email);

  try {
    // Send welcome email
    await emailService.sendWelcomeEmail(email, name);
    
    // Send verification email
    const verificationSuccess = await emailService.sendVerificationEmail(email, name, token);
    
    if (verificationSuccess) {
      res.status(200).json({ success: true, message: 'Emails sent successfully' });
    } else {
      res.status(500).json({ success: false, error: 'Failed to send verification email' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: 'An error occurred while sending emails' });
  }
});

router.post('/send-verification', async (req, res) => {
  const { email, name } = req.body;
  
  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name are required' });
  }

  // Generate a random token
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  
  // Store token
  verificationTokens.set(token, email);

  const success = await emailService.sendVerificationEmail(email, name, token);
  
  if (success) {
    res.status(200).json({ success: true, message: 'Verification email sent successfully' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to send verification email' });
  }
});

router.post('/verify', async (req, res) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({ error: 'Token is required' });
  }

  const email = verificationTokens.get(token);
  
  if (!email) {
    return res.status(400).json({ error: 'Invalid or expired token' });
  }

  // Clean up token
  verificationTokens.delete(token);

  res.status(200).json({ success: true, email });
});

router.post('/send-reset-password', async (req, res) => {
  const { email, name } = req.body;
  
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Generate a random token
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

  const success = await emailService.sendResetPasswordEmail(email, name || 'User', token);
  
  if (success) {
    res.status(200).json({ success: true, message: 'Reset password email sent successfully' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to send reset password email' });
  }
});

export default router;
