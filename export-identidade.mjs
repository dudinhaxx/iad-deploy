import puppeteer from 'puppeteer-core';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_SOLID = 'C:\\Users\\55119\\Downloads\\IAD-Identidade-Visual\\PNG-Fundo-Solido';
const OUT_TRANS = 'C:\\Users\\55119\\Downloads\\IAD-Identidade-Visual\\PNG-Transparente';
mkdirSync(OUT_SOLID, { recursive: true });
mkdirSync(OUT_TRANS, { recursive: true });

const C = {
  imperial:    '#1B3A2F',
  champagne:   '#B8965A',
  ivory:       '#F4EFE6',
  pergaminho:  '#ECE4D4',
  ink:         '#0E1A14',
};

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Manrope:wght@300;400;500;600;700&family=Pinyon+Script&display=swap');`;

// ── SVG wreath ────────────────────────────────────────────────────
function wreathSVG(cx, cy, r, color, accent, count=22, lrx=2.6, lry=9, sr=11, gap=38) {
  const halfGap = gap/2, splay = 70;
  const tip = -lry;
  const d = `M0 ${tip} C${lrx} ${-lry*.7} ${lrx} ${-lry*.3} 0 0 C${-lrx} ${-lry*.3} ${-lrx} ${-lry*.7} 0 ${tip}Z`;
  function arc(sa, ea, tilt) {
    const out = [];
    for (let i=0;i<count;i++) {
      const t=(i+.5)/count, a=sa+t*(ea-sa), rad=a*Math.PI/180;
      const x=cx+r*Math.cos(rad), y=cy+r*Math.sin(rad), rot=a+90+tilt;
      out.push(`<g transform="translate(${x} ${y}) rotate(${rot+splay})"><path d="${d}" fill="${color}"/></g>`);
      out.push(`<g transform="translate(${x} ${y}) rotate(${rot-splay})"><path d="${d}" fill="${color}"/></g>`);
    }
    return out.join('');
  }
  const sp=sr;
  const star=[`0,${-sp}`,`${sp*.3},${-sp*.3}`,`${sp},${-sp*.3}`,`${sp*.42},${sp*.13}`,
    `${sp*.58},${sp}`,`0,${sp*.44}`,`${-sp*.58},${sp}`,`${-sp*.42},${sp*.13}`,
    `${-sp},${-sp*.3}`,`${-sp*.3},${-sp*.3}`].join(' ');
  return `${arc(90,270-halfGap,90)}${arc(90,-90+halfGap,-90)}
  <g transform="translate(${cx} ${cy-r})"><polygon points="${star}" fill="${accent}"/></g>`;
}

// ── HTML page builder ─────────────────────────────────────────────
function page(bg, w, h, content) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>${FONTS}*{margin:0;padding:0;box-sizing:border-box;}
body{background:${bg};width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;}
</style></head><body>${content}</body></html>`;
}

// ── Puppeteer capture ─────────────────────────────────────────────
let browser;
async function shot(html, outDir, filename, w, h, transparent=false) {
  const pg = await browser.newPage();
  await pg.setViewport({ width:w, height:h, deviceScaleFactor:3 });
  await pg.setContent(html, { waitUntil:'networkidle0' });
  await new Promise(r=>setTimeout(r,1800));
  const buf = await pg.screenshot({
    type: 'png',
    omitBackground: transparent,
    clip: {x:0,y:0,width:w,height:h}
  });
  writeFileSync(join(outDir, filename), buf);
  await pg.close();
  console.log('✓', filename);
}

// ═══════════════════════════════════════════════════════════════════
// BUILDERS — retornam SVG/HTML string
// ═══════════════════════════════════════════════════════════════════

function mascoteEl(color, accent, size=500) {
  const cx=size/2, cy=size/2, r=size*0.38;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    ${wreathSVG(cx,cy,r,color,accent)}</svg>`;
}

function seloEl(color, accent, size=500) {
  const cx=size/2, cy=size/2, r=size*0.38;
  const fs=Math.round(size*.256), xOff=Math.round(size*.022);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    ${wreathSVG(cx,cy,r,color,accent)}
    <text x="${cx+xOff}" y="${cy}" text-anchor="middle" dominant-baseline="central" fill="${color}"
      style="font-family:'Fraunces',serif;font-size:${fs}px;font-weight:500;letter-spacing:0.06em;font-variation-settings:'opsz' 144;">IAD</text>
  </svg>`;
}

function monogramEl(color, accent, size=300) {
  const cx=size/2, cy=size/2, r=size*0.378;
  const fs=Math.round(size*.233), xOff=Math.round(size*.019);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    ${wreathSVG(cx,cy,r,color,accent,16,1.5,5.2,6,40)}
    <text x="${cx+xOff}" y="${cy}" text-anchor="middle" dominant-baseline="central" fill="${color}"
      style="font-family:'Fraunces',serif;font-size:${fs}px;font-weight:500;letter-spacing:0.05em;font-variation-settings:'opsz' 144;">IAD</text>
  </svg>`;
}

function horizontalEl(color, accent) {
  return `<div style="display:inline-flex;align-items:center;gap:28px;color:${color};">
    <span style="font-family:'Fraunces',serif;font-weight:500;font-size:96px;letter-spacing:0.08em;line-height:1;font-variation-settings:'opsz' 144;">IAD</span>
    <span style="width:1.5px;height:64px;background:${accent};flex-shrink:0;"></span>
    <span style="font-family:'Fraunces',serif;font-weight:600;font-size:38px;letter-spacing:0.36em;line-height:1;font-variation-settings:'opsz' 24;">MMXXVI</span>
  </div>`;
}

function rubricaEl(color) {
  return `<div style="text-align:center;font-family:'Pinyon Script',cursive;color:${color};font-size:88px;line-height:1.15;">
    <div>Instituto de Aperfeiçoamento</div>
    <div style="margin-top:6px;">do Direito</div>
  </div>`;
}

function seloRubricaEl(color, accent, size=600) {
  const cx=size/2, cy=size/2, r=size*0.38;
  const fs=Math.round(size*.256), xOff=Math.round(size*.022);
  const iadY=Math.round(cy - r*.09), lineY=Math.round(iadY + r*.42);
  const c1Y=Math.round(lineY + r*.13), c2Y=Math.round(c1Y + r*.125);
  const cfs=Math.round(r*.123);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    ${wreathSVG(cx,cy,r,color,accent)}
    <text x="${cx+xOff}" y="${iadY}" text-anchor="middle" dominant-baseline="central" fill="${color}"
      style="font-family:'Fraunces',serif;font-size:${fs}px;font-weight:500;letter-spacing:0.06em;font-variation-settings:'opsz' 144;">IAD</text>
    <line x1="${cx-88}" y1="${lineY}" x2="${cx+88}" y2="${lineY}" stroke="${accent}" stroke-width="1.2"/>
    <text x="${cx}" y="${c1Y}" text-anchor="middle" dominant-baseline="central" fill="${color}"
      style="font-family:'Pinyon Script',cursive;font-size:${cfs}px;">Instituto de Aperfeiçoamento</text>
    <text x="${cx}" y="${c2Y}" text-anchor="middle" dominant-baseline="central" fill="${color}"
      style="font-family:'Pinyon Script',cursive;font-size:${cfs}px;">do Direito</text>
  </svg>`;
}

// ═══════════════════════════════════════════════════════════════════
(async () => {
  browser = await puppeteer.launch({ executablePath:CHROME, args:['--no-sandbox'] });

  // ── cores x variantes
  const combos = [
    { label:'marfim',     logoColor:C.imperial,  accent:C.champagne, bg:C.ivory      },
    { label:'imperial',   logoColor:C.ivory,      accent:C.champagne, bg:C.imperial   },
    { label:'champagne',  logoColor:C.imperial,  accent:C.imperial,  bg:C.champagne  },
    { label:'pergaminho', logoColor:C.imperial,  accent:C.champagne, bg:C.pergaminho },
    { label:'ink',        logoColor:C.ivory,      accent:C.champagne, bg:C.ink        },
  ];

  // variantes transparentes — só as 3 principais cores de logo
  const transColors = [
    { label:'ivory',     logoColor:C.ivory,     accent:C.champagne },
    { label:'imperial',  logoColor:C.imperial,  accent:C.champagne },
    { label:'champagne', logoColor:C.champagne, accent:C.imperial  },
  ];

  let n = 0;

  /* ── FUNDO SÓLIDO ─────────────────────────────────────────────── */
  for (const c of combos) {
    n++;
    await shot(page(c.bg,600,600,mascoteEl(c.logoColor,c.accent)),    OUT_SOLID, `${String(n).padStart(2,'0')}-mascote-${c.label}.png`,      600,600);
    n++;
    await shot(page(c.bg,700,700,seloEl(c.logoColor,c.accent)),        OUT_SOLID, `${String(n).padStart(2,'0')}-selo-${c.label}.png`,          700,700);
    n++;
    await shot(page(c.bg,500,500,monogramEl(c.logoColor,c.accent)),    OUT_SOLID, `${String(n).padStart(2,'0')}-monograma-${c.label}.png`,     500,500);
    n++;
    await shot(page(c.bg,900,380,horizontalEl(c.logoColor,c.accent)),  OUT_SOLID, `${String(n).padStart(2,'0')}-lockup-${c.label}.png`,        900,380);
    n++;
    await shot(page(c.bg,800,480,rubricaEl(c.logoColor)),              OUT_SOLID, `${String(n).padStart(2,'0')}-rubrica-${c.label}.png`,       800,480);
    n++;
    await shot(page(c.bg,600,600,seloRubricaEl(c.logoColor,c.accent)), OUT_SOLID, `${String(n).padStart(2,'0')}-selo-rubrica-${c.label}.png`,  600,600);
  }

  /* ── FUNDO TRANSPARENTE ──────────────────────────────────────── */
  n = 0;
  for (const c of transColors) {
    n++;
    await shot(page('transparent',600,600,mascoteEl(c.logoColor,c.accent)),    OUT_TRANS, `${String(n).padStart(2,'0')}-mascote-${c.label}.png`,     600,600,true);
    n++;
    await shot(page('transparent',700,700,seloEl(c.logoColor,c.accent)),        OUT_TRANS, `${String(n).padStart(2,'0')}-selo-${c.label}.png`,         700,700,true);
    n++;
    await shot(page('transparent',500,500,monogramEl(c.logoColor,c.accent)),    OUT_TRANS, `${String(n).padStart(2,'0')}-monograma-${c.label}.png`,    500,500,true);
    n++;
    await shot(page('transparent',900,380,horizontalEl(c.logoColor,c.accent)),  OUT_TRANS, `${String(n).padStart(2,'0')}-lockup-${c.label}.png`,       900,380,true);
    n++;
    await shot(page('transparent',800,480,rubricaEl(c.logoColor)),              OUT_TRANS, `${String(n).padStart(2,'0')}-rubrica-${c.label}.png`,      800,480,true);
    n++;
    await shot(page('transparent',600,600,seloRubricaEl(c.logoColor,c.accent)), OUT_TRANS, `${String(n).padStart(2,'0')}-selo-rubrica-${c.label}.png`, 600,600,true);
  }

  await browser.close();
  console.log(`\n✅  Todos os arquivos salvos em:\n   ${OUT_SOLID}\n   ${OUT_TRANS}`);
})();
