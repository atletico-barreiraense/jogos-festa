// ============================================================
// Sons e vibração.
// Os sons são "sintetizados" na hora com a Web Audio API (o navegador
// gera as notas), então não precisamos de arquivos de áudio e tudo
// funciona offline.
// ============================================================

import { ehAppNativo, Tatil, type EfeitoTatil, type PassoTatil } from './nativo';

export type NomeSom = 'toque' | 'revelar' | 'tique' | 'tempo' | 'vitoria' | 'derrota' | 'suspense' | 'voto' | 'tictac' | 'explosao' | 'acerto' | 'pulo';

let somLigado = true;
let vibracaoLigada = true;
let vibracaoForte = false;
let audio: AudioContext | null = null;

/** Chamado pelos Ajustes sempre que o usuário liga/desliga som ou vibração. */
export function configurarSons(opcoes: { som: boolean; vibracao: boolean; forcaVibracao?: 'suave' | 'forte' }) {
  somLigado = opcoes.som;
  vibracaoLigada = opcoes.vibracao;
  vibracaoForte = opcoes.forcaVibracao === 'forte';
}

// ============================================================
// Vocabulário de vibrações: cada momento tem um padrão próprio.
// Os números são milissegundos: [vibra, pausa, vibra, pausa, ...].
// Todos curtos, para dar imersão sem incomodar. Nenhum pulso tem menos
// de ~35 ms: em muitos celulares o motor nem chega a girar com menos.
// ============================================================

// "Rufar de tambor": batidinhas cada vez mais rápidas (dura ~1,8 s, igual ao suspense)
function rufar(): number[] {
  const padrao: number[] = [];
  for (let pausa = 150; pausa >= 40; pausa -= 15) padrao.push(35, pausa);
  return [...padrao, 35, 35, 35, 35, 35];
}

export const VIBRACOES = {
  leve: 35,                         // escolher uma opção, ligar/desligar
  toque: 50,                        // encostar na carta, passar a vez
  passar: [60, 90, 60],             // "passe o celular para…"
  confirmar: [50, 70, 90],          // voto confirmado
  tique: 40,                        // últimos segundos do cronômetro
  alarme: [300, 100, 300],          // tempo esgotado
  alerta: [70, 70, 70, 70, 70],     // momento importante (fim da rodada)
  suspense: rufar(),                // antes de revelar o acusado
  pegou: [90, 60, 90, 60, 200],     // acertaram: era impostor
  errou: [380],                     // erraram: era inocente
  empate: [120, 90, 120],           // empate na votação
  vitoria: [80, 50, 80, 50, 80, 50, 250], // grupo venceu
  derrota: [200, 120, 450],         // impostores venceram
  explosao: [500, 80, 250, 80, 150], // a batata explodiu!
} satisfies Record<string, number | number[]>;

export type NomeVibracao = keyof typeof VIBRACOES;

// ------------------------------------------------------------
// No app Android: o mesmo vocabulário, mas com a RESPOSTA TÁTIL do
// sistema (a do teclado), que é mais precisa e funciona no silencioso.
// Níveis: 1 = leve, 2 = médio, 3 = forte. No ajuste "Forte", tudo sobe um nível.
// ------------------------------------------------------------
type Nivel = 1 | 2 | 3 | 'confirmar' | 'rejeitar';
const T = (nivel: Nivel, espera = 0) => ({ nivel, espera });

function rufarTatil() {
  const passos = [T(1)];
  for (let espera = 150; espera >= 40; espera -= 12) passos.push(T(1, espera));
  return [...passos, T(1, 35), T(1, 35), T(1, 35)];
}

export const TATIL: Record<NomeVibracao, { nivel: Nivel; espera: number }[]> = {
  leve: [T(1)],
  toque: [T(2)],
  passar: [T(2), T(2, 110)],
  confirmar: [T('confirmar')],
  tique: [T(1)],
  alarme: [T(3), T(3, 250), T(3, 250)],
  alerta: [T(2), T(2, 130), T(2, 130)],
  suspense: rufarTatil(),
  pegou: [T('confirmar'), T(2, 140), T(2, 120)],
  errou: [T('rejeitar'), T(3, 180)],
  empate: [T(3), T(3, 220)],
  vitoria: [T(2), T(2, 120), T(2, 120), T('confirmar', 160)],
  derrota: [T('rejeitar'), T(3, 300)],
  explosao: [T(3), T(3, 90), T('rejeitar', 110), T(3, 120), T(2, 140)],
};

/** Converte os níveis em efeitos do Android, conforme a força escolhida. */
export function passosTateis(nome: NomeVibracao, forte: boolean): PassoTatil[] {
  const porNivel: Record<1 | 2 | 3, EfeitoTatil> = forte
    ? { 1: 'tap', 2: 'tecla', 3: 'forte' }
    : { 1: 'tick', 2: 'tap', 3: 'tecla' };
  return TATIL[nome].map(({ nivel, espera }) => ({
    efeito: typeof nivel === 'number' ? porNivel[nivel] : nivel,
    espera,
  }));
}

/**
 * Um site não consegue mudar a FORÇA do motor, só a DURAÇÃO.
 * Pulsos mais longos parecem mais fortes: no modo "forte", cada pulso
 * dura o dobro (as pausas continuam iguais).
 */
export function ajustarForca(padrao: number | number[], forte: boolean): number | number[] {
  if (!forte) return padrao;
  if (typeof padrao === 'number') return Math.min(padrao * 2, 500);
  return padrao.map((ms, i) => (i % 2 === 0 ? Math.min(ms * 2, 500) : ms)); // posições pares = vibrar
}

/**
 * Vibra o celular (se ele tiver e a vibração estiver ligada).
 * Use um nome do vocabulário (vibrar('passar')) ou um padrão em milissegundos.
 * Obs.: o iPhone não deixa sites e PWAs vibrarem; lá simplesmente não acontece nada.
 */
export function vibrar(padrao: NomeVibracao | number | number[]) {
  if (!vibracaoLigada) return;
  // No app Android, usa a resposta tátil do sistema (funciona no silencioso)
  if (ehAppNativo && typeof padrao === 'string') {
    void Tatil.tocar({ passos: passosTateis(padrao, vibracaoForte) }).catch(() => {});
    return;
  }
  const ms = ajustarForca(typeof padrao === 'string' ? VIBRACOES[padrao] : padrao, vibracaoForte);
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* navegador sem vibração */
  }
}

/**
 * Diagnóstico: o que o navegador responde quando pedimos para vibrar.
 * - 'sem-recurso': o navegador nem tem vibração (iPhone, Firefox…)
 * - 'recusou': tem, mas recusou o pedido
 * - 'aceitou': aceitou; se mesmo assim não vibrar, é configuração do celular
 */
export function diagnosticarVibracao(): 'sem-recurso' | 'recusou' | 'aceitou' | 'nativo' {
  if (ehAppNativo) {
    vibrar('pegou');
    return 'nativo';
  }
  if (typeof navigator.vibrate !== 'function') return 'sem-recurso';
  try {
    return navigator.vibrate(ajustarForca(VIBRACOES.pegou, vibracaoForte)) ? 'aceitou' : 'recusou';
  } catch {
    return 'recusou';
  }
}

// Toca uma nota: frequência (Hz), quando começa, quanto dura, tipo de onda e volume.
function nota(freq: number, inicio: number, duracao: number, tipo: OscillatorType = 'sine', volume = 0.15) {
  if (!audio) return;
  const t = audio.currentTime + inicio;
  const osc = audio.createOscillator();
  const ganho = audio.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t);
  // Volume sobe rápido e desce suave (evita "estalos")
  ganho.gain.setValueAtTime(0.0001, t);
  ganho.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
  osc.connect(ganho).connect(audio.destination);
  osc.start(t);
  osc.stop(t + duracao + 0.05);
}

// "Bum!": um chiado (ruído) que vai sumindo + uma nota grave descendo
function explosao() {
  if (!audio) return;
  const t = audio.currentTime;
  const duracao = 1.2;
  const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * duracao), audio.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / dados.length) ** 2;
  const ruido = audio.createBufferSource();
  ruido.buffer = buffer;
  const ganho = audio.createGain();
  ganho.gain.setValueAtTime(0.5, t);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
  ruido.connect(ganho).connect(audio.destination);
  ruido.start(t);
  const grave = audio.createOscillator();
  const g2 = audio.createGain();
  grave.type = 'sine';
  grave.frequency.setValueAtTime(140, t);
  grave.frequency.exponentialRampToValueAtTime(35, t + 0.8);
  g2.gain.setValueAtTime(0.5, t);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
  grave.connect(g2).connect(audio.destination);
  grave.start(t);
  grave.stop(t + 1);
}

/** O "aparelho de som" do app (um só para tudo). null = navegador sem áudio. */
export function aparelhoDeSom(): AudioContext | null {
  try {
    audio ??= new AudioContext();
    // Parado pelo navegador, ou por uma ligação no iPhone: volta a tocar
    if (audio.state !== 'running') void audio.resume().catch(() => {});
    return audio;
  } catch {
    return null;
  }
}

/** Toca um dos sons do app. */
export function tocar(nome: NomeSom) {
  if (!somLigado) return;
  if (!aparelhoDeSom()) return; // navegador sem áudio: segue em silêncio

  switch (nome) {
    case 'toque':
      nota(660, 0, 0.06, 'triangle', 0.08);
      break;
    case 'voto':
      nota(520, 0, 0.08, 'triangle', 0.12);
      nota(780, 0.07, 0.12, 'triangle', 0.12);
      break;
    case 'revelar':
      [392, 523, 659].forEach((f, i) => nota(f, i * 0.06, 0.18, 'triangle', 0.1));
      break;
    case 'tique':
      nota(1000, 0, 0.05, 'square', 0.05);
      break;
    case 'tempo':
      nota(440, 0, 0.25, 'sawtooth', 0.12);
      nota(330, 0.28, 0.4, 'sawtooth', 0.12);
      break;
    case 'suspense':
      // "rufar de tambor": várias batidinhas cada vez mais rápidas
      for (let i = 0, t = 0; i < 18; i++, t += 0.09 - i * 0.003) nota(110 + i * 4, t, 0.07, 'triangle', 0.1);
      break;
    case 'vitoria':
      [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.12, 0.3, 'triangle', 0.14));
      break;
    case 'derrota':
      [392, 370, 349, 262].forEach((f, i) => nota(f, i * 0.18, 0.35, 'sawtooth', 0.08));
      break;
    case 'tictac':
      // "toc" de relógio, curtinho e grave
      nota(820, 0, 0.035, 'square', 0.05);
      break;
    case 'explosao':
      explosao();
      break;
    case 'acerto':
      // "plim-plim!" alegre
      nota(880, 0, 0.12, 'triangle', 0.14);
      nota(1320, 0.09, 0.22, 'triangle', 0.14);
      break;
    case 'pulo':
      // "fuuu" descendo
      [520, 390, 290].forEach((f, i) => nota(f, i * 0.07, 0.12, 'sine', 0.09));
      break;
  }
}
