// ============================================================
// Salvar e carregar dados no próprio aparelho (localStorage).
// Todo acesso à "memória" do app passa por aqui. Assim, se um dia
// trocarmos o jeito de salvar (por exemplo, no app Android),
// só este arquivo precisa mudar.
// ============================================================

const PREFIXO = 'jogos-festa:';

/** Lê um valor salvo. Se não existir (ou der erro), devolve o valor padrão. */
export function carregar<T>(chave: string, padrao: T): T {
  try {
    const texto = localStorage.getItem(PREFIXO + chave);
    return texto === null ? padrao : (JSON.parse(texto) as T);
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
