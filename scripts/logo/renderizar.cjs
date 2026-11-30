const { chromium } = require('playwright'); const fs = require('fs');
// node render.cjs entrada.svg saida.png tamanho [transparente]
(async () => {
  const [, , ent, sai, tam, transp] = process.argv; const n = +tam;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: n, height: n } });
  const svg = fs.readFileSync(ent, 'utf8').replace('width="1024" height="1024"', `width="${n}" height="${n}"`);
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await p.screenshot({ path: sai, omitBackground: !!transp, clip: { x: 0, y: 0, width: n, height: n } });
  await b.close();
})();
