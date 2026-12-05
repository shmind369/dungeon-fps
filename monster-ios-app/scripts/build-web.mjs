// Copies the Monster Generator web app into ./www (which Capacitor bundles into the iOS app).
// The source lives in the "games" repository (games/monster-generator). In CI it is checked out next to this repo;
// locally, point MONSTER_SRC at the folder.
import { cpSync, rmSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(process.env.MONSTER_SRC || join(here, '..', '..', 'games-src', 'games', 'monster-generator'));
const dst = join(here, '..', 'www');
if (!existsSync(join(src, 'index.html'))) { console.error('Monster Generator sources not found at', src, '(set MONSTER_SRC)'); process.exit(1); }
rmSync(dst, { recursive: true, force: true }); mkdirSync(dst, { recursive: true });
for (const f of ['index.html', 'app.js', 'names.js', 'backgrounds.js', 'native.js']) cpSync(join(src, f), join(dst, f));
for (const d of ['vendor', 'assets']) cpSync(join(src, d), join(dst, d), { recursive: true });
const html = readFileSync(join(dst, 'index.html'), 'utf8');
const missing = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !existsSync(join(dst, f)));
if (missing.length) { console.error('missing script files in www:', missing.join(', ')); process.exit(1); }
console.log('www ready from', src);
