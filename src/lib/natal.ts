// ============================================================
// 🎄 Pacote de Natal e Ano-Novo: quando ele entra nas brincadeiras.
// É opcional: começa desligado, e a escolha vale para o app todo (Ajustes).
// ============================================================

/** nao = desligado · misturar = mais ou menos 1 em cada 3 é de Natal · so = tudo de Natal */
export type ModoNatal = 'nao' | 'misturar' | 'so';

export const OPCOES_NATAL: { valor: ModoNatal; icone: string; nome: string; texto: string }[] = [
  { valor: 'nao', icone: '🚫', nome: 'Desligado', texto: 'As brincadeiras ficam como sempre.' },
  { valor: 'misturar', icone: '🎲', nome: 'Misturado', texto: 'Aparece de vez em quando, no meio do conteúdo normal.' },
  { valor: 'so', icone: '🎄', nome: 'Só Natal', texto: 'Tudo de Natal e Ano-Novo. As categorias escolhidas ficam de lado.' },
];

/** As brincadeiras que têm conteúdo de Natal. */
export const JOGOS_COM_NATAL = 'Impostor, Quem sou eu?, Mímica, Palavras proibidas, Quiz, Enigma de emojis, Quem disse? e Pensando igual';

/** No "Misturado", 1 em cada quantos é de Natal. */
export const UM_EM_CADA = 3;

/** O próximo sorteio é de Natal? (desligado: nem sorteia) */
export function vezDoNatal(modo: ModoNatal, aleatorio: () => number = Math.random): boolean {
  if (modo === 'so') return true;
  return modo === 'misturar' && aleatorio() < 1 / UM_EM_CADA;
}

/** Junta dois baralhos já embaralhados: em cada 3 cartas, 1 é de Natal (numa posição qualquer das 3). */
export function misturarBaralhos<T>(normal: T[], natal: T[], modo: ModoNatal, aleatorio: () => number = Math.random): T[] {
  if (modo === 'nao') return normal;
  if (modo === 'so') return natal;
  const restoNormal = [...normal];
  const restoNatal = [...natal];
  const junto: T[] = [];
  while (restoNormal.length >= UM_EM_CADA - 1 && restoNatal.length > 0) {
    const grupo = restoNormal.splice(0, UM_EM_CADA - 1);
    grupo.splice(Math.floor(aleatorio() * UM_EM_CADA), 0, restoNatal.shift()!);
    junto.push(...grupo);
  }
  return [...junto, ...restoNormal, ...restoNatal];
}

/**
 * Estamos na época das festas (1º de dezembro a 6 de janeiro)? Devolve o ano em que a
 * temporada começou, ou null. É só nessa época que a tela inicial oferece o pacote.
 */
export function temporadaDeNatal(hoje: Date): number | null {
  const mes = hoje.getMonth();
  if (mes === 11) return hoje.getFullYear();
  if (mes === 0 && hoje.getDate() <= 6) return hoje.getFullYear() - 1;
  return null;
}
