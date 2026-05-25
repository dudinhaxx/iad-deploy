import puppeteer from 'puppeteer-core';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = 'C:\\Users\\55119\\Downloads\\IAD-Identidade-Visual\\PNG-Elementos-Isolados';
mkdirSync(OUT, { recursive: true });

const C = {
  imperial:    '#1B3A2F',
  champagne:   '#B8965A',
  ivory:       '#F4EFE6',
  pergaminho:  '#ECE4D4',
  ink:         '#0E1A14',
};

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Pinyon+Script&display=swap');`;

// ── SVG wreath ────────────────────────────────────────────────────
function wreathSVG(cx, cy, r, color, accent, count=22, lrx=2.6, lry=9, sr=11, gap=38) {
  const halfGap=gap/2, splay=70, tip=-lry;
  const d=`M0 ${tip} C${lrx} ${-lry*.7} ${lrx} ${-lry*.3} 0 0 C${-lrx} ${-lry*.3} ${-lrx} ${-lry*.7} 0 ${tip}Z`;
  function arc(sa,ea,tilt){
    const out=[];
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,a=sa+t*(ea-sa),rad=a*Math.PI/180;
      const x=cx+r*Math.cos(rad),y=cy+r*Math.sin(rad),rot=a+90+tilt;
      out.push(`<g transform="translate(${x} ${y}) rotate(${rot+splay})"><path d="${d}" fill="${color}"/></g>`);
      out.push(`<g transform="translate(${x} ${y}) rotate(${rot-splay})"><path d="${d}" fill="${color}"/></g>`);
    }
    return out.join('');
  }
  const sp=sr, star=[`0,${-sp}`,`${sp*.3},${-sp*.3}`,`${sp},${-sp*.3}`,
    `${sp*.42},${sp*.13}`,`${sp*.58},${sp}`,`0,${sp*.44}`,
    `${-sp*.58},${sp}`,`${-sp*.42},${sp*.13}`,`${-sp},${-sp*.3}`,`${-sp*.3},${-sp*.3}`].join(' ');
  return `${arc(90,270-halfGap,90)}${arc(90,-90+halfGap,-90)}
    <g transform="translate(${cx} ${cy-r})"><polygon points="${star}" fill="${accent}"/></g>`;
}

function page(bg, w, h, content) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>${FONTS}*{margin:0;padding:0;box-sizing:border-box;}
body{background:${bg};width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;}
</style></head><body>${content}</body></html>`;
}

let browser;
async function shot(html, filename, w, h, transparent=false) {
  const pg = await browser.newPage();
  await pg.setViewport({ width:w, height:h, deviceScaleFactor:3 });
  await pg.setContent(html, { waitUntil:'networkidle0' });
  await new Promise(r=>setTimeout(r,1800));
  const buf = await pg.screenshot({ type:'png', omitBackground:transparent, clip:{x:0,y:0,width:w,height:h} });
  writeFileSync(join(OUT, filename), buf);
  await pg.close();
  console.log('✓', filename);
}

// ── COROA SEM TEXTO ───────────────────────────────────────────────
function coronaEl(color, accent, size=600) {
  const cx=size/2, cy=size/2, r=size*0.38;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"
    xmlns="http://www.w3.org/2000/svg" overflow="visible">
    ${wreathSVG(cx,cy,r,color,accent)}
  </svg>`;
}

// ── SOMENTE IAD (texto isolado) ───────────────────────────────────
// Sem wreath — letras puras em Fraunces, tamanho generoso para recorte
function iadEl(color, size=400) {
  return `<div style="
    font-family:'Fraunces',serif;
    font-weight:500;
    font-size:${size}px;
    letter-spacing:0.06em;
    line-height:1;
    color:${color};
    font-variation-settings:'opsz' 144;
    white-space:nowrap;
    padding: 0 ${Math.round(size*0.08)}px;
  ">IAD</div>`;
}

// ═══════════════════════════════════════════════════════════════════
(async () => {
  browser = await puppeteer.launch({ executablePath:CHROME, args:['--no-sandbox'] });

  // ── Variações de cor ──────────────────────────────────────────
  const solidCombos = [
    { label:'sobre-marfim',      logoColor:C.imperial,  accent:C.champagne, bg:C.ivory      },
    { label:'sobre-imperial',    logoColor:C.ivory,      accent:C.champagne, bg:C.imperial   },
    { label:'sobre-champagne',   logoColor:C.imperial,  accent:C.imperial,  bg:C.champagne  },
    { label:'sobre-pergaminho',  logoColor:C.imperial,  accent:C.champagne, bg:C.pergaminho },
    { label:'sobre-ink',         logoColor:C.ivory,      accent:C.champagne, bg:C.ink        },
  ];

  const transCombos = [
    { label:'ivory',     logoColor:C.ivory,     accent:C.champagne },
    { label:'imperial',  logoColor:C.imperial,  accent:C.champagne },
    { label:'champagne', logoColor:C.champagne, accent:C.imperial  },
  ];

  console.log('\n── COROA SEM TEXTO — Fundo Sólido ──');
  for (const c of solidCombos) {
    await shot(page(c.bg, 600,600, coronaEl(c.logoColor,c.accent)), `coroa-${c.label}.png`, 600,600);
  }

  console.log('\n── COROA SEM TEXTO — Transparente ──');
  for (const c of transCombos) {
    await shot(page('transparent',600,600,coronaEl(c.logoColor,c.accent)),
      `coroa-transparente-${c.label}.png`, 600,600, true);
  }

  console.log('\n── SOMENTE IAD — Fundo Sólido ──');
  for (const c of solidCombos) {
    // canvas largo para o texto não cortar com letter-spacing
    await shot(page(c.bg, 900,480, iadEl(c.logoColor,300)),
      `IAD-texto-${c.label}.png`, 900,480);
  }

  console.log('\n── SOMENTE IAD — Transparente ──');
  for (const c of transCombos) {
    await shot(page('transparent',900,480,iadEl(c.logoColor,300)),
      `IAD-texto-transparente-${c.label}.png`, 900,480, true);
  }

  await browser.close();
  console.log(`\n✅  Arquivos salvos em:\n   ${OUT}`);
})();
