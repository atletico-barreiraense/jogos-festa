// ============================================================
// A nota da imitação (0 a 100): o quanto dois áudios de fala se parecem.
// Tudo é calculado no próprio aparelho, em 4 passos:
//   1. corta o silêncio do começo e do fim;
//   2. divide o som em pedacinhos de 25 ms e tira o "timbre" de cada um (MFCC, usado em reconhecimento de fala);
//   3. alinha os dois no tempo (DTW): falar um pouco mais rápido ou devagar não atrapalha;
//   4. transforma a distância em nota. A régua vem do próprio áudio: a frase comparada com ela mesma ao
//      contrário é um "nada a ver". Assim a nota não depende do microfone nem do volume.
// ============================================================

import type { Audio } from '../../lib/microfone';

const TAXA = 16000;            // Hz: o bastante para a fala
const JANELA = 400, PASSO = 160, FFT = 512; // 25 ms, 10 ms
const FILTROS = 24, COEFS = 12;

/** O mesmo som, de trás para frente. */
export const inverter = (a: Audio): Audio => ({ taxa: a.taxa, amostras: Float32Array.from(a.amostras).reverse() });

/** Muda a taxa para 16 kHz (média de cada trecho: também tira os agudos que não interessam). */
function reamostrar({ amostras, taxa }: Audio): Float32Array {
  if (taxa === TAXA) return amostras;
  const razao = taxa / TAXA;
  const saida = new Float32Array(Math.floor(amostras.length / razao));
  for (let i = 0; i < saida.length; i++) {
    const de = Math.floor(i * razao), ate = Math.max(de + 1, Math.min(amostras.length, Math.floor((i + 1) * razao)));
    let soma = 0;
    for (let k = de; k < ate; k++) soma += amostras[k];
    saida[i] = soma / (ate - de);
  }
  return saida;
}

/** Tira o silêncio das pontas. Devolve um áudio vazio se ninguém falou nada. */
export function cortarSilencio({ amostras, taxa }: Audio): Audio {
  const bloco = Math.max(1, Math.round(taxa * 0.02));
  const forca: number[] = [];
  for (let i = 0; i + bloco <= amostras.length; i += bloco) {
    let soma = 0;
    for (let k = i; k < i + bloco; k++) soma += amostras[k] * amostras[k];
    forca.push(Math.sqrt(soma / bloco));
  }
  const ordenadas = [...forca].sort((a, b) => a - b);
  const pico = ordenadas[Math.floor(ordenadas.length * 0.98)] ?? 0;
  const fundo = ordenadas[Math.floor(ordenadas.length * 0.1)] ?? 0;
  // Som contínuo (sem silêncio nenhum) também vale: aí o "fundo" é tão alto quanto o pico
  const corte = Math.max(0.006, pico * 0.08, Math.min(fundo * 2.5, pico * 0.3));
  const falando = forca.map((f) => f > corte);
  const quantos = falando.filter(Boolean).length;
  if (pico < 0.01 || quantos * 0.02 < 0.25) return { taxa, amostras: new Float32Array(0) };
  const primeiro = falando.indexOf(true), ultimo = falando.lastIndexOf(true);
  return { taxa, amostras: amostras.slice(Math.max(0, primeiro - 2) * bloco, Math.min(forca.length, ultimo + 3) * bloco) };
}

/** Deixa o som mais alto num volume confortável (sem estourar). */
export function nivelar({ amostras, taxa }: Audio): Audio {
  let maior = 0;
  for (const x of amostras) maior = Math.max(maior, Math.abs(x));
  const ganho = maior > 0 ? Math.min(12, 0.9 / maior) : 1;
  return { taxa, amostras: amostras.map((x) => x * ganho) };
}

/** Alturas (0 a 1) para desenhar a onda. */
export function desenhoDaOnda({ amostras }: Audio, barras: number): number[] {
  const tam = amostras.length / barras;
  const alturas = Array.from({ length: barras }, (_, b) => {
    let soma = 0, n = 0;
    for (let k = Math.floor(b * tam); k < Math.floor((b + 1) * tam); k++) { soma += amostras[k] ** 2; n++; }
    return n ? Math.sqrt(soma / n) : 0;
  });
  const maior = Math.max(...alturas, 1e-6);
  return alturas.map((a) => a / maior);
}

// ---------- Timbre (MFCC) ----------
function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let tam = 2; tam <= n; tam <<= 1) {
    const ang = (-2 * Math.PI) / tam;
    for (let i = 0; i < n; i += tam) {
      for (let k = 0; k < tam / 2; k++) {
        const c = Math.cos(ang * k), s = Math.sin(ang * k), a = i + k, b = a + tam / 2;
        const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
}

const mel = (hz: number) => 2595 * Math.log10(1 + hz / 700);
const hz = (m: number) => 700 * (10 ** (m / 2595) - 1);
/** As faixas de som que o ouvido separa. "voz" estica ou encolhe as faixas: vozes finas têm tudo um pouco mais agudo. */
const faixas = (voz: number) =>
  Array.from({ length: FILTROS + 2 }, (_, i) => Math.min(FFT / 2, (hz(mel(100) + ((mel(6200) - mel(100)) * i) / (FILTROS + 1)) * voz * FFT) / TAXA));
const HAMMING = Float64Array.from({ length: JANELA }, (_, i) => 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (JANELA - 1)));

/** Uma linha por pedacinho de som: quanto há de cada frequência. */
function espectros(audio: Audio): Float64Array[] {
  const x = reamostrar(cortarSilencio(audio));
  const linhas: Float64Array[] = [];
  const re = new Float64Array(FFT), im = new Float64Array(FFT);
  for (let i = 0; i + JANELA <= x.length; i += PASSO) {
    re.fill(0); im.fill(0);
    for (let k = 0; k < JANELA; k++) re[k] = (x[i + k] - 0.97 * (x[i + k - 1] ?? 0)) * HAMMING[k];
    fft(re, im);
    linhas.push(Float64Array.from({ length: FFT / 2 + 1 }, (_, k) => re[k] ** 2 + im[k] ** 2));
  }
  return linhas;
}

/** O timbre (12 números) e a força de cada pedacinho, já descontando o microfone e o volume. */
function timbres(sons: Float64Array[], voz = 1): Float64Array[] {
  const bordas = faixas(voz);
  const linhas = sons.map((som) => {
    const logs = new Float64Array(FILTROS);
    for (let f = 0; f < FILTROS; f++) {
      const [a, b, c] = [bordas[f], bordas[f + 1], bordas[f + 2]];
      let soma = 0;
      for (let k = Math.ceil(a); k <= Math.floor(c); k++) soma += som[k] * (k <= b ? (k - a) / (b - a) : (c - k) / (c - b));
      logs[f] = Math.log(soma + 1e-6);
    }
    const linha = new Float64Array(COEFS + 1);
    for (let c = 0; c <= COEFS; c++) { // c = 0 é a força do som
      for (let f = 0; f < FILTROS; f++) linha[c] += logs[f] * Math.cos((Math.PI * c * (f + 0.5)) / FILTROS);
    }
    return linha;
  });
  // Cada coluna fica com média 0 e desvio 1
  for (let c = 0; c <= COEFS; c++) {
    const media = linhas.reduce((s, l) => s + l[c], 0) / linhas.length;
    const desvio = Math.sqrt(linhas.reduce((s, l) => s + (l[c] - media) ** 2, 0) / linhas.length) || 1;
    for (const l of linhas) l[c] = (l[c] - media) / desvio;
  }
  return linhas;
}

// Os primeiros números dizem mais sobre as vogais e consoantes; os últimos, sobre a voz de cada pessoa
const PESOS = Array.from({ length: COEFS + 1 }, (_, c) => (c === 0 ? 1.2 : 1 / (1 + 0.12 * (c - 1))));
const SOMA_PESOS = PESOS.reduce((a, b) => a + b, 0);
function diferenca(a: Float64Array, b: Float64Array): number {
  let soma = 0;
  for (let c = 0; c <= COEFS; c++) soma += PESOS[c] * (a[c] - b[c]) ** 2;
  return Math.sqrt(soma / SOMA_PESOS);
}

/** Alinhamento no tempo: a diferença média pelo melhor caminho, sem deixar um áudio "esperar" demais o outro. */
function distancia(a: Float64Array[], b: Float64Array[]): number {
  const n = a.length, m = b.length, faixa = Math.max(12, Math.round(m * 0.22));
  let anterior = new Float64Array(m + 1).fill(Infinity);
  anterior[0] = 0;
  for (let i = 1; i <= n; i++) {
    const atual = new Float64Array(m + 1).fill(Infinity);
    const centro = Math.round((i / n) * m);
    for (let j = Math.max(1, centro - faixa); j <= Math.min(m, centro + faixa); j++) {
      const d = diferenca(a[i - 1], b[j - 1]);
      atual[j] = Math.min(anterior[j - 1] + 2 * d, anterior[j] + d, atual[j - 1] + d);
    }
    anterior = atual;
  }
  return anterior[m] / (n + m);
}

const VOZES = [0.84, 0.92, 1, 1.09, 1.19];

/** A medida crua: 0 = igualzinho; 1 = tão diferente quanto a frase ao contrário. */
export function medir(original: Audio, imitacao: Audio): number {
  const sonsA = espectros(original), sonsB = espectros(imitacao);
  if (sonsA.length < 8 || sonsB.length < 8) return Infinity;
  const a = timbres(sonsA);
  const nadaAVer = distancia(a, [...a].reverse());
  // Durou muito mais ou muito menos? Também conta
  const duracao = Math.max(0, Math.abs(Math.log(sonsB.length / sonsA.length)) - 0.25) * 0.35;
  // Vozes finas e grossas valem igual: tenta alguns tamanhos de voz e fica com o que mais combina
  const melhor = Math.min(...VOZES.map((v) => distancia(a, timbres(sonsB, v))));
  return melhor / Math.max(0.35, nadaAVer) + duracao;
}

/** A nota de 0 a 100. */
export function darNota(original: Audio, imitacao: Audio): number {
  const d = medir(original, imitacao);
  if (!Number.isFinite(d)) return 0;
  return Math.round(100 / (1 + Math.exp((d - 0.8) * 9)));
}
