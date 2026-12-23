// ============================================================
// 🎄 Pacote de Natal e Ano-Novo (opcional). Fica separado do conteúdo normal:
// só entra nas brincadeiras se alguém ligar (veja src/lib/natal.ts).
// ============================================================
import dados from './natal.json';
import type { Categoria } from '../palavras';
import type { Pergunta } from '../../games/quiz/types';
import type { Enigma } from '../../games/emojis/types';
import type { CartaProibida } from '../../games/proibidas/types';

export const CATEGORIA_NATAL: Categoria = { id: 'natal', nome: 'Natal e Ano-Novo', icone: '🎄', palavras: dados.palavras };
export const PARECIDAS_NATAL = dados.parecidas as [string, string][];
export const QUIZ_NATAL = dados.quiz as Pergunta[];
export const ENIGMAS_NATAL = dados.emojis as Enigma[];
export const QUEMDISSE_NATAL: string[] = dados.quemdisse;
export const TEMAS_NATAL: string[] = dados.pensando;
export const PROIBIDAS_NATAL: CartaProibida[] = dados.proibidas;
