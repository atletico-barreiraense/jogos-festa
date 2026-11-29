// ============================================================
// Regras do Impostor, sem nada de tela. São funções "puras":
// recebem dados e devolvem dados, o que facilita entender e testar.
// ============================================================
import { CATEGORIAS, type Categoria } from '../../data/palavras';
import { embaralhar, sortearUm } from '../../lib/sorteio';
import type { Config, Partida, Placar, Votos } from './types';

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
