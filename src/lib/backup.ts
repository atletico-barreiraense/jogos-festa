// ============================================================
// Backup: copiar todos os dados do app (jogadores, placares,
// históricos, categorias, times, ajustes) num texto, e restaurar
// esse texto em outro lugar (site <-> app, ou outro celular).
// ============================================================

const PREFIXO = 'jogos-festa:';
const MARCA = 'jogos-de-festa-backup';

// Só o que precisamos do localStorage (os testes passam um "de mentira")
type Armazenamento = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;

type Backup = { tipo: typeof MARCA; criadoEm: string; dados: Record<string, string> };

/** Todas as chaves do app que estão salvas. */
function chavesDoApp(armazenamento: Armazenamento): string[] {
  const chaves: string[] = [];
  for (let i = 0; i < armazenamento.length; i++) {
    const k = armazenamento.key(i);
    if (k?.startsWith(PREFIXO)) chaves.push(k);
  }
  return chaves;
}

/** Monta o texto do backup. */
export function gerarBackup(armazenamento: Armazenamento = localStorage): string {
  const dados: Record<string, string> = {};
  for (const k of chavesDoApp(armazenamento)) dados[k.slice(PREFIXO.length)] = armazenamento.getItem(k) ?? '';
  const backup: Backup = { tipo: MARCA, criadoEm: new Date().toISOString(), dados };
  return JSON.stringify(backup);
}

export type LeituraBackup =
  | { ok: true; dados: Record<string, string>; criadoEm: string; jogadores: number }
  | { ok: false; erro: string };

/** Confere se o texto colado é um backup válido. */
export function lerBackup(texto: string): LeituraBackup {
  let backup: Partial<Backup>;
  try {
    backup = JSON.parse(texto.trim());
  } catch {
    return { ok: false, erro: 'Esse texto não é um backup. Copie o backup inteiro e cole de novo.' };
  }
  if (backup?.tipo !== MARCA || typeof backup.dados !== 'object' || backup.dados === null || Array.isArray(backup.dados)) {
    return { ok: false, erro: 'Esse texto não é um backup do Jogos de Festa.' };
  }
  const dados = backup.dados as Record<string, string>;
  if (Object.values(dados).some((v) => typeof v !== 'string')) return { ok: false, erro: 'O backup está danificado.' };
  let jogadores = 0;
  try {
    const lista = JSON.parse(dados.jogadores ?? '[]') as unknown;
    if (Array.isArray(lista)) jogadores = lista.length;
  } catch {
    /* sem lista de jogadores */
  }
  return { ok: true, dados, criadoEm: Number.isNaN(Date.parse(String(backup.criadoEm))) ? '' : String(backup.criadoEm), jogadores };
}

/**
 * Troca os dados atuais pelos do backup. Se não couber tudo no aparelho,
 * devolve false e deixa os dados de antes como estavam.
 */
export function aplicarBackup(dados: Record<string, string>, armazenamento: Armazenamento = localStorage): boolean {
  const antes = chavesDoApp(armazenamento).map((k) => [k, armazenamento.getItem(k) ?? ''] as const);
  try {
    apagarTudo(armazenamento);
    for (const [k, v] of Object.entries(dados)) armazenamento.setItem(PREFIXO + k, v);
    return true;
  } catch {
    apagarTudo(armazenamento);
    for (const [k, v] of antes) armazenamento.setItem(k, v);
    return false;
  }
}

/** Apaga todos os dados do app (jogadores, placares, categorias…). */
export function apagarTudo(armazenamento: Armazenamento = localStorage) {
  for (const k of chavesDoApp(armazenamento)) armazenamento.removeItem(k);
}
