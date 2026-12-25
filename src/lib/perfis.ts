// ============================================================
// Perfis de grupo: "Amigos", "Família", "Trabalho"…
// Cada perfil tem os próprios jogadores, placares e históricos, para não
// precisar apagar e cadastrar todo mundo de novo ao jogar com outro grupo.
// (Onde e como cada dado é guardado fica em storage.ts.)
// ============================================================
import { PERFIL_PRINCIPAL } from './storage';
import { mesmoNome } from './jogadores';

export type Perfil = { id: string; nome: string; emoji: string };

export const MAX_PERFIS = 10;
export const EMOJIS_PERFIL = ['🎉', '🧑‍🤝‍🧑', '👪', '🏠', '💼', '🎓', '⚽', '🎮', '🏖️', '❤️', '🎂', '🎸', '⛺', '🍕', '🌟', '🐶'];

/** O perfil que todo mundo já tem: os jogadores de antes dos perfis ficam nele. */
export const PERFIS_PADRAO: Perfil[] = [{ id: PERFIL_PRINCIPAL, nome: 'Meu grupo', emoji: '🎉' }];

/** Confere o nome de um perfil. Devolve a mensagem de erro, ou null se estiver tudo certo. */
export function erroNoNome(nome: string, perfis: Perfil[], idEditando?: string): string | null {
  const limpo = nome.trim();
  if (!limpo) return 'Dê um nome para o perfil.';
  if (perfis.some((p) => p.id !== idEditando && mesmoNome(p.nome, limpo))) return `Já existe um perfil "${limpo}".`;
  return null;
}

/** Cria um perfil novo no fim da lista. */
export function criarPerfil(perfis: Perfil[], nome: string, emoji: string): { perfis: Perfil[]; novo: Perfil } {
  const novo: Perfil = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: nome.trim().replace(/\s+/g, ' '), emoji };
  return { perfis: [...perfis, novo], novo };
}

/** Muda nome e emoji de um perfil. */
export function editarPerfil(perfis: Perfil[], id: string, nome: string, emoji: string): Perfil[] {
  return perfis.map((p) => (p.id === id ? { ...p, nome: nome.trim().replace(/\s+/g, ' '), emoji } : p));
}

/** Tira um perfil da lista (o último nunca pode ser apagado). */
export function removerPerfil(perfis: Perfil[], id: string): Perfil[] {
  return perfis.length <= 1 ? perfis : perfis.filter((p) => p.id !== id);
}

/** Lista salva estragada? Volta para o padrão, sem quebrar o app. */
export function perfisValidos(lista: unknown): Perfil[] {
  if (!Array.isArray(lista)) return PERFIS_PADRAO;
  const ok = lista.filter((p, i): p is Perfil =>
    lista.findIndex((q) => q?.id === p?.id) === i && // sem perfis repetidos
    !!p && typeof p === 'object' && typeof (p as Perfil).id === 'string' && typeof (p as Perfil).nome === 'string' && typeof (p as Perfil).emoji === 'string');
  return ok.length ? ok : PERFIS_PADRAO;
}
