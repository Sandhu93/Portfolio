/* Contact form delivery, shared by the Next.js route (local preview) and the Cloudflare Worker (production).
   It uses only web-standard APIs, so it runs in both. Secrets come in through `env`, never from the browser. */
export type ContactEnv = {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_FROM_EMAIL?: string;
};

const destination = 'sandeep@techembers.com';
const categories = new Set(['GenAI for an IoT product', 'Firmware or hardware', 'Full-stack or AI product', 'Something else']);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function handleContact(request: Request, env: ContactEnv, opts: { strictOrigin: boolean }): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (opts.strictOrigin && request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'Request origin is not allowed.' }, 403);

  const raw = await request.text();
  if (raw.length > 8192) return json({ error: 'Request is too large.' }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (!body || typeof body !== 'object') return json({ error: 'Invalid request.' }, 400);

  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const name = text(body.name), email = text(body.email), category = text(body.category), message = text(body.message);
  if (body.website) return json({ error: 'Message could not be sent.' }, 400); // honeypot field was filled in
  if (name.length < 1 || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !categories.has(category) || message.length < 10 || message.length > 5000)
    return json({ error: 'Check the name, email and message fields.' }, 400);

  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) return json({ error: 'Secure form delivery is not configured yet. Please email sandeep@techembers.com.' }, 503);
  const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: typeof body.turnstileToken === 'string' ? body.turnstileToken : '' }),
  });
  const verdict = (await check.json().catch(() => ({ success: false }))) as { success?: boolean; hostname?: string };
  if (!verdict.success || (verdict.hostname && verdict.hostname !== new URL(request.url).hostname)) return json({ error: 'Security check failed. Please try again.' }, 400);

  const apiKey = env.RESEND_API_KEY, from = env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) return json({ error: 'Email delivery is not configured yet. Please email sandeep@techembers.com.' }, 503);
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: [destination], reply_to: email, subject: `Portfolio enquiry: ${category}`, text: `Name: ${name}\nEmail: ${email}\nProject: ${category}\n\n${message}` }),
  });
  if (!sent.ok) return json({ error: 'The message could not be delivered. Please email sandeep@techembers.com.' }, 502);
  return json({ ok: true });
}
