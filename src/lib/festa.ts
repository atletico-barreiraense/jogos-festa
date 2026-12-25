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
  interrompida?: boolean;         // o app fechou no meio da brincadeira atual
};

/** Quem aparece no placar da noite: quem está jogando e quem já pontuou (mesmo que tenha ido embora). */
export const noPlacarDaNoite = (jogadores: string[], pontos: Record<string, number>): string[] =>
  [...jogadores, ...Object.keys(pontos).filter((n) => pontos[n] > 0 && !jogadores.includes(n))];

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
  return { ...festa, pontos, podios: [...festa.podios, podio], atual, fase: atual >= festa.jogos.length ? 'fim' : 'proxima', interrompida: false };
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
  for (const n of noites) for (const nome of Array.isArray(n?.vencedores) ? n.vencedores : []) v[nome] = (v[nome] ?? 0) + 1;
  return v;
}

// ---------- 💾 Continuar de onde parou ----------

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * A festa guardada no aparelho, pronta para continuar (ou null, se não há o que continuar).
 * Quem ainda estava escolhendo, ou já tinha terminado, não conta. Se o app fechou no meio de uma
 * brincadeira, a festa volta para antes dela. (Quase todas as brincadeiras também guardam a própria
 * partida: veja lib/partida.ts.)
 */
export function festaParaContinuar(salva: unknown, idsExistentes: string[]): Festa | null {
  if (!ehObjeto(salva)) return null;
  const f = salva as Partial<Festa>;
  const certo = Array.isArray(f.jogos) && f.jogos.length > 0 && f.jogos.every((id) => idsExistentes.includes(id))
    && Number.isInteger(f.atual) && f.atual! >= 0 && f.atual! < f.jogos.length
    && ehObjeto(f.pontos) && Array.isArray(f.podios) && typeof f.inicio === 'number';
  if (!certo) return null;
  if (f.fase === 'jogando') return { ...(f as Festa), fase: 'proxima', interrompida: true };
  return f.fase === 'proxima' || f.fase === 'resultado' ? (f as Festa) : null;
}

/** Quando alguém muda de nome, os pontos da noite vão junto. */
export function renomearNaFesta(festa: Festa, antigo: string, novo: string): Festa {
  const troca = (n: string) => (n === antigo ? novo : n);
  return {
    ...festa,
    pontos: Object.fromEntries(Object.entries(festa.pontos).map(([n, p]) => [troca(n), p])),
    podios: festa.podios.map((p) => p && p.map(troca)),
  };
}

/** O mesmo para as noites que já terminaram (elas aparecem nos Destaques). */
export const renomearNasNoites = (noites: Noite[], antigo: string, novo: string): Noite[] =>
  noites.filter(ehObjeto).map((n) => ({
    ...(n as Noite),
    pontos: Object.fromEntries(Object.entries(n.pontos ?? {}).map(([k, p]) => [k === antigo ? novo : k, p])),
    vencedores: (Array.isArray(n.vencedores) ? n.vencedores : []).map((v) => (v === antigo ? novo : v)),
  }));

/** Quando a festa começou, de um jeito fácil de ler: "hoje às 21:30", "ontem às 23:10" ou "20/12 às 20:00". */
export function quandoComecou(inicio: number, agora = Date.now()): string {
  const d = new Date(inicio);
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dias = Math.round((dia(new Date(agora)) - dia(d)) / 864e5);
  const nome = dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  return `${nome} às ${hora}`;
}
