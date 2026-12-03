/**
 * Bhunex careers applications — Cloudflare Pages Function (POST /api/careers)
 *
 * Receives the careers form (with resume + optional cover letter), then using Resend (https://resend.com):
 *   1. emails the application and attachments to Bhunex
 *   2. sends the applicant an automatic acknowledgement from no-reply@bhunex.com
 * No npm packages needed.
 *
 * Set in Cloudflare → Workers & Pages → bhunex → Settings → Variables and Secrets:
 *   RESEND_API_KEY    (Secret, required)  your Resend API key, e.g. re_xxxxxxxx
 *   CAREERS_TO_EMAIL  (Text, optional)    where applications go (comma-separated). Default below.
 *   CAREERS_FROM      (Text, optional)    sender for both emails. Default below.
 *   CALLMEBOT_APIKEY  (Secret, optional)  turns on a WhatsApp alert for every application, sent to
 *                                         WHATSAPP_NUMBER through CallMeBot (https://www.callmebot.com).
 *   WHATSAPP_NUMBER   (Text, optional)    number for the alert, international format, no +. Default below.
 * The sender's domain (bhunex.com) must be verified in Resend → Domains.
 */

const DEFAULT_TO = 'Bhupeen123@gmail.com';
const DEFAULT_FROM = 'Bhunex Careers <no-reply@bhunex.com>';
const DEFAULT_WHATSAPP = '61420717327';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per file
const FILE_TYPES = {
  pdf: { mime: 'application/pdf', magic: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', magic: [0x50, 0x4b, 0x03, 0x04] }, // ZIP
  doc: { mime: 'application/msword', magic: [0xd0, 0xcf, 0x11, 0xe0] }, // OLE
};
const AREAS = ['Artificial Intelligence', 'Business Automation', 'Cybersecurity', 'Managed IT Services', 'Website Development', 'Mobile App Development', 'Not sure yet'];
const LEVELS = ['Graduate / Early career', 'Experienced professional'];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const clean = (value, max) => String(value || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const oneLine = (value, max) => clean(value, max).replace(/[\r\n]+/g, ' ');
const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

async function readAttachment(file, label, required) {
  if (!file || typeof file === 'string' || file.size === 0) {
    if (required) throw new Error(`Please attach your ${label}.`);
    return null;
  }
  if (file.size > MAX_FILE_BYTES) throw new Error(`Your ${label} is larger than 5 MB.`);
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const type = FILE_TYPES[ext];
  if (!type) throw new Error(`Please upload your ${label} as a PDF or Word document.`);
  const buffer = await file.arrayBuffer();
  const head = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
  if (!type.magic.every((b, i) => head[i] === b)) throw new Error(`Your ${label} doesn't look like a valid ${ext.toUpperCase()} file.`);
  const safeName = oneLine(file.name, 120).replace(/[^\w.\- ()]/g, '_') || `${label}.${ext}`;
  return { filename: safeName, content: toBase64(buffer), content_type: type.mime };
}

export async function onRequestPost({ request, env }) {
  // Only accept submissions from this site
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false, error: 'Request not allowed.' }, 403);

  if (!env.RESEND_API_KEY && !env.CALLMEBOT_APIKEY) {
    return json({ ok: false, error: 'Online applications are not set up yet.' }, 503);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'Your application could not be read.' }, 400);
  }

  // Spam trap: real visitors never fill the hidden "website" field
  if (clean(form.get('website'), 200)) return json({ ok: true });

  const name = oneLine(form.get('name'), 100);
  const email = oneLine(form.get('email'), 200);
  const linkedin = oneLine(form.get('linkedin'), 300);
  const message = clean(form.get('message'), 5000);
  const area = AREAS.includes(form.get('area')) ? form.get('area') : 'Not sure yet';
  const level = LEVELS.includes(form.get('level')) ? form.get('level') : LEVELS[0];

  if (!name) return json({ ok: false, error: 'Please enter your name.' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: 'Please enter a valid email address.' }, 400);
  if (linkedin && !/^https?:\/\/\S+$/i.test(linkedin)) return json({ ok: false, error: 'Please enter a full LinkedIn link starting with https://' }, 400);
  if (!message) return json({ ok: false, error: 'Please tell us a little about yourself.' }, 400);

  let attachments;
  try {
    attachments = [
      await readAttachment(form.get('resume'), 'resume', true),
      await readAttachment(form.get('coverLetter'), 'cover letter', false),
    ].filter(Boolean);
  } catch (err) {
    return json({ ok: false, error: err.message }, 400);
  }

  const rows = [
    ['Name', name],
    ['Email', email],
    ['Area of interest', area],
    ['Experience level', level],
    ['LinkedIn', linkedin || '—'],
    ['Attachments', attachments.map((a) => a.filename).join(', ')],
  ];
  const html = `
    <h2 style="font-family:Arial,sans-serif;color:#0a204e">New careers application</h2>
    <table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      ${rows.map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#555;vertical-align:top"><strong>${k}</strong></td><td style="padding:6px 0">${escapeHtml(v)}</td></tr>`).join('')}
    </table>
    <h3 style="font-family:Arial,sans-serif;color:#0a204e">About the applicant</h3>
    <p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(message)}</p>
    <p style="font-family:Arial,sans-serif;font-size:12px;color:#888">Sent from the Careers page on bhunex.com. Reply to this email to respond to the applicant.</p>`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nAbout the applicant:\n${message}\n`;

  const from = env.CAREERS_FROM || DEFAULT_FROM;
  const sendEmail = (payload) =>
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, ...payload }),
    });

  // 1. Application to Bhunex (reply goes straight to the applicant)
  let emailed = false;
  if (env.RESEND_API_KEY) try {
    const res = await sendEmail({
      to: (env.CAREERS_TO_EMAIL || DEFAULT_TO).split(',').map((s) => s.trim()).filter(Boolean),
      reply_to: email,
      subject: `Careers application – ${name} – ${area} (${level})`,
      html,
      text,
      attachments,
    });
    emailed = res.ok;
    if (!res.ok) console.error('Resend error (application)', res.status, await res.text().catch(() => ''));
  } catch (err) {
    console.error('Application email failed', err);
  }

  // 1b. Optional WhatsApp alert (CallMeBot). Also a backup if the email didn't go through.
  let whatsapped = false;
  if (env.CALLMEBOT_APIKEY) {
    const alert = [
      '*New Bhunex careers application*',
      `Name: ${name}`,
      `Email: ${email}`,
      `Area: ${area} (${level})`,
      linkedin ? `LinkedIn: ${linkedin}` : null,
      `Files: ${attachments.map((a) => a.filename).join(', ')}`,
      `About: ${message.length > 400 ? `${message.slice(0, 400)}…` : message}`,
      emailed
        ? 'Full application and CV are in your email.'
        : env.RESEND_API_KEY
          ? '⚠️ The email did NOT send, so the CV wasn\'t delivered. Please ask the applicant to email it.'
          : 'CVs can\'t be sent over WhatsApp. Please ask the applicant to email theirs.',
    ].filter(Boolean).join('\n');
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(env.WHATSAPP_NUMBER || DEFAULT_WHATSAPP)}&apikey=${encodeURIComponent(env.CALLMEBOT_APIKEY)}&text=${encodeURIComponent(alert)}`;
      const wa = await fetch(url);
      whatsapped = wa.ok;
      if (!wa.ok) console.error('CallMeBot error', wa.status, await wa.text().catch(() => ''));
    } catch (err) {
      console.error('WhatsApp alert failed', err);
    }
  }

  // The application counts as received if it reached Bhunex by email or WhatsApp
  if (!emailed && !whatsapped) {
    return json({ ok: false, error: 'Sorry, your application could not be sent right now.' }, 502);
  }

  // 2. Automatic acknowledgement to the applicant (a failure here doesn't fail the application)
  const firstName = name.split(' ')[0];
  const ackText = `Hi ${firstName},

Thank you for your interest in a career with Bhunex. We've received your application for ${area} (${level}).

Our team will review your details and be in touch when a suitable opportunity comes up. In the meantime, you can follow Bhunex on LinkedIn for news and future roles: https://www.linkedin.com/company/95758660/

Kind regards,
Bhunex
https://bhunex.com

This is an automated message from a no-reply address, so please don't reply to this email.`;
  const ackHtml = `
    <div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2a44;max-width:560px">
      <p>Hi ${escapeHtml(firstName)},</p>
      <p>Thank you for your interest in a career with <strong>Bhunex</strong>. We&rsquo;ve received your application for <strong>${escapeHtml(area)}</strong> (${escapeHtml(level)}).</p>
      <p>Our team will review your details and be in touch when a suitable opportunity comes up. In the meantime, you can <a href="https://www.linkedin.com/company/95758660/" style="color:#1e56a0">follow Bhunex on LinkedIn</a> for news and future roles.</p>
      <p>Kind regards,<br><strong>Bhunex</strong><br><a href="https://bhunex.com" style="color:#1e56a0">bhunex.com</a></p>
      <p style="font-size:12px;color:#888;border-top:1px solid #e5e9f2;padding-top:12px;margin-top:24px">This is an automated message from a no-reply address, so please don&rsquo;t reply to this email.</p>
    </div>`;
  if (emailed) try {
    const ack = await sendEmail({ to: [email], subject: 'Thanks for your interest in Bhunex', html: ackHtml, text: ackText });
    if (!ack.ok) console.error('Resend error (acknowledgement)', ack.status, await ack.text().catch(() => ''));
  } catch (err) {
    console.error('Acknowledgement failed', err);
  }

  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: 'Method not allowed.' }, 405);
