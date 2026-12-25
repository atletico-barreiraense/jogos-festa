// ============================================================
// Times: usados pelos jogos em equipe (Mímica, Palavras proibidas…).
// ============================================================
import { embaralhar } from './sorteio';

export type Time = {
  nome: string;
  emoji: string;
  cor: string;
  jogadores: string[];
};

// Cores e nomes dos times, na ordem
export const ESTILOS_TIMES = [
  { nome: 'Laranja', emoji: '🔶', cor: '#ff8c42' },
  { nome: 'Azul', emoji: '🔷', cor: '#118ab2' },
  { nome: 'Verde', emoji: '🟢', cor: '#06d6a0' },
  { nome: 'Rosa', emoji: '🌸', cor: '#ef476f' },
];

export const MIN_POR_TIME = 2;

/** Quantos times dá para ter com esse número de jogadores (cada time com 2 ou mais). */
export function maxTimes(totalJogadores: number): number {
  return Math.max(0, Math.min(ESTILOS_TIMES.length, Math.floor(totalJogadores / MIN_POR_TIME)));
}

/** Times vazios com os estilos padrão. */
function timesVazios(quantos: number): Time[] {
  return ESTILOS_TIMES.slice(0, quantos).map((e) => ({ ...e, jogadores: [] }));
}

/** Sorteia os jogadores em times equilibrados (diferença máxima de 1 pessoa). */
export function sortearTimes(jogadores: string[], quantos: number): Time[] {
  const times = timesVazios(quantos);
  embaralhar(jogadores).forEach((j, i) => times[i % quantos].jogadores.push(j));
  return times;
}

/**
 * Reaproveita os times salvos da última vez: tira quem não está mais na lista
 * e coloca quem é novo no time com menos gente.
 */
export function ajustarTimes(salvos: Time[], jogadores: string[], quantos: number): Time[] {
  const times = timesVazios(quantos);
  const jaEstao = new Set<string>();
  salvos.slice(0, quantos).forEach((t, i) => {
    const nomes: unknown = t?.jogadores;
    if (!Array.isArray(nomes)) return; // dado estragado: esse time é montado de novo
    for (const j of nomes as string[]) {
      if (!jogadores.includes(j) || jaEstao.has(j)) continue;
      jaEstao.add(j);
      times[i].jogadores.push(j);
    }
  });
  for (const j of jogadores) {
    if (jaEstao.has(j)) continue;
    const menor = times.reduce((a, b) => (b.jogadores.length < a.jogadores.length ? b : a));
    menor.jogadores.push(j);
  }
  return times;
}

/** Passa um jogador para o próximo time (o último volta para o primeiro). */
export function moverParaProximoTime(times: Time[], jogador: string): Time[] {
  const atual = times.findIndex((t) => t.jogadores.includes(jogador));
  if (atual < 0) return times;
  const destino = (atual + 1) % times.length;
  return times.map((t, i) => {
    if (i === atual) return { ...t, jogadores: t.jogadores.filter((j) => j !== jogador) };
    if (i === destino) return { ...t, jogadores: [...t.jogadores, jogador] };
    return t;
  });
}

/** Pontos de cada time: a soma dos pontos das pessoas dele. */
export const pontosDosTimes = (times: Time[], totais: Record<string, number>): number[] =>
  times.map((t) => t.jogadores.reduce((soma, j) => soma + (totais[j] ?? 0), 0));

/** Todos os times têm gente suficiente? */
export function timesValidos(times: Time[]): boolean {
  return times.length >= 2 && times.every((t) => t.jogadores.length >= MIN_POR_TIME);
}
