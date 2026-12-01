// Usage: node scripts/optimize-hero-covers.cjs
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const root = path.resolve(__dirname, "..");
const destination = path.join(root, "public/assets/images/hero-01-12");
const old = "public/assets/images/hero-frames";
const additions = "05-assets-selecionados/01-12 atualização/MINIATURAS";
const images = [
  ...["frame-01", "frame-bia", "frame-mariam", "frame-02", "frame-04", "frame-11", "frame-07"].map(id => [old, `${id}.png`, id]),
  ...["SAVANA", "MGH", "ANGHELINE", "CARLA", "MATEUS", "RAFAEL"].map(id => [additions, `CAPA ${id}.jpg`, id.toLowerCase()]),
];
(async () => {
  fs.mkdirSync(destination, { recursive: true });
  let total = 0;
  for (const [directory, file, id] of images) {
    const output = path.join(destination, `${id}.webp`);
    await sharp(path.join(root, directory, file)).rotate().resize({ width: 540, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(output);
    const bytes = fs.statSync(output).size;
    total += bytes;
    console.log(`${id}: ${bytes} bytes`);
  }
  console.log(`Total: ${total} bytes`);
})().catch(error => { console.error(error); process.exitCode = 1; });
