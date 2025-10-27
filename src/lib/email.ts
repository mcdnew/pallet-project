import nodemailer from 'nodemailer'
import { logger } from './logger'

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'localhost',
  port: parseInt(process.env.EMAIL_PORT || '1025'),
  secure: false,
  auth: process.env.EMAIL_USER
    ? {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      }
    : undefined,
})

const FROM_EMAIL = process.env.EMAIL_FROM || 'noreply@epal-marketplace.local'

export async function sendMagicLinkEmail(to: string, token: string) {
  const url = `${process.env.NEXTAUTH_URL}/api/auth/callback/email?token=${token}&email=${encodeURIComponent(to)}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Sign in to EPAL Marketplace</h2>
      <p>Click the link below to sign in to your account:</p>
      <a href="${url}" style="display: inline-block; background: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0;">
        Sign In
      </a>
      <p>This link will expire in 15 minutes.</p>
      <p>If you didn't request this email, you can safely ignore it.</p>
    </div>
  `

  try {
    await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: 'Sign in to EPAL Marketplace',
      html,
    })
    logger.info({ to }, 'Magic link email sent')
  } catch (error) {
    logger.error({ error, to }, 'Failed to send magic link email')
    throw error
  }
}

export async function sendInquiryNotification(
  to: string,
  buyerName: string,
  listingTitle: string,
  message: string,
  inquiryId: string
) {
  const url = `${process.env.NEXTAUTH_URL}/inquiries/${inquiryId}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>New Inquiry Received</h2>
      <p><strong>${buyerName}</strong> sent you an inquiry about:</p>
      <p style="background: #f5f5f5; padding: 12px; border-radius: 5px;"><strong>${listingTitle}</strong></p>
      <p><strong>Message:</strong></p>
      <p style="background: #f5f5f5; padding: 12px; border-radius: 5px;">${message}</p>
      <a href="${url}" style="display: inline-block; background: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0;">
        View Inquiry
      </a>
    </div>
  `

  try {
    await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: `New inquiry about ${listingTitle}`,
      html,
    })
    logger.info({ to, inquiryId }, 'Inquiry notification email sent')
  } catch (error) {
    logger.error({ error, to }, 'Failed to send inquiry notification')
    throw error
  }
}

export async function sendFreightRequestEmail(
  partners: string[],
  fromPostcode: string,
  toPostcode: string,
  stacks: number,
  estWeightKg: number,
  freightId: string
) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>New Freight Quote Request</h2>
      <p>A new freight quote has been requested with the following details:</p>
      <ul>
        <li><strong>From:</strong> ${fromPostcode}</li>
        <li><strong>To:</strong> ${toPostcode}</li>
        <li><strong>Stacks:</strong> ${stacks}</li>
        <li><strong>Est. Weight:</strong> ${estWeightKg} kg</li>
        <li><strong>Request ID:</strong> ${freightId}</li>
      </ul>
      <p>Please contact the marketplace to provide your quote.</p>
    </div>
  `

  try {
    for (const partner of partners) {
      await transporter.sendMail({
        from: FROM_EMAIL,
        to: partner,
        subject: `Freight Quote Request: ${fromPostcode} → ${toPostcode}`,
        html,
      })
    }
    logger.info({ partners, freightId }, 'Freight request emails sent')
  } catch (error) {
    logger.error({ error, freightId }, 'Failed to send freight request emails')
    throw error
  }
}

export async function sendInquiryMessage(
  to: string,
  senderName: string,
  message: string,
  inquiryId: string
) {
  const url = `${process.env.NEXTAUTH_URL}/inquiries/${inquiryId}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>New Message in Inquiry</h2>
      <p><strong>${senderName}</strong> sent you a message:</p>
      <p style="background: #f5f5f5; padding: 12px; border-radius: 5px;">${message}</p>
      <a href="${url}" style="display: inline-block; background: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0;">
        View Conversation
      </a>
    </div>
  `

  try {
    await transporter.sendMail({
      from: FROM_EMAIL,
      to,
      subject: 'New message in your inquiry',
      html,
    })
    logger.info({ to, inquiryId }, 'Inquiry message email sent')
  } catch (error) {
    logger.error({ error, to }, 'Failed to send inquiry message email')
    throw error
  }
}
