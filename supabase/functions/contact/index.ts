import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const allowedOrigins = new Set([
  'https://asmakashif.github.io',
  'http://localhost:4200',
  'http://localhost:5173'
]);

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character] ?? character);

const json = (body: Record<string, unknown>, status: number, origin: string): Response => new Response(
  JSON.stringify(body),
  { status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' } }
);

async function hashRateKey(ip: string, pepper: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${ip}:${pepper}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('origin') ?? '';
  const isLocalDev = /^http:\/\/localhost:(4200|5173)$/.test(origin);
  if (!allowedOrigins.has(origin) && !isLocalDev) return new Response('Forbidden', { status: 403 });
  if (request.method === 'OPTIONS') return json({}, 204, origin);
  if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed.' }, 405, origin);

  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  if (!anonKey || request.headers.get('apikey') !== anonKey) return json({ ok: false, error: 'Request could not be authorized.' }, 401, origin);

  let payload: Record<string, unknown>;
  try { payload = await request.json(); }
  catch { return json({ ok: false, error: 'Please send a valid message.' }, 400, origin); }

  const name = typeof payload['name'] === 'string' ? payload['name'].trim() : '';
  const email = typeof payload['email'] === 'string' ? payload['email'].trim().toLowerCase() : '';
  const phone = typeof payload['phone'] === 'string' ? payload['phone'].trim() : '';
  const subject = typeof payload['subject'] === 'string' ? payload['subject'].trim() : '';
  const message = typeof payload['message'] === 'string' ? payload['message'].trim() : '';
  const consent = payload['consent'] === true;
  const honeypot = typeof payload['website'] === 'string' ? payload['website'].trim() : '';

  if (honeypot) return json({ ok: true, notifications: { email: true, sms: true } }, 200, origin);
  if (!consent || name.length < 1 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || phone.length > 30 || subject.length < 1 || subject.length > 160 || message.length < 10 || message.length > 4000) {
    return json({ ok: false, error: 'Please check the form fields and try again.' }, 400, origin);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const rateKey = await hashRateKey(ip, serviceKey);
  const { data: allowed, error: rateError } = await supabase.rpc('allow_contact_attempt', { p_ip_hash: rateKey });
  if (rateError) return json({ ok: false, error: 'The contact service is temporarily unavailable.' }, 503, origin);
  if (!allowed) return json({ ok: false, error: 'Too many messages were sent. Please try again in 15 minutes.' }, 429, origin);

  const { error: insertError } = await supabase.from('contact_requests').insert({
    name, email, phone: phone || null, subject, message, consent_at: new Date().toISOString()
  });
  if (insertError) return json({ ok: false, error: 'The message could not be saved. Please try again.' }, 503, origin);

  const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';
  const ownerEmail = Deno.env.get('OWNER_EMAIL') ?? '';
  const fromEmail = Deno.env.get('RESEND_FROM') ?? '';
  const sid = Deno.env.get('TWILIO_ACCOUNT_SID') ?? '';
  const token = Deno.env.get('TWILIO_AUTH_TOKEN') ?? '';
  const fromPhone = Deno.env.get('TWILIO_FROM') ?? '';
  const ownerPhone = Deno.env.get('OWNER_PHONE') ?? '';

  const emailTask = (async (): Promise<boolean> => {
    if (!resendKey || !ownerEmail || !fromEmail) return false;
    const body = [
      `New portfolio message from ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || 'Not provided'}`,
      `Subject: ${subject}`,
      '', message
    ].join('\n');
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: fromEmail, to: [ownerEmail], subject: `[Portfolio] ${subject}`, text: body, html: `<pre style="font:14px/1.6 sans-serif;white-space:pre-wrap">${escapeHtml(body)}</pre>`, reply_to: email })
    });
    return response.ok;
  })().catch(() => false);

  const smsTask = (async (): Promise<boolean> => {
    if (!sid || !token || !fromPhone || !ownerPhone) return false;
    const smsBody = `Portfolio message from ${name}: ${subject}. Reply to ${email}.`;
    const form = new URLSearchParams({ From: fromPhone, To: ownerPhone, Body: smsBody });
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: `Basic ${btoa(`${sid}:${token}`)}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString()
    });
    return response.ok;
  })().catch(() => false);

  const [emailSent, smsSent] = await Promise.all([emailTask, smsTask]);
  return json({ ok: true, notifications: { email: emailSent, sms: smsSent } }, 200, origin);
});

