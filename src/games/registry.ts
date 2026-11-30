// ============================================================
// O "cardápio" de brincadeiras. O menu inicial lê esta lista.
// Para acrescentar um jogo novo:
//   1. crie a pasta dele em src/games/nome-do-jogo/
//   2. importe o componente aqui e adicione uma ficha na lista.
// ============================================================
import type { FichaDoJogo } from './tipos';
import ImpostorGame from './impostor/ImpostorGame';
import { renomearNoImpostor } from './impostor/dados';
import BatataGame from './batata/BatataGame';
import { renomearNaBatata } from './batata/dados';
import QuemSouGame from './quemsou/QuemSouGame';
import { renomearNoQuemSou } from './quemsou/dados';
import MimicaGame from './mimica/MimicaGame';
import { renomearNaMimica } from './mimica/dados';
import ProibidasGame from './proibidas/ProibidasGame';
import { renomearNasProibidas } from './proibidas/dados';
import ProvavelGame from './provavel/ProvavelGame';
import VerdadeGame from './verdade/VerdadeGame';

export const JOGOS: FichaDoJogo[] = [
  {
    id: 'impostor',
    nome: 'Impostor',
    icone: '🕵️',
    descricao: 'Todos sabem a palavra secreta… menos o impostor!',
    minJogadores: 3,
    etiqueta: '⭐ favorito',
    Componente: ImpostorGame,
    aoRenomearJogador: renomearNoImpostor,
  },
  {
    id: 'batata',
    nome: 'Batata quente',
    icone: '🥔',
    descricao: 'Fale rápido e passe adiante antes que exploda!',
    minJogadores: 3,
    etiqueta: '⚡ rápido',
    Componente: BatataGame,
    aoRenomearJogador: renomearNaBatata,
  },
  {
    id: 'quemsou',
    nome: 'Quem sou eu?',
    icone: '🙈',
    descricao: 'Celular na testa: os amigos dão dicas e você adivinha!',
    minJogadores: 2,
    etiqueta: '📱 sensor',
    Componente: QuemSouGame,
    aoRenomearJogador: renomearNoQuemSou,
  },
  {
    id: 'mimica',
    nome: 'Mímica',
    icone: '🎭',
    descricao: 'Em times: faça seu time adivinhar só com gestos!',
    minJogadores: 4,
    etiqueta: '🤝 times',
    Componente: MimicaGame,
    aoRenomearJogador: renomearNaMimica,
  },
  {
    id: 'proibidas',
    nome: 'Palavras proibidas',
    icone: '🚫',
    descricao: 'Em times: explique a palavra sem dizer as proibidas!',
    minJogadores: 4,
    etiqueta: '🤝 times',
    Componente: ProibidasGame,
    aoRenomearJogador: renomearNasProibidas,
  },
  {
    id: 'provavel',
    nome: 'Quem é mais provável…',
    icone: '🙋',
    descricao: 'Todo mundo aponta para quem combina com a frase!',
    minJogadores: 3,
    Componente: ProvavelGame,
  },
  {
    id: 'verdade',
    nome: 'Verdade ou desafio',
    icone: '🔥',
    descricao: 'Gire a garrafa: responda a verdade ou encare o desafio!',
    minJogadores: 2,
    Componente: VerdadeGame,
  },
];
