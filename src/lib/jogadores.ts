// ============================================================
// Jogadores: nome + avatar (emoji e cor).
// O nome continua sendo a "identidade" do jogador (não pode repetir).
// ============================================================

export type Jogador = {
  nome: string;
  emoji: string;
  cor: string;
};

export const EMOJIS = [
  '🦊', '🐼', '🐸', '🦁', '🐯', '🐨', '🐵', '🐙', '🦄', '🐝',
  '🐧', '🐢', '🦖', '🐳', '🦉', '🐰', '🐶', '🐱', '🦩', '🐮',
  '🐷', '🦔', '🦜', '🐞', '😎', '🤠', '👽', '🤖', '👻', '🎃',
  '🌵', '🍉', '🍕', '🌮', '⚽', '🎸', '🚀', '⭐', '🔥', '💎',
];

export const CORES = [
  '#ef476f', '#ff8c42', '#ffd23f', '#2ec4b6', '#06d6a0',
  '#118ab2', '#7b2ff7', '#f107a3', '#8d6e63', '#3a3a6a',
];

function sortear<T>(lista: T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

/** Cria um jogador com emoji e cor que ainda não estão em uso (se possível). */
export function novoJogador(nome: string, existentes: Jogador[]): Jogador {
  const emojisLivres = EMOJIS.filter((e) => !existentes.some((j) => j.emoji === e));
  const coresLivres = CORES.filter((c) => !existentes.some((j) => j.cor === c));
  return {
    nome,
    emoji: sortear(emojisLivres.length ? emojisLivres : EMOJIS),
    cor: sortear(coresLivres.length ? coresLivres : CORES),
  };
}

/**
 * Converte o que estava salvo no aparelho para o formato atual.
 * Versões antigas do app salvavam só os nomes: ['Ana', 'Bia'].
 */
export function migrarJogadores(salvo: unknown): Jogador[] {
  if (!Array.isArray(salvo)) return [];
  const lista: Jogador[] = [];
  for (const item of salvo) {
    if (typeof item === 'string') lista.push(novoJogador(item, lista));
    else if (item && typeof item === 'object' && typeof (item as Jogador).nome === 'string') {
      const j = item as Partial<Jogador>;
      lista.push({ ...novoJogador(j.nome!, lista), ...j } as Jogador);
    }
  }
  return lista;
}

/** Compara nomes sem ligar para maiúsculas/minúsculas. */
export function mesmoNome(a: string, b: string) {
  return a.toLocaleLowerCase('pt-BR') === b.toLocaleLowerCase('pt-BR');
}
