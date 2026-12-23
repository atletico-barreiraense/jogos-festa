// ============================================================
// Regras do Impostor, sem nada de tela. São funções "puras":
// recebem dados e devolvem dados, o que facilita entender e testar.
// ============================================================
import { CATEGORIAS, PARECIDAS, type Categoria, type Palavra } from '../../data/palavras';
import perguntasImpostor from '../../data/impostor/perguntas.json';
import { embaralhar, sortearUm } from '../../lib/sorteio';
import type { Config, Desfecho, EstadoEliminacao, Partida, Placar, RegistroPartida, Surpresa, Votos } from './types';

export const CONFIG_PADRAO: Config = {
  modo: 'classico',
  rodadas: 'falas',
  numImpostores: 1,
  categoriaId: 'aleatoria',
  dica: 'palavra',
  tempoFala: 0,
  cumplices: false,
  surpresa: false,
  palhaco: false,
  testemunha: false,
};

/** Opção especial da votação: "Ninguém é impostor!" (só com a rodada surpresa ligada). */
export const NINGUEM = '__ninguem__';

/** Rodada surpresa: chance por partida e quantas partidas normais, no mínimo, entre duas surpresas. */
export const CHANCE_SURPRESA = 1 / 12;
export const PARTIDAS_ENTRE_SURPRESAS = 3;

/** Palhaço só a partir deste número de jogadores. */
export const MIN_JOGADORES_PALHACO = 5;

/** Testemunha só a partir deste número de jogadores (e com 1 impostor). */
export const MIN_JOGADORES_TESTEMUNHA = 5;

/**
 * O impostor pego tem uma última chance de adivinhar a palavra?
 * Na "Pergunta diferente", não: a pergunta do grupo já apareceu para todos junto com as respostas.
 */
export const temUltimaChance = (partida: Pick<Partida, 'modo'>): boolean => partida.modo !== 'pergunta';

/** Modo "Pergunta diferente": duplas [pergunta do grupo, pergunta do impostor]. */
export const PARES_PERGUNTAS: [string, string][] = perguntasImpostor.pares as [string, string][];
export const CATEGORIA_PERGUNTA: Categoria = { id: 'pergunta', nome: 'Pergunta diferente', icone: '💬', palavras: [] };

/** O impostor sabe que é impostor? (no Parecida e no Pergunta diferente, não sabe) */
export const impostorSabe = (modo: Config['modo']) => modo === 'classico';

/** Rodada desenhada: quantas voltas e as cores de cada pessoa (na ordem da roda). */
export const VOLTAS_DESENHO = 2;
export const CORES_DESENHO = ['#e11d48', '#2563eb', '#16a34a', '#f97316', '#7c3aed', '#db2777', '#0891b2', '#ca8a04', '#1c1336', '#8d6e63', '#65a30d', '#64748b'];
export const corNoDesenho = (ordem: string[], nome: string) => CORES_DESENHO[Math.max(0, ordem.indexOf(nome)) % CORES_DESENHO.length];

/** Ritmo do modo relâmpago: segundos por pessoa. */
export const SEGUNDOS_RELAMPAGO = 5;

/** A testemunha vale nesta configuração? (1 impostor, jogadores suficientes) */
export function testemunhaVale(config: Config, totalJogadores: number): boolean {
  return config.testemunha && totalJogadores >= MIN_JOGADORES_TESTEMUNHA && Math.min(config.numImpostores, maxImpostores(totalJogadores)) === 1;
}

/** Quantos impostores dá para ter: 1 a cada 3 jogadores, no mínimo 1. */
export function maxImpostores(totalJogadores: number): number {
  return Math.max(1, Math.floor((totalJogadores - 1) / 3));
}

/** Cúmplices só fazem sentido no modo clássico, com 2 ou mais impostores. */
export function cumplicesValem(config: Config, totalJogadores: number): boolean {
  return config.cumplices && config.modo === 'classico' && Math.min(config.numImpostores, maxImpostores(totalJogadores)) >= 2;
}

type OpcoesSorteio = {
  /** Já passaram partidas normais suficientes desde a última surpresa? */
  podeSurpresa?: boolean;
  /** Categorias disponíveis (as prontas + as personalizadas). Padrão: só as prontas. */
  categorias?: Categoria[];
  /** Pares de palavras parecidas por categoria. Padrão: os das categorias prontas. */
  pares?: Record<string, [string, string][]>;
  /** Gerador de números aleatórios (os testes passam um "de mentira"). */
  aleatorio?: () => number;
};

/**
 * Sorteia uma partida nova.
 * "usadas" são palavras que já saíram, para evitar repetir tão cedo.
 */
export function novaPartida(jogadores: string[], config: Config, usadas: string[], opcoes: OpcoesSorteio = {}): Partida {
  const aleatorio = opcoes.aleatorio ?? Math.random;

  // 🎲 Rodada surpresa: rara (1 em 12) e nunca logo depois de outra.
  // (É o primeiro sorteio da partida, o que facilita os testes.)
  let surpresa: Surpresa | null = null;
  if (config.surpresa && opcoes.podeSurpresa !== false && aleatorio() < CHANCE_SURPRESA) {
    // No modo parecida, "todos impostores" não faz sentido: só "ninguém".
    surpresa = !impostorSabe(config.modo) || aleatorio() < 0.5 ? 'nenhum' : 'todos';
  }

  const { categoria, palavra, palavraImpostor } = sortearPalavras(
    config, usadas, opcoes.categorias ?? CATEGORIAS, opcoes.pares ?? PARECIDAS,
  );

  let impostores: string[];
  if (surpresa === 'nenhum') impostores = [];
  else if (surpresa === 'todos') impostores = [...jogadores];
  else impostores = embaralhar(jogadores).slice(0, Math.min(config.numImpostores, maxImpostores(jogadores.length)));

  // 🤡 Palhaço: um inocente qualquer (fora das rodadas surpresa).
  const inocentes = jogadores.filter((j) => !impostores.includes(j));
  const palhaco =
    config.palhaco && !surpresa && jogadores.length >= MIN_JOGADORES_PALHACO && inocentes.length > 0 ? sortearUm(inocentes) : null;

  // 🔍 Testemunha: outro inocente, que sabe quem é o impostor (só com 1 impostor e fora das surpresas).
  const candidatasTestemunha = inocentes.filter((j) => j !== palhaco);
  const testemunha =
    testemunhaVale(config, jogadores.length) && !surpresa && impostores.length === 1 && candidatasTestemunha.length > 0
      ? sortearUm(candidatasTestemunha) : null;

  // A roda segue a ordem do cadastro, começando por alguém sorteado.
  const inicio = Math.floor(Math.random() * jogadores.length);
  const ordemFala = [...jogadores.slice(inicio), ...jogadores.slice(0, inicio)];

  return { modo: config.modo, jogadores, impostores, categoria, palavra, palavraImpostor, palhaco, testemunha, surpresa, ordemFala };
}

// Escolhe categoria e palavra(s), evitando as que saíram há pouco.
function sortearPalavras(
  config: Config,
  usadas: string[],
  categorias: Categoria[],
  todosPares: Record<string, [string, string][]>,
): { categoria: Categoria; palavra: Palavra; palavraImpostor: string | null } {
  if (config.modo === 'pergunta') {
    const novos = PARES_PERGUNTAS.filter(([a, b]) => !usadas.includes(a) && !usadas.includes(b));
    const [grupo, impostor] = sortearUm(novos.length > 0 ? novos : PARES_PERGUNTAS);
    return { categoria: CATEGORIA_PERGUNTA, palavra: { palavra: grupo, dica: '' }, palavraImpostor: impostor };
  }
  const parecida = config.modo === 'parecida';
  // "Aleatória" sorteia entre as categorias prontas.
  // No modo parecida, só servem categorias que têm pares.
  const servem = (c: Categoria) => !parecida || (todosPares[c.id]?.length ?? 0) > 0;
  const escolhida = categorias.find((c) => c.id === config.categoriaId);
  const categoria: Categoria =
    escolhida && servem(escolhida) ? escolhida : sortearUm(CATEGORIAS.filter(servem));

  if (parecida) {
    const pares = todosPares[categoria.id] ?? [];
    const novos = pares.filter(([a, b]) => !usadas.includes(a) && !usadas.includes(b));
    // Qual lado do par fica com o grupo e qual com o impostor é sorteado.
    const [a, b] = embaralhar(sortearUm(novos.length > 0 ? novos : pares));
    return { categoria, palavra: { palavra: a, dica: '' }, palavraImpostor: b };
  }

  const novas = categoria.palavras.filter((p) => !usadas.includes(p.palavra));
  return { categoria, palavra: sortearUm(novas.length > 0 ? novas : categoria.palavras), palavraImpostor: null };
}

/**
 * Modo perguntas: cada jogador pergunta uma vez e responde uma vez por rodada,
 * e ninguém pergunta para si mesmo.
 */
export function sortearPerguntas(ordem: string[]): { quem: string; para: string }[] {
  if (ordem.length < 2) return [];
  let alvos: string[];
  do alvos = embaralhar(ordem);
  while (alvos.some((alvo, i) => alvo === ordem[i]));
  return ordem.map((quem, i) => ({ quem, para: alvos[i] }));
}

/** Conta quantos votos cada pessoa recebeu. */
export function contarVotos(votos: Votos): Record<string, number> {
  const contagem: Record<string, number> = {};
  for (const suspeito of Object.values(votos)) {
    contagem[suspeito] = (contagem[suspeito] ?? 0) + 1;
  }
  return contagem;
}

/** Devolve quem recebeu mais votos (mais de um nome = empate). */
export function maisVotados(votos: Votos): string[] {
  const contagem = contarVotos(votos);
  const maximo = Math.max(0, ...Object.values(contagem));
  return Object.keys(contagem).filter((nome) => contagem[nome] === maximo);
}

/** Como a partida terminou, a partir de quem foi acusado. */
export function desfechoDe(partida: Partida, acusado: string | null, impostorAcertou: boolean, apontada: string | null = null): Desfecho {
  if (partida.impostores.length === 0) return acusado === NINGUEM ? 'semImpostor' : 'inocente';
  if (acusado !== null && acusado === partida.palhaco) return 'palhaco';
  if (acusado === null || acusado === NINGUEM) return 'escapou';
  if (!partida.impostores.includes(acusado)) return 'inocente';
  if (impostorAcertou) return 'adivinhou';
  return descobriuTestemunha(partida, apontada) ? 'testemunha' : 'grupo';
}

/** O impostor pego apontou a testemunha certa? */
export const descobriuTestemunha = (partida: Partida, apontada: string | null) =>
  partida.testemunha !== null && apontada === partida.testemunha;

/**
 * Calcula os pontos ganhos na partida.
 * - Impostor que não foi acusado: +2
 * - Impostor acusado que acertou a palavra: +2 (e ninguém mais pontua por ele)
 * - Quem não é impostor e votou num impostor pego: +1
 * - Palhaço que foi votado: +3
 * - Rodada sem impostor: quem votou em "Ninguém é impostor": +1
 * - Testemunha: +1 se o grupo pegou o impostor e ele não descobriu quem era a testemunha.
 *   Se descobriu, o impostor rouba a vitória (+2) e o grupo não pontua.
 */
export function calcularPontos(
  partida: Partida, votos: Votos, acusado: string | null, impostorAcertou: boolean, apontada: string | null = null,
): Placar {
  const pontos: Placar = {};
  const somar = (nome: string, qtd: number) => (pontos[nome] = (pontos[nome] ?? 0) + qtd);
  const ehImpostor = (nome: string) => partida.impostores.includes(nome);
  const roubou = acusado !== null && ehImpostor(acusado) && !impostorAcertou && descobriuTestemunha(partida, apontada);

  for (const impostor of partida.impostores) {
    if (impostor !== acusado || impostorAcertou || roubou) somar(impostor, 2);
  }

  if (acusado !== null && acusado === partida.palhaco) somar(acusado, 3);

  const grupoPegou = acusado !== null && ehImpostor(acusado) && !impostorAcertou && !roubou;
  if (grupoPegou && partida.testemunha) somar(partida.testemunha, 1);
  const acertaramNinguem = partida.impostores.length === 0 && acusado === NINGUEM;
  for (const [eleitor, suspeito] of Object.entries(votos)) {
    if (grupoPegou && !ehImpostor(eleitor) && suspeito === acusado) somar(eleitor, 1);
    if (acertaramNinguem && suspeito === NINGUEM) somar(eleitor, 1);
  }
  return pontos;
}

// ============================================================
// Modo eliminação: com 2+ impostores, o jogo continua até eliminarem todos.
// ============================================================

/** A eliminação vale quando há 2 ou mais impostores (fora das rodadas surpresa). */
export function usaEliminacao(partida: Partida): boolean {
  return partida.impostores.length >= 2 && !partida.surpresa;
}

export const ELIMINACAO_INICIAL: EstadoEliminacao = { eliminados: [], acertos: {} };

/** Quem ainda está no jogo. */
export function vivos(partida: Partida, eliminados: string[]): string[] {
  return partida.jogadores.filter((j) => !eliminados.includes(j));
}

export type ResultadoRodada =
  | { fim: false; eliminado: string | null; estado: EstadoEliminacao }
  | { fim: true; desfecho: Desfecho; ganhos: Placar; estado: EstadoEliminacao };

/**
 * Avalia uma votação no modo eliminação e diz se o jogo acabou.
 * - Impostor pego que adivinha a palavra: impostores vencem.
 * - Palhaço votado: palhaço vence (+3) e impostores também pontuam.
 * - Empate: ninguém sai, o jogo continua.
 * - Senão, o acusado sai. Acabaram os impostores: grupo vence.
 *   Impostores em número igual ou maior que inocentes: impostores vencem.
 * Pontos: +1 por voto certo (em cada rodada); se os impostores vencem, cada um ganha +2.
 */
export function avaliarRodada(
  partida: Partida,
  estado: EstadoEliminacao,
  votos: Votos,
  acusado: string | null,
  impostorAcertou: boolean,
): ResultadoRodada {
  const ehImpostor = (n: string) => partida.impostores.includes(n);
  const acertos = { ...estado.acertos };

  // Votos certos desta rodada (impostor pego que NÃO adivinhou a palavra)
  if (acusado !== null && ehImpostor(acusado) && !impostorAcertou) {
    for (const [eleitor, suspeito] of Object.entries(votos)) {
      if (suspeito === acusado && !ehImpostor(eleitor)) acertos[eleitor] = (acertos[eleitor] ?? 0) + 1;
    }
  }

  const impostoresVencem = (desfecho: Desfecho, eliminados = estado.eliminados): ResultadoRodada => {
    const ganhos = { ...acertos };
    for (const imp of partida.impostores) ganhos[imp] = (ganhos[imp] ?? 0) + 2;
    if (desfecho === 'palhaco' && acusado) ganhos[acusado] = (ganhos[acusado] ?? 0) + 3;
    return { fim: true, desfecho, ganhos, estado: { eliminados, acertos } };
  };

  if (acusado !== null && acusado === partida.palhaco) return impostoresVencem('palhaco');
  if (acusado === NINGUEM) return impostoresVencem('escapou');
  if (acusado === null) return { fim: false, eliminado: null, estado: { ...estado, acertos } };
  if (ehImpostor(acusado) && impostorAcertou) return impostoresVencem('adivinhou');

  const eliminados = [...estado.eliminados, acusado];
  const restantes = vivos(partida, eliminados);
  const impostoresVivos = restantes.filter(ehImpostor).length;
  const inocentesVivos = restantes.length - impostoresVivos;

  if (impostoresVivos === 0) return { fim: true, desfecho: 'grupo', ganhos: acertos, estado: { eliminados, acertos } };
  if (impostoresVivos >= inocentesVivos) return impostoresVencem('maioria', eliminados);
  return { fim: false, eliminado: acusado, estado: { eliminados, acertos } };
}

/** Soma os pontos de uma partida ao placar acumulado. */
export function somarPlacar(placar: Placar, ganhos: Placar): Placar {
  const novo = { ...placar };
  for (const [nome, qtd] of Object.entries(ganhos)) novo[nome] = (novo[nome] ?? 0) + qtd;
  return novo;
}

// ============================================================
// Histórico e estatísticas
// ============================================================

export const MAX_HISTORICO = 100;

/** Monta a linha do histórico de uma partida que acabou de terminar. */
export function registrarPartida(
  partida: Partida,
  acusado: string | null,
  impostorAcertou: boolean,
  ganhos: Placar,
  extra: { desfecho?: Desfecho; eliminados?: string[]; apontada?: string | null } = {},
): RegistroPartida {
  return {
    data: Date.now(),
    palavra: partida.palavra.palavra,
    palavraImpostor: partida.palavraImpostor,
    categoria: partida.categoria.nome,
    icone: partida.categoria.icone,
    jogadores: partida.jogadores,
    impostores: partida.impostores,
    palhaco: partida.palhaco,
    testemunha: partida.testemunha,
    apontada: extra.apontada ?? null,
    surpresa: partida.surpresa,
    acusado,
    eliminados: extra.eliminados,
    desfecho: extra.desfecho ?? desfechoDe(partida, acusado, impostorAcertou, extra.apontada ?? null),
    ganhos,
  };
}

// unidade: [singular, plural], ex.: ['vez', 'vezes']
export type Destaque = { titulo: string; icone: string; nomes: string[]; valor: number; unidade: [string, string] };

export type Estatisticas = {
  partidas: number;
  vitoriasGrupo: number;
  vitoriasImpostor: number;
  destaques: Destaque[];
};

// Quem tem o maior número (empatados aparecem juntos). Ignora quem tem zero.
function lideres(contagem: Record<string, number>): { nomes: string[]; valor: number } {
  const valor = Math.max(0, ...Object.values(contagem));
  return { nomes: valor > 0 ? Object.keys(contagem).filter((n) => contagem[n] === valor) : [], valor };
}

/** Calcula estatísticas divertidas a partir do histórico. */
export function estatisticas(historico: RegistroPartida[]): Estatisticas {
  const acertos: Record<string, number> = {};       // votou certo (+1)
  const vitoriasComoImpostor: Record<string, number> = {};
  const vezesImpostor: Record<string, number> = {};
  const acusadoInocente: Record<string, number> = {};
  let vitoriasGrupo = 0;
  let vitoriasImpostor = 0;

  for (const r of historico) {
    if (r.desfecho === 'grupo' || r.desfecho === 'semImpostor') vitoriasGrupo++;
    if (r.desfecho === 'adivinhou' || r.desfecho === 'escapou' || r.desfecho === 'maioria' || r.desfecho === 'testemunha' || (r.desfecho === 'inocente' && r.impostores.length > 0)) vitoriasImpostor++;
    if (r.desfecho === 'inocente' && r.acusado && r.acusado !== NINGUEM) acusadoInocente[r.acusado] = (acusadoInocente[r.acusado] ?? 0) + 1;
    // Rodada "todos impostores" não conta para os destaques de impostor (seria injusto).
    if (r.surpresa !== 'todos') {
      for (const imp of r.impostores) {
        vezesImpostor[imp] = (vezesImpostor[imp] ?? 0) + 1;
        if ((r.ganhos[imp] ?? 0) >= 2) vitoriasComoImpostor[imp] = (vitoriasComoImpostor[imp] ?? 0) + 1;
      }
    }
    for (const [nome, pts] of Object.entries(r.ganhos)) {
      if (!r.impostores.includes(nome) && nome !== r.palhaco && pts > 0) acertos[nome] = (acertos[nome] ?? 0) + 1;
    }
  }

  const destaques: Destaque[] = [
    { titulo: 'Melhor detetive', icone: '🔍', ...lideres(acertos), unidade: ['acerto', 'acertos'] },
    { titulo: 'Melhor impostor', icone: '🕵️', ...lideres(vitoriasComoImpostor), unidade: ['vitória como impostor', 'vitórias como impostor'] },
    { titulo: 'Mais vezes impostor', icone: '🎲', ...lideres(vezesImpostor), unidade: ['vez', 'vezes'] },
    { titulo: 'Cara de culpado', icone: '😬', ...lideres(acusadoInocente), unidade: ['acusação sendo inocente', 'acusações sendo inocente'] },
  ];

  return { partidas: historico.length, vitoriasGrupo, vitoriasImpostor, destaques };
}

// ============================================================
// Quando um jogador muda de nome, os pontos e o histórico vão junto.
// ============================================================

export function renomearPlacar(placar: Placar, antigo: string, novo: string): Placar {
  if (!(antigo in placar)) return placar;
  const { [antigo]: pontos, ...resto } = placar;
  return { ...resto, [novo]: (resto[novo] ?? 0) + pontos };
}

export function renomearRegistro(r: RegistroPartida, antigo: string, novo: string): RegistroPartida {
  const troca = (n: string) => (n === antigo ? novo : n);
  return {
    ...r,
    jogadores: r.jogadores.map(troca),
    impostores: r.impostores.map(troca),
    palhaco: r.palhaco ? troca(r.palhaco) : r.palhaco,
    testemunha: r.testemunha ? troca(r.testemunha) : r.testemunha,
    apontada: r.apontada ? troca(r.apontada) : r.apontada,
    eliminados: r.eliminados?.map(troca),
    acusado: r.acusado === null ? null : troca(r.acusado),
    ganhos: renomearPlacar(r.ganhos, antigo, novo),
  };
}
