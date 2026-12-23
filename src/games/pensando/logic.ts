// ============================================================
// Regras do Pensando igual (sem nada de tela).
// ============================================================
import dados from '../../data/pensando/temas.json';
import type { ConfigPensando, Ficha, Grupo, PlacarPensando, Resposta } from './types';

export const TEMAS: string[] = dados.temas;
export const MAX_LETRAS = 40;
export const RODADAS = [5, 8, 12];
export const CONFIG_PADRAO_PENSANDO: ConfigPensando = { rodadas: 8 };

/** Sorteia um tema, evitando os que saíram há pouco. */
export function sortearTema(usados: string[] = [], banco: string[] = TEMAS): string {
  const novos = banco.filter((t) => !usados.includes(t));
  const opcoes = novos.length ? novos : banco;
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

/** Quem escreve primeiro muda a cada rodada. */
export function ordemDaRodada(jogadores: string[], rodada: number): string[] {
  const i = rodada % jogadores.length;
  return [...jogadores.slice(i), ...jogadores.slice(0, i)];
}

/** Tira espaços sobrando e limita o tamanho. */
export const limparTexto = (texto: string) => texto.replace(/\s+/g, ' ').trim().slice(0, MAX_LETRAS);

const ARTIGOS = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas']);

/** Uma palavra no singular (o bastante para "bananas" = "banana", "limões" = "limão", "flores" = "flor"). */
function singular(p: string): string {
  if (p.length <= 3) return p;
  if (/(oes|aes)$/.test(p)) return p.slice(0, -3) + 'ao';
  if (/ais$/.test(p)) return p.slice(0, -2) + 'l';
  if (/eis$/.test(p)) return p.slice(0, -2) + 'l';
  if (/(r|z)es$/.test(p)) return p.slice(0, -2);
  if (/ns$/.test(p)) return p.slice(0, -2) + 'm';
  if (/s$/.test(p) && !/ss$/.test(p)) return p.slice(0, -1);
  return p;
}

/** A "chave" de uma resposta: sem acentos, maiúsculas, pontuação, artigos e plural. */
export function normalizar(texto: string): string {
  const palavras = texto
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(' ')
    .filter(Boolean);
  while (palavras.length > 1 && ARTIGOS.has(palavras[0])) palavras.shift();
  return palavras.map(singular).join(' ');
}

/** Junta as respostas iguais. Os grupos maiores vêm primeiro. */
export function agrupar(respostas: Resposta[]): Grupo[] {
  const porChave = new Map<string, Grupo>();
  for (const r of respostas) {
    const chave = normalizar(r.texto) || r.texto;
    const g = porChave.get(chave) ?? { textos: [], autores: [] };
    if (!g.textos.some((t) => normalizar(t) === normalizar(r.texto))) g.textos.push(r.texto);
    g.autores.push(r.autor);
    porChave.set(chave, g);
  }
  return ordenar([...porChave.values()]);
}

const ordenar = (grupos: Grupo[]) => [...grupos].sort((a, b) => b.autores.length - a.autores.length);

/** A turma decidiu que dois grupos são a mesma coisa: junta o segundo no primeiro. */
export function juntar(grupos: Grupo[], i: number, j: number): Grupo[] {
  if (i === j || !grupos[i] || !grupos[j]) return grupos;
  const unido: Grupo = { textos: [...grupos[i].textos, ...grupos[j].textos], autores: [...grupos[i].autores, ...grupos[j].autores] };
  return ordenar([...grupos.filter((_, k) => k !== i && k !== j), unido]);
}

/** Os grupos que pontuam: os maiores, se tiverem pelo menos 2 pessoas (empate: todos os maiores). */
export function gruposVencedores(grupos: Grupo[]): number[] {
  const maior = Math.max(0, ...grupos.map((g) => g.autores.length));
  if (maior < 2) return [];
  return grupos.map((g, i) => (g.autores.length === maior ? i : -1)).filter((i) => i >= 0);
}

/** Soma a rodada nas fichas: +1 para quem está num grupo vencedor. */
export function somarRodada(fichas: Record<string, Ficha>, grupos: Grupo[]): Record<string, Ficha> {
  const novas: Record<string, Ficha> = { ...fichas };
  const vencedores = gruposVencedores(grupos);
  grupos.forEach((g, i) => {
    for (const autor of g.autores) {
      const f = { ...(novas[autor] ?? { pontos: 0, combinou: 0, sozinho: 0 }) };
      if (vencedores.includes(i)) f.pontos += 1;
      f.combinou += g.autores.length - 1;
      if (g.autores.length === 1) f.sozinho += 1;
      novas[autor] = f;
    }
  });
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

export function registrarVitoria(placar: PlacarPensando, vencedores: string[]): PlacarPensando {
  const novo = { ...placar };
  for (const v of vencedores) novo[v] = (novo[v] ?? 0) + 1;
  return novo;
}

export function renomearPlacar(placar: PlacarPensando, antigo: string, novo: string): PlacarPensando {
  if (!(antigo in placar)) return placar;
  const { [antigo]: vitorias, ...resto } = placar;
  return { ...resto, [novo]: (resto[novo] ?? 0) + vitorias };
}
