// Builds the static site into out/ for Cloudflare. The Next.js API routes cannot be part of a static export, so
// app/api is moved aside for the build and always put back. (The same code runs in worker/index.ts in production.)
// Do not run this while the dev container is running: it briefly hides app/api from it.
import { existsSync, renameSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const api = 'app/api', held = '.api-held';
if (existsSync(held) && !existsSync(api)) renameSync(held, api); // recover from an interrupted earlier run
if (existsSync(api)) renameSync(api, held);
// The dev server leaves type stubs that reference app/api; they would fail the type check once app/api is moved aside.
rmSync('.next/dev/types', { recursive: true, force: true });
let status = 1;
try {
  const r = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], { stdio: 'inherit', env: { ...process.env, EXPORT: '1' } });
  status = r.status ?? 1;
} finally {
  if (existsSync(held)) renameSync(held, api);
}
process.exit(status);
