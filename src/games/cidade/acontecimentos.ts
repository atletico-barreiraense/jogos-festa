// ============================================================
// 🎴 Acontecimentos do dia (opcional): uma surpresa que muda a conversa ou a votação.
// Os que têm "efeito" o próprio app aplica; os outros são regras para a turma seguir.
// ============================================================
import { sortearUm } from '../../lib/sorteio';
import type { ConfigCidade, Partida } from './types';

export type Acontecimento = {
  id: string;
  icone: string;
  titulo: string;
  texto: string;
  efeito?: 'metade' | 'dobro' | 'secreta' | 'alguem-sai';
};

export const ACONTECIMENTOS: Acontecimento[] = [
  { id: 'tempestade', icone: '⛈️', titulo: 'Tempestade chegando', texto: 'A conversa de hoje dura só metade do tempo. Falem rápido!', efeito: 'metade' },
  { id: 'feriado', icone: '🎏', titulo: 'Feriado na cidade', texto: 'Ninguém tem pressa: a conversa de hoje dura o dobro.', efeito: 'dobro' },
  { id: 'urna', icone: '📮', titulo: 'Urna lacrada', texto: 'Hoje a votação é secreta: o celular passa e cada um vota escondido.', efeito: 'secreta' },
  { id: 'decisao', icone: '⚖️', titulo: 'Ordem da prefeitura', texto: 'Hoje não dá para escolher “ninguém sai”. Só um empate salva!', efeito: 'alguem-sai' },
  { id: 'silencio', icone: '🙊', titulo: 'Toque de silêncio', texto: 'No primeiro minuto ninguém fala: só vale gesto e cara feia.' },
  { id: 'defesa', icone: '🎤', titulo: 'Microfone aberto', texto: 'Antes da conversa, cada um se defende em uma frase só.' },
  { id: 'perguntas', icone: '❓', titulo: 'Dia das perguntas', texto: 'Hoje só vale falar em forma de pergunta. Será que alguém consegue?' },
  { id: 'defensores', icone: '🧑‍⚖️', titulo: 'Tribunal', texto: 'Cada um defende a pessoa que está à sua direita, mesmo sem acreditar.' },
  { id: 'dedo', icone: '👉', titulo: 'Dedo apontado', texto: 'Contem até 3 e apontem juntos para quem acham que é lobisomem. Depois expliquem.' },
  { id: 'cochicho', icone: '🤫', titulo: 'Dia do cochicho', texto: 'Hoje só vale falar baixinho. Quem gritar parece suspeito!' },
  { id: 'cadeiras', icone: '🪑', titulo: 'Dança das cadeiras', texto: 'Todos trocam de lugar. Sentem ao lado de quem vocês menos confiam.' },
  { id: 'estatua', icone: '🗿', titulo: 'Sem rir', texto: 'Quem rir durante a conversa precisa dizer de quem mais desconfia.' },
];

export const acontecimentoDe = (id: string | null) => ACONTECIMENTOS.find((a) => a.id === id) ?? null;

const CHANCE = 0.65; // nem todo dia tem surpresa

/** Sorteia o de hoje (ou nenhum), sem repetir e sem os que não fariam diferença nesta configuração. */
export function sortearAcontecimento(p: Partida, config: ConfigCidade, sorte = Math.random, escolher: <T>(l: readonly T[]) => T = sortearUm): Partida {
  if (!config.acontecimentos || sorte() >= CHANCE) return p;
  const servem = ACONTECIMENTOS.filter((a) => {
    if (p.acontecimentosUsados.includes(a.id)) return false;
    if (a.efeito === 'metade' || a.efeito === 'dobro') return config.tempoConversa > 0;
    if (a.efeito === 'secreta') return config.votacao === 'aberta';
    return true;
  });
  if (servem.length === 0) return p;
  const { id } = escolher(servem);
  return { ...p, acontecimento: id, acontecimentosUsados: [...p.acontecimentosUsados, id] };
}

/** Como fica o dia com o acontecimento de hoje. */
export function regrasDoDia(p: Partida, config: ConfigCidade): { tempo: number; secreta: boolean; alguemSai: boolean } {
  const efeito = acontecimentoDe(p.acontecimento)?.efeito;
  return {
    tempo: efeito === 'metade' ? Math.round(config.tempoConversa / 2) : efeito === 'dobro' ? config.tempoConversa * 2 : config.tempoConversa,
    secreta: config.votacao === 'secreta' || efeito === 'secreta',
    alguemSai: efeito === 'alguem-sai',
  };
}
