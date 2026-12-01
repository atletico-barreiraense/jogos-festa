// ============================================================
// O "cardápio" de brincadeiras.
// Cada brincadeira é carregada só quando é aberta ("lazy"): assim o app
// abre mais rápido. Depois que o app abre, todas são baixadas em segundo plano. O menu inicial lê esta lista.
// Para acrescentar um jogo novo:
//   1. crie a pasta dele em src/games/nome-do-jogo/
//   2. importe o componente aqui e adicione uma ficha na lista.
// ============================================================
import { lazy } from 'react';
import type { FichaDoJogo } from './tipos';
const ImpostorGame = lazy(() => import('./impostor/ImpostorGame'));
import { renomearNoImpostor } from './impostor/dados';
const BatataGame = lazy(() => import('./batata/BatataGame'));
import { renomearNaBatata } from './batata/dados';
const QuemSouGame = lazy(() => import('./quemsou/QuemSouGame'));
import { renomearNoQuemSou } from './quemsou/dados';
const MimicaGame = lazy(() => import('./mimica/MimicaGame'));
import { renomearNaMimica } from './mimica/dados';
const ProibidasGame = lazy(() => import('./proibidas/ProibidasGame'));
import { renomearNasProibidas } from './proibidas/dados';
const ProvavelGame = lazy(() => import('./provavel/ProvavelGame'));
const VerdadeGame = lazy(() => import('./verdade/VerdadeGame'));
const CidadeGame = lazy(() => import('./cidade/CidadeGame'));
const TelefoneGame = lazy(() => import('./telefone/TelefoneGame'));
const TermometroGame = lazy(() => import('./termometro/TermometroGame'));
const QuizGame = lazy(() => import('./quiz/QuizGame'));
const MaisOuMenosGame = lazy(() => import('./maisoumenos/MaisOuMenosGame'));
const StopGame = lazy(() => import('./stop/StopGame'));
const EmojisGame = lazy(() => import('./emojis/EmojisGame'));
import { renomearNaCidade } from './cidade/dados';

export const JOGOS: FichaDoJogo[] = [
  {
    id: 'impostor',
    grupos: ['segredo', 'raciocinio'],
    cor: '#8b5cf6',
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
    grupos: ['rapida', 'rir'],
    cor: '#f97316',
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
    grupos: ['rir', 'rapida'],
    cor: '#06b6d4',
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
    grupos: ['times', 'rir'],
    cor: '#ec4899',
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
    grupos: ['times', 'raciocinio'],
    cor: '#f43f5e',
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
    grupos: ['rir'],
    cor: '#10b981',
    nome: 'Quem é mais provável…',
    icone: '🙋',
    descricao: 'Todo mundo aponta para quem combina com a frase!',
    minJogadores: 3,
    Componente: ProvavelGame,
  },
  {
    id: 'verdade',
    grupos: ['rir'],
    cor: '#f59e0b',
    nome: 'Verdade ou desafio',
    icone: '🔥',
    descricao: 'Gire a garrafa: responda a verdade ou encare o desafio!',
    minJogadores: 2,
    Componente: VerdadeGame,
  },
  {
    id: 'cidade',
    grupos: ['segredo'],
    cor: '#6366f1',
    nome: 'Cidade dorme',
    icone: '🐺',
    descricao: 'Lobisomens disfarçados na cidade: descubram quem são!',
    minJogadores: 5,
    etiqueta: '🌙 papéis',
    Componente: CidadeGame,
    aoRenomearJogador: renomearNaCidade,
  },
  {
    id: 'telefone',
    grupos: ['rir'],
    cor: '#0ea5e9',
    nome: 'Telefone sem fio desenhado',
    icone: '✏️',
    descricao: 'Frase vira desenho, desenho vira frase… onde vai parar?',
    minJogadores: 4,
    etiqueta: '🎨 desenho',
    Componente: TelefoneGame,
  },
  {
    id: 'termometro',
    grupos: ['times', 'raciocinio'],
    cor: '#f43f5e',
    nome: 'Termômetro',
    icone: '🌡️',
    descricao: 'Uma dica, um ponteiro: acertem o alvo secreto na escala!',
    minJogadores: 2,
    etiqueta: '🤝 juntos ou times',
    Componente: TermometroGame,
  },
  {
    id: 'quiz',
    grupos: ['times', 'raciocinio'],
    cor: '#14b8a6',
    nome: 'Quiz',
    icone: '🧠',
    descricao: 'Perguntas, roleta e uma trilha até a chegada!',
    minJogadores: 2,
    etiqueta: '⚔️ times',
    Componente: QuizGame,
  },
  {
    id: 'maisoumenos',
    grupos: ['raciocinio', 'rapida'],
    cor: '#eab308',
    nome: 'Mais ou menos',
    icone: '⚖️',
    descricao: 'Qual é mais alto, mais pesado, mais antigo? Acerte em sequência!',
    minJogadores: 2,
    etiqueta: '🔥 sequência',
    Componente: MaisOuMenosGame,
  },
  {
    id: 'stop',
    grupos: ['rapida', 'raciocinio'],
    cor: '#a855f7',
    nome: 'Stop relâmpago',
    icone: '🔤',
    descricao: 'Uma letra, uma categoria e poucos segundos: responda ou perca uma vida!',
    minJogadores: 2,
    etiqueta: '⚡ rápido',
    Componente: StopGame,
  },
  {
    id: 'emojis',
    grupos: ['raciocinio', 'times'],
    cor: '#f59e0b',
    nome: 'Enigma de emojis',
    icone: '🧩',
    descricao: 'Que filme, ditado ou lugar os emojis escondem?',
    minJogadores: 2,
    etiqueta: '🤝 juntos ou times',
    Componente: EmojisGame,
  },
];

/** Baixa todas as brincadeiras em segundo plano (para abrirem na hora, mesmo offline). */
export function preCarregarJogos() {
  const carregar = () => {
    for (const caminho of [
      () => import('./impostor/ImpostorGame'), () => import('./batata/BatataGame'), () => import('./quemsou/QuemSouGame'),
      () => import('./mimica/MimicaGame'), () => import('./proibidas/ProibidasGame'), () => import('./provavel/ProvavelGame'),
      () => import('./verdade/VerdadeGame'), () => import('./cidade/CidadeGame'), () => import('./telefone/TelefoneGame'), () => import('./termometro/TermometroGame'), () => import('./quiz/QuizGame'), () => import('./maisoumenos/MaisOuMenosGame'), () => import('./stop/StopGame'), () => import('./emojis/EmojisGame'),
    ]) void caminho().catch(() => {});
  };
  if ('requestIdleCallback' in window) (window as Window & { requestIdleCallback: (f: () => void) => void }).requestIdleCallback(carregar);
  else setTimeout(carregar, 1500);
}
