// ============================================================
// 🎉 Modo festa: várias brincadeiras em sequência, com um placar da noite.
// (Só regras: a tela fica em FestaScreen.tsx.)
// ============================================================
import type { FichaDoJogo } from '../games/tipos';
import { embaralhar } from './sorteio';

export const MIN_JOGOS_FESTA = 3;
export const MAX_JOGOS_FESTA = 6;
export const JOGOS_SORTEADOS = 4;
/** Pontos do 1º, 2º e 3º lugar de cada brincadeira. */
export const PONTOS_COLOCACAO = [3, 2, 1];
export const MAX_NOITES = 50;

export type Fase = 'escolher' | 'proxima' | 'jogando' | 'resultado' | 'fim';

export type Festa = {
  inicio: number;                 // quando começou
  jogos: string[];                // ids das brincadeiras, em ordem
  atual: number;                  // qual é a vez (índice em jogos)
  pontos: Record<string, number>; // placar da noite
  podios: (string[] | null)[];    // 1º, 2º, 3º de cada brincadeira ([] = ninguém pontuou; null = pulou)
  fase: Fase;
};

/** Uma noite que terminou (fica guardada para os Destaques). */
export type Noite = { data: number; jogos: string[]; pontos: Record<string, number>; vencedores: string[] };

export const novaFesta = (agora = Date.now()): Festa =>
  ({ inicio: agora, jogos: [], atual: 0, pontos: {}, podios: [], fase: 'escolher' });

/** As brincadeiras que dá para jogar com essa turma. */
export const jogosDaFesta = (jogos: FichaDoJogo[], totalJogadores: number) =>
  jogos.filter((j) => j.minJogadores <= Math.max(totalJogadores, 2));

/** Liga/desliga uma brincadeira na lista (até o máximo). */
export function alternarJogo(escolhidos: string[], id: string): string[] {
  if (escolhidos.includes(id)) return escolhidos.filter((e) => e !== id);
  return escolhidos.length >= MAX_JOGOS_FESTA ? escolhidos : [...escolhidos, id];
}

/** Sorteia algumas brincadeiras diferentes. */
export const sortearJogos = (candidatos: FichaDoJogo[], quantos = JOGOS_SORTEADOS) =>
  embaralhar(candidatos).slice(0, quantos).map((j) => j.id);

/** Toca num nome: entra na próxima colocação livre; tocar de novo tira (e quem vinha depois sobe). */
export function alternarColocacao(podio: string[], nome: string): string[] {
  if (podio.includes(nome)) return podio.filter((n) => n !== nome);
  return podio.length >= PONTOS_COLOCACAO.length ? podio : [...podio, nome];
}

/** Marca o resultado da brincadeira atual ([] = ninguém pontua; null = pulada) e passa para a próxima. */
export function registrarResultado(festa: Festa, podio: string[] | null): Festa {
  const pontos = { ...festa.pontos };
  (podio ?? []).forEach((nome, i) => { pontos[nome] = (pontos[nome] ?? 0) + PONTOS_COLOCACAO[i]; });
  const atual = festa.atual + 1;
  return { ...festa, pontos, podios: [...festa.podios, podio], atual, fase: atual >= festa.jogos.length ? 'fim' : 'proxima' };
}

/** Placar da noite: quem tem mais pontos primeiro. */
export const rankingDaNoite = (jogadores: string[], pontos: Record<string, number>) =>
  [...jogadores].sort((a, b) => (pontos[b] ?? 0) - (pontos[a] ?? 0) || a.localeCompare(b));

/** Quem venceu a noite (empate: todos; ninguém se ninguém pontuou). */
export function vencedoresDaNoite(jogadores: string[], pontos: Record<string, number>): string[] {
  const maior = Math.max(0, ...jogadores.map((j) => pontos[j] ?? 0));
  return maior > 0 ? jogadores.filter((j) => (pontos[j] ?? 0) === maior) : [];
}

/** Guarda a noite que terminou (só se alguém pontuou), mantendo as últimas. */
export function guardarNoite(noites: Noite[], festa: Festa, jogadores: string[], agora = Date.now()): Noite[] {
  const vencedores = vencedoresDaNoite(jogadores, festa.pontos);
  if (vencedores.length === 0) return noites;
  const jogados = jogosJogados(festa);
  return [...noites, { data: agora, jogos: jogados, pontos: festa.pontos, vencedores }].slice(-MAX_NOITES);
}

/** As brincadeiras que foram jogadas de verdade (as puladas ficam de fora). */
export const jogosJogados = (festa: Festa) => festa.jogos.filter((_, i) => i < festa.podios.length && festa.podios[i] !== null);

/** Quantas noites de festa cada pessoa venceu. */
export function vitoriasDeNoites(noites: Noite[]): Record<string, number> {
  const v: Record<string, number> = {};
  for (const n of noites) for (const nome of n.vencedores ?? []) v[nome] = (v[nome] ?? 0) + 1;
  return v;
}
