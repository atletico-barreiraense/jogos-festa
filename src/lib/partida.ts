// ============================================================
// 💾 Partida guardada: se o app fechar no meio, dá para continuar.
// Cada brincadeira guarda um "retrato" no COMEÇO de cada etapa (a vez de alguém, a noite…).
// Ao continuar, a etapa recomeça. Assim ninguém ganha pontos duas vezes pela mesma jogada.
// (Aqui fica só a lógica; a ligação com as telas está em components/AbrirJogo.tsx.)
// ============================================================

export type PartidaGuardada = {
  versao: string;        // versão do app: outra versão pode guardar as coisas de outro jeito
  quando: number;        // última vez que guardou
  jogadores: string[];   // quem está jogando ESTA partida
  config: unknown;       // a configuração da brincadeira na hora
  resumo: string;        // "Rodada 2 de 5"
  estado: Record<string, unknown>;
};

/** Depois disso, ninguém mais lembra da partida: ela é esquecida. */
export const VALIDADE_PARTIDA = 12 * 60 * 60 * 1000;

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A partida guardada, se ainda valer (ou null). */
export function partidaValida(salva: unknown, versao: string, agora = Date.now()): PartidaGuardada | null {
  if (!ehObjeto(salva)) return null;
  const p = salva as Partial<PartidaGuardada>;
  const certa = p.versao === versao
    && typeof p.quando === 'number' && Math.abs(agora - p.quando) < VALIDADE_PARTIDA
    && Array.isArray(p.jogadores) && p.jogadores.length > 0 && p.jogadores.every((j) => typeof j === 'string')
    && ehObjeto(p.estado) && ehObjeto(p.estado.fase);
  return certa ? { ...(p as PartidaGuardada), resumo: p.resumo ?? '', config: p.config ?? null } : null;
}

/** Alguém mudou de nome: troca em todos os lugares da partida (nomes em listas e pontos por nome). */
export function trocarNome<T>(valor: T, antigo: string, novo: string): T {
  if (valor === antigo) return novo as T;
  if (Array.isArray(valor)) return valor.map((v) => trocarNome(v, antigo, novo)) as T;
  if (ehObjeto(valor)) {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k === antigo ? novo : k, trocarNome(v, antigo, novo)])) as T;
  }
  return valor;
}

/** O que fazer com o retrato em cada fase do jogo. */
export type Situacao =
  | 'guardar'   // começo de uma etapa: tira o retrato
  | 'manter'    // no meio de uma etapa: deixa o último retrato
  | 'acabou'    // já tem resultado: não há o que continuar
  | 'fora';     // na configuração: sem partida

/** Situação pela fase: "config" e "fim…" são iguais em todas; "meio" são as fases que não dá para retomar direto. */
export function situacaoDaFase(fase: string, meio: string[] = []): Situacao {
  if (fase === 'config') return 'fora';
  if (fase.startsWith('fim')) return 'acabou';
  return meio.includes(fase) ? 'manter' : 'guardar';
}
