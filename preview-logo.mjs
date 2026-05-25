import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'fs';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Pinyon+Script&display=swap" rel="stylesheet"/>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background:#1B3A2F; width:600px; height:600px; display:flex; align-items:center; justify-content:center; }
</style></head><body>
<svg id="logo" viewBox="0 0 360 360" width="480" height="480" style="display:block;overflow:visible"></svg>
<script>
function buildWreath(svgEl, cx, cy, r, color, accent, count, leafRx, leafRy, starRadius, gap) {
  var ns = 'http://www.w3.org/2000/svg';
  var halfGap = gap / 2, splay = 70;
  var tip = -leafRy;
  var d = 'M 0 ' + tip + ' C ' + leafRx + ' ' + (-leafRy*0.7) + ' ' + leafRx + ' ' + (-leafRy*0.3) + ' 0 0 C ' + (-leafRx) + ' ' + (-leafRy*0.3) + ' ' + (-leafRx) + ' ' + (-leafRy*0.7) + ' 0 ' + tip + ' Z';
  function arcLeafPairs(startAngle, endAngle, tipTilt) {
    var leaves = [];
    for (var i = 0; i < count; i++) {
      var t = (i + 0.5) / count, a = startAngle + t * (endAngle - startAngle);
      var rad = a * Math.PI / 180, x = cx + r * Math.cos(rad), y = cy + r * Math.sin(rad);
      var tangentRot = a + 90 + tipTilt;
      leaves.push({ x:x, y:y, rot:tangentRot + splay });
      leaves.push({ x:x, y:y, rot:tangentRot - splay });
    }
    return leaves;
  }
  var allLeaves = arcLeafPairs(90, 270 - halfGap, 90).concat(arcLeafPairs(90, -90 + halfGap, -90));
  allLeaves.forEach(function(l) {
    var g = document.createElementNS(ns, 'g');
    g.setAttribute('transform', 'translate(' + l.x + ' ' + l.y + ') rotate(' + l.rot + ')');
    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d); path.setAttribute('fill', color);
    g.appendChild(path); svgEl.appendChild(g);
  });
  var starG = document.createElementNS(ns, 'g');
  starG.setAttribute('transform', 'translate(' + cx + ' ' + (cy - r) + ')');
  var star = document.createElementNS(ns, 'polygon');
  var sr = starRadius;
  star.setAttribute('points', ['0,'+(-sr), (sr*0.3)+','+(-sr*0.3), sr+','+(-sr*0.3),
    (sr*0.42)+','+(sr*0.13), (sr*0.58)+','+sr, '0,'+(sr*0.44),
    (-sr*0.58)+','+sr, (-sr*0.42)+','+(sr*0.13), (-sr)+','+(-sr*0.3), (-sr*0.3)+','+(-sr*0.3)].join(' '));
  star.setAttribute('fill', accent); starG.appendChild(star); svgEl.appendChild(starG);
}

function buildStackedLogo(svgEl, color, accent) {
  var ns = 'http://www.w3.org/2000/svg';
  buildWreath(svgEl, 180, 180, 138, color, accent, 22, 2.6, 9, 11, 38);
  var iad = document.createElementNS(ns, 'text');
  iad.setAttribute('x', '188'); iad.setAttribute('y', '148');
  iad.setAttribute('text-anchor', 'middle'); iad.setAttribute('dominant-baseline', 'central');
  iad.setAttribute('fill', color);
  iad.setAttribute('style', "font-family:'Fraunces',serif;font-size:76px;font-weight:500;letter-spacing:0.06em;font-variation-settings:'opsz' 144;");
  iad.textContent = 'IAD'; svgEl.appendChild(iad);
  var linhas = ['Instituto de', 'Aperfeiçoamento', 'do Direito'];
  var yPos   = [197, 224, 250];
  for (var i = 0; i < linhas.length; i++) {
    var t = document.createElementNS(ns, 'text');
    t.setAttribute('x', '180'); t.setAttribute('y', String(yPos[i]));
    t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
    t.setAttribute('fill', color);
    t.setAttribute('style', "font-family:'Pinyon Script',cursive;font-size:23px;");
    t.textContent = linhas[i]; svgEl.appendChild(t);
  }
}
buildStackedLogo(document.getElementById('logo'), '#F4EFE6', '#B8965A');
</script>
</body></html>`;

const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 600, height: 600, deviceScaleFactor: 3 });
await page.setContent(html, { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 2500));
const buf = await page.screenshot({ type: 'png', clip: { x:0, y:0, width:600, height:600 } });
writeFileSync('C:\\Users\\55119\\Downloads\\preview-logo.png', buf);
await browser.close();
console.log('Preview salvo!');
