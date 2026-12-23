import { describe, expect, it } from 'vitest';
import {
  CATEGORIA_NATAL, ENIGMAS_NATAL, PARECIDAS_NATAL, PROIBIDAS_NATAL, QUEMDISSE_NATAL, QUIZ_NATAL, TEMAS_NATAL,
} from '../data/natal';
import { CATEGORIAS } from '../data/palavras';
import { misturarBaralhos, temporadaDeNatal, vezDoNatal } from './natal';
import { categoriasDaRoleta, PERGUNTAS, sortearPergunta as perguntaDoQuiz } from '../games/quiz/logic';
import { ENIGMAS } from '../games/emojis/logic';
import { CARTAS } from '../games/proibidas/logic';
import { sortearPergunta as perguntaDoQuemDisse } from '../games/quemdisse/logic';
import { sortearTema, TEMAS } from '../games/pensando/logic';
import { CONFIG_PADRAO, novaPartida } from '../games/impostor/logic';

const sem = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const semRepetir = (l: string[]) => expect(new Set(l.map(sem)).size).toBe(l.length);

describe('conteúdo do pacote de Natal', () => {
  it('palavras: bastante para um baralho, sem repetir, e a dica não entrega', () => {
    expect(CATEGORIA_NATAL.palavras.length).toBeGreaterThanOrEqual(50);
    semRepetir(CATEGORIA_NATAL.palavras.map((p) => p.palavra));
    for (const { palavra, dica } of CATEGORIA_NATAL.palavras) {
      for (const parte of sem(palavra).split(/[\s-]+/).filter((p) => p.length > 3)) expect(sem(dica), palavra).not.toContain(parte);
    }
    expect(PARECIDAS_NATAL.length).toBeGreaterThanOrEqual(15);
    semRepetir(PARECIDAS_NATAL.flat());
  });

  it('quiz: 12 por nível, 4 alternativas diferentes, sem repetir as do quiz normal', () => {
    for (const n of ['facil', 'medio', 'dificil']) expect(QUIZ_NATAL.filter((p) => p.nivel === n)).toHaveLength(12);
    for (const p of QUIZ_NATAL) {
      expect(new Set([p.certa, ...p.erradas].map(sem)).size, p.pergunta).toBe(4);
      expect(p.pergunta.endsWith('?'), p.pergunta).toBe(true);
      expect(p.curiosidade.length, p.pergunta).toBeGreaterThan(10);
    }
    semRepetir([...PERGUNTAS, ...QUIZ_NATAL].map((p) => p.pergunta));
    semRepetir([...PERGUNTAS, ...QUIZ_NATAL].map((p) => p.id));
  });

  it('enigmas: a dica não entrega a resposta, e nada repete os enigmas normais', () => {
    for (const e of ENIGMAS_NATAL) {
      expect(/\p{Extended_Pictographic}/u.test(e.emojis), e.resposta).toBe(true);
      for (const palavra of sem(e.resposta).match(/[a-z0-9]{4,}/g) ?? []) {
        expect(new RegExp(`\\b${palavra}`).test(sem(e.dica)), `"${e.resposta}": "${palavra}"`).toBe(false);
      }
    }
    semRepetir([...ENIGMAS, ...ENIGMAS_NATAL].map((e) => e.resposta));
    expect(new Set([...ENIGMAS, ...ENIGMAS_NATAL].map((e) => e.emojis)).size).toBe(ENIGMAS.length + ENIGMAS_NATAL.length);
  });

  it('proibidas: 4 por carta; o baralho dá para uma vez inteira', () => {
    expect(PROIBIDAS_NATAL.length).toBeGreaterThanOrEqual(35);
    for (const c of PROIBIDAS_NATAL) {
      expect(new Set(c.proibidas.map(sem)).size, c.palavra).toBe(4);
      expect(c.proibidas.map(sem), c.palavra).not.toContain(sem(c.palavra));
    }
    semRepetir([...CARTAS, ...PROIBIDAS_NATAL].map((c) => c.palavra));
  });

  it('perguntas e temas: sem repetir, curtos e sem bebida alcoólica', () => {
    semRepetir(QUEMDISSE_NATAL);
    semRepetir([...TEMAS, ...TEMAS_NATAL]);
    for (const p of QUEMDISSE_NATAL) { expect(p.endsWith('?'), p).toBe(true); expect(p.length, p).toBeLessThanOrEqual(90); }
    const tudo = sem(JSON.stringify([CATEGORIA_NATAL, QUIZ_NATAL, ENIGMAS_NATAL, PROIBIDAS_NATAL, QUEMDISSE_NATAL, TEMAS_NATAL]));
    for (const proibida of ['champanhe', 'espumante', 'cerveja', 'vinho', 'alcool', 'bebad', 'ressaca']) expect(tudo).not.toContain(proibida);
  });
});

describe('o pacote é opcional', () => {
  const normal = Array.from({ length: 20 }, (_, i) => `n${i}`);
  const natal = ['x1', 'x2', 'x3', 'x4'];

  it('desligado: nada muda (nem gasta um sorteio)', () => {
    expect(vezDoNatal('nao', () => { throw new Error('não devia sortear'); })).toBe(false);
    expect(misturarBaralhos(normal, natal, 'nao')).toBe(normal);
    expect(categoriasDaRoleta(['brasil', 'musica'], 'nao')).toEqual(['brasil', 'musica']);
    expect(CATEGORIAS.some((c) => c.id === 'natal')).toBe(false);
  });

  it('misturado: 1 em cada 3 enquanto houver, sem perder nem repetir carta', () => {
    const junto = misturarBaralhos(normal, natal, 'misturar');
    expect([...junto].sort()).toEqual([...normal, ...natal].sort());
    for (let i = 0; i < 4; i++) expect(junto.slice(i * 3, i * 3 + 3).filter((c) => c.startsWith('x'))).toHaveLength(1);
    expect(vezDoNatal('misturar', () => 0.2)).toBe(true);
    expect(vezDoNatal('misturar', () => 0.5)).toBe(false);
    expect(categoriasDaRoleta(['brasil', 'musica'], 'misturar')).toEqual(['brasil', 'musica', 'natal']);
  });

  it('só Natal: tudo vem do pacote', () => {
    expect(misturarBaralhos(normal, natal, 'so')).toEqual(natal);
    expect(categoriasDaRoleta(['brasil', 'musica'], 'so')).toEqual(['natal']);
    expect(perguntaDoQuiz('natal', 'dificil', []).categoria).toBe('natal');
    expect(perguntaDoQuemDisse(['leves'], [], true).tema).toBe('natal');
    expect(TEMAS_NATAL).toContain(sortearTema([], TEMAS_NATAL));
  });

  it('Impostor: funciona no Clássico e no Palavra parecida', () => {
    const opcoes = { categorias: [...CATEGORIAS, CATEGORIA_NATAL], pares: { natal: PARECIDAS_NATAL } };
    const classico = novaPartida(['A', 'B', 'C'], { ...CONFIG_PADRAO, categoriaId: 'natal' }, [], opcoes);
    expect(CATEGORIA_NATAL.palavras).toContainEqual(classico.palavra);
    const parecida = novaPartida(['A', 'B', 'C'], { ...CONFIG_PADRAO, modo: 'parecida', categoriaId: 'natal' }, [], opcoes);
    expect(PARECIDAS_NATAL.flat()).toContain(parecida.palavraImpostor);
  });

  it('a época das festas vai de 1º de dezembro a 6 de janeiro', () => {
    expect(temporadaDeNatal(new Date(2026, 10, 30))).toBeNull();
    expect(temporadaDeNatal(new Date(2026, 11, 1))).toBe(2026);
    expect(temporadaDeNatal(new Date(2027, 0, 6))).toBe(2026);
    expect(temporadaDeNatal(new Date(2027, 0, 7))).toBeNull();
  });
});
