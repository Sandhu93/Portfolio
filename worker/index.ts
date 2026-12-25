/* Cloudflare Worker entry. Static pages are served straight from the assets binding without running this code
   (see run_worker_first in wrangler.jsonc); only /api/* reaches it. Types are declared here so no extra package is needed. */
import { handleContact, type ContactEnv } from '../lib/contact-handler';

type Env = ContactEnv & { ASSETS: { fetch(request: Request): Promise<Response> } };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact') return handleContact(request, env, { strictOrigin: true });
    if (pathname.startsWith('/api/')) return new Response(JSON.stringify({ error: 'Not found.' }), { status: 404, headers: { 'content-type': 'application/json' } });
    return env.ASSETS.fetch(request);
  },
};
