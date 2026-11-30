// ============================================================
// O "cardápio" de brincadeiras. O menu inicial lê esta lista.
// Para acrescentar um jogo novo:
//   1. crie a pasta dele em src/games/nome-do-jogo/
//   2. importe o componente aqui e adicione uma ficha na lista.
// ============================================================
import type { FichaDoJogo } from './tipos';
import ImpostorGame from './impostor/ImpostorGame';
import { renomearNoImpostor } from './impostor/dados';

export const JOGOS: FichaDoJogo[] = [
  {
    id: 'impostor',
    nome: 'Impostor',
    icone: '🕵️',
    descricao: 'Todos sabem a palavra secreta… menos o impostor!',
    minJogadores: 3,
    Componente: ImpostorGame,
    aoRenomearJogador: renomearNoImpostor,
  },
];
