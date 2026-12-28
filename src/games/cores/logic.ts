// ============================================================
// Regras do Ordem das cores (só contas, sem telas).
// ============================================================
import { embaralhar } from '../../lib/sorteio';
import type { ConfigCores, IdCor, Mesa, PlacarCores, ResultadoCores } from './types';

/** As cores, das mais fáceis de diferenciar para as mais parecidas. O símbolo ajuda quem confunde cores. */
export const CORES: { id: IdCor; nome: string; cor: string; simbolo: string; escuro?: boolean }[] = [
  { id: 'vermelho', nome: 'Vermelha', cor: '#dc1f2e', simbolo: '♥' },
  { id: 'amarelo', nome: 'Amarela', cor: '#facc15', simbolo: '★', escuro: true },
  { id: 'verde', nome: 'Verde', cor: '#15a34a', simbolo: '♣' },
  { id: 'azul', nome: 'Azul', cor: '#1d4ed8', simbolo: '●' },
  { id: 'branco', nome: 'Branca', cor: '#f8fafc', simbolo: '✚', escuro: true },
  { id: 'preto', nome: 'Preta', cor: '#23262d', simbolo: '♠' },
  { id: 'rosa', nome: 'Rosa', cor: '#f472b6', simbolo: '▲', escuro: true },
  { id: 'laranja', nome: 'Laranja', cor: '#f97316', simbolo: '■', escuro: true },
  { id: 'roxo', nome: 'Roxa', cor: '#7e22ce', simbolo: '◆' },
  { id: 'celeste', nome: 'Azul-clara', cor: '#38bdf8', simbolo: '▼', escuro: true },
];
export const corDe = (id: IdCor) => CORES.find((c) => c.id === id) ?? CORES[0];

export const QUANTIDADES = [4, 6, 8, 10];
export const TEMPOS = [0, 120, 180, 300];
export const CONFIG_PADRAO: ConfigCores = { modo: 'cada', quantas: 6, tempo: 180, respostaNaTv: true };

/** Quantas garrafas estão no lugar certo. */
export const contarCertas = (ordem: IdCor[], resposta: IdCor[]) => ordem.filter((c, i) => c === resposta[i]).length;

export function trocar(ordem: IdCor[], a: number, b: number): IdCor[] {
  const nova = [...ordem];
  [nova[a], nova[b]] = [nova[b], nova[a]];
  return nova;
}

/** Sorteia a resposta e o começo. O começo nunca tem mais de 1 garrafa no lugar certo. */
export function novaMesa(quantas: number): Mesa {
  const cores = CORES.slice(0, quantas).map((c) => c.id);
  const resposta = embaralhar(cores);
  let ordem = embaralhar(cores);
  for (let i = 0; i < 200 && contarCertas(ordem, resposta) > 1; i++) ordem = embaralhar(cores);
  // Muito azar? Empurra todas uma casa: nenhuma fica no lugar.
  if (contarCertas(ordem, resposta) > 1) ordem = [...resposta.slice(1), resposta[0]];
  return { resposta, ordem, conferidas: 0, ultima: null, segundos: 0 };
}

/** Confere: conta mais uma tentativa e lembra o que saiu. */
export function conferir(mesa: Mesa): { mesa: Mesa; certas: number; acertou: boolean } {
  const certas = contarCertas(mesa.ordem, mesa.resposta);
  return {
    certas,
    acertou: certas === mesa.resposta.length,
    mesa: { ...mesa, conferidas: mesa.conferidas + 1, ultima: { certas, ordem: mesa.ordem } },
  };
}

/** Mudou alguma coisa desde a última conferida? (conferir igual só gastaria uma tentativa) */
export const mudou = (mesa: Mesa) => !mesa.ultima || mesa.ultima.ordem.some((c, i) => c !== mesa.ordem[i]);

export const resultadoDe = (quem: string, mesa: Mesa): ResultadoCores => {
  const certas = contarCertas(mesa.ordem, mesa.resposta);
  return { quem, certas, acertou: certas === mesa.resposta.length, conferidas: mesa.conferidas, segundos: mesa.segundos };
};

/** Quem foi melhor: completou > menos conferidas > menos tempo. Quem não completou: mais garrafas certas. */
function comparar(a: ResultadoCores, b: ResultadoCores): number {
  if (a.acertou !== b.acertou) return a.acertou ? -1 : 1;
  if (!a.acertou) return b.certas - a.certas;
  return a.conferidas - b.conferidas || a.segundos - b.segundos;
}
export const classificar = (r: ResultadoCores[]) => [...r].sort(comparar);

/** Quem venceu (empate: todos os empatados). Ninguém acertou nenhuma garrafa: ninguém vence. */
export function vencedores(resultados: ResultadoCores[]): string[] {
  const [melhor] = classificar(resultados);
  if (!melhor || (!melhor.acertou && melhor.certas === 0)) return [];
  return resultados.filter((r) => comparar(r, melhor) === 0).map((r) => r.quem);
}

export const textoTempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const textoCertas = (n: number) => (n === 0 ? 'Nenhuma certa' : n === 1 ? '1 certa' : `${n} certas`);

export function registrarVitoria(placar: PlacarCores, nomes: string[]): PlacarCores {
  const novo = { ...placar };
  for (const n of nomes) novo[n] = (novo[n] ?? 0) + 1;
  return novo;
}

export function renomearPlacar(placar: PlacarCores, antigo: string, novo: string): PlacarCores {
  if (!(antigo in placar)) return placar;
  const { [antigo]: valor, ...resto } = placar;
  return { ...resto, [novo]: valor };
}
