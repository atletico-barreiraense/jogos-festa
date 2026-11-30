import { describe, expect, it } from 'vitest';
import { criarPerfil, editarPerfil, erroNoNome, perfisValidos, PERFIS_PADRAO, removerPerfil } from './perfis';
import { apagarDadosDoPerfil, chaveNoPerfil, ehDoPerfil, PERFIL_PRINCIPAL } from './storage';

function armazenamentoFalso(inicial: Record<string, string> = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    get length() { return mapa.size; },
    key: (i: number) => [...mapa.keys()][i] ?? null,
    removeItem: (k: string) => { mapa.delete(k); },
    mapa,
  };
}

describe('o que é de cada perfil', () => {
  it('jogadores, times, placares, históricos e palavras usadas são do perfil', () => {
    for (const c of ['jogadores', 'times', 'impostor:placar', 'impostor:historico', 'mimica:usadas', 'impostor:desde-surpresa', 'batata:temas-recentes']) {
      expect(ehDoPerfil(c)).toBe(true);
    }
  });
  it('ajustes, categorias criadas e configurações são de todos', () => {
    for (const c of ['ajustes', 'categorias-personalizadas', 'impostor:config', 'perfis', 'perfil-ativo']) {
      expect(ehDoPerfil(c)).toBe(false);
    }
  });
  it('o perfil principal usa as chaves de sempre (ninguém perde dados)', () => {
    expect(chaveNoPerfil('jogadores', PERFIL_PRINCIPAL)).toBe('jogadores');
    expect(chaveNoPerfil('jogadores', 'p1')).toBe('perfil:p1:jogadores');
    expect(chaveNoPerfil('ajustes', 'p1')).toBe('ajustes');
  });
});

describe('perfis', () => {
  it('cria, edita e não deixa nome repetido ou vazio', () => {
    const { perfis, novo } = criarPerfil(PERFIS_PADRAO, '  Família  Silva ', '🏠');
    expect(novo.nome).toBe('Família Silva');
    expect(perfis).toHaveLength(2);
    expect(erroNoNome('família silva', perfis)).toMatch(/Já existe/);
    expect(erroNoNome('família silva', perfis, novo.id)).toBeNull(); // o próprio nome, editando
    expect(erroNoNome('   ', perfis)).toMatch(/nome/);
    expect(editarPerfil(perfis, novo.id, 'Família', '👪').find((p) => p.id === novo.id)).toMatchObject({ nome: 'Família', emoji: '👪' });
  });

  it('nunca apaga o último perfil', () => {
    expect(removerPerfil(PERFIS_PADRAO, PERFIL_PRINCIPAL)).toHaveLength(1);
    const { perfis, novo } = criarPerfil(PERFIS_PADRAO, 'Amigos', '🎉');
    expect(removerPerfil(perfis, novo.id)).toEqual(PERFIS_PADRAO);
  });

  it('lista estragada volta para o padrão', () => {
    expect(perfisValidos('x')).toEqual(PERFIS_PADRAO);
    expect(perfisValidos([{ id: 1 }])).toEqual(PERFIS_PADRAO);
    expect(perfisValidos([{ id: 'a', nome: 'A', emoji: '🎉' }, null])).toEqual([{ id: 'a', nome: 'A', emoji: '🎉' }]);
  });

  it('apagar um perfil apaga só os dados dele', () => {
    const celular = armazenamentoFalso({
      'jogos-festa:jogadores': '["Ana"]',
      'jogos-festa:impostor:placar': '{"Ana":2}',
      'jogos-festa:ajustes': '{}',
      'jogos-festa:perfil:p1:jogadores': '["Vovó"]',
      'jogos-festa:perfil:p1:impostor:placar': '{"Vovó":5}',
      'jogos-festa:perfil:p2:jogadores': '["Leo"]',
    });
    apagarDadosDoPerfil('p1', celular);
    expect([...celular.mapa.keys()]).toEqual(['jogos-festa:jogadores', 'jogos-festa:impostor:placar', 'jogos-festa:ajustes', 'jogos-festa:perfil:p2:jogadores']);
    apagarDadosDoPerfil(PERFIL_PRINCIPAL, celular);
    expect([...celular.mapa.keys()]).toEqual(['jogos-festa:ajustes', 'jogos-festa:perfil:p2:jogadores']);
  });
});
