import sharp from 'sharp';

const INPUT  = 'C:\\Users\\55119\\Downloads\\Design sem nome (5).png';
const OUTPUT = 'C:\\Users\\55119\\Downloads\\iad-deploy\\logo.png';

const { data, info } = await sharp(INPUT)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height } = info;
const px = new Uint8Array(data.buffer);

// Remove pixels brancos/quase-brancos (fundo), preserva tons ivory/champagne
// Ivory = #F4EFE6 (244,239,230) → mantém
// Branco = #FFFFFF (255,255,255) → remove
const THRESHOLD = 252;

for (let i = 0; i < width * height; i++) {
  const r = px[i * 4 + 0];
  const g = px[i * 4 + 1];
  const b = px[i * 4 + 2];
  if (r >= THRESHOLD && g >= THRESHOLD && b >= THRESHOLD) {
    px[i * 4 + 3] = 0; // transparente
  }
}

await sharp(Buffer.from(px), { raw: { width, height, channels: 4 } })
  .png()
  .toFile(OUTPUT);

console.log('✓ logo.png com fundo transparente salvo em', OUTPUT);
