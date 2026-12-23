// ============================================================
// Regras do Quiz em times (sem nada de tela: fácil de testar).
// ============================================================
import dados from '../../data/quiz/perguntas.json';
import { embaralhar } from '../../lib/sorteio';
import type { Time } from '../../lib/times';
import { QUIZ_NATAL } from '../../data/natal';
import type { ModoNatal } from '../../lib/natal';
import type { ConfigQuiz, Nivel, Participante, Pergunta } from './types';

export const PERGUNTAS = dados.perguntas as Pergunta[];
export const MIN_JOGADORES_QUIZ = 2;
export const MAX_INDIVIDUAL = 8;

export const CATEGORIAS = [
  { id: 'brasil', nome: 'Brasil', icone: '🇧🇷' },
  { id: 'geografia', nome: 'Geografia', icone: '🌍' },
  { id: 'ciencia', nome: 'Ciência e natureza', icone: '🔬' },
  { id: 'historia', nome: 'História', icone: '📜' },
  { id: 'esportes', nome: 'Esportes', icone: '⚽' },
  { id: 'cinema', nome: 'Cinema e TV', icone: '🎬' },
  { id: 'musica', nome: 'Música', icone: '🎵' },
  { id: 'comidas', nome: 'Comidas e animais', icone: '🍕' },
];
/** 🎄 Só vale com o pacote de Natal ligado (por isso fica fora da lista de cima). */
export const CATEGORIA_NATAL_QUIZ = { id: 'natal', nome: 'Natal e Ano-Novo', icone: '🎄' };
export const TODAS_CATEGORIAS = [...CATEGORIAS, CATEGORIA_NATAL_QUIZ];
export const categoria = (id: string) => TODAS_CATEGORIAS.find((c) => c.id === id) ?? CATEGORIAS[0];

/** As categorias da roleta, com ou sem o pacote de Natal. */
export function categoriasDaRoleta(escolhidas: string[], natal: ModoNatal): string[] {
  if (natal === 'so') return [CATEGORIA_NATAL_QUIZ.id];
  return natal === 'misturar' ? [...escolhidas, CATEGORIA_NATAL_QUIZ.id] : escolhidas;
}

export const NIVEIS: Record<Nivel, { nome: string; casas: number; icone: string }> = {
  facil: { nome: 'Fácil', casas: 1, icone: '🟢' },
  medio: { nome: 'Médio', casas: 2, icone: '🟡' },
  dificil: { nome: 'Difícil', casas: 3, icone: '🔴' },
};
export const CASAS_ROUBADA = 1;

export const TRILHAS = [
  { casas: 10, nome: 'Curta' },
  { casas: 15, nome: 'Média' },
  { casas: 20, nome: 'Longa' },
];

export const CONFIG_PADRAO_QUIZ: ConfigQuiz = {
  modo: 'times',
  trilha: 15,
  tempo: 30,
  categorias: CATEGORIAS.map((c) => c.id),
};

/** Monta quem joga: os times, ou cada pessoa por si (com as cores de cada uma). */
export function montarParticipantes(config: ConfigQuiz, times: Time[], pessoas: { nome: string; emoji: string; cor: string }[]): Participante[] {
  if (config.modo === 'times') return times.map((t) => ({ ...t, individual: false }));
  return pessoas.slice(0, MAX_INDIVIDUAL).map((p) => ({ nome: p.nome, emoji: p.emoji, cor: p.cor, jogadores: [p.nome], individual: true }));
}

/** Sorteia uma categoria entre as escolhidas (a roleta). */
export function sortearCategoria(categorias: string[], aleatorio: () => number = Math.random): string {
  const lista = categorias.length ? categorias : CATEGORIAS.map((c) => c.id);
  return lista[Math.floor(aleatorio() * lista.length)];
}

/** Sorteia uma pergunta da categoria e do nível, evitando as que já saíram neste perfil. */
export function sortearPergunta(cat: string, nivel: Nivel, usadas: string[], banco: Pergunta[] = [...PERGUNTAS, ...QUIZ_NATAL]): Pergunta {
  const daqui = banco.filter((p) => p.categoria === cat && p.nivel === nivel);
  const livres = daqui.filter((p) => !usadas.includes(p.id));
  return embaralhar(livres.length ? livres : daqui)[0];
}

/** As 4 alternativas, embaralhadas. */
export function alternativas(p: Pergunta): string[] {
  return embaralhar([p.certa, ...p.erradas]);
}

/** Anda com um participante na trilha (sem passar da chegada). */
export function avancar(posicoes: number[], quem: number, casas: number, trilha: number): number[] {
  return posicoes.map((p, i) => (i === quem ? Math.min(trilha, p + casas) : p));
}

/** Quem chegou ao fim da trilha (ou null). */
export function vencedor(posicoes: number[], trilha: number): number | null {
  const i = posicoes.findIndex((p) => p >= trilha);
  return i >= 0 ? i : null;
}

/** De quem é a próxima vez (e quem pode roubar a pergunta errada): o seguinte na roda. */
export const proximo = (atual: number, total: number) => (atual + 1) % total;

/** Quem responde a pergunta, dentro do time, vai mudando a cada vez do time (só para animar a conversa). */
export function quemLe(p: Participante, vezDoParticipante: number): string {
  return p.jogadores[vezDoParticipante % p.jogadores.length];
}
