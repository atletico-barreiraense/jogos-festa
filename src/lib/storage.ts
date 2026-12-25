// ============================================================
// Salvar e carregar dados no próprio aparelho (localStorage).
// Todo acesso à "memória" do app passa por aqui. Assim, se um dia
// trocarmos o jeito de salvar (por exemplo, no app Android),
// só este arquivo precisa mudar.
//
// PERFIS: alguns dados são de cada grupo (Amigos, Família…): os jogadores,
// os placares, os históricos, os times e as palavras já sorteadas.
// Esses ficam guardados separados por perfil. O resto (ajustes, categorias
// criadas, configurações dos jogos) é igual para todos os perfis.
// ============================================================

const PREFIXO = 'jogos-festa:';

/** O primeiro perfil (o que já existia antes dos perfis) usa as chaves sem nada na frente. */
export const PERFIL_PRINCIPAL = 'principal';

/** Este dado é de cada perfil? (jogadores, times, placares, históricos, palavras usadas…) */
export function ehDoPerfil(chave: string): boolean {
  return chave === 'jogadores' || chave === 'times' || chave === 'ausentes'
    || /:(placar|historico|usadas|desde-surpresa|temas-recentes|recentes|tutoriais|jogadas|noites|andamento|partida)$/.test(chave);
}

/** O nome com que a chave é guardada de fato, para um perfil. */
export function chaveNoPerfil(chave: string, perfil: string): string {
  return ehDoPerfil(chave) && perfil !== PERFIL_PRINCIPAL ? `perfil:${perfil}:${chave}` : chave;
}

// Qual perfil está em uso agora (lido do aparelho na primeira vez que precisar)
let perfilAtual: string | null = null;

export function perfilAtivo(): string {
  if (perfilAtual === null) {
    try {
      const salvo = JSON.parse(localStorage.getItem(PREFIXO + 'perfil-ativo') ?? 'null') as unknown;
      perfilAtual = typeof salvo === 'string' && salvo ? salvo : PERFIL_PRINCIPAL;
    } catch {
      perfilAtual = PERFIL_PRINCIPAL;
    }
  }
  return perfilAtual;
}

/** Troca o perfil em uso (e lembra dele para a próxima vez que o app abrir). */
export function usarPerfil(id: string) {
  perfilAtual = id;
  salvar('perfil-ativo', id);
}

/** O valor lido tem o mesmo "formato" do padrão? (lista com lista, objeto com objeto…) */
export function mesmoFormato(valor: unknown, padrao: unknown): boolean {
  if (valor === null || valor === undefined) return padrao === null || padrao === undefined;
  if (Array.isArray(padrao)) return Array.isArray(valor);
  if (padrao !== null && typeof padrao === 'object') return typeof valor === 'object' && !Array.isArray(valor);
  return typeof valor === typeof padrao;
}

/** Num objeto (ex.: a configuração de um jogo), cada campo com o formato errado volta ao padrão. */
export function conferirCampos<T>(valor: T, padrao: T): T {
  if (padrao === null || typeof padrao !== 'object' || Array.isArray(padrao)) return valor;
  const certo = { ...valor } as Record<string, unknown>;
  for (const [k, v] of Object.entries(padrao)) {
    if (k in certo && v !== null && v !== undefined && !mesmoFormato(certo[k], v)) certo[k] = v;
  }
  return certo as T;
}

/**
 * Lê um valor salvo. Se não existir, der erro ou estiver com o formato errado
 * (dado corrompido), devolve o valor padrão. Assim uma tela nunca quebra por causa disso.
 * Sem dizer o perfil, usa o perfil em uso.
 */
export function carregar<T>(chave: string, padrao: T, perfil = perfilAtivo()): T {
  try {
    const texto = localStorage.getItem(PREFIXO + chaveNoPerfil(chave, perfil));
    if (texto === null) return padrao;
    const valor = JSON.parse(texto) as unknown;
    return mesmoFormato(valor, padrao) ? conferirCampos(valor as T, padrao) : padrao;
  } catch {
    return padrao;
  }
}

/** Salva um valor (qualquer coisa que vire JSON: texto, número, lista, objeto). */
export function salvar<T>(chave: string, valor: T, perfil = perfilAtivo()): void {
  try {
    localStorage.setItem(PREFIXO + chaveNoPerfil(chave, perfil), JSON.stringify(valor));
  } catch {
    // Sem espaço ou modo privado: o jogo continua funcionando, só não salva.
  }
}

// Só o que precisamos do localStorage (os testes passam um "de mentira")
type Armazenamento = Pick<Storage, 'length' | 'key' | 'removeItem'>;

/** Apaga todos os dados de um perfil (jogadores, placares…). Os dados dos outros perfis ficam. */
export function apagarDadosDoPerfil(perfil: string, armazenamento: Armazenamento = localStorage) {
  const apagar: string[] = [];
  for (let i = 0; i < armazenamento.length; i++) {
    const k = armazenamento.key(i);
    if (!k?.startsWith(PREFIXO)) continue;
    const resto = k.slice(PREFIXO.length);
    const doPerfil = perfil === PERFIL_PRINCIPAL
      ? !resto.startsWith('perfil:') && ehDoPerfil(resto)
      : resto.startsWith(`perfil:${perfil}:`);
    if (doPerfil) apagar.push(k);
  }
  apagar.forEach((k) => armazenamento.removeItem(k));
}
