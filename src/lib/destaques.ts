// ============================================================
// 📊 Destaques do grupo: junta os números de todas as brincadeiras do perfil.
// (Só regras e leitura dos dados: a tela fica em DestaquesScreen.tsx.)
// ============================================================
import { carregar } from './storage';
import { vitoriasDeNoites, type Noite } from './festa';

export type Contagem = Record<string, number>;

/** Quantas vezes cada brincadeira foi aberta (por perfil), e desde quando o app conta. */
export type Jogadas = { desde: number; porJogo: Contagem };

/** Guarda que uma brincadeira foi aberta agora. */
export function registrarJogada(jogadas: Jogadas | null, id: string, agora = Date.now()): Jogadas {
  const base = jogadas ?? { desde: agora, porJogo: {} };
  return { desde: base.desde, porJogo: { ...base.porJogo, [id]: (base.porJogo[id] ?? 0) + 1 } };
}

/** As brincadeiras mais jogadas, da mais para a menos (empate: ordem do id). */
export function maisJogadas(porJogo: Contagem, quantas = 3): { id: string; vezes: number }[] {
  return Object.entries(porJogo)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, quantas)
    .map(([id, vezes]) => ({ id, vezes }));
}

// ---------- Vitórias guardadas em cada brincadeira ----------
type RegistroImpostor = { ganhos?: Contagem };

/** Lê as vitórias de cada pessoa, em cada brincadeira que guarda vencedor. */
export const LEITORES_DE_VITORIAS: Record<string, () => Contagem> = {
  // Impostor guarda pontos: conta como vitória cada partida em que a pessoa pontuou
  impostor: () => {
    const vitorias: Contagem = {};
    for (const r of carregar<RegistroImpostor[]>('impostor:historico', [])) {
      for (const [nome, pts] of Object.entries(r.ganhos ?? {})) if (pts > 0) vitorias[nome] = (vitorias[nome] ?? 0) + 1;
    }
    return vitorias;
  },
  batata: () => carregar<Contagem>('batata:placar', {}),
  quemsou: () => carregar<Contagem>('quemsou:placar', {}),
  mimica: () => carregar<Contagem>('mimica:placar', {}),
  proibidas: () => carregar<Contagem>('proibidas:placar', {}),
  cidade: () => {
    const placar = carregar<Record<string, { vitorias?: number }>>('cidade:placar', {});
    return Object.fromEntries(Object.entries(placar).map(([n, v]) => [n, v?.vitorias ?? 0]));
  },
  quiz: () => carregar<Contagem>('quiz:placar', {}),
  maisoumenos: () => carregar<{ vitorias?: Contagem }>('maisoumenos:placar', {}).vitorias ?? {},
  stop: () => carregar<Contagem>('stop:placar', {}),
  quemdisse: () => carregar<Contagem>('quemdisse:placar', {}),
  pensando: () => carregar<Contagem>('pensando:placar', {}),
  aocontrario: () => carregar<Contagem>('aocontrario:placar', {}),
  cores: () => carregar<Contagem>('cores:placar', {}),
};

/** Só números válidos e só de quem ainda está no perfil. */
function limpar(contagem: Contagem, jogadores: string[]): Contagem {
  return Object.fromEntries(
    Object.entries(contagem ?? {}).filter(([n, v]) => jogadores.includes(n) && typeof v === 'number' && v > 0),
  );
}

/** Soma as vitórias de todas as brincadeiras: quem mais venceu primeiro. */
export function rankingGeral(porJogo: Record<string, Contagem>, jogadores: string[]): { nome: string; vitorias: number }[] {
  const total: Contagem = {};
  for (const c of Object.values(porJogo)) {
    for (const [n, v] of Object.entries(limpar(c, jogadores))) total[n] = (total[n] ?? 0) + v;
  }
  return Object.entries(total)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([nome, vitorias]) => ({ nome, vitorias }));
}

/** O líder de cada brincadeira (empate: todos os empatados). Brincadeiras sem vitórias ficam de fora. */
export function lideresPorJogo(porJogo: Record<string, Contagem>, jogadores: string[]): { id: string; nomes: string[]; vitorias: number }[] {
  return Object.entries(porJogo).flatMap(([id, c]) => {
    const limpo = limpar(c, jogadores);
    const maior = Math.max(0, ...Object.values(limpo));
    if (maior === 0) return [];
    return [{ id, nomes: Object.keys(limpo).filter((n) => limpo[n] === maior).sort(), vitorias: maior }];
  });
}

/** Lê tudo o que a tela precisa, do perfil em uso. */
export function lerDestaques(jogadores: string[]) {
  const vitorias = Object.fromEntries(Object.entries(LEITORES_DE_VITORIAS).map(([id, ler]) => {
    try { return [id, ler()]; } catch { return [id, {}]; }
  }));
  const jogadas = carregar<Jogadas | null>('menu:jogadas', null);
  const noites = carregar<Noite[]>('festa:noites', []);
  const vitoriasNoites = Object.entries(vitoriasDeNoites(noites))
    .filter(([n]) => jogadores.includes(n))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([nome, vitorias]) => ({ nome, vitorias }));
  return {
    noites: noites.length,
    rankingNoites: vitoriasNoites,
    jogadas,
    maisJogadas: maisJogadas(jogadas?.porJogo ?? {}),
    totalJogadas: Object.values(jogadas?.porJogo ?? {}).reduce((a, b) => a + b, 0),
    ranking: rankingGeral(vitorias, jogadores),
    lideres: lideresPorJogo(vitorias, jogadores),
  };
}
