// ============================================================
// Testes automáticos das regras do Impostor.
// Rode com: npm test
// Cada "it(...)" descreve um comportamento e confere se ele acontece.
// ============================================================
import { describe, expect, it } from 'vitest';
import { CATEGORIAS } from '../../data/palavras';
import {
  calcularPontos, CHANCE_SURPRESA, CONFIG_PADRAO, contarVotos, cumplicesValem, desfechoDe, estatisticas,
  maisVotados, maxImpostores, NINGUEM, novaPartida, PARTIDAS_ENTRE_SURPRESAS, registrarPartida,
  renomearPlacar, renomearRegistro, somarPlacar, sortearPerguntas,
  avaliarRodada, ELIMINACAO_INICIAL, temUltimaChance, usaEliminacao, vivos, PARES_PERGUNTAS, corNoDesenho, VOLTAS_DESENHO,
} from './logic';
import { PARECIDAS } from '../../data/palavras';
import { paraCategoria, paresDe, podeJogar } from '../../lib/categoriasPersonalizadas';
import type { Config, Partida } from './types';

const JOGADORES = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];
const CONFIG: Config = { ...CONFIG_PADRAO, categoriaId: 'comida' };

// Uma partida "de mentira" com o impostor já escolhido, para testar pontos.
function partidaCom(impostores: string[], extra: Partial<Partida> = {}): Partida {
  const categoria = CATEGORIAS[0];
  return {
    modo: 'classico', jogadores: JOGADORES, impostores, categoria, palavra: categoria.palavras[0],
    palavraImpostor: null, palhaco: null, testemunha: null, surpresa: null, ordemFala: JOGADORES, ...extra,
  };
}

describe('maxImpostores', () => {
  it('permite 1 impostor a cada 3 jogadores, no mínimo 1', () => {
    expect(maxImpostores(3)).toBe(1);
    expect(maxImpostores(6)).toBe(1);
    expect(maxImpostores(7)).toBe(2);
    expect(maxImpostores(15)).toBe(4);
  });
});

describe('novaPartida', () => {
  it('sorteia a quantidade certa de impostores, todos jogadores', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, numImpostores: 1 }, []);
    expect(p.impostores).toHaveLength(1);
    expect(JOGADORES).toContain(p.impostores[0]);
  });

  it('nunca passa do máximo de impostores', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, numImpostores: 9 }, []);
    expect(p.impostores).toHaveLength(maxImpostores(JOGADORES.length));
  });

  it('usa a categoria escolhida', () => {
    const p = novaPartida(JOGADORES, CONFIG, []);
    expect(p.categoria.id).toBe('comida');
  });

  it('evita palavras já usadas enquanto houver outras', () => {
    const comida = CATEGORIAS.find((c) => c.id === 'comida')!;
    const usadas = comida.palavras.slice(1).map((p) => p.palavra); // sobra só a primeira
    const p = novaPartida(JOGADORES, CONFIG, usadas);
    expect(p.palavra.palavra).toBe(comida.palavras[0].palavra);
  });

  it('a ordem de fala tem todos os jogadores, uma vez cada', () => {
    const p = novaPartida(JOGADORES, CONFIG, []);
    expect([...p.ordemFala].sort()).toEqual([...JOGADORES].sort());
  });
});

describe('votos', () => {
  it('conta votos e acha o mais votado', () => {
    const votos = { Ana: 'Bia', Bia: 'Ana', Caio: 'Bia' };
    expect(contarVotos(votos)).toEqual({ Bia: 2, Ana: 1 });
    expect(maisVotados(votos)).toEqual(['Bia']);
  });

  it('devolve todos os empatados', () => {
    expect(maisVotados({ Ana: 'Bia', Bia: 'Ana' }).sort()).toEqual(['Ana', 'Bia']);
  });
});

describe('calcularPontos', () => {
  const votos = { Ana: 'Edu', Bia: 'Edu', Caio: 'Ana', Duda: 'Edu', Edu: 'Ana' };

  it('grupo pega o impostor: +1 para quem votou nele', () => {
    expect(calcularPontos(partidaCom(['Edu']), votos, 'Edu', false)).toEqual({ Ana: 1, Bia: 1, Duda: 1 });
  });

  it('impostor pego que adivinha a palavra: +2 só para ele', () => {
    expect(calcularPontos(partidaCom(['Edu']), votos, 'Edu', true)).toEqual({ Edu: 2 });
  });

  it('inocente acusado: impostor escapa e ganha +2', () => {
    expect(calcularPontos(partidaCom(['Edu']), votos, 'Ana', false)).toEqual({ Edu: 2 });
  });

  it('empate sem acusado: todos os impostores ganham +2', () => {
    expect(calcularPontos(partidaCom(['Edu', 'Caio']), votos, null, false)).toEqual({ Edu: 2, Caio: 2 });
  });

  it('impostor que vota no parceiro não ganha ponto de eleitor', () => {
    const v = { Ana: 'Edu', Caio: 'Edu' };
    expect(calcularPontos(partidaCom(['Edu', 'Caio']), v, 'Edu', false)).toEqual({ Ana: 1, Caio: 2 });
  });
});

describe('somarPlacar', () => {
  it('soma sem apagar quem não pontuou', () => {
    expect(somarPlacar({ Ana: 3, Bia: 1 }, { Bia: 2, Caio: 1 })).toEqual({ Ana: 3, Bia: 3, Caio: 1 });
  });
});

describe('histórico e estatísticas', () => {
  const p = partidaCom(['Edu']);

  it('classifica o desfecho da partida', () => {
    expect(registrarPartida(p, 'Edu', false, {}).desfecho).toBe('grupo');
    expect(registrarPartida(p, 'Edu', true, {}).desfecho).toBe('adivinhou');
    expect(registrarPartida(p, 'Ana', false, {}).desfecho).toBe('inocente');
    expect(registrarPartida(p, null, false, {}).desfecho).toBe('escapou');
  });

  it('calcula vitórias e destaques', () => {
    const historico = [
      registrarPartida(p, 'Edu', false, { Ana: 1, Bia: 1 }),               // grupo pegou Edu
      registrarPartida(partidaCom(['Ana']), 'Bia', false, { Ana: 2 }),    // Bia inocente, Ana escapou
      registrarPartida(p, 'Edu', false, { Ana: 1 }),                       // grupo pegou Edu de novo
    ];
    const e = estatisticas(historico);
    expect(e.partidas).toBe(3);
    expect(e.vitoriasGrupo).toBe(2);
    expect(e.vitoriasImpostor).toBe(1);
    const porTitulo = Object.fromEntries(e.destaques.map((d) => [d.titulo, d]));
    expect(porTitulo['Melhor detetive']).toMatchObject({ nomes: ['Ana'], valor: 2 });
    expect(porTitulo['Melhor impostor']).toMatchObject({ nomes: ['Ana'], valor: 1 });
    expect(porTitulo['Mais vezes impostor']).toMatchObject({ nomes: ['Edu'], valor: 2 });
    expect(porTitulo['Cara de culpado']).toMatchObject({ nomes: ['Bia'], valor: 1 });
  });

  it('sem partidas, nenhum destaque tem nomes', () => {
    expect(estatisticas([]).destaques.every((d) => d.nomes.length === 0)).toBe(true);
  });
});

describe('renomear', () => {
  it('leva os pontos para o nome novo', () => {
    expect(renomearPlacar({ Ana: 3, Bia: 1 }, 'Ana', 'Aninha')).toEqual({ Aninha: 3, Bia: 1 });
  });

  it('atualiza o histórico', () => {
    const r = registrarPartida(partidaCom(['Ana']), 'Ana', false, { Bia: 1 });
    const novo = renomearRegistro(r, 'Ana', 'Aninha');
    expect(novo.impostores).toEqual(['Aninha']);
    expect(novo.acusado).toBe('Aninha');
    expect(novo.jogadores).toContain('Aninha');
    expect(novo.jogadores).not.toContain('Ana');
  });
});

// ============================================================
// Fase 3: modos e extras
// ============================================================

describe('modo palavra parecida', () => {
  it('impostor recebe a outra palavra do par', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, modo: 'parecida' }, []);
    expect(p.palavraImpostor).not.toBeNull();
    const par = PARECIDAS.comida.find(([a, b]) => [a, b].includes(p.palavra.palavra));
    expect(par).toBeDefined();
    expect(par).toContain(p.palavraImpostor);
    expect(p.palavraImpostor).not.toBe(p.palavra.palavra);
  });

  it('no modo clássico não há palavra do impostor', () => {
    expect(novaPartida(JOGADORES, CONFIG, []).palavraImpostor).toBeNull();
  });
});

describe('rodada surpresa', () => {
  const ligada = { ...CONFIG, surpresa: true };

  it('desligada, nunca acontece (mesmo com sorteio favorável)', () => {
    const p = novaPartida(JOGADORES, CONFIG, [], { aleatorio: () => 0 });
    expect(p.surpresa).toBeNull();
  });

  it('não acontece se ainda não deu o intervalo mínimo', () => {
    const p = novaPartida(JOGADORES, ligada, [], { podeSurpresa: false, aleatorio: () => 0 });
    expect(p.surpresa).toBeNull();
  });

  it('"nenhum": ninguém é impostor; "todos": todo mundo é', () => {
    const nenhum = novaPartida(JOGADORES, ligada, [], { aleatorio: () => 0 });
    expect(nenhum.surpresa).toBe('nenhum');
    expect(nenhum.impostores).toEqual([]);
    const sequencia = [0, 0.9]; // 1º: acontece; 2º: escolhe "todos"
    const todos = novaPartida(JOGADORES, ligada, [], { aleatorio: () => sequencia.shift()! });
    expect(todos.surpresa).toBe('todos');
    expect(todos.impostores).toHaveLength(JOGADORES.length);
  });

  it('no modo parecida, só existe a surpresa "ninguém"', () => {
    const sequencia = [0, 0.9];
    const p = novaPartida(JOGADORES, { ...ligada, modo: 'parecida' }, [], { aleatorio: () => sequencia.shift()! });
    expect(p.surpresa).toBe('nenhum');
  });

  it('é RARA e nunca acontece duas vezes perto (simulando 6.000 partidas)', () => {
    let desde = PARTIDAS_ENTRE_SURPRESAS; // partidas normais desde a última surpresa
    let surpresas = 0;
    let menorIntervalo = Infinity;
    for (let i = 0; i < 6000; i++) {
      const p = novaPartida(JOGADORES, ligada, [], { podeSurpresa: desde >= PARTIDAS_ENTRE_SURPRESAS });
      if (p.surpresa) {
        surpresas++;
        menorIntervalo = Math.min(menorIntervalo, desde);
        desde = 0;
      } else desde++;
    }
    const taxa = surpresas / 6000;
    expect(taxa).toBeLessThan(CHANCE_SURPRESA); // menos de 1 em 12 por causa do intervalo
    expect(taxa).toBeGreaterThan(0.04);
    expect(menorIntervalo).toBeGreaterThanOrEqual(PARTIDAS_ENTRE_SURPRESAS);
  });

  it('quem votou "ninguém" numa rodada sem impostor ganha +1', () => {
    const p = partidaCom([], { surpresa: 'nenhum' });
    const votos = { Ana: NINGUEM, Bia: NINGUEM, Caio: 'Ana' };
    expect(calcularPontos(p, votos, NINGUEM, false)).toEqual({ Ana: 1, Bia: 1 });
    expect(desfechoDe(p, NINGUEM, false)).toBe('semImpostor');
    expect(desfechoDe(p, 'Ana', false)).toBe('inocente');
  });

  it('votar "ninguém" quando tinha impostor: impostor escapa', () => {
    const p = partidaCom(['Edu']);
    expect(calcularPontos(p, { Ana: NINGUEM, Bia: NINGUEM }, NINGUEM, false)).toEqual({ Edu: 2 });
    expect(desfechoDe(p, NINGUEM, false)).toBe('escapou');
  });
});

describe('palhaço', () => {
  it('é sorteado entre os inocentes, a partir de 5 jogadores', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, palhaco: true }, []);
    expect(p.palhaco).not.toBeNull();
    expect(p.impostores).not.toContain(p.palhaco);
    expect(novaPartida(['A', 'B', 'C', 'D'], { ...CONFIG, palhaco: true }, []).palhaco).toBeNull();
  });

  it('palhaço votado ganha +3 e o impostor escapa', () => {
    const p = partidaCom(['Edu'], { palhaco: 'Bia' });
    expect(calcularPontos(p, { Ana: 'Bia', Caio: 'Bia' }, 'Bia', false)).toEqual({ Edu: 2, Bia: 3 });
    expect(desfechoDe(p, 'Bia', false)).toBe('palhaco');
  });

  it('não aparece em rodada surpresa', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, palhaco: true, surpresa: true }, [], { aleatorio: () => 0 });
    expect(p.palhaco).toBeNull();
  });
});

describe('cúmplices', () => {
  it('só valem no clássico com 2+ impostores possíveis', () => {
    const muitos = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    expect(cumplicesValem({ ...CONFIG, cumplices: true, numImpostores: 2 }, muitos.length)).toBe(true);
    expect(cumplicesValem({ ...CONFIG, cumplices: true, numImpostores: 1 }, muitos.length)).toBe(false);
    expect(cumplicesValem({ ...CONFIG, cumplices: true, numImpostores: 2 }, 5)).toBe(false); // máximo 1
    expect(cumplicesValem({ ...CONFIG, cumplices: true, numImpostores: 2, modo: 'parecida' }, muitos.length)).toBe(false);
  });
});

describe('modo perguntas', () => {
  it('cada um pergunta e responde exatamente uma vez, nunca para si mesmo', () => {
    for (let i = 0; i < 50; i++) {
      const pares = sortearPerguntas(JOGADORES);
      expect(pares.map((p) => p.quem)).toEqual(JOGADORES);
      expect([...pares.map((p) => p.para)].sort()).toEqual([...JOGADORES].sort());
      expect(pares.every((p) => p.quem !== p.para)).toBe(true);
    }
  });
});

describe('modo eliminação (2+ impostores)', () => {
  // 7 jogadores, impostores Edu e Fer
  const J7 = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fer', 'Gabi'];
  const p = partidaCom(['Edu', 'Fer'], { jogadores: J7 });

  it('vale só com 2+ impostores e fora das rodadas surpresa', () => {
    expect(usaEliminacao(p)).toBe(true);
    expect(usaEliminacao(partidaCom(['Edu']))).toBe(false);
    expect(usaEliminacao(partidaCom(J7, { jogadores: J7, surpresa: 'todos' }))).toBe(false);
  });

  it('pegar só um impostor NÃO acaba o jogo', () => {
    const r = avaliarRodada(p, ELIMINACAO_INICIAL, { Ana: 'Edu', Bia: 'Edu', Caio: 'Edu' }, 'Edu', false);
    expect(r.fim).toBe(false);
    if (!r.fim) {
      expect(r.eliminado).toBe('Edu');
      expect(r.estado.acertos).toEqual({ Ana: 1, Bia: 1, Caio: 1 });
      expect(vivos(p, r.estado.eliminados)).not.toContain('Edu');
    }
  });

  it('eliminando todos os impostores, o grupo vence (votos certos somam)', () => {
    const r1 = avaliarRodada(p, ELIMINACAO_INICIAL, { Ana: 'Edu', Bia: 'Edu' }, 'Edu', false);
    const r2 = avaliarRodada(p, r1.estado, { Ana: 'Fer', Caio: 'Fer' }, 'Fer', false);
    expect(r2.fim).toBe(true);
    if (r2.fim) {
      expect(r2.desfecho).toBe('grupo');
      expect(r2.ganhos).toEqual({ Ana: 2, Bia: 1, Caio: 1 });
    }
  });

  it('impostor pego que adivinha a palavra: impostores vencem (+2 cada)', () => {
    const r = avaliarRodada(p, ELIMINACAO_INICIAL, { Ana: 'Edu' }, 'Edu', true);
    expect(r).toMatchObject({ fim: true, desfecho: 'adivinhou', ganhos: { Edu: 2, Fer: 2 } });
  });

  it('impostores em número igual aos inocentes: impostores vencem', () => {
    // 5 jogadores, 2 impostores: elimina um inocente -> 2 impostores x 2 inocentes
    const J5 = ['Ana', 'Bia', 'Caio', 'Edu', 'Fer'];
    const p5 = partidaCom(['Edu', 'Fer'], { jogadores: J5 });
    const r = avaliarRodada(p5, ELIMINACAO_INICIAL, { Edu: 'Ana', Fer: 'Ana' }, 'Ana', false);
    expect(r).toMatchObject({ fim: true, desfecho: 'maioria', ganhos: { Edu: 2, Fer: 2 } });
  });

  it('inocente acusado sai, mas o jogo continua se ainda dá', () => {
    const r = avaliarRodada(p, ELIMINACAO_INICIAL, { Edu: 'Ana' }, 'Ana', false);
    expect(r).toMatchObject({ fim: false, eliminado: 'Ana' });
  });

  it('empate: ninguém sai e o jogo continua', () => {
    const r = avaliarRodada(p, ELIMINACAO_INICIAL, {}, null, false);
    expect(r).toMatchObject({ fim: false, eliminado: null });
  });

  it('palhaço votado vence (+3) e os impostores pontuam', () => {
    const pp = partidaCom(['Edu', 'Fer'], { jogadores: J7, palhaco: 'Gabi' });
    const r = avaliarRodada(pp, ELIMINACAO_INICIAL, { Ana: 'Gabi' }, 'Gabi', false);
    expect(r).toMatchObject({ fim: true, desfecho: 'palhaco', ganhos: { Gabi: 3, Edu: 2, Fer: 2 } });
  });
});

describe('categorias personalizadas', () => {
  const minha = {
    id: 'minha-teste', nome: 'Família', icone: '👨‍👩‍👧',
    palavras: [
      { palavra: 'Vovó Lia', dica: 'Faz bolo', parecida: 'Vovô Zé' },
      { palavra: 'Tio Beto' },
      { palavra: 'Prima Duda', parecida: 'Prima Lu' },
      { palavra: 'Cachorro Rex' },
      { palavra: 'Sítio', parecida: 'Chácara' },
    ],
  };
  const categorias = [...CATEGORIAS, paraCategoria(minha)];
  const pares = { ...PARECIDAS, [minha.id]: paresDe(minha) };

  it('pode ser escolhida no jogo', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, categoriaId: minha.id }, [], { categorias, pares });
    expect(p.categoria.nome).toBe('Família');
    expect(minha.palavras.map((x) => x.palavra)).toContain(p.palavra.palavra);
  });

  it('sem dica escrita, a pista é o nome da categoria', () => {
    expect(paraCategoria(minha).palavras[1].dica).toContain('Família');
    expect(paraCategoria(minha).palavras[0].dica).toBe('Faz bolo');
  });

  it('modo parecida usa as palavras parecidas escritas', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, modo: 'parecida', categoriaId: minha.id }, [], { categorias, pares });
    expect(p.categoria.id).toBe(minha.id);
    expect(paresDe(minha).some(([a, b]) => [a, b].includes(p.palavra.palavra) && [a, b].includes(p.palavraImpostor!))).toBe(true);
  });

  it('modo parecida com categoria sem pares: usa uma categoria pronta', () => {
    const semPares = { ...minha, id: 'minha-sem', palavras: minha.palavras.map(({ palavra }) => ({ palavra })) };
    const p = novaPartida(JOGADORES, { ...CONFIG, modo: 'parecida', categoriaId: semPares.id }, [], {
      categorias: [...CATEGORIAS, paraCategoria(semPares)], pares: { ...PARECIDAS, [semPares.id]: [] },
    });
    expect(p.categoria.id).not.toBe(semPares.id);
    expect(p.palavraImpostor).not.toBeNull();
  });

  it('precisa de 5 palavras e um nome para poder jogar', () => {
    expect(podeJogar(minha)).toBe(true);
    expect(podeJogar({ ...minha, palavras: minha.palavras.slice(0, 4) })).toBe(false);
    expect(podeJogar({ ...minha, nome: '  ' })).toBe(false);
  });
});

describe('testemunha', () => {
  const cfg: Config = { ...CONFIG, testemunha: true };

  it('só entra com 1 impostor e 5+ jogadores, e nunca é o impostor nem o palhaço', () => {
    for (let i = 0; i < 40; i++) {
      const p = novaPartida(JOGADORES, { ...cfg, palhaco: true }, [], { podeSurpresa: false });
      expect(p.testemunha).not.toBeNull();
      expect(p.impostores).not.toContain(p.testemunha);
      expect(p.testemunha).not.toBe(p.palhaco);
    }
    expect(novaPartida(JOGADORES.slice(0, 4), cfg, []).testemunha).toBeNull();
    const sete = [...JOGADORES, 'Fer', 'Gabi'];
    expect(novaPartida(sete, { ...cfg, numImpostores: 2 }, [], { podeSurpresa: false }).testemunha).toBeNull();
    expect(novaPartida(JOGADORES, CONFIG, []).testemunha).toBeNull();
  });

  it('impostor pego que aponta a testemunha rouba a vitória', () => {
    const p = partidaCom(['Ana'], { testemunha: 'Bia' });
    const votos = { Bia: 'Ana', Caio: 'Ana', Duda: 'Ana', Edu: 'Caio', Ana: 'Caio' };
    expect(desfechoDe(p, 'Ana', false, 'Bia')).toBe('testemunha');
    expect(calcularPontos(p, votos, 'Ana', false, 'Bia')).toEqual({ Ana: 2 });
  });

  it('se o impostor erra a testemunha, o grupo vence e a testemunha ganha +1', () => {
    const p = partidaCom(['Ana'], { testemunha: 'Bia' });
    const votos = { Bia: 'Ana', Caio: 'Ana', Duda: 'Ana', Edu: 'Caio', Ana: 'Caio' };
    expect(desfechoDe(p, 'Ana', false, 'Caio')).toBe('grupo');
    expect(calcularPontos(p, votos, 'Ana', false, 'Caio')).toEqual({ Bia: 2, Caio: 1, Duda: 1 });
  });

  it('impostor que escapa: a testemunha não ganha nada; histórico guarda quem foi apontado', () => {
    const p = partidaCom(['Ana'], { testemunha: 'Bia' });
    expect(calcularPontos(p, { Bia: 'Caio', Caio: 'Duda' }, 'Caio', false)).toEqual({ Ana: 2 });
    const r = registrarPartida(p, 'Ana', false, { Ana: 2 }, { apontada: 'Bia' });
    expect(r.desfecho).toBe('testemunha');
    expect(r.testemunha).toBe('Bia');
    expect(renomearRegistro(r, 'Bia', 'Bianca')).toMatchObject({ testemunha: 'Bianca', apontada: 'Bianca' });
  });
});

describe('pergunta diferente', () => {
  const cfg: Config = { ...CONFIG, modo: 'pergunta', cumplices: true, numImpostores: 2, surpresa: true };

  it('as duplas de perguntas: pelo menos 50, sem repetir, todas terminam com "?"', () => {
    expect(PARES_PERGUNTAS.length).toBeGreaterThanOrEqual(50);
    const todas = PARES_PERGUNTAS.flat();
    expect(new Set(todas).size).toBe(todas.length);
    for (const p of todas) expect(p.endsWith('?'), p).toBe(true);
    for (const [a, b] of PARES_PERGUNTAS) expect(a).not.toBe(b);
  });

  it('sorteia uma dupla: o grupo recebe uma pergunta e o impostor, a outra', () => {
    const p = novaPartida(JOGADORES, cfg, [], { podeSurpresa: false });
    expect(p.categoria.id).toBe('pergunta');
    const par = PARES_PERGUNTAS.find(([a]) => a === p.palavra.palavra);
    expect(par?.[1]).toBe(p.palavraImpostor);
    expect(cumplicesValem(cfg, 9)).toBe(false); // o impostor nem sabe que é
  });

  it('o impostor pego só tem última chance quando há algo para adivinhar', () => {
    expect((['classico', 'parecida', 'pergunta'] as const).map((modo) => temUltimaChance({ modo }))).toEqual([true, true, false]);
  });

  it('evita as perguntas já usadas e a surpresa nunca é "todos"', () => {
    const usadas = PARES_PERGUNTAS.slice(1).map(([a]) => a);
    expect(novaPartida(JOGADORES, cfg, usadas, { podeSurpresa: false }).palavra.palavra).toBe(PARES_PERGUNTAS[0][0]);
    for (let i = 0; i < 20; i++) {
      const p = novaPartida(JOGADORES, cfg, [], { aleatorio: () => 0.01 });
      expect(p.surpresa).toBe('nenhum');
    }
  });
});

describe('rodada desenhada', () => {
  it('cada pessoa tem uma cor diferente (até 12 pessoas)', () => {
    const doze = Array.from({ length: 12 }, (_, i) => `P${i}`);
    expect(new Set(doze.map((n) => corNoDesenho(doze, n))).size).toBe(12);
    expect(VOLTAS_DESENHO).toBeGreaterThanOrEqual(1);
  });
});
