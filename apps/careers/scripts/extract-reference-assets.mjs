// Derives temporary brand and photo assets from the approved reference screenshots.
// Replace public/brand and public/images with the original artwork when supplied.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const refs = path.resolve(app, "../../docs/design/references/careers");
const images = path.join(app, "public/images");
const brand = path.join(app, "public/brand");

// name: [reference file, left, top, right, bottom] in reference pixels
const photos = {
  "hero-landing": ["Elegant HIMARK Careers Portal.png", 900, 43, 1672, 283],
  "building-sign-band": ["Elegant HIMARK Careers Portal.png", 0, 426, 690, 598],
  "portrait-spotlight": ["Elegant HIMARK Careers Portal.png", 486, 712, 849, 827],
  "hero-all": ["AVENUE Careers Opportunities Dashboard-1.png", 660, 59, 1672, 267],
  "hero-featured": ["AVENUE Careers Featured Opportunities-2.png", 450, 49, 1199, 300],
  "hero-recent": ["AVENUE Careers Recently Added Opportunities-3.png", 940, 43, 1672, 229],
  "hero-saved": ["AVENUE Careers Saved Opportunities Dashboard-4.png", 780, 58, 1672, 235],
  "building-life-band": ["AVENUE Careers Featured Opportunities-2.png", 0, 898, 620, 1091],
  "hero-job": ["ChatGPT Image Dec 10, 2026, 05_06_07 PM-1.png", 960, 39, 1672, 216],
  "hero-success": ["ChatGPT Image Dec 10, 2026, 05_06_16 PM-5.png", 1090, 40, 1672, 230],
  "category-finance": ["Premium Finance Careers Opportunities Page-1.png", 640, 59, 1672, 410],
  "category-corporate-services": ["HIMARK AVENUE Corporate Careers Page-4.png", 640, 63, 1672, 420],
  "category-marketing-communications": ["HIMARK AVENUE Marketing Careers-3.png", 635, 59, 1672, 443],
  "category-people-culture": ["People & Culture Careers Portal-2.png", 640, 60, 1672, 415],
  "category-business-strategy": ["Life at HIMARK Careers Page-9.png", 662, 60, 1672, 349],
  "category-operations": ["Life at HIMARK Careers Page-9.png", 95, 574, 835, 730],
  "category-technology-data": ["HIMARK Avenue Career Development Page-2.png", 612, 59, 1672, 372],
  "category-engineering": ["HIMARK Careers_ Build What’s Next-6.png", 640, 71, 1672, 576],
  "hero-career-development": ["HIMARK Avenue Career Development Page-2.png", 612, 59, 1672, 372],
  "hero-help": ["HIMARK Avenue Careers Help Centre-3.png", 665, 62, 1672, 344],
  "hero-life": ["Life at HIMARK_ People, Purpose, Progress-1.png", 515, 66, 1672, 418],
  "life-story": ["Life at HIMARK_ People, Purpose, Progress-1.png", 935, 456, 1248, 647],
  "learning-technical": ["HIMARK Avenue Career Development Page-2.png", 104, 618, 427, 701],
  "learning-leadership": ["HIMARK Avenue Career Development Page-2.png", 448, 618, 765, 701],
  "learning-professional": ["HIMARK Avenue Career Development Page-2.png", 786, 618, 1110, 701],
  "panel-dark": ["Build What’s Next with HIMARK-1.png", 1000, 345, 1500, 925],
  "panel-growth": ["HIMARK Avenue Career Development Page-2.png", 1475, 560, 1625, 778],
  "auth-portrait": ["AVENUE HIMARK Careers Hero Banner-12.png", 860, 0, 1672, 941],
  "auth-architecture": ["AVENUE Careers Sign-In Split Hero-4.png", 960, 320, 1672, 941],
  "avatar-candidate": ["AVENUE HIMARK Careers Hero Banner-12.png", 1070, 150, 1430, 510],
};

const crop = (file, l, t, r, b) =>
  sharp(path.join(refs, file)).extract({ left: l, top: t, width: r - l, height: b - t });

// Turns flat-background lettering into a transparent single-colour mark.
async function mark(name, [file, l, t, r, b], rgb, invert) {
  const { data, info } = await crop(file, l, t, r, b)
    .resize({ width: (r - l) * 2, kernel: "lanczos3" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const bg = data[0];
  let ink = bg;
  for (const v of data) ink = invert ? Math.max(ink, v) : Math.min(ink, v);
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    let a = (data[i * info.channels] - bg) / (ink - bg);
    a = a < 0.06 ? 0 : Math.min(1, a * 1.15);
    out.set([...rgb, Math.round(a * 255)], i * 4);
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim()
    .png()
    .toFile(path.join(brand, `${name}.png`));
}

await mkdir(images, { recursive: true });
await mkdir(brand, { recursive: true });

for (const [name, [file, ...box]] of Object.entries(photos)) {
  await crop(file, ...box).webp({ quality: 86 }).toFile(path.join(images, `${name}.webp`));
}

const himark = ["HIMARK Avenue Careers Help Centre-3.png", 90, 838, 220, 870];
await mark("himark-wordmark-white", himark, [255, 255, 255], true);

// The AVENUE wordmarks and monogram in public/brand are supplied artwork: read them, never write them.
// Their transparent margins are trimmed into derived/ so they size predictably.
const derived = path.join(brand, "derived");
await mkdir(derived, { recursive: true });
for (const [name, width] of [["avenue-wordmark-navy", 640], ["avenue-wordmark-white", 640], ["avenue-monogram", 192]]) {
  const trimmed = await sharp(path.join(brand, `${name}.png`)).trim().toBuffer();
  const { width: w, height: h } = await sharp(trimmed)
    .resize({ width })
    .png()
    .toFile(path.join(derived, `${name}.png`));
  console.log(name, w, h);
}

// Browser icons come straight from the supplied monogram: transparent, filling the tile.
const glyph = await sharp(path.join(brand, "avenue-monogram.png")).trim().toBuffer();
const clear = "#ffffff00";
const icon = async (size) => {
  const pad = Math.max(0, Math.round(size * 0.03));
  const inner = await sharp(glyph).resize(size - pad * 2, size - pad * 2, { fit: "contain", background: clear }).png().toBuffer();
  return sharp(inner).extend({ top: pad, bottom: pad, left: pad, right: pad, background: clear }).png().toBuffer();
};
await writeFile(path.join(brand, "icon.png"), await icon(512));
// iOS paints transparency black, so the home-screen icon sits on white.
await sharp(await icon(152)).extend({ top: 14, bottom: 14, left: 14, right: 14, background: "#ffffff" }).flatten({ background: "#ffffff" }).png().toFile(path.join(brand, "apple-icon.png"));

// favicon.ico (16, 32, 48 px), which browsers request on their own.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map(icon));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
frames.forEach((image, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(sizes[i], entry);
  header.writeUInt8(sizes[i], entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(image.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile(path.join(brand, "../favicon.ico"), Buffer.concat([header, ...frames]));
console.log(`Wrote ${Object.keys(photos).length} photos.`);
