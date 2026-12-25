import { handleContact, type ContactEnv } from '@/lib/contact-handler';

// Local preview and Docker only. On Cloudflare the same handler runs in worker/index.ts.
export async function POST(request: Request) {
  return handleContact(request, process.env as ContactEnv, { strictOrigin: process.env.NODE_ENV === 'production' });
}
