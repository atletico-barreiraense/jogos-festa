// ============================================================
// Gera as capturas de tela e a imagem de destaque da Play Store.
// Uso (com o app rodando em http://localhost:4173, ex.: npx vite preview --port 4173):
//   node scripts/loja/capturas.cjs
// Resultado: pasta loja/ (capturas 1080x1920 e destaque 1024x500).
// ============================================================
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = 'http://localhost:4173/';
const SAIDA = path.join(__dirname, '..', '..', 'loja');
const BRUTAS = path.join(SAIDA, 'brutas');
const PERGUNTAS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'quiz', 'perguntas.json'), 'utf8')).perguntas;
const JOGADORES = [
  { nome: 'Ana', emoji: '🦊', cor: '#ef476f' }, { nome: 'Bia', emoji: '🐼', cor: '#118ab2' }, { nome: 'Caio', emoji: '🐸', cor: '#06d6a0' },
  { nome: 'Duda', emoji: '🦄', cor: '#7b2ff7' }, { nome: 'Edu', emoji: '🚀', cor: '#ff8c42' }, { nome: 'Fer', emoji: '🌻', cor: '#ffd23f' },
];

// O que vai em cada captura: título, subtítulo e como chegar na tela
const CAPTURAS = [
  { arquivo: '1-inicio', titulo: '16 brincadeiras', sub: 'Um celular só, passando de mão em mão', abrir: async () => {} },
  { arquivo: '2-impostor', titulo: 'Quem é o impostor?', sub: 'Todos sabem a palavra… menos um!', abrir: async (p) => {
    await jogo(p, 'Impostor'); await p.click('.rodape-fixo button'); await p.waitForTimeout(1200);
    const box = await p.locator('.carta').boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.waitForTimeout(900);
    return async () => p.mouse.up();
  } },
  { arquivo: '3-cidade', titulo: 'Cidade dorme', sub: 'Lobisomens à solta. Quem é quem?', abrir: async (p) => {
    await jogo(p, 'Cidade dorme'); await p.click('.rodape-fixo button'); await p.waitForTimeout(1500);
    await p.click('button:has-text("ver meu papel")'); await p.waitForTimeout(900);
    await p.locator('.grade-jogadores .opcao:not([disabled])').nth(1).click(); await p.waitForTimeout(700);
  } },
  { arquivo: '4-quiz', titulo: 'Quiz com trilha', sub: '400 perguntas, roleta e roubada', abrir: async (p) => {
    await jogo(p, 'Quiz'); await p.click('.rodape-fixo button'); await p.waitForTimeout(1200);
    await p.click('button:has-text("Girar a roleta")'); await p.locator('.roleta-item.parou').waitFor({ timeout: 9000 });
    await p.click('.nivel:has-text("Médio")'); await p.waitForTimeout(900);
    const texto = (await p.locator('.pergunta-texto').innerText()).trim();
    const certa = PERGUNTAS.find((q) => q.pergunta === texto).certa;
    await p.locator('.alternativa', { has: p.locator(`span:text-is("${certa}")`) }).click(); await p.waitForTimeout(1300);
  } },
  { arquivo: '5-telefone', titulo: 'Telefone sem fio', sub: 'Frase vira desenho, desenho vira frase', abrir: async (p) => {
    await jogo(p, 'Telefone sem fio'); await p.click('.rodape-fixo button'); await p.waitForTimeout(1200);
    await p.click('button:has-text(", começar")'); await p.fill('input.campo', 'Um gato andando de skate'); await p.click('button:has-text("Pronto, passar")');
    await p.waitForTimeout(900); await p.click('button:has-text(", começar")'); await p.waitForTimeout(900);
    await desenharGato(p); await p.waitForTimeout(400);
  } },
  { arquivo: '6-quemdisse', titulo: 'Quem disse?', sub: 'Respostas secretas e um detetive', abrir: async (p) => {
    await jogo(p, 'Quem disse?'); await p.click('.rodape-fixo button'); await p.waitForTimeout(1200);
    await p.click('button:has-text("Escrever")'); await p.fill('input[aria-label="Pergunta da turma"]', 'Qual seria o nome do seu restaurante?');
    await p.click('button:has-text("Usar esta pergunta")');
    const respostas = ['Cantinho da Vó', 'Rango Supremo', 'Panela Feliz', 'Sabor de Casa', 'Toca do Lanche'];
    for (const r of respostas) {
      await p.click('button:has-text(", responder")'); await p.waitForTimeout(300);
      await p.fill('input[aria-label="Sua resposta"]', r); await p.click('button:has-text("Pronto, passar")'); await p.waitForTimeout(300);
    }
    await p.click('button:has-text(", investigar")'); await p.waitForTimeout(500);
    for (let i = 0; i < respostas.length; i++) {
      await p.locator('.grade-jogadores .opcao:not([disabled])').first().click();
      await p.click(i < respostas.length - 1 ? 'button:has-text("Próxima resposta")' : 'button:has-text("Revelar")'); await p.waitForTimeout(300);
    }
    for (let i = 0; i < 3; i++) { await p.click('button:has-text("Revelar (")'); await p.waitForTimeout(600); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  } },
  { arquivo: '7-festa', titulo: 'Modo festa', sub: 'Várias brincadeiras, um placar da noite', abrir: async (p) => {
    await p.click('.botao-festa'); await p.waitForTimeout(700);
    for (const nome of ['Quiz', 'Stop relâmpago', 'Quem disse?']) await p.click(`.escolha-festa[aria-label="${nome}"]`);
    await p.click('.rodape-fixo button'); await p.waitForTimeout(600);
    for (const podio of [['Ana', 'Bia', 'Caio'], ['Duda', 'Ana'], ['Ana', 'Fer', 'Bia']]) {
      await p.locator('button', { hasText: /^▶️ Jogar/ }).click(); await p.waitForTimeout(800);
      await p.click('[aria-label="Voltar"]'); await p.waitForTimeout(600);
      for (const n of podio) await p.click(`.grade-jogadores button:has-text("${n}")`);
      await p.click('button:has-text("Confirmar")'); await p.waitForTimeout(700);
    }
    await p.waitForTimeout(1200);
  } },
  { arquivo: '8-destaques', titulo: 'Destaques do grupo', sub: 'Quem mais venceu? Quem lidera cada jogo?', abrir: async (p) => {
    await p.evaluate(() => {
      const s = (k, v) => localStorage.setItem('jogos-festa:' + k, JSON.stringify(v));
      s('menu:jogadas', { desde: Date.now() - 30 * 864e5, porJogo: { impostor: 14, quiz: 9, cidade: 6, stop: 5, quemdisse: 4 } });
      s('quiz:placar', { Ana: 4, Bia: 6, Caio: 2, Duda: 1 });
      s('cidade:placar', { Caio: { vitorias: 3, partidas: 6 }, Fer: { vitorias: 2, partidas: 6 } });
      s('stop:placar', { Duda: 3, Edu: 1 });
      s('impostor:historico', [{ ganhos: { Ana: 2 } }, { ganhos: { Ana: 2 } }, { ganhos: { Edu: 2 } }, { ganhos: { Bia: 1, Caio: 1 } }]);
      s('festa:noites', [{ data: 1, jogos: [], pontos: {}, vencedores: ['Bia'] }, { data: 2, jogos: [], pontos: {}, vencedores: ['Ana'] }, { data: 3, jogos: [], pontos: {}, vencedores: ['Bia'] }]);
    });
    await p.reload(); await p.waitForTimeout(2500);
    await p.click('.botao-destaques'); await p.waitForTimeout(1200);
  } },
];

async function jogo(p, nome) { await p.click(`.cartao-mini:has-text("${nome}")`); await p.waitForTimeout(900); }

async function arrastar(p, valor) {
  const box = await p.locator('.medidor.editavel svg').boundingBox();
  const esc = box.width / 320, cx = box.x + 160 * esc, cy = box.y + 168 * (box.height / 186), r = 138 * esc;
  const ponto = (v) => { const a = Math.PI - (v / 100) * Math.PI; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
  const [x0, y0] = ponto(50), [x1, y1] = ponto(valor);
  await p.mouse.move(x0, y0); await p.mouse.down();
  for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8);
  await p.mouse.up();
}

/** Um gatinho de skate, desenhado com o "dedo". */
async function desenharGato(p) {
  const b = await p.locator('.quadro-tela').boundingBox();
  const traco = async (pontos, cor) => {
    if (cor) await p.click(`.tinta[aria-label="Cor ${cor}"]`);
    await p.mouse.move(b.x + pontos[0][0] * b.width, b.y + pontos[0][1] * b.height); await p.mouse.down();
    for (const [x, y] of pontos.slice(1)) await p.mouse.move(b.x + x * b.width, b.y + y * b.height, { steps: 4 });
    await p.mouse.up();
  };
  const circulo = (cx, cy, rx, ry, n = 28) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos((i / n) * 2 * Math.PI), cy + ry * Math.sin((i / n) * 2 * Math.PI)]);
  await traco(circulo(0.5, 0.38, 0.17, 0.15), '#1c1336');                       // cabeça
  await traco([[0.36, 0.28], [0.38, 0.12], [0.46, 0.24]]);                       // orelha
  await traco([[0.54, 0.24], [0.62, 0.12], [0.64, 0.28]]);                       // orelha
  await traco(circulo(0.44, 0.36, 0.02, 0.02, 10)); await traco(circulo(0.56, 0.36, 0.02, 0.02, 10)); // olhos
  await traco([[0.47, 0.45], [0.5, 0.48], [0.53, 0.45]], '#e11d48');            // boca
  await traco(circulo(0.5, 0.65, 0.13, 0.11), '#f97316');                        // corpo
  await traco([[0.63, 0.66], [0.75, 0.6], [0.78, 0.5]]);                         // rabo
  await traco([[0.25, 0.8], [0.75, 0.8]], '#7c3aed');                             // skate
  await traco(circulo(0.33, 0.85, 0.03, 0.03, 12), '#1c1336'); await traco(circulo(0.67, 0.85, 0.03, 0.03, 12));
}

async function prepararPagina(navegador) {
  const p = await navegador.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true });
  await p.goto(URL);
  await p.evaluate((J) => {
    localStorage.clear();
    localStorage.setItem('jogos-festa:jogadores', JSON.stringify(J));
    localStorage.setItem('jogos-festa:ajustes', JSON.stringify({ dicasPrimeiraVez: false, som: false }));
    localStorage.setItem('jogos-festa:perfis', JSON.stringify([{ id: 'principal', nome: 'Amigos', emoji: '🎉' }]));
    localStorage.setItem('jogos-festa:menu:natal-dispensado', JSON.stringify(new Date().getFullYear())); // sem o convite de Natal
    localStorage.setItem('jogos-festa:menu:favoritas', JSON.stringify(['impostor']));
    localStorage.setItem('jogos-festa:quiz:config', JSON.stringify({ modo: 'times', trilha: 10, tempo: 0, categorias: ['brasil', 'geografia', 'ciencia', 'historia', 'esportes', 'cinema', 'musica', 'comidas'] }));
    localStorage.setItem('jogos-festa:termometro:config', JSON.stringify({ modo: 'juntos', rodadas: 8, tempo: 0 }));
    localStorage.setItem('jogos-festa:emojis:config', JSON.stringify({ modo: 'juntos', rodadas: 10, tempo: 0, categorias: ['filme'] }));
  }, JOGADORES);
  await p.reload(); await p.waitForTimeout(2800);
  return p;
}

/** Monta a captura final: fundo do app, título e a tela do jogo numa moldura de vidro. */
async function montar(navegador, bruta, titulo, sub, destino) {
  const p = await navegador.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const img = 'data:image/png;base64,' + fs.readFileSync(bruta).toString('base64');
  await p.setContent(`<!doctype html><html><head><style>
    body { margin:0; width:1080px; height:1920px; overflow:hidden; font-family: 'Nunito', system-ui, sans-serif; color:#fff;
      background: radial-gradient(40% 30% at 15% 10%, rgba(139,92,246,.9), transparent 70%),
                  radial-gradient(40% 30% at 90% 15%, rgba(236,72,153,.75), transparent 70%),
                  radial-gradient(40% 30% at 10% 90%, rgba(34,211,238,.5), transparent 70%),
                  radial-gradient(40% 30% at 90% 92%, rgba(249,115,22,.55), transparent 70%), #120a2e; }
    .titulo { position:absolute; top:90px; left:0; right:0; text-align:center; font-size:84px; font-weight:900; letter-spacing:-2px; }
    .sub { position:absolute; top:205px; left:60px; right:60px; text-align:center; font-size:40px; font-weight:700; opacity:.85; }
    .moldura { position:absolute; top:320px; left:50%; transform:translateX(-50%); width:780px; height:1560px; border-radius:64px;
      overflow:hidden; border:3px solid rgba(255,255,255,.35); box-shadow: 0 40px 90px -20px rgba(0,0,0,.8), inset 0 2px 0 rgba(255,255,255,.4); }
    .moldura img { width:100%; height:100%; object-fit:cover; object-position:top; display:block; }
  </style></head><body><div class="titulo">${titulo}</div><div class="sub">${sub}</div><div class="moldura"><img src="${img}"></div></body></html>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: destino, type: 'png' });
  await p.close();
}

/** Imagem de destaque 1024x500. */
async function destaque(navegador) {
  const p = await navegador.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'icons', 'logo-vidro.svg')).toString('base64');
  const icones = ['🕵️', '🥔', '🙈', '🎭', '🐺', '✏️', '🧠', '🗣️', '💭', '🎉'];
  await p.setContent(`<!doctype html><html><head><style>
    body { margin:0; width:1024px; height:500px; overflow:hidden; font-family:'Nunito', system-ui, sans-serif; color:#fff;
      background: radial-gradient(45% 60% at 10% 15%, rgba(139,92,246,.95), transparent 70%),
                  radial-gradient(40% 60% at 95% 10%, rgba(236,72,153,.8), transparent 70%),
                  radial-gradient(40% 60% at 15% 100%, rgba(34,211,238,.55), transparent 70%),
                  radial-gradient(40% 60% at 92% 100%, rgba(249,115,22,.6), transparent 70%), #120a2e; }
    .logo { position:absolute; left:70px; top:105px; width:230px; height:230px; filter: drop-shadow(0 20px 30px rgba(0,0,0,.5)); }
    .titulo { position:absolute; left:340px; top:120px; font-size:84px; font-weight:900; letter-spacing:-2px; line-height:1; }
    .sub { position:absolute; left:344px; top:222px; font-size:34px; font-weight:700; opacity:.88; }
    .icones { position:absolute; left:340px; top:300px; display:flex; gap:12px; }
    .icones span { width:52px; height:52px; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:30px;
      background: linear-gradient(150deg, rgba(255,255,255,.3), rgba(255,255,255,.08)); border:1px solid rgba(255,255,255,.35); }
  </style></head><body><img class="logo" src="${logo}"><div class="titulo">Jogos de Festa</div>
  <div class="sub">16 brincadeiras · um celular só</div><div class="icones">${icones.map((i) => `<span>${i}</span>`).join('')}</div></body></html>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(SAIDA, 'destaque-1024x500.png'), type: 'png' });
  await p.close();
}

(async () => {
  fs.mkdirSync(BRUTAS, { recursive: true });
  const navegador = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  for (const c of CAPTURAS) {
    const p = await prepararPagina(navegador);
    const soltar = await c.abrir(p);
    const bruta = path.join(BRUTAS, `${c.arquivo}.png`);
    await p.screenshot({ path: bruta });
    if (typeof soltar === 'function') await soltar();
    await p.close();
    await montar(navegador, bruta, c.titulo, c.sub, path.join(SAIDA, `captura-${c.arquivo}.png`));
    console.log('ok', c.arquivo);
  }
  await destaque(navegador);
  fs.copyFileSync(path.join(__dirname, '..', '..', 'public', 'icons', 'icon-512.png'), path.join(SAIDA, 'icone-512.png'));
  await navegador.close();
  console.log('pronto: pasta loja/');
})();
