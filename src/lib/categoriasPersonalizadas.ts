// ============================================================
// Categorias personalizadas: listas de palavras criadas pelo grupo
// no próprio app (ficam salvas no aparelho).
// ============================================================
import { useMemo } from 'react';
import type { Categoria } from '../data/palavras';
import { useSalvo } from './useSalvo';

export type PalavraPersonalizada = {
  palavra: string;
  dica?: string;      // pista vaga para o impostor (opcional)
  parecida?: string;  // palavra parecida, para o modo "Palavra parecida" (opcional)
};

export type CategoriaPersonalizada = {
  id: string;         // começa com "minha-"
  nome: string;
  icone: string;
  palavras: PalavraPersonalizada[];
};

/** Mínimo de palavras para a categoria poder ser usada no jogo. */
export const MIN_PALAVRAS = 5;
/** Mínimo de pares (palavra + parecida) para usar no modo "Palavra parecida". */
export const MIN_PARES = 3;

export const ICONES_CATEGORIA = ['⭐', '🎉', '👨‍👩‍👧', '🏠', '🎮', '🎵', '🍔', '🐶', '⚽', '🎬', '📚', '✈️', '💼', '😂', '❤️', '🔥'];

export function novoId(): string {
  return `minha-${Date.now().toString(36)}`;
}

/** A categoria já pode ser usada no jogo? */
export function podeJogar(c: CategoriaPersonalizada): boolean {
  return c.nome.trim().length > 0 && c.palavras.length >= MIN_PALAVRAS;
}

/** Pares [palavra, parecida] da categoria. */
export function paresDe(c: CategoriaPersonalizada): [string, string][] {
  return c.palavras.filter((p) => p.parecida?.trim()).map((p) => [p.palavra, p.parecida!.trim()]);
}

/** Converte para o mesmo formato das categorias prontas. */
export function paraCategoria(c: CategoriaPersonalizada): Categoria {
  return {
    id: c.id,
    nome: c.nome.trim(),
    icone: c.icone,
    // Sem dica escrita, o impostor recebe o nome da categoria como pista.
    palavras: c.palavras.map((p) => ({ palavra: p.palavra, dica: p.dica?.trim() || `Algo da categoria "${c.nome.trim()}"` })),
  };
}

const texto = (v: unknown) => (typeof v === 'string' ? v : undefined);

/** Só as categorias e palavras com o formato certo (um dado estragado não pode travar o app). */
export function categoriasValidas(lista: unknown): CategoriaPersonalizada[] {
  if (!Array.isArray(lista)) return [];
  return lista.flatMap((c: Partial<CategoriaPersonalizada> | null) => {
    if (!texto(c?.id) || texto(c?.nome) === undefined || !Array.isArray(c?.palavras)) return [];
    const palavras = c.palavras.filter((p) => texto(p?.palavra)?.trim())
      .map((p) => ({ ...p, dica: texto(p.dica), parecida: texto(p.parecida) }));
    return [{ id: c.id!, nome: c.nome!, icone: texto(c.icone) ?? '⭐', palavras }];
  });
}

/** Use numa tela: const [minhas, setMinhas] = useCategoriasPersonalizadas(); */
export function useCategoriasPersonalizadas() {
  const [salvas, setMinhas] = useSalvo<CategoriaPersonalizada[]>('categorias-personalizadas', []);
  const minhas = useMemo(() => categoriasValidas(salvas), [salvas]);
  return [minhas, setMinhas] as const;
}
