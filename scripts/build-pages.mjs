// The GitHub Pages site: the docs (apps/docs, relative base) at the root and the demo app (apps/demo) under demo/.
// Expo needs the demo's absolute URL prefix: DEMO_BASE_URL (default /vessel-ui/demo, the project Pages path).
//   node scripts/build-pages.mjs  →  apps/docs/dist (index.html, demo/index.html, …)
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { command, npm, ROOT } from './run.mjs'

const out = join(ROOT, 'apps/docs/dist')
const base = process.env.DEMO_BASE_URL || '/vessel-ui/demo'
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: ROOT, stdio: 'inherit', ...opts })

const demo = join(ROOT, 'apps/demo')
run(...npm('run', 'docs:build'))
run(...command('expo', 'expo', ['export', '--platform', 'web', '--output-dir', join(out, 'demo')], demo), {
  cwd: demo,
  // From demo/ the site is one folder up: the demo links back to it.
  env: { ...process.env, DEMO_BASE_URL: base, EXPO_PUBLIC_SITE_URL: '../' },
})
if (!existsSync(join(out, 'demo/index.html'))) throw new Error('demo export wrote no index.html')
console.log(`pages: ${out} (demo at ${base}/)`)
