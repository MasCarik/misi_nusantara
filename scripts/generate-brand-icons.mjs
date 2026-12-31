import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const compassPath = join(root, "public/brand/compass-medallion.webp");

async function renderBrandIcon(size) {
  const inset = Math.max(1, Math.round(size * 0.06));
  const compassSize = size - inset * 2;
  const background = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <linearGradient id="forest" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#236b53"/><stop offset="1" stop-color="#092b24"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${Math.round(size * 0.29)}" fill="url(#forest)" stroke="#ecc267" stroke-opacity=".7"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.43}" fill="none" stroke="#d8fa72" stroke-opacity=".2" stroke-dasharray="${Math.max(1, size * 0.025)} ${Math.max(2, size * 0.05)}"/>
    </svg>
  `);

  return sharp(background)
    .composite([
      {
        input: await sharp(compassPath)
          .resize(compassSize, compassSize, { fit: "contain" })
          .png()
          .toBuffer(),
        left: inset,
        top: inset,
      },
    ])
    .png()
    .toBuffer();
}

await writeFile(join(root, "src/app/apple-icon.png"), await renderBrandIcon(180));

const faviconSizes = [16, 32, 48];
const faviconImages = await Promise.all(faviconSizes.map(renderBrandIcon));
const directorySize = 6 + faviconSizes.length * 16;
const totalSize = faviconImages.reduce((total, png) => total + png.length, directorySize);
const ico = Buffer.alloc(totalSize);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(faviconImages.length, 4);

let imageOffset = directorySize;
faviconImages.forEach((png, index) => {
  const entryOffset = 6 + index * 16;
  ico.writeUInt8(faviconSizes[index], entryOffset);
  ico.writeUInt8(faviconSizes[index], entryOffset + 1);
  ico.writeUInt8(0, entryOffset + 2);
  ico.writeUInt8(0, entryOffset + 3);
  ico.writeUInt16LE(1, entryOffset + 4);
  ico.writeUInt16LE(32, entryOffset + 6);
  ico.writeUInt32LE(png.length, entryOffset + 8);
  ico.writeUInt32LE(imageOffset, entryOffset + 12);
  png.copy(ico, imageOffset);
  imageOffset += png.length;
});

await writeFile(join(root, "src/app/favicon.ico"), ico);
