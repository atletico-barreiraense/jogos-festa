import { describe, expect, it } from 'vitest';
import { aplicarBackup, apagarTudo, gerarBackup, lerBackup } from './backup';

// Um "localStorage de mentira" para os testes
function armazenamentoFalso(inicial: Record<string, string> = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    get length() { return mapa.size; },
    key: (i: number) => [...mapa.keys()][i] ?? null,
    getItem: (k: string) => mapa.get(k) ?? null,
    setItem: (k: string, v: string) => { mapa.set(k, v); },
    removeItem: (k: string) => { mapa.delete(k); },
    mapa,
  };
}

describe('backup', () => {
  it('copia só os dados do app e restaura em outro lugar', () => {
    const celular = armazenamentoFalso({
      'jogos-festa:jogadores': '["Ana","Bia"]',
      'jogos-festa:impostor:placar': '{"Ana":3}',
      'outro-site': 'não é nosso',
    });
    const texto = gerarBackup(celular);
    const leitura = lerBackup(texto);
    expect(leitura.ok).toBe(true);
    if (!leitura.ok) return;
    expect(leitura.jogadores).toBe(2);
    expect(Object.keys(leitura.dados).sort()).toEqual(['impostor:placar', 'jogadores']);

    const app = armazenamentoFalso({ 'jogos-festa:jogadores': '["Zé"]', 'jogos-festa:velho': 'x' });
    aplicarBackup(leitura.dados, app);
    expect(app.getItem('jogos-festa:jogadores')).toBe('["Ana","Bia"]');
    expect(app.getItem('jogos-festa:impostor:placar')).toBe('{"Ana":3}');
    expect(app.getItem('jogos-festa:velho')).toBeNull(); // o que não estava no backup sai
  });

  it('recusa textos que não são backup', () => {
    expect(lerBackup('oi').ok).toBe(false);
    expect(lerBackup('{"a":1}').ok).toBe(false);
    expect(lerBackup('{"tipo":"jogos-de-festa-backup","dados":{"x":5}}').ok).toBe(false);
  });

  it('sem espaço no aparelho: devolve false e mantém os dados de antes', () => {
    const a = armazenamentoFalso({ 'jogos-festa:jogadores': '["Zé"]', 'outro-site': 'fica' });
    const gravar = a.setItem;
    a.setItem = (k, v) => { if (v.length > 50) throw new Error('cheio'); gravar(k, v); };
    expect(aplicarBackup({ jogadores: '["Ana"]', 'quiz:placar': 'x'.repeat(99) }, a)).toBe(false);
    expect([...a.mapa]).toEqual([['outro-site', 'fica'], ['jogos-festa:jogadores', '["Zé"]']]);
  });

  it('apagar tudo só apaga os dados do app', () => {
    const a = armazenamentoFalso({ 'jogos-festa:jogadores': '[]', 'outro-site': 'fica' });
    apagarTudo(a);
    expect(a.getItem('jogos-festa:jogadores')).toBeNull();
    expect(a.getItem('outro-site')).toBe('fica');
  });
});
