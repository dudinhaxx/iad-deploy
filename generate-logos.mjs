import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'fs';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BG = '#1B3A2F';       // --imperial
const IVORY = '#F4EFE6';    // --ivory
const GOLD = '#B8965A';     // --champagne

// SVG wreath builder (mirrors the page JS)
function buildWreathSVG(cx, cy, r, color, accent, count, leafRx, leafRy, starRadius, gap) {
  const halfGap = gap / 2;
  const splay = 70;
  const tip = -leafRy;
  const d = `M 0 ${tip} C ${leafRx} ${-leafRy*0.7} ${leafRx} ${-leafRy*0.3} 0 0 C ${-leafRx} ${-leafRy*0.3} ${-leafRx} ${-leafRy*0.7} 0 ${tip} Z`;

  function arcLeafPairs(startAngle, endAngle, tipTilt) {
    const leaves = [];
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const a = startAngle + t * (endAngle - startAngle);
      const rad = a * Math.PI / 180;
      const x = cx + r * Math.cos(rad);
      const y = cy + r * Math.sin(rad);
      const tangentRot = a + 90 + tipTilt;
      leaves.push({ x, y, rot: tangentRot + splay });
      leaves.push({ x, y, rot: tangentRot - splay });
    }
    return leaves;
  }

  const leftLeaves  = arcLeafPairs(90, 270 - halfGap,  90);
  const rightLeaves = arcLeafPairs(90, -90 + halfGap, -90);
  const allLeaves = [...leftLeaves, ...rightLeaves];

  const leafPaths = allLeaves.map(l =>
    `<g transform="translate(${l.x} ${l.y}) rotate(${l.rot})"><path d="${d}" fill="${color}"/></g>`
  ).join('\n');

  const sr = starRadius;
  const starPoints = [
    `0,${-sr}`, `${sr*0.3},${-sr*0.3}`, `${sr},${-sr*0.3}`,
    `${sr*0.42},${sr*0.13}`, `${sr*0.58},${sr}`, `0,${sr*0.44}`,
    `${-sr*0.58},${sr}`, `${-sr*0.42},${sr*0.13}`,
    `${-sr},${-sr*0.3}`, `${-sr*0.3},${-sr*0.3}`
  ].join(' ');

  const star = `<g transform="translate(${cx} ${cy - r})"><polygon points="${starPoints}" fill="${accent}"/></g>`;

  return `${leafPaths}\n${star}`;
}

const googleFonts = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Pinyon+Script&display=swap');`;

// ── Logo 1: coroa + IAD centralizado (x=cx+8 compensa letter-spacing) ──
function logo1HTML() {
  const cx = 300, cy = 300, r = 230;
  // x offset = (letter-spacing × font-size × chars) / 2  ≈  cx + 8 proporcionalmente
  // font 154px → offset ≈ 154/92 × 8 ≈ 13
  const wreath = buildWreathSVG(cx, cy, r, IVORY, GOLD, 22, 2.6, 9, 11, 38);
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
  ${googleFonts}
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background:${BG}; width:600px; height:600px; display:flex; align-items:center; justify-content:center; }
</style></head><body>
<svg viewBox="0 0 600 600" width="600" height="600" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  ${wreath}
  <text x="${cx + 13}" y="${cy}"
    text-anchor="middle" dominant-baseline="central"
    fill="${IVORY}"
    style="font-family:'Fraunces',serif;font-size:154px;font-weight:500;letter-spacing:0.06em;font-variation-settings:'opsz' 144;">
    IAD
  </text>
</svg>
</body></html>`;
}

// ── Logo 2: coroa + IAD + cursivo Pinyon Script abaixo ──────────
function logo2HTML() {
  const cx = 400, cy = 400, r = 305;
  // font 196px → offset ≈ 196/92 × 8 ≈ 17
  const wreath = buildWreathSVG(cx, cy, r, IVORY, GOLD, 22, 2.6, 9, 11, 38);
  const iadY  = Math.round(cy - r * 0.085);  // levemente acima do centro
  const lineY = Math.round(iadY + r * 0.40);
  const c1Y   = Math.round(lineY + r * 0.12);
  const c2Y   = Math.round(c1Y  + r * 0.115);
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
  ${googleFonts}
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background:${BG}; width:800px; height:800px; display:flex; align-items:center; justify-content:center; }
</style></head><body>
<svg viewBox="0 0 800 800" width="800" height="800" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  ${wreath}
  <!-- IAD — x corrigido para centramento óptico -->
  <text x="${cx + 17}" y="${iadY}"
    text-anchor="middle" dominant-baseline="central"
    fill="${IVORY}"
    style="font-family:'Fraunces',serif;font-size:196px;font-weight:500;letter-spacing:0.06em;font-variation-settings:'opsz' 144;">
    IAD
  </text>
  <!-- Linha divisória champagne -->
  <line x1="${cx - 90}" y1="${lineY}" x2="${cx + 90}" y2="${lineY}" stroke="${GOLD}" stroke-width="1.2"/>
  <!-- Cursivo Pinyon Script -->
  <text x="${cx}" y="${c1Y}"
    text-anchor="middle" dominant-baseline="central"
    fill="${IVORY}"
    style="font-family:'Pinyon Script',cursive;font-size:38px;">
    Instituto de Aperfeiçoamento
  </text>
  <text x="${cx}" y="${c2Y}"
    text-anchor="middle" dominant-baseline="central"
    fill="${IVORY}"
    style="font-family:'Pinyon Script',cursive;font-size:38px;">
    do Direito
  </text>
</svg>
</body></html>`;
}

async function capture(html, outputPath, width, height) {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'networkidle0' });
  // wait for fonts
  await new Promise(r => setTimeout(r, 1500));
  const buf = await page.screenshot({ type: 'jpeg', quality: 95, clip: { x:0, y:0, width, height } });
  writeFileSync(outputPath, buf);
  await browser.close();
  console.log('Saved:', outputPath);
}

(async () => {
  await capture(logo1HTML(), 'c:\\Users\\55119\\Downloads\\iad-logo-simples.jpg', 600, 600);
  await capture(logo2HTML(), 'c:\\Users\\55119\\Downloads\\iad-logo-completo.jpg', 800, 800);
  console.log('Pronto!');
})();
