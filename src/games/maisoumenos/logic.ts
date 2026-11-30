// ============================================================
// Regras do Mais ou menos (sem nada de tela: fácil de testar).
// ============================================================
import dados from '../../data/maisoumenos/dados.json';
import type { ConfigMaisOuMenos, Dupla, Item, ResultadoPessoa, Tipo } from './types';

export const TIPOS = dados.tipos as Tipo[];
export const MIN_JOGADORES_MAIS_OU_MENOS = 2;
export const MAX_SEQUENCIA = 10; // uma vez termina com "Perfeito!" depois de 10 acertos seguidos

export const CONFIG_PADRAO_MAIS_OU_MENOS: ConfigMaisOuMenos = { rodadas: 2, tempo: 0, tipos: TIPOS.map((t) => t.id) };

export const tipoPorId = (id: string) => TIPOS.find((t) => t.id === id) ?? TIPOS[0];

/** Dá para comparar os dois sem dúvida? (diferença clara, para nenhum número aproximado enganar) */
export function podeComparar(tipo: Tipo, a: Item, b: Item): boolean {
  if (a.nome === b.nome) return false;
  if (tipo.diferencaMinima !== undefined) return Math.abs(a.valor - b.valor) >= tipo.diferencaMinima;
  const maior = Math.max(a.valor, b.valor), menor = Math.min(a.valor, b.valor);
  return menor > 0 && maior / menor >= (tipo.razaoMinima ?? 1.15);
}

/** Todas as duplas possíveis de um tipo. */
export function duplasDoTipo(tipo: Tipo): [Item, Item][] {
  const lista: [Item, Item][] = [];
  tipo.itens.forEach((a, i) => tipo.itens.slice(i + 1).forEach((b) => { if (podeComparar(tipo, a, b)) lista.push([a, b]); }));
  return lista;
}

export const chaveDupla = (d: Dupla) => `${d.tipo}:${[d.a.nome, d.b.nome].sort().join('|')}`;

/** Sorteia uma dupla de um dos tipos escolhidos, evitando as que já saíram nesta partida. */
export function sortearDupla(tipos: string[], vistas: string[], aleatorio: () => number = Math.random): Dupla {
  const validos = TIPOS.filter((t) => tipos.includes(t.id));
  const lista = validos.length ? validos : TIPOS;
  const tipo = lista[Math.floor(aleatorio() * lista.length)];
  const todas = duplasDoTipo(tipo).map(([a, b]) => ({ tipo: tipo.id, a, b }));
  const novas = todas.filter((d) => !vistas.includes(chaveDupla(d)));
  const escolhida = (novas.length ? novas : todas)[Math.floor(aleatorio() * (novas.length ? novas : todas).length)];
  // Sorteia quem fica à esquerda
  return aleatorio() < 0.5 ? escolhida : { ...escolhida, a: escolhida.b, b: escolhida.a };
}

/** Qual dos dois é a resposta certa. */
export function respostaCerta(d: Dupla): Item {
  const tipo = tipoPorId(d.tipo);
  const aVence = tipo.menorVence ? d.a.valor < d.b.valor : d.a.valor > d.b.valor;
  return aVence ? d.a : d.b;
}

/** O valor escrito do jeito brasileiro ("8.849 m", "1500"). */
export function formatar(item: Item, tipo: Tipo, valor = item.valor): string {
  if (item.texto && valor === item.valor) return item.texto;
  if (!tipo.unidade) return String(Math.round(valor));
  const n = valor >= 100 ? Math.round(valor) : Math.round(valor * 10) / 10;
  return `${n.toLocaleString('pt-BR')} ${tipo.unidade}`;
}

/** A ordem das vezes: todos jogam uma vez, depois todos de novo… */
export function ordemDasVezes(jogadores: string[], rodadas: number): string[] {
  return Array.from({ length: rodadas }, () => jogadores).flat();
}

/** Quem venceu: mais acertos; empate desempata pela maior sequência (empate de novo: vencem juntos). */
export function vencedores(resultados: Record<string, ResultadoPessoa>): string[] {
  const nomes = Object.keys(resultados);
  if (!nomes.length) return [];
  const nota = (n: string) => resultados[n].acertos * 1000 + resultados[n].melhorSequencia;
  const melhor = Math.max(...nomes.map(nota));
  return melhor > 0 ? nomes.filter((n) => nota(n) === melhor) : [];
}
