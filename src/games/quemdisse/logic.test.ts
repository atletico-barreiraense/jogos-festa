import { describe, expect, it } from 'vitest';
import {
  CONFIG_PADRAO_QUEMDISSE, destaques, detetiveDaRodada, limparTexto, PERGUNTAS, pontuarRodada, quemEscreve, ranking,
  registrarVitoria, renomearPlacar, somarRodada, sortearPergunta, TEMAS, totalDeRodadas,
} from './logic';
import type { Rodada } from './types';

const J = ['Ana', 'Bia', 'Caio', 'Duda'];

describe('perguntas do Quem disse?', () => {
  it('cada tema tem pelo menos 40 perguntas, sem repetir', () => {
    for (const t of TEMAS) expect(PERGUNTAS[t.id].length, t.id).toBeGreaterThanOrEqual(40);
    const todas = TEMAS.flatMap((t) => PERGUNTAS[t.id]);
    expect(new Set(todas.map((p) => p.toLowerCase())).size).toBe(todas.length);
  });

  it('são perguntas curtas, terminando com "?"', () => {
    for (const p of TEMAS.flatMap((t) => PERGUNTAS[t.id])) {
      expect(p.endsWith('?'), p).toBe(true);
      expect(p.length, p).toBeLessThanOrEqual(90);
    }
  });

  it('nada de bebida nem de envolver gente de fora da roda', () => {
    const todas = TEMAS.flatMap((t) => PERGUNTAS[t.id]).join(' ').toLowerCase();
    for (const proibida of ['bebida', 'cerveja', 'vinho', 'bêbad', 'álcool', 'ressaca', 'mandar mensagem', 'ligar para', ' ex ']) {
      expect(todas).not.toContain(proibida);
    }
  });
});

describe('regras', () => {
  it('cada pessoa é detetive uma vez, em roda', () => {
    expect(totalDeRodadas(CONFIG_PADRAO_QUEMDISSE, 4)).toBe(4);
    expect(totalDeRodadas({ ...CONFIG_PADRAO_QUEMDISSE, rodadas: 3 }, 4)).toBe(3);
    expect([0, 1, 2, 3, 4].map((r) => detetiveDaRodada(J, 2, r))).toEqual(['Caio', 'Duda', 'Ana', 'Bia', 'Caio']);
  });

  it('o detetive não escreve; os outros escrevem em ordem depois dele', () => {
    expect(quemEscreve(J, 'Bia')).toEqual(['Caio', 'Duda', 'Ana']);
    expect(quemEscreve(J, 'Duda')).toEqual(['Ana', 'Bia', 'Caio']);
  });

  it('sorteia só dos temas escolhidos e evita as perguntas usadas', () => {
    for (let i = 0; i < 30; i++) expect(sortearPergunta(['turma']).tema).toBe('turma');
    const usadas = PERGUNTAS.leves.slice(1);
    expect(sortearPergunta(['leves'], usadas).texto).toBe(PERGUNTAS.leves[0]);
    // Todas usadas: volta a sortear qualquer uma
    expect(PERGUNTAS.leves).toContain(sortearPergunta(['leves'], PERGUNTAS.leves).texto);
  });

  it('limpa espaços e corta respostas longas', () => {
    expect(limparTexto('  um   gato  ')).toBe('um gato');
    expect(limparTexto('x'.repeat(100))).toHaveLength(60);
  });

  const rodada: Rodada = {
    pergunta: { tema: 'leves', texto: 'Qual?' },
    detetive: 'Ana',
    respostas: [{ autor: 'Bia', texto: 'a' }, { autor: 'Caio', texto: 'b' }, { autor: 'Duda', texto: 'c' }],
    palpites: ['Bia', 'Duda', 'Caio'],
  };

  it('detetive ganha por acerto; quem enganou também ganha', () => {
    const p = pontuarRodada(rodada);
    expect(p.Ana.pontos).toBe(1);
    expect(p.Bia).toEqual({ pontos: 0, acertou: true });
    expect(p.Caio).toEqual({ pontos: 1, acertou: false });
    expect(p.Duda).toEqual({ pontos: 1, acertou: false });
  });

  it('soma as rodadas e acha os destaques', () => {
    let fichas = somarRodada({}, rodada);
    fichas = somarRodada(fichas, { ...rodada, detetive: 'Bia', respostas: [{ autor: 'Ana', texto: 'x' }, { autor: 'Caio', texto: 'y' }], palpites: ['Ana', 'Caio'] });
    expect(fichas.Ana).toEqual({ pontos: 1, acertos: 1, enganou: 0 });
    expect(fichas.Bia).toEqual({ pontos: 2, acertos: 2, enganou: 0 });
    expect(fichas.Caio).toEqual({ pontos: 1, acertos: 0, enganou: 1 });
    expect(ranking(J, fichas)[0]).toBe('Bia');
    expect(destaques(J, fichas, 'acertos')).toEqual(['Bia']);
    expect(destaques(J, fichas, 'enganou')).toEqual(['Caio', 'Duda']);
    expect(destaques(J, {}, 'enganou')).toEqual([]);
  });

  it('placar de vitórias: empate dá vitória para todos e acompanha a troca de nome', () => {
    const placar = registrarVitoria({ Ana: 1 }, ['Ana', 'Bia']);
    expect(placar).toEqual({ Ana: 2, Bia: 1 });
    expect(renomearPlacar(placar, 'Ana', 'Aninha')).toEqual({ Bia: 1, Aninha: 2 });
  });
});
