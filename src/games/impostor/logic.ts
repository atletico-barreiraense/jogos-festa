// ============================================================
// Regras do Impostor, sem nada de tela. São funções "puras":
// recebem dados e devolvem dados, o que facilita entender e testar.
// ============================================================
import { CATEGORIAS, type Categoria } from '../../data/palavras';
import { embaralhar, sortearUm } from '../../lib/sorteio';
import type { Config, Desfecho, Partida, Placar, RegistroPartida, Votos } from './types';

/** Quantos impostores dá para ter: 1 a cada 3 jogadores, no mínimo 1. */
export function maxImpostores(totalJogadores: number): number {
  return Math.max(1, Math.floor((totalJogadores - 1) / 3));
}

/**
 * Sorteia uma partida nova.
 * "usadas" são palavras que já saíram, para evitar repetir tão cedo.
 */
export function novaPartida(jogadores: string[], config: Config, usadas: string[]): Partida {
  const categoria: Categoria =
    CATEGORIAS.find((c) => c.id === config.categoriaId) ?? sortearUm(CATEGORIAS);

  // Prefere palavras que ainda não saíram; se todas já saíram, libera tudo de novo.
  const novas = categoria.palavras.filter((p) => !usadas.includes(p.palavra));
  const palavra = sortearUm(novas.length > 0 ? novas : categoria.palavras);

  const qtd = Math.min(config.numImpostores, maxImpostores(jogadores.length));
  const impostores = embaralhar(jogadores).slice(0, qtd);

  // A roda de falas segue a ordem do cadastro, começando por alguém sorteado.
  const inicio = Math.floor(Math.random() * jogadores.length);
  const ordemFala = [...jogadores.slice(inicio), ...jogadores.slice(0, inicio)];

  return { jogadores, impostores, categoria, palavra, ordemFala };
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

/**
 * Calcula os pontos ganhos na partida.
 * - Impostor que não foi acusado: +2
 * - Impostor acusado que acertou a palavra: +2 (e ninguém mais pontua por ele)
 * - Quem não é impostor e votou num impostor pego: +1
 */
export function calcularPontos(
  partida: Partida,
  votos: Votos,
  acusado: string | null,
  impostorAcertou: boolean,
): Placar {
  const pontos: Placar = {};
  const somar = (nome: string, qtd: number) => (pontos[nome] = (pontos[nome] ?? 0) + qtd);
  const ehImpostor = (nome: string) => partida.impostores.includes(nome);

  for (const impostor of partida.impostores) {
    if (impostor !== acusado) somar(impostor, 2);
    else if (impostorAcertou) somar(impostor, 2);
  }

  const grupoPegou = acusado !== null && ehImpostor(acusado) && !impostorAcertou;
  if (grupoPegou) {
    for (const [eleitor, suspeito] of Object.entries(votos)) {
      if (!ehImpostor(eleitor) && suspeito === acusado) somar(eleitor, 1);
    }
  }
  return pontos;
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
export function registrarPartida(partida: Partida, acusado: string | null, impostorAcertou: boolean, ganhos: Placar): RegistroPartida {
  let desfecho: Desfecho;
  if (acusado === null) desfecho = 'escapou';
  else if (!partida.impostores.includes(acusado)) desfecho = 'inocente';
  else desfecho = impostorAcertou ? 'adivinhou' : 'grupo';

  return {
    data: Date.now(),
    palavra: partida.palavra.palavra,
    categoria: partida.categoria.nome,
    icone: partida.categoria.icone,
    jogadores: partida.jogadores,
    impostores: partida.impostores,
    acusado,
    desfecho,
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

  for (const r of historico) {
    if (r.desfecho === 'grupo') vitoriasGrupo++;
    if (r.desfecho === 'inocente' && r.acusado) acusadoInocente[r.acusado] = (acusadoInocente[r.acusado] ?? 0) + 1;
    for (const imp of r.impostores) {
      vezesImpostor[imp] = (vezesImpostor[imp] ?? 0) + 1;
      if ((r.ganhos[imp] ?? 0) >= 2) vitoriasComoImpostor[imp] = (vitoriasComoImpostor[imp] ?? 0) + 1;
    }
    for (const [nome, pts] of Object.entries(r.ganhos)) {
      if (!r.impostores.includes(nome) && pts > 0) acertos[nome] = (acertos[nome] ?? 0) + 1;
    }
  }

  const destaques: Destaque[] = [
    { titulo: 'Melhor detetive', icone: '🔍', ...lideres(acertos), unidade: ['impostor pego', 'impostores pegos'] },
    { titulo: 'Melhor impostor', icone: '🕵️', ...lideres(vitoriasComoImpostor), unidade: ['vitória como impostor', 'vitórias como impostor'] },
    { titulo: 'Mais vezes impostor', icone: '🎲', ...lideres(vezesImpostor), unidade: ['vez', 'vezes'] },
    { titulo: 'Cara de culpado', icone: '😬', ...lideres(acusadoInocente), unidade: ['acusação sendo inocente', 'acusações sendo inocente'] },
  ];

  return { partidas: historico.length, vitoriasGrupo, vitoriasImpostor: historico.length - vitoriasGrupo, destaques };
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
    acusado: r.acusado === null ? null : troca(r.acusado),
    ganhos: renomearPlacar(r.ganhos, antigo, novo),
  };
}
