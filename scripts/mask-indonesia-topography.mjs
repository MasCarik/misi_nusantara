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
const terrainInfo = await sharp(terrainSourcePath).metadata();
if (!terrainInfo.width || !terrainInfo.height) {
  throw new Error("Ukuran raster topografi tidak dapat dibaca.");
}

// Render the SVG at its viewBox aspect ratio, then create a single-channel
// alpha mask. Supplying both dimensions to resize avoids sharp's SVG default
// 300×150 viewport from distorting the coastline mask before it is applied.
const mask = await sharp(Buffer.from(maskSvg), { density: 180 })
  .resize(terrainInfo.width, terrainInfo.height, { fit: "fill" })
  .flatten({ background: "#000000" })
  .greyscale()
  .threshold(1)
  .png()
  .toBuffer();

await sharp(terrainSourcePath)
  .joinChannel(mask)
  .webp({ quality: 90, alphaQuality: 92, effort: 5 })
  .toFile(terrainTempPath);
await rename(terrainTempPath, terrainPath);
