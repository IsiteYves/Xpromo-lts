import { Resend } from 'resend';

// Helper function to parse email recipients (supports comma-separated string or array)
function parseEmailRecipients(emailTo: string | undefined): string[] {
  if (!emailTo) return [];

  // Split by comma and trim whitespace, filter out empty strings
  return emailTo
    .split(',')
    .map(email => email.trim())
    .filter(email => email.length > 0);
}

// Validate required environment variables
function validateEmailConfig() {
  const required = ['RESEND_API_KEY', 'FROM_EMAIL', 'EMAIL_TO'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required email environment variables: ${missing.join(', ')}. ` +
      `Please set these in your .env.local file.`
    );
  }
}

// Initialize Resend client
function getResendClient() {
  validateEmailConfig();
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendQuoteSubmissionEmail(htmlContent: string, subject?: string) {
  try {
    const resend = getResendClient();

    // Parse recipients (supports comma-separated emails)
    const recipients = parseEmailRecipients(process.env.EMAIL_TO);

    if (recipients.length === 0) {
      throw new Error('No valid email recipients found in EMAIL_TO environment variable');
    }

    const fromEmail = process.env.FROM_EMAIL || 'info@xpromo.com.au';
    const fromName = process.env.FROM_NAME || 'XPromo';

    console.log('Starting email send attempt via Resend...');
    console.log('From:', `${fromName} <${fromEmail}>`);
    console.log('To:', recipients.join(', '));
    console.log('Subject:', subject || 'New Quote Submitted on XPromo.com.au');

    const { data, error } = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to: recipients,
      subject: subject || 'New Quote Submitted on XPromo.com.au',
      html: htmlContent,
    });

    if (error) {
      console.error('Resend API error:', error);
      return {
        success: false,
        error: error.message || 'Failed to send email via Resend'
      };
    }

    console.log('Email sent successfully via Resend:', data?.id);
    return { success: true, data };
  } catch (error: any) {
    console.error('Detailed error sending email:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      details: error,
      envCheck: {
        RESEND_API_KEY: process.env.RESEND_API_KEY ? 'SET' : 'NOT SET',
        FROM_EMAIL: process.env.FROM_EMAIL ? 'SET' : 'NOT SET',
        EMAIL_TO: process.env.EMAIL_TO ? 'SET' : 'NOT SET',
      }
    });
    return {
      success: false,
      error: error?.message || 'Unknown error occurred while sending email'
    };
  }
}

export async function sendQuoteConfirmationEmail(toEmail: string, htmlContent: string) {
  try {
    const resend = getResendClient();

    const fromEmail = process.env.FROM_EMAIL || 'info@xpromo.com.au';
    const fromName = process.env.FROM_NAME || 'XPromo';

    console.log('Starting quote confirmation email send attempt via Resend...');
    console.log('From:', `${fromName} <${fromEmail}>`);
    console.log('To:', toEmail);
    console.log('Subject: We Got Your Enquiry – We\'re Already on It 🚀');

    const { data, error } = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to: toEmail,
      subject: 'We Got Your Enquiry – We\'re Already on It 🚀',
      html: htmlContent,
    });

    if (error) {
      console.error('Resend API error:', error);
      return {
        success: false,
        error: error.message || 'Failed to send confirmation email via Resend'
      };
    }

    console.log('Quote confirmation email sent successfully via Resend:', data?.id);
    return { success: true, data };
  } catch (error: any) {
    console.error('Detailed error sending quote confirmation email:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      details: error,
      envCheck: {
        RESEND_API_KEY: process.env.RESEND_API_KEY ? 'SET' : 'NOT SET',
        FROM_EMAIL: process.env.FROM_EMAIL ? 'SET' : 'NOT SET',
      }
    });
    return {
      success: false,
      error: error?.message || 'Unknown error occurred while sending quote confirmation email'
    };
  }
}
