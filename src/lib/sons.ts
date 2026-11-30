// ============================================================
// Sons e vibração.
// Os sons são "sintetizados" na hora com a Web Audio API (o navegador
// gera as notas), então não precisamos de arquivos de áudio e tudo
// funciona offline.
// ============================================================

export type NomeSom = 'toque' | 'revelar' | 'tique' | 'tempo' | 'vitoria' | 'derrota' | 'suspense' | 'voto';

let somLigado = true;
let vibracaoLigada = true;
let audio: AudioContext | null = null;

/** Chamado pelos Ajustes sempre que o usuário liga/desliga som ou vibração. */
export function configurarSons(opcoes: { som: boolean; vibracao: boolean }) {
  somLigado = opcoes.som;
  vibracaoLigada = opcoes.vibracao;
}

// ============================================================
// Vocabulário de vibrações: cada momento tem um padrão próprio.
// Os números são milissegundos: [vibra, pausa, vibra, pausa, ...].
// Todos curtos, para dar imersão sem incomodar.
// ============================================================

// "Rufar de tambor": batidinhas cada vez mais rápidas (dura ~1,8 s, igual ao suspense)
function rufar(): number[] {
  const padrao: number[] = [];
  for (let pausa = 150; pausa >= 30; pausa -= 12) padrao.push(18, pausa);
  return [...padrao, 18, 25, 18, 25, 18];
}

export const VIBRACOES = {
  leve: 10,                         // escolher uma opção, ligar/desligar
  toque: 22,                        // encostar na carta, passar a vez
  passar: [35, 70, 35],             // "passe o celular para…"
  confirmar: [30, 50, 60],          // voto confirmado
  tique: 14,                        // últimos segundos do cronômetro
  alarme: [300, 100, 300],          // tempo esgotado
  alerta: [50, 60, 50, 60, 50],     // momento importante (última chance, fim da rodada)
  suspense: rufar(),                // antes de revelar o acusado
  pegou: [70, 50, 70, 50, 160],     // acertaram: era impostor
  errou: [380],                     // erraram: era inocente
  empate: [120, 90, 120],           // empate na votação
  vitoria: [60, 40, 60, 40, 60, 40, 220], // grupo venceu
  derrota: [200, 120, 450],         // impostores venceram
} satisfies Record<string, number | number[]>;

export type NomeVibracao = keyof typeof VIBRACOES;

/**
 * Vibra o celular (se ele tiver e a vibração estiver ligada).
 * Use um nome do vocabulário (vibrar('passar')) ou um padrão em milissegundos.
 * Obs.: o iPhone não deixa sites e PWAs vibrarem; lá simplesmente não acontece nada.
 */
export function vibrar(padrao: NomeVibracao | number | number[]) {
  if (!vibracaoLigada) return;
  const ms = typeof padrao === 'string' ? VIBRACOES[padrao] : padrao;
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* navegador sem vibração */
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

/** Toca um dos sons do app. */
export function tocar(nome: NomeSom) {
  if (!somLigado) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
  } catch {
    return; // navegador sem áudio: segue em silêncio
  }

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
  }
}
