// Generates the full photography set with Gemini, art-directed to the brief:
// natural daylight, warm neutral interiors, muted palette, soft shadows,
// craftsmanship and lifestyle over posed portraiture, no eye contact with lens.
//
//   set GEMINI_API_KEY=...   (do not hard-code it)
//   npm run images:ai              regenerate anything missing
//   npm run images:ai -- --force   regenerate everything
//   npm run images:ai -- hero-atelier section-cloth    just these slots
//
// Output goes straight into src/assets/images/ at the exact spec dimensions,
// so Astro picks the new files up with no code changes.

import { mkdir, writeFile, access, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const KEY = process.env.GEMINI_API_KEY;
if (!KEY) {
  console.error('GEMINI_API_KEY is not set.');
  process.exit(1);
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src', 'assets', 'images');
const MODEL = process.env.GEMINI_IMAGE_GENERATION_MODEL ?? 'gemini-3-pro-image';

// Shared art direction appended to every prompt so the set reads as one shoot.
const LOOK = `Editorial photography, natural window daylight, warm neutral interior,
soft diffused shadows, muted desaturated palette of ivory, oatmeal, charcoal and
muted bronze. Shot on medium format film, fine grain, shallow depth of field,
calm and understated. Quiet luxury. No text, no logos, no watermarks, no
graphic overlays.`;

const NO_FACE = 'No eye contact with the camera. Face not visible or turned away.';

// [slug, aspect, width, height, prompt]
const SLOTS = [
  ['hero-atelier', '3:2', 2560, 1707,
   `Wool suiting swatch books open across a wooden table in a tailoring atelier, navy, grey and oatmeal cloths fanned out, horn buttons resting on a cream linen swatch. No people.`],

  ['hero-about', '16:9', 2400, 1350,
   `The interior of a small menswear boutique in the morning before opening. A rail of finished jackets, a wooden fitting stand, pale plaster walls, light falling across the floor. No people.`],

  ['hero-consultation', '16:9', 2400, 1350,
   `Close view of a man's hands fastening the waist button of a charcoal jacket during a fitting. Cropped at the chest. ${NO_FACE}`],

  ['hero-archive', '16:9', 2400, 1350,
   `A quiet room with finished garments hanging on a wooden rail, a folded length of cloth on a bench, dust in a shaft of daylight. No people.`],

  ['portrait-workroom', '4:5', 1200, 1500,
   `A tailor's hands smoothing a length of navy wool across a cutting table, tailor's chalk and shears beside it. Cropped at the forearms. No face.`],

  ['portrait-fitting', '4:5', 1200, 1500,
   `A hand placing a pin into the shoulder seam of a half-made jacket on a fitting stand, basting thread visible. Cropped close. No face.`],

  ['portrait-consult', '4:5', 1200, 1500,
   `A consultant adjusting the shoulder of a jacket on a client during a fitting, both seen from behind and side-on in a boutique. ${NO_FACE}`],

  ['section-cloth', '16:9', 1600, 900,
   `Macro study of finely woven grey wool suiting cloth, the twill visible, raking daylight across the weave. No people.`],

  ['section-thread', '16:9', 1600, 900,
   `Wooden spools of silk thread in muted tones resting on a worn workbench beside a thimble. No people.`],

  ['section-rail', '16:9', 1600, 900,
   `A rail of tailored jackets in navy, grey and brown, evenly spaced, photographed straight on in soft daylight. No people.`],

  ['section-repose', '16:9', 1600, 900,
   `A navy tailored jacket resting over the back of a wooden chair beside a window, one sleeve falling naturally. No people.`],

  ['case-collar', '4:3', 1400, 1050,
   `Detail of a shirt collar sitting under a jacket lapel at the neck, showing the collar roll and lapel line. Cropped at the jaw. ${NO_FACE}`],

  ['case-traveller', '4:3', 1400, 1050,
   `A man in a well-cut charcoal suit walking away across a pale marble floor, carrying a leather holdall, seen entirely from behind. ${NO_FACE}`],

  ['case-less-more', '4:3', 1400, 1050,
   `A single plain navy jacket on a wooden hanger against a pale plaster wall, nothing else in frame. Restrained and quiet. No people.`],

  ['journal-confidence', '4:3', 1200, 900,
   `A charcoal jacket laid flat on a linen surface, collar and lapel arranged with care. No people.`],

  ['journal-bowtie', '4:3', 1200, 900,
   `A dark silk bow tie resting beside a folded white dress shirt with a Marcella front. No people.`],

  ['journal-ease', '4:3', 1200, 900,
   `Macro study of warm brown and tan wool cloth folded to show its drape and softness. No people.`],

  ['journal-buttons', '4:3', 1200, 900,
   `An open palm holding four horn jacket buttons in mottled brown, close crop on the hand only. No face.`],

  ['journal-linen', '4:3', 1200, 900,
   `Macro study of pale natural linen cloth showing its open weave and soft creases. No people.`],

  ['journal-frames', '4:3', 1200, 900,
   `A pair of tortoiseshell spectacles resting on a folded newspaper beside a leather-strap watch. No people.`],

  ['journal-strap', '4:3', 1200, 900,
   `A dress watch with a brown leather strap resting on a linen surface, dial understated. No people.`],

  ['journal-loafers', '4:3', 1200, 900,
   `A pair of dark brown leather penny loafers resting on a wooden floor in daylight. No people.`],

  ['journal-drape', '4:3', 1200, 900,
   `Tailored grey trousers on a wooden hanger showing the drape from knee to hem over the shoe line. No people.`],

  ['journal-listening', '4:3', 1200, 900,
   `Two chairs and a low table in a quiet boutique consultation corner, a swatch book open on the table. No people.`],
];

// Portraits of the subject are generated from his own photograph. Supply the
// source with PORTRAIT_SOURCE; skipped entirely when it is not set.
const PORTRAIT_SOURCE = process.env.PORTRAIT_SOURCE;
const PORTRAITS = [
  ['portrait-primary', '4:5', 1200, 1500,
   `Restage this same man as an editorial environmental portrait in a menswear
    boutique. Keep his face, hair, beard, glasses and build faithful to the
    source. Dress him in a well-cut navy suit with a white shirt. He is turned
    three-quarters away, considering a rail of jackets. ${NO_FACE}`],
  ['portrait-connect', '4:5', 1200, 1500,
   `Restage this same man standing near a window in a boutique, in a charcoal
    suit, looking out and away from the camera. Keep his face, hair, beard,
    glasses and build faithful to the source. ${NO_FACE}`],
];

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));
const exists = (p) => access(p).then(() => true, () => false);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generate(prompt, aspect, sourceImage) {
  const parts = [{ text: `${prompt}\n\n${LOOK}` }];
  if (sourceImage) {
    parts.unshift({ inlineData: { mimeType: 'image/jpeg', data: sourceImage } });
  }

  const body = {
    contents: [{ parts }],
    generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: aspect } },
  };

  // Free tier throttles hard; back off and keep going rather than dying.
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${KEY}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    );

    if (res.status === 429) {
      const wait = attempt * 20_000;
      console.log(`      rate limited, waiting ${wait / 1000}s (attempt ${attempt}/5)`);
      await sleep(wait);
      continue;
    }

    const json = await res.json();
    if (json.error) throw new Error(`${json.error.status}: ${json.error.message?.split('\n')[0]}`);

    const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (!part) throw new Error('no image in response (possibly blocked by safety filters)');
    return Buffer.from(part.inlineData.data, 'base64');
  }
  throw new Error('gave up after 5 rate-limited attempts');
}

await mkdir(OUT, { recursive: true });

let source = null;
if (PORTRAIT_SOURCE) source = (await readFile(PORTRAIT_SOURCE)).toString('base64');
else console.log('PORTRAIT_SOURCE not set, skipping the two subject portraits.\n');

const queue = [...SLOTS, ...(source ? PORTRAITS : [])]
  .filter(([slug]) => (only.length ? only.includes(slug) : true));

let made = 0, skipped = 0;
const failed = [];

for (const [slug, aspect, w, h, prompt] of queue) {
  const dest = join(OUT, `${slug}.jpg`);
  if (!force && (await exists(dest))) { skipped++; continue; }

  const isPortrait = PORTRAITS.some(([s]) => s === slug);
  process.stdout.write(`  ${slug.padEnd(22)} ${w}x${h}  `);

  try {
    const raw = await generate(prompt, aspect, isPortrait ? source : null);
    // Gemini returns its own resolution; normalise to the spec dimensions.
    await sharp(raw).resize(w, h, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 88, mozjpeg: true }).toFile(dest);
    console.log('ok');
    made++;
  } catch (err) {
    console.log(`FAILED  ${err.message}`);
    failed.push(slug);
  }

  await sleep(4000); // stay under the per-minute cap
}

console.log(`\n${made} generated, ${skipped} already present, ${failed.length} failed`);
if (failed.length) {
  console.log(`retry with:  npm run images:ai -- --force ${failed.join(' ')}`);
  process.exit(1);
}
