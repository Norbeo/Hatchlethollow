// usage: node tools/slice-bg.mjs <sheet> <outDir> <startIndex> <cols> <rows>
import sharp from 'sharp';
import fs from 'node:fs';
const [sheet, out, start, cols, rows] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5], +process.argv[6]];
fs.mkdirSync(out, { recursive: true });
const img = sharp(sheet); const { width: W, height: H } = await img.metadata();
const cw = W / cols, ch = H / rows;
const mx = Math.round(cw * 0.03), my = Math.round(ch * 0.03); // marge pour éviter les séparateurs blancs
for (let i = 0; i < cols * rows; i++) {
  const x = Math.round((i % cols) * cw) + mx, y = Math.round(Math.floor(i / cols) * ch) + my;
  const w = Math.round(cw) - 2 * mx, h = Math.round(ch) - 2 * my;
  await sharp(sheet).extract({ left: x, top: y, width: w, height: h }).resize(720, 600, { fit: 'cover' }).png({ compressionLevel: 9, palette: true, quality: 85 }).toFile(`${out}/z${start + i}.png`);
  console.log('wrote', `${out}/z${start + i}.png`);
}
