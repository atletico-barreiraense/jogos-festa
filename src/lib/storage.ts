// ============================================================
// Salvar e carregar dados no próprio aparelho (localStorage).
// Todo acesso à "memória" do app passa por aqui. Assim, se um dia
// trocarmos o jeito de salvar (por exemplo, no app Android),
// só este arquivo precisa mudar.
// ============================================================

const PREFIXO = 'jogos-festa:';

/** O valor lido tem o mesmo "formato" do padrão? (lista com lista, objeto com objeto…) */
export function mesmoFormato(valor: unknown, padrao: unknown): boolean {
  if (valor === null || valor === undefined) return padrao === null || padrao === undefined;
  if (Array.isArray(padrao)) return Array.isArray(valor);
  if (padrao !== null && typeof padrao === 'object') return typeof valor === 'object' && !Array.isArray(valor);
  return typeof valor === typeof padrao;
}

/**
 * Lê um valor salvo. Se não existir, der erro ou estiver com o formato errado
 * (dado corrompido), devolve o valor padrão. Assim uma tela nunca quebra por causa disso.
 */
export function carregar<T>(chave: string, padrao: T): T {
  try {
    const texto = localStorage.getItem(PREFIXO + chave);
    if (texto === null) return padrao;
    const valor = JSON.parse(texto) as unknown;
    return mesmoFormato(valor, padrao) ? (valor as T) : padrao;
  } catch {
    return padrao;
  }
}

/** Salva um valor (qualquer coisa que vire JSON: texto, número, lista, objeto). */
export function salvar<T>(chave: string, valor: T): void {
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
  } catch {
    // Sem espaço ou modo privado: o jogo continua funcionando, só não salva.
  }
}
