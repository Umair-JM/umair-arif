// Downloads the art-directed photography set into src/assets/images.
// Source: Unsplash (free to use commercially, no attribution required — see IMAGERY.md).
// Re-runs skip files that already exist, so dropping in real photography is as
// simple as overwriting a file with the same name.

import { mkdir, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'images');

// [filename, unsplash id, width, height]
// Dimensions follow the art-direction spec:
//   hero 1920×1280 (delivered at 2560 for retina) · section 1600×900
//   portrait 1200×1500 · case study 1400×1050 · journal 1200×900
const MANIFEST = [
  ['hero-atelier.jpg',        'photo-1633655442356-ab2dbc69c772', 2560, 1707],
  ['hero-about.jpg',          'photo-1441984904996-e0b6ba687e04', 2400, 1350],
  ['hero-consultation.jpg',   'photo-1498712938623-d2bee166c195', 2400, 1350],
  ['hero-archive.jpg',        'photo-1577640613079-a6052668884f', 2400, 1350],

  ['portrait-primary.jpg',    'photo-1633655442164-da26330e85b4', 1200, 1500],
  ['portrait-connect.jpg',    'photo-1515736076039-a3ca66043b27', 1200, 1500],
  ['portrait-workroom.jpg',   'photo-1606501126768-b78d4569d3f9', 1200, 1500],
  ['portrait-fitting.jpg',    'photo-1457972657980-4c9fddebec8d', 1200, 1500],
  ['portrait-consult.jpg',    'photo-1753162659136-2fc3af2c8335', 1200, 1500],

  ['section-cloth.jpg',       'photo-1643313262988-cdc5f50c6019', 1600, 900],
  ['section-thread.jpg',      'photo-1568288796918-03e7d93306bd', 1600, 900],
  ['section-rail.jpg',        'photo-1595991209266-5ff5a3a2f008', 1600, 900],
  ['section-repose.jpg',      'photo-1585412459212-8def26f7e84c', 1600, 900],

  ['case-collar.jpg',         'photo-1760040803894-165c1f834c0f', 1400, 1050],
  ['case-traveller.jpg',      'photo-1764777871673-2dc91da299d8', 1400, 1050],
  ['case-less-more.jpg',      'photo-1600091106710-7be582d40984', 1400, 1050],

  ['journal-confidence.jpg',  'photo-1611937663641-5cef5189d71b', 1200, 900],
  ['journal-bowtie.jpg',      'photo-1783369997489-705490fe5a82', 1200, 900],
  ['journal-ease.jpg',        'photo-1705493254146-710211d851fa', 1200, 900],
  ['journal-buttons.jpg',     'photo-1633655442017-3b2a701ec705', 1200, 900],
  ['journal-linen.jpg',       'photo-1602706294170-1fed8eecd9f9', 1200, 900],
  ['journal-frames.jpg',      'photo-1542702942-01343dd60a84',    1200, 900],
  ['journal-strap.jpg',       'photo-1604727199378-bf5dd08726ad', 1200, 900],
  ['journal-loafers.jpg',     'photo-1653869225353-8101df710ff4', 1200, 900],
  ['journal-drape.jpg',       'photo-1618886614638-80e3c103d31a', 1200, 900],
  ['journal-listening.jpg',   'photo-1441986300917-64674bd600d8', 1200, 900],
];

const exists = (p) => access(p).then(() => true, () => false);

await mkdir(OUT, { recursive: true });

let downloaded = 0, skipped = 0;
const failures = [];

for (const [name, id, w, h] of MANIFEST) {
  const dest = join(OUT, name);
  if (await exists(dest)) { skipped++; continue; }

  const url = `https://images.unsplash.com/${id}?fm=jpg&q=88&fit=crop&crop=entropy&w=${w}&h=${h}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    // A valid JPEG starts FF D8 FF — guards against an HTML error page landing on disk.
    if (buf.length < 10_000 || buf[0] !== 0xff || buf[1] !== 0xd8) {
      throw new Error(`not a jpeg (${buf.length} bytes)`);
    }
    await writeFile(dest, buf);
    console.log(`  ✓ ${name.padEnd(26)} ${(buf.length / 1024).toFixed(0)} KB`);
    downloaded++;
  } catch (err) {
    console.error(`  ✗ ${name.padEnd(26)} ${err.message}`);
    failures.push(name);
  }
}

console.log(`\n${downloaded} downloaded · ${skipped} already present · ${failures.length} failed`);
if (failures.length) {
  console.error(`Failed: ${failures.join(', ')}`);
  process.exit(1);
}
