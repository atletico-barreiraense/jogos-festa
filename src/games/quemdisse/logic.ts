// ============================================================
// Regras do Quem disse? (sem nada de tela).
// ============================================================
import perguntas from '../../data/quemdisse/perguntas.json';
import { embaralhar } from '../../lib/sorteio';
import { QUEMDISSE_NATAL } from '../../data/natal';
import type { ConfigQuemDisse, Ficha, Pergunta, PlacarQuemDisse, Resposta, Rodada, Tema } from './types';

export const PERGUNTAS: Record<Tema, string[]> = perguntas;
export const TEMAS: { id: Tema; icone: string; nome: string }[] = [
  { id: 'leves', icone: '😄', nome: 'Leves' },
  { id: 'imaginacao', icone: '🦄', nome: 'Imaginação' },
  { id: 'turma', icone: '👥', nome: 'Sobre a turma' },
];
export const MAX_LETRAS = 60;
export const MAX_LETRAS_PERGUNTA = 90;

export const CONFIG_PADRAO_QUEMDISSE: ConfigQuemDisse = { rodadas: 0, temas: ['leves', 'imaginacao', 'turma'] };

/** Quantas rodadas a partida tem (0 = uma por pessoa). */
export const totalDeRodadas = (config: ConfigQuemDisse, jogadores: number) => config.rodadas || jogadores;

/** Sorteia uma pergunta dos temas escolhidos (ou do pacote de Natal), evitando as que saíram há pouco. */
export function sortearPergunta(temas: Tema[], usadas: string[] = [], natal = false): Pergunta {
  const lista: Pergunta[] = natal ? QUEMDISSE_NATAL.map((texto) => ({ tema: 'natal', texto })) : (temas.length ? temas : CONFIG_PADRAO_QUEMDISSE.temas).flatMap((tema) => PERGUNTAS[tema].map((texto) => ({ tema, texto })));
  const novas = lista.filter((p) => !usadas.includes(p.texto));
  const opcoes = novas.length ? novas : lista;
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

/** O detetive de cada rodada: um de cada vez, começando por `inicio`. */
export const detetiveDaRodada = (jogadores: string[], inicio: number, rodada: number) =>
  jogadores[(inicio + rodada) % jogadores.length];

/** Quem escreve nesta rodada: todos menos o detetive, começando por quem vem depois dele. */
export function quemEscreve(jogadores: string[], detetive: string): string[] {
  const i = jogadores.indexOf(detetive);
  return [...jogadores.slice(i + 1), ...jogadores.slice(0, i)];
}

/** Tira espaços sobrando e limita o tamanho. */
export const limparTexto = (texto: string, max = MAX_LETRAS) => texto.replace(/\s+/g, ' ').trim().slice(0, max);

/** Embaralha as respostas para o detetive não saber a ordem de quem escreveu. */
export const embaralharRespostas = (respostas: Resposta[]) => embaralhar(respostas);

/** Pontos da rodada: +1 para o detetive por acerto; +1 para cada autor que enganou o detetive. */
export function pontuarRodada(rodada: Rodada): Record<string, { pontos: number; acertou?: boolean }> {
  const resultado: Record<string, { pontos: number; acertou?: boolean }> = { [rodada.detetive]: { pontos: 0 } };
  rodada.respostas.forEach((r, i) => {
    const acertou = rodada.palpites[i] === r.autor;
    if (acertou) resultado[rodada.detetive].pontos += 1;
    resultado[r.autor] = { pontos: acertou ? 0 : 1, acertou };
  });
  return resultado;
}

/** Soma uma rodada nas fichas da partida. */
export function somarRodada(fichas: Record<string, Ficha>, rodada: Rodada): Record<string, Ficha> {
  const novas: Record<string, Ficha> = { ...fichas };
  const ficha = (nome: string) => (novas[nome] = { ...(novas[nome] ?? { pontos: 0, acertos: 0, enganou: 0 }) });
  const pontos = pontuarRodada(rodada);
  const det = ficha(rodada.detetive);
  det.pontos += pontos[rodada.detetive].pontos;
  det.acertos += pontos[rodada.detetive].pontos;
  for (const r of rodada.respostas) {
    const f = ficha(r.autor);
    f.pontos += pontos[r.autor].pontos;
    if (!pontos[r.autor].acertou) f.enganou += 1;
  }
  return novas;
}

/** Quem tem mais pontos primeiro. */
export const ranking = (jogadores: string[], fichas: Record<string, Ficha>) =>
  [...jogadores].sort((a, b) => (fichas[b]?.pontos ?? 0) - (fichas[a]?.pontos ?? 0));

/** Quem tem o maior número num campo (empate: todos; ninguém se for zero). */
export function destaques(jogadores: string[], fichas: Record<string, Ficha>, campo: keyof Ficha): string[] {
  const maior = Math.max(0, ...jogadores.map((j) => fichas[j]?.[campo] ?? 0));
  return maior > 0 ? jogadores.filter((j) => (fichas[j]?.[campo] ?? 0) === maior) : [];
}

/** Dá a vitória para quem terminou com mais pontos (empate: todos ganham). */
export function registrarVitoria(placar: PlacarQuemDisse, vencedores: string[]): PlacarQuemDisse {
  const novo = { ...placar };
  for (const v of vencedores) novo[v] = (novo[v] ?? 0) + 1;
  return novo;
}

export function renomearPlacar(placar: PlacarQuemDisse, antigo: string, novo: string): PlacarQuemDisse {
  if (!(antigo in placar)) return placar;
  const { [antigo]: vitorias, ...resto } = placar;
  return { ...resto, [novo]: (resto[novo] ?? 0) + vitorias };
}
