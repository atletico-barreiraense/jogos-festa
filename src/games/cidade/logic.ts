// ============================================================
// Regras do Cidade dorme (sem nada de tela: fácil de testar).
// ============================================================
import { embaralhar, sortearUm } from '../../lib/sorteio';
import type { AcoesNoite, ConfigCidade, Papel, Partida, PlacarCidade, ResultadoNoite, Vencedor } from './types';

export const MIN_JOGADORES_CIDADE = 5;
/** Opção especial da votação: ninguém sai hoje. */
export const NINGUEM_SAI = '__ninguem__';

export const CONFIG_PADRAO_CIDADE: ConfigCidade = {
  lobisomens: 0,
  vidente: true,
  anjo: true,
  revelarPapel: true,
  tempoConversa: 180,
  votacao: 'aberta',
};

export const PAPEIS: Record<Papel, { icone: string; nome: string; time: 'lobisomens' | 'cidade' }> = {
  lobisomem: { icone: '🐺', nome: 'Lobisomem', time: 'lobisomens' },
  vidente: { icone: '🔮', nome: 'Vidente', time: 'cidade' },
  anjo: { icone: '😇', nome: 'Anjo da guarda', time: 'cidade' },
  aldeia: { icone: '🏡', nome: 'Aldeia', time: 'cidade' },
};

/** Quantos lobisomens combinam com o tamanho do grupo. */
export function lobisomensSugeridos(total: number): number {
  return total <= 6 ? 1 : total <= 10 ? 2 : 3;
}

/** O máximo de lobisomens: sempre menos que o resto da cidade (e no máximo 3). */
export function maxLobisomens(total: number): number {
  return Math.max(1, Math.min(3, Math.floor((total - 1) / 2)));
}

export function quantosLobisomens(config: ConfigCidade, total: number): number {
  return config.lobisomens > 0 ? Math.min(config.lobisomens, maxLobisomens(total)) : lobisomensSugeridos(total);
}

/** Sorteia os papéis e monta a partida. */
export function novaPartida(jogadores: string[], config: ConfigCidade): Partida {
  const ordem = embaralhar(jogadores);
  const papeis: Record<string, Papel> = {};
  let i = 0;
  for (let k = quantosLobisomens(config, jogadores.length); k > 0; k--) papeis[ordem[i++]] = 'lobisomem';
  if (config.vidente) papeis[ordem[i++]] = 'vidente';
  if (config.anjo) papeis[ordem[i++]] = 'anjo';
  for (; i < ordem.length; i++) papeis[ordem[i]] = 'aldeia';
  return { jogadores: [...jogadores], papeis, vivos: [...jogadores], dia: 1, ultimoProtegido: null, visoes: [], saidas: [] };
}

export const ehLobisomem = (p: Partida, nome: string) => p.papeis[nome] === 'lobisomem';
export const lobisomensVivos = (p: Partida) => p.vivos.filter((n) => ehLobisomem(p, n));

/** Quem aparece na tela de escolha à noite: todos menos a própria pessoa (a mesma lista para todos os papéis). */
export function pessoasNaNoite(p: Partida, quem: string): string[] {
  return p.vivos.filter((n) => n !== quem);
}

/** Em quem cada papel pode tocar à noite (os outros aparecem apagados). */
export function alvosPossiveis(p: Partida, quem: string): string[] {
  const outros = pessoasNaNoite(p, quem);
  switch (p.papeis[quem]) {
    case 'lobisomem': return outros.filter((n) => !ehLobisomem(p, n));           // não ataca parceiros
    case 'anjo': return outros.filter((n) => n !== p.ultimoProtegido);           // não repete a noite anterior
    default: return outros;
  }
}

/** Conta votos e devolve os mais votados (empatados juntos). */
function maisVotados(votos: string[]): { nomes: string[]; votos: number } {
  const contagem = new Map<string, number>();
  for (const v of votos) contagem.set(v, (contagem.get(v) ?? 0) + 1);
  const max = Math.max(0, ...contagem.values());
  return { nomes: [...contagem].filter(([, n]) => n === max && max > 0).map(([nome]) => nome), votos: max };
}

/** Resolve a noite: quem foi atacado, se o anjo salvou, e atualiza a partida. */
export function resolverNoite(
  p: Partida,
  acoes: AcoesNoite,
  sortear: <T>(lista: readonly T[]) => T = sortearUm,
): { partida: Partida; resultado: ResultadoNoite } {
  // Lobisomens empataram na escolha? A sorte decide entre os mais votados.
  const { nomes } = maisVotados(Object.values(acoes.ataques));
  const atacado = nomes.length ? sortear(nomes) : null;
  const salvo = atacado !== null && acoes.protegido === atacado;
  const morre = atacado !== null && !salvo;

  const visoes = acoes.visao
    ? [...p.visoes, { alvo: acoes.visao, ehLobisomem: ehLobisomem(p, acoes.visao), dia: p.dia }]
    : p.visoes;
  const suspeita = maisVotados(Object.values(acoes.suspeitas));
  const maisSuspeito = suspeita.nomes.length === 1 && suspeita.votos >= 2 ? { nome: suspeita.nomes[0], votos: suspeita.votos } : null;

  const partida: Partida = {
    ...p,
    vivos: morre ? p.vivos.filter((n) => n !== atacado) : p.vivos,
    ultimoProtegido: acoes.protegido,
    visoes,
    saidas: morre ? [...p.saidas, { nome: atacado!, papel: p.papeis[atacado!], como: 'ataque', dia: p.dia }] : p.saidas,
  };
  return { partida, resultado: { atacado, salvo, maisSuspeito } };
}

/** Apura a votação do dia. Empate (ou "ninguém sai" mais votado) = ninguém sai. */
export function apurarVotos(votos: Record<string, string>): { eliminado: string | null; contagem: [string, number][] } {
  const lista = Object.values(votos);
  const contagem = new Map<string, number>();
  for (const v of lista) contagem.set(v, (contagem.get(v) ?? 0) + 1);
  const ordenada = [...contagem].sort((a, b) => b[1] - a[1]);
  const { nomes } = maisVotados(lista);
  const eliminado = nomes.length === 1 && nomes[0] !== NINGUEM_SAI ? nomes[0] : null;
  return { eliminado, contagem: ordenada };
}

/** Tira alguém da cidade pela votação e passa para o próximo dia. */
export function eliminarNaVotacao(p: Partida, eliminado: string | null): Partida {
  return {
    ...p,
    dia: p.dia + 1,
    vivos: eliminado ? p.vivos.filter((n) => n !== eliminado) : p.vivos,
    saidas: eliminado ? [...p.saidas, { nome: eliminado, papel: p.papeis[eliminado], como: 'votacao', dia: p.dia }] : p.saidas,
  };
}

/** Alguém já venceu? A cidade, sem lobisomens; os lobisomens, quando ficam em número igual ao resto. */
export function vencedor(p: Partida): Vencedor | null {
  const lobos = lobisomensVivos(p).length;
  if (lobos === 0) return 'cidade';
  if (lobos >= p.vivos.length - lobos) return 'lobisomens';
  return null;
}

/** Atualiza o placar: todo mundo jogou uma partida; o time vencedor ganha uma vitória. */
export function registrarPartida(placar: PlacarCidade, p: Partida, quemVenceu: Vencedor): PlacarCidade {
  const novo = { ...placar };
  for (const nome of p.jogadores) {
    const atual = novo[nome] ?? { vitorias: 0, partidas: 0 };
    const venceu = PAPEIS[p.papeis[nome]].time === quemVenceu;
    novo[nome] = { vitorias: atual.vitorias + (venceu ? 1 : 0), partidas: atual.partidas + 1 };
  }
  return novo;
}

/** Alguém mudou de nome: o placar acompanha. */
export function renomearPlacar(placar: PlacarCidade, antigo: string, novo: string): PlacarCidade {
  if (!(antigo in placar)) return placar;
  const { [antigo]: dados, ...resto } = placar;
  return { ...resto, [novo]: dados };
}
