import { readFile, rename } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const coastlinePath = join(root, "public/maps/indonesia-coastlines.svg");
const terrainSourcePath = join(root, "public/maps/indonesia-topography.webp");
const terrainPath = join(root, "public/maps/indonesia-topography-islands.webp");
const terrainTempPath = join(root, "public/maps/indonesia-topography-islands.tmp.webp");

const coastlineSvg = await readFile(coastlinePath, "utf8");
const groupTag = coastlineSvg.match(/<g\b[^>]*>/)?.[0];
if (!groupTag) throw new Error("Grup geometri garis pantai tidak ditemukan.");

const maskSvg = coastlineSvg.replace(
  groupTag,
  '<g fill="#ffffff" fill-opacity="1" stroke="none">'
);
const { data: maskPixels, info: maskInfo } = await sharp(Buffer.from(maskSvg))
  .resize(1800, 660)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { data: terrainPixels, info: terrainInfo } = await sharp(terrainSourcePath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

if (maskInfo.width !== terrainInfo.width || maskInfo.height !== terrainInfo.height) {
  throw new Error("Mask garis pantai dan raster topografi tidak sejajar.");
}

for (let pixel = 0; pixel < terrainInfo.width * terrainInfo.height; pixel += 1) {
  const offset = pixel * 4;
  const red = terrainPixels[offset];
  const green = terrainPixels[offset + 1];
  const blue = terrainPixels[offset + 2];
  const isSeaColor = blue > green + 12 && blue > red + 35;
  terrainPixels[offset + 3] = isSeaColor ? 0 : maskPixels[offset + 3];
}

await sharp(terrainPixels, { raw: terrainInfo })
  .webp({ quality: 90, alphaQuality: 92, effort: 5 })
  .toFile(terrainTempPath);
await rename(terrainTempPath, terrainPath);
