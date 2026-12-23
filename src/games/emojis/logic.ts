// ============================================================
// Regras do Enigma de emojis (sem nada de tela: fácil de testar).
// ============================================================
import dados from '../../data/emojis/enigmas.json';
import { embaralhar } from '../../lib/sorteio';
import type { Time } from '../../lib/times';
import { ENIGMAS_NATAL } from '../../data/natal';
import type { ConfigEmojis, Enigma } from './types';

export const ENIGMAS = dados.enigmas as Enigma[];
export const MIN_JOGADORES_EMOJIS = 2;

export const CATEGORIAS_EMOJIS = [
  { id: 'filme', nome: 'Filmes e desenhos', icone: '🎬' },
  { id: 'ditado', nome: 'Ditados populares', icone: '🗣️' },
  { id: 'lugar', nome: 'Lugares', icone: '🌍' },
  { id: 'comida', nome: 'Comidas', icone: '🍽️' },
  { id: 'personagem', nome: 'Personagens', icone: '🧸' },
];
/** 🎄 Só vale com o pacote de Natal ligado (por isso fica fora da lista de cima). */
export const CATEGORIA_NATAL_EMOJIS = { id: 'natal', nome: 'Natal e Ano-Novo', icone: '🎄' };
export const categoriaEmojis = (id: string) => [...CATEGORIAS_EMOJIS, CATEGORIA_NATAL_EMOJIS].find((c) => c.id === id) ?? CATEGORIAS_EMOJIS[0];

export const CONFIG_PADRAO_EMOJIS: ConfigEmojis = { modo: 'juntos', rodadas: 10, tempo: 60, categorias: CATEGORIAS_EMOJIS.map((c) => c.id) };

/** Pontos pelo acerto: 3 sem dica, 2 com uma dica, 1 com as duas. */
export const PONTOS_POR_DICAS = [3, 2, 1];
export const pontosDoAcerto = (dicasUsadas: number) => PONTOS_POR_DICAS[Math.min(dicasUsadas, PONTOS_POR_DICAS.length - 1)];

/**
 * A segunda dica: a primeira letra de cada palavra e um tracinho para cada outra letra.
 * Ex.: "O Rei Leão" -> [["O"], ["R","_","_"], ["L","_","_","_"]]. Hífens e vírgulas aparecem.
 */
export function dicaDasLetras(resposta: string): string[][] {
  return resposta.split(' ').filter(Boolean).map((palavra) => {
    let inicio = true;
    return [...palavra].map((ch) => {
      if (!/\p{L}|\p{N}/u.test(ch)) { inicio = true; return ch; }
      const mostra = inicio;
      inicio = false;
      return mostra ? ch.toUpperCase() : '_';
    });
  });
}

/** Sorteia um enigma das categorias escolhidas que ainda não saiu (quando acabam, recomeça). */
export function sortearEnigma(categorias: string[], usadas: string[], banco: Enigma[] = [...ENIGMAS, ...ENIGMAS_NATAL]): Enigma {
  const daqui = banco.filter((e) => categorias.includes(e.categoria));
  const lista = daqui.length ? daqui : ENIGMAS;
  const livres = lista.filter((e) => !usadas.includes(e.id));
  return embaralhar(livres.length ? livres : lista)[0];
}

/** Total de enigmas: no modo times, arredonda para cima para todos jogarem o mesmo tanto. */
export function totalDeEnigmas(config: ConfigEmojis, quantosTimes: number): number {
  return config.modo === 'times' ? Math.ceil(config.rodadas / quantosTimes) * quantosTimes : config.rodadas;
}

/** De qual time é a vez (modo times). */
export const timeDaVez = (times: Time[], vez: number) => (times.length ? vez % times.length : 0);
