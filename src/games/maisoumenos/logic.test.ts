import { describe, expect, it } from 'vitest';
import {
  chaveDupla, duplasDoTipo, formatar, ordemDasVezes, podeComparar, respostaCerta, sortearDupla, tipoPorId, TIPOS, vencedores,
} from './logic';

describe('dados', () => {
  it('cada tipo tem itens suficientes, sem nomes repetidos, e muitas duplas possíveis', () => {
    expect(TIPOS.length).toBe(6);
    for (const t of TIPOS) {
      expect(t.itens.length, t.id).toBeGreaterThanOrEqual(10);
      expect(new Set(t.itens.map((i) => i.nome)).size, t.id).toBe(t.itens.length);
      expect(t.itens.every((i) => i.valor > 0), t.id).toBe(true);
      expect(duplasDoTipo(t).length, t.id).toBeGreaterThanOrEqual(25);
    }
  });

  it('nunca compara coisas parecidas demais (onde as fontes podem discordar)', () => {
    const rios = tipoPorId('rio');
    const nilo = rios.itens.find((i) => i.nome === 'Rio Nilo')!;
    const amazonas = rios.itens.find((i) => i.nome === 'Rio Amazonas')!;
    expect(podeComparar(rios, nilo, amazonas)).toBe(false);
    const anos = tipoPorId('ano');
    const lua = anos.itens.find((i) => i.nome.includes('Lua'))!;
    const celular = anos.itens.find((i) => i.nome.includes('celular'))!;
    expect(podeComparar(anos, lua, celular)).toBe(false); // 1969 x 1973: menos de 5 anos
    for (const t of TIPOS) {
      for (const [a, b] of duplasDoTipo(t)) {
        if (t.diferencaMinima) expect(Math.abs(a.valor - b.valor)).toBeGreaterThanOrEqual(t.diferencaMinima);
        else expect(Math.max(a.valor, b.valor) / Math.min(a.valor, b.valor)).toBeGreaterThanOrEqual(t.razaoMinima ?? 1.15);
      }
    }
  });
});

describe('duplas e respostas', () => {
  it('o maior vence; no "o que aconteceu primeiro?", o ano menor vence', () => {
    const alt = tipoPorId('altura');
    const everest = alt.itens.find((i) => i.nome === 'Monte Everest')!;
    const cristo = alt.itens.find((i) => i.nome === 'Cristo Redentor')!;
    expect(respostaCerta({ tipo: 'altura', a: cristo, b: everest })).toBe(everest);
    const anos = tipoPorId('ano');
    const brasil = anos.itens.find((i) => i.valor === 1500)!;
    const iphone = anos.itens.find((i) => i.valor === 2007)!;
    expect(respostaCerta({ tipo: 'ano', a: iphone, b: brasil })).toBe(brasil);
  });

  it('sorteia só dos tipos escolhidos e evita duplas que já saíram', () => {
    const vistas: string[] = [];
    for (let i = 0; i < 30; i++) {
      const d = sortearDupla(['peso'], vistas);
      expect(d.tipo).toBe('peso');
      expect(vistas).not.toContain(chaveDupla(d));
      vistas.push(chaveDupla(d));
    }
  });

  it('escreve os números do jeito brasileiro', () => {
    const alt = tipoPorId('altura');
    expect(formatar(alt.itens.find((i) => i.nome === 'Monte Everest')!, alt)).toBe('8.849 m');
    const anos = tipoPorId('ano');
    expect(formatar(anos.itens.find((i) => i.valor === 1822)!, anos)).toBe('1822');
    expect(formatar(anos.itens.find((i) => i.valor === 1450)!, anos)).toBe('por volta de 1450');
  });
});

describe('a partida', () => {
  it('todos jogam uma vez por rodada, na ordem', () => {
    expect(ordemDasVezes(['Ana', 'Bia'], 2)).toEqual(['Ana', 'Bia', 'Ana', 'Bia']);
  });

  it('vence quem acertou mais; empate desempata pela maior sequência', () => {
    expect(vencedores({ Ana: { acertos: 5, melhorSequencia: 3 }, Bia: { acertos: 4, melhorSequencia: 4 } })).toEqual(['Ana']);
    expect(vencedores({ Ana: { acertos: 5, melhorSequencia: 3 }, Bia: { acertos: 5, melhorSequencia: 5 } })).toEqual(['Bia']);
    expect(vencedores({ Ana: { acertos: 2, melhorSequencia: 2 }, Bia: { acertos: 2, melhorSequencia: 2 } })).toEqual(['Ana', 'Bia']);
    expect(vencedores({ Ana: { acertos: 0, melhorSequencia: 0 } })).toEqual([]);
  });
});
