import { prisma } from './prisma.js';
import { randomBytes } from 'node:crypto';
import { Resend } from 'resend';

/**
 * EMAIL SERVICE
 * Uses Resend API when RESEND_API_KEY is set,
 * falls back to console.log in development.
 */

let resend = null;
if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
  console.log('📧 [EMAIL] Resend API initialized — emails will be sent for real.');
} else {
  console.log('📧 [EMAIL] No RESEND_API_KEY — emails will be logged to console only.');
}

export async function sendEmail({ to, subject, html }) {
  const from = process.env.RESEND_FROM || 'Generasi Gemilang <noreply@generasigemilang.org>';

  if (resend) {
    try {
      const { data, error } = await resend.emails.send({ from, to, subject, html });
      if (error) {
        console.error('📧 [EMAIL] Resend error:', error);
        throw error;
      }
      console.log(`📧 [EMAIL] Sent to ${to} — ID: ${data?.id}`);
      return data;
    } catch (err) {
      console.error('📧 [EMAIL] Failed to send:', err.message);
      throw err;
    }
  }

  // Fallback: log to console
  console.log('\n---------------------------------------------');
  console.log(`📧 [EMAIL] From: ${from}`);
  console.log(`📧 [EMAIL] To:   ${to}`);
  console.log(`📧 [EMAIL] Subject: ${subject}`);
  console.log(`📧 [EMAIL] Body:\n${html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`);
  console.log('---------------------------------------------\n');
}

const resetUrl = (type, token) =>
  type === 'volunteer'
    ? `${process.env.CLIENT_URL || 'http://localhost:5173'}/forgot-password?token=${token}`
    : `${process.env.CLIENT_URL || 'http://localhost:5173'}/admin/forgot-password?token=${token}`;

async function createResetToken(entityId, entityType) {
  const token = randomBytes(32).toString('hex');
  await prisma.passwordResetToken.create({
    data: { token, entityId, entityType, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });
  return token;
}

export async function sendPasswordResetEmail(entityId, entityType, to) {
  const token = await createResetToken(entityId, entityType);
  const link = resetUrl(entityType, token);
  await sendEmail({
    to,
    subject: 'Reset your password | Set Semula Kata Laluan - Generasi Gemilang',
    html: `<p>Hello,</p>
<p>You requested a password reset. Click the link below to choose a new password (valid for 1 hour):</p>
<p><a href="${link}">${link}</a></p>
<p>If you didn't request this, you can safely ignore this email.</p>
<p>— Generasi Gemilang</p>`,
  });
}

export async function sendVolunteerApprovalEmail(volunteer) {
  const loginUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/login`;
  await sendEmail({
    to: volunteer.email,
    subject: 'Your volunteer application was approved! | Permohonan Anda Telah Diluluskan',
    html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;">
       <h2 style="color:#dc2626;">Congratulations! 🎉</h2>
       <p>Hello <strong>${volunteer.fullName}</strong>,</p>
       <p>Great news! Your volunteer application with <strong>Generasi Gemilang</strong> has been approved.</p>
       <p>We look forward to making a difference together!</p>
       <p style="margin-top:24px;"><a href="${loginUrl}" style="background:#dc2626;color:white;padding:10px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Go to Portal</a></p>
       <p style="margin-top:24px;color:#a1a1aa;font-size:13px;">— Generasi Gemilang</p>
     </div>`,
  });
}

export async function sendVolunteerWelcomeEmail(volunteer, tempPassword) {
  const loginUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/login`;
  const passwordSection = tempPassword
    ? `<p style="margin:16px 0;font-size:15px;">Your temporary login password is:</p>
       <p style="background:#f4f4f5;padding:12px 16px;border-radius:8px;font-size:18px;font-family:monospace;letter-spacing:2px;text-align:center;"><strong>${tempPassword}</strong></p>
       <p style="margin-top:12px;font-size:14px;color:#71717a;">Please log in and change your password from your profile page.</p>`
    : '';
  await sendEmail({
    to: volunteer.email,
    subject: 'Welcome to the Volunteer Portal! | Selamat Datang ke Portal Sukarelawan',
    html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;">
       <h2 style="color:#dc2626;">Welcome to Generasi Gemilang 🎉</h2>
       <p>Hello <strong>${volunteer.fullName}</strong>,</p>
       <p>Your volunteer portal has been activated! You can now log in to browse events, apply, and track your hours.</p>
       ${passwordSection}
       <p style="margin-top:24px;"><a href="${loginUrl}" style="background:#dc2626;color:white;padding:10px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Log in to the Portal</a></p>
       <p style="margin-top:24px;color:#a1a1aa;font-size:13px;">— Generasi Gemilang</p>
     </div>`,
  });
}

export async function sendVolunteerPasswordResetEmail(volunteer) {
  await sendPasswordResetEmail(volunteer.id, 'volunteer', volunteer.email);
}

export async function sendAdminPasswordResetEmail(user) {
  await sendPasswordResetEmail(user.id, 'admin', user.email);
}
