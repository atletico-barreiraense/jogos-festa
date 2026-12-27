// ============================================================
// Regras do Voz ao contrário (sem nada de tela). A nota da imitação fica em nota.ts.
// ============================================================
import dados from '../../data/aocontrario/frases.json';
import type { ConfigAoContrario, Marcas, PlacarAoContrario } from './types';

export const FRASES: string[] = dados.frases;
export const RODADAS = [2, 3, 5, 8];
export const CONFIG_PADRAO: ConfigAoContrario = { rodadas: 3 };
export const MAX_FRASE = 60;        // letras
export const SEGUNDOS_FRASE = 5;
export const TENTATIVAS = 3;        // quantas vezes cada um pode gravar a imitação
export const BONUS_ADIVINHOU = 20;
export const SEM_MARCAS: Marcas = { melhor: null, dificil: null };

/** Sorteia uma frase, evitando as que saíram há pouco. */
export function sortearFrase(usadas: string[] = []): string {
  const novas = FRASES.filter((f) => !usadas.includes(f));
  const opcoes = novas.length ? novas : FRASES;
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

export const limparFrase = (texto: string) => texto.replace(/\s+/g, ' ').trim().slice(0, MAX_FRASE);

/** Quem grava a frase muda a cada rodada; os outros imitam, na ordem da roda. */
export function papeisDaRodada(jogadores: string[], rodada: number): { mestre: string; imitadores: string[] } {
  const i = rodada % jogadores.length;
  return { mestre: jogadores[i], imitadores: [...jogadores.slice(i + 1), ...jogadores.slice(0, i)] };
}

export const mediaDe = (notas: number[]) => (notas.length ? Math.round(notas.reduce((a, b) => a + b, 0) / notas.length) : 0);

export type Resultado = { mestre: string; frase: string; notas: Record<string, number>; adivinhou: string | null };

/** Os pontos que cada um ganhou: a própria nota; o mestre ganha a média; quem adivinhou a frase ganha um bônus. */
export function ganhosDaRodada({ mestre, notas, adivinhou }: Resultado): Record<string, number> {
  const ganhos: Record<string, number> = { ...notas, [mestre]: mediaDe(Object.values(notas)) };
  if (adivinhou && adivinhou !== mestre) ganhos[adivinhou] = (ganhos[adivinhou] ?? 0) + BONUS_ADIVINHOU;
  return ganhos;
}

export function somar(pontos: Record<string, number>, ganhos: Record<string, number>): Record<string, number> {
  const novo = { ...pontos };
  for (const [n, v] of Object.entries(ganhos)) novo[n] = (novo[n] ?? 0) + v;
  return novo;
}

/** Guarda a melhor imitação e a frase mais difícil da partida. */
export function atualizarMarcas(marcas: Marcas, { frase, notas }: Resultado): Marcas {
  const entradas = Object.entries(notas);
  if (entradas.length === 0) return marcas;
  const [autor, nota] = entradas.reduce((a, b) => (b[1] > a[1] ? b : a));
  const media = mediaDe(entradas.map(([, n]) => n));
  return {
    melhor: !marcas.melhor || nota > marcas.melhor.nota ? { autor, nota, frase } : marcas.melhor,
    dificil: !marcas.dificil || media < marcas.dificil.media ? { frase, media } : marcas.dificil,
  };
}

export const ranking = (jogadores: string[], pontos: Record<string, number>) =>
  [...jogadores].sort((a, b) => (pontos[b] ?? 0) - (pontos[a] ?? 0));

/** Quem venceu (empate: todos os empatados). */
export function vencedores(jogadores: string[], pontos: Record<string, number>): string[] {
  const maior = Math.max(...jogadores.map((j) => pontos[j] ?? 0));
  return jogadores.filter((j) => (pontos[j] ?? 0) === maior);
}

/** Um comentário para a nota. */
export function comentario(nota: number): { emoji: string; texto: string } {
  if (nota >= 85) return { emoji: '🤯', texto: 'Parece que nasceu falando ao contrário!' };
  if (nota >= 65) return { emoji: '🔥', texto: 'Deu para entender direitinho!' };
  if (nota >= 40) return { emoji: '😎', texto: 'Quase lá!' };
  if (nota >= 20) return { emoji: '😂', texto: 'Tem alguma coisa aí…' };
  return { emoji: '👽', texto: 'Isso é língua de outro planeta!' };
}

export function registrarVitoria(placar: PlacarAoContrario, nomes: string[]): PlacarAoContrario {
  const novo = { ...placar };
  for (const n of nomes) novo[n] = (novo[n] ?? 0) + 1;
  return novo;
}

export function renomearPlacar(placar: PlacarAoContrario, antigo: string, novo: string): PlacarAoContrario {
  if (!(antigo in placar)) return placar;
  const { [antigo]: vitorias, ...resto } = placar;
  return { ...resto, [novo]: (resto[novo] ?? 0) + vitorias };
}
