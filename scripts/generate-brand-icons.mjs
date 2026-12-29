import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svg = await readFile(join(root, "src/app/icon.svg"));

await sharp(svg)
  .resize(180, 180, { fit: "contain" })
  .png()
  .toFile(join(root, "src/app/apple-icon.png"));

const sizes = [16, 32, 48];
const pngs = await Promise.all(
  sizes.map((size) => sharp(svg).resize(size, size).png().toBuffer())
);
const directorySize = 6 + sizes.length * 16;
const totalSize = pngs.reduce((total, png) => total + png.length, directorySize);
const ico = Buffer.alloc(totalSize);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(sizes.length, 4);

let imageOffset = directorySize;
pngs.forEach((png, index) => {
  const entryOffset = 6 + index * 16;
  ico.writeUInt8(sizes[index] === 256 ? 0 : sizes[index], entryOffset);
  ico.writeUInt8(sizes[index] === 256 ? 0 : sizes[index], entryOffset + 1);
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
