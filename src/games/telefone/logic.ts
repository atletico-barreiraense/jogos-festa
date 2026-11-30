// ============================================================
// Regras do Telefone sem fio desenhado (sem nada de tela: fácil de testar).
// A corrente passa por todo mundo uma vez, alternando:
//   frase (quem começa) -> desenho -> frase (palpite) -> desenho -> …
// ============================================================
import dados from '../../data/telefone/frases.json';
import { embaralhar } from '../../lib/sorteio';
import type { ConfigTelefone } from './types';

export const FRASES: string[] = dados.frases;
export const MIN_JOGADORES_TELEFONE = 4;
export const MAX_LETRAS = 60;

export const CONFIG_PADRAO_TELEFONE: ConfigTelefone = { rodadas: 1, tempoDesenho: 90 };

/** A ordem de quem joga na corrente desta rodada: a cada rodada começa uma pessoa diferente. */
export function ordemDaCorrente(jogadores: string[], rodada: number): string[] {
  const n = jogadores.length;
  const inicio = ((rodada % n) + n) % n;
  return [...jogadores.slice(inicio), ...jogadores.slice(0, inicio)];
}

/** O que se faz em cada passo: o primeiro escreve, depois alterna desenhar e adivinhar. */
export function oQueFazer(indice: number): 'escrever' | 'desenhar' | 'adivinhar' {
  if (indice === 0) return 'escrever';
  return indice % 2 === 1 ? 'desenhar' : 'adivinhar';
}

/** Arruma o texto digitado: sem espaços sobrando, no máximo 60 letras. */
export function limparFrase(texto: string): string {
  return texto.trim().replace(/\s+/g, ' ').slice(0, MAX_LETRAS);
}

/** Sorteia uma frase pronta, evitando as que já saíram neste perfil (quando acabam, recomeça). */
export function sortearFrase(usadas: string[], lista: string[] = FRASES): string {
  const livres = lista.filter((f) => !usadas.includes(f));
  return embaralhar(livres.length ? livres : lista)[0];
}
