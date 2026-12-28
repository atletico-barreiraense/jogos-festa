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
import { renomearNoQuiz } from './quiz/dados';
import { renomearNoStop } from './stop/dados';
import { renomearNoMaisOuMenos } from './maisoumenos/dados';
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
const QuemDisseGame = lazy(() => import('./quemdisse/QuemDisseGame'));
import { renomearNoQuemDisse } from './quemdisse/dados';
const PensandoGame = lazy(() => import('./pensando/PensandoGame'));
import { renomearNoPensando } from './pensando/dados';
const AoContrarioGame = lazy(() => import('./aocontrario/AoContrarioGame'));
import { renomearNoAoContrario } from './aocontrario/dados';
const CoresGame = lazy(() => import('./cores/CoresGame'));
import { renomearNoCores } from './cores/dados';
import { renomearNaCidade } from './cidade/dados';

export const JOGOS: FichaDoJogo[] = [
  {
    id: 'impostor',
    tela: 'celular',
    comoJogar: [
      "Cada um segura a carta e vê a palavra secreta. O impostor não sabe a palavra!",
      "Na roda, cada um fala algo sobre a palavra, sem entregar demais.",
      "Votem em quem parece ser o impostor!",
    ],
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
    tela: 'celular',
    comoJogar: [
      "O app mostra um tema; quem está com o celular fala algo dele.",
      "Falou? Passe o celular rapidinho para o próximo.",
      "Quando a batata explodir, quem estiver com ela perde uma vida.",
    ],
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
    tela: 'costas',
    comoJogar: [
      "Coloque o celular na testa, com a tela virada para os amigos.",
      "Os amigos dão dicas da palavra que aparece na tela.",
      "Abaixe a cabeça quando acertar e levante para pular.",
    ],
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
    tela: 'celular',
    comoJogar: [
      "Separem-se em times; o app sorteia quem faz a mímica.",
      "Só quem faz a mímica olha a tela. Nada de falar!",
      "Cada palavra que o time adivinhar vale ponto.",
    ],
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
    tela: 'costas',
    comoJogar: [
      "Quem adivinha põe o celular na testa. Os amigos veem a palavra e 4 proibidas.",
      "Os amigos explicam a palavra sem dizer as proibidas. Alguém falou? Toquem em 🚨.",
      "Abaixe a cabeça quando acertar e levante para pular.",
    ],
    grupos: ['raciocinio', 'rir', 'times'],
    cor: '#f43f5e',
    nome: 'Palavras proibidas',
    icone: '🚫',
    descricao: 'Explique a palavra sem dizer as 4 proibidas!',
    minJogadores: 2,
    etiqueta: '📱 sensor',
    Componente: ProibidasGame,
    aoRenomearJogador: renomearNasProibidas,
  },
  {
    id: 'provavel',
    tela: 'tv',
    comoJogar: [
      "O app mostra uma frase: \"Quem é mais provável de…\".",
      "No 3, 2, 1, todo mundo aponta para alguém (ou vota em segredo).",
      "Quem receber mais votos ganha o título!",
    ],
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
    tela: 'tv',
    comoJogar: [
      "Gire a garrafa: ela aponta para alguém.",
      "A pessoa escolhe verdade (responder) ou desafio (fazer).",
      "Cumpriu, ganha ponto. Arregou, ganha uma galinha 🐔.",
    ],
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
    tela: 'celular',
    comoJogar: [
      "Cada um recebe um papel secreto: lobisomem, vidente, anjo ou aldeia.",
      "À noite, o celular passa por todos e cada um age escondido.",
      "De dia, todos conversam e votam em quem parece lobisomem.",
    ],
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
    tela: 'celular',
    comoJogar: [
      "Quem começa escreve uma frase.",
      "O próximo desenha a frase; o seguinte adivinha o desenho, e assim vai.",
      "No fim, vejam como a frase se transformou!",
    ],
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
    tela: 'celular',
    comoJogar: [
      "Quem dá a dica vê sozinho onde está o alvo na escala.",
      "Essa pessoa fala UMA dica que caia naquele ponto.",
      "O grupo arrasta o ponteiro: quanto mais perto, mais pontos.",
    ],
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
    tela: 'tv',
    comoJogar: [
      "A roleta sorteia a categoria e o time escolhe a dificuldade.",
      "Acertou, anda na trilha (1, 2 ou 3 casas). Errou, o próximo pode roubar.",
      "Quem chegar primeiro ao fim da trilha vence!",
    ],
    grupos: ['times', 'raciocinio'],
    cor: '#14b8a6',
    nome: 'Quiz',
    icone: '🧠',
    descricao: 'Perguntas, roleta e uma trilha até a chegada!',
    minJogadores: 2,
    etiqueta: '⚔️ times',
    Componente: QuizGame,
    aoRenomearJogador: renomearNoQuiz,
  },
  {
    id: 'maisoumenos',
    tela: 'tv',
    comoJogar: [
      "Aparecem duas coisas e uma pergunta: qual é mais alto, mais pesado…",
      "Toque na sua resposta. Acertou, vem outra dupla!",
      "Errou, passa o celular. Vence quem acertar mais.",
    ],
    grupos: ['raciocinio', 'rapida'],
    cor: '#eab308',
    nome: 'Mais ou menos',
    icone: '⚖️',
    descricao: 'Qual é mais alto, mais pesado, mais antigo? Acerte em sequência!',
    minJogadores: 2,
    etiqueta: '🔥 sequência',
    Componente: MaisOuMenosGame,
    aoRenomearJogador: renomearNoMaisOuMenos,
  },
  {
    id: 'stop',
    tela: 'tv',
    comoJogar: [
      "Celular no meio da roda: o app sorteia uma letra.",
      "Na sua vez, responda a categoria com aquela letra antes do tempo acabar.",
      "Travou ou errou, perde uma vida. O último que sobrar vence!",
    ],
    grupos: ['rapida', 'raciocinio'],
    cor: '#a855f7',
    nome: 'Stop relâmpago',
    icone: '🔤',
    descricao: 'Uma letra, uma categoria e poucos segundos: responda ou perca uma vida!',
    minJogadores: 2,
    etiqueta: '⚡ rápido',
    Componente: StopGame,
    aoRenomearJogador: renomearNoStop,
  },
  {
    id: 'emojis',
    tela: 'tv',
    comoJogar: [
      "Os emojis escondem um filme, ditado, lugar, comida ou personagem.",
      "Todo mundo chuta em voz alta. Travou? Peça uma dica.",
      "Sem dica vale 3 pontos; com dicas, vale menos.",
    ],
    grupos: ['raciocinio', 'times'],
    cor: '#f59e0b',
    nome: 'Enigma de emojis',
    icone: '🧩',
    descricao: 'Que filme, ditado ou lugar os emojis escondem?',
    minJogadores: 2,
    etiqueta: '🤝 juntos ou times',
    Componente: EmojisGame,
  },
  {
    id: 'quemdisse',
    tela: 'celular',
    comoJogar: [
      "Todos respondem a mesma pergunta, escondido. O detetive da rodada não escreve.",
      "O detetive lê as respostas e escolhe quem escreveu cada uma.",
      "Acertou? Ponto do detetive. Enganou o detetive? Ponto seu!",
    ],
    grupos: ['segredo', 'rir'],
    cor: '#84cc16',
    nome: 'Quem disse?',
    icone: '🗣️',
    descricao: 'Respostas secretas: o detetive descobre quem escreveu cada uma!',
    minJogadores: 3,
    etiqueta: '🆕 nova',
    Componente: QuemDisseGame,
    aoRenomearJogador: renomearNoQuemDisse,
  },
  {
    id: 'pensando',
    tela: 'celular',
    comoJogar: [
      "Aparece um tema, como \"uma fruta amarela\". Cada um escreve uma resposta, escondido.",
      "O app junta as respostas iguais. Querem dizer a mesma coisa? Toquem nas duas para juntar.",
      "Quem pensou igual à maioria ganha 1 ponto!",
    ],
    grupos: ['rir', 'raciocinio'],
    cor: '#d946ef',
    nome: 'Pensando igual',
    icone: '💭',
    descricao: 'Escreva o que a maioria vai escrever: pensar igual vale ponto!',
    minJogadores: 3,
    etiqueta: '🆕 nova',
    Componente: PensandoGame,
    aoRenomearJogador: renomearNoPensando,
  },
  {
    id: 'aocontrario',
    tela: 'celular',
    comoJogar: [
      "Uma pessoa grava uma frase escondido. O app toca a frase de trás para frente.",
      "Cada um imita aquele som maluco no microfone.",
      "O app desvira as imitações e dá a nota. Quem adivinhar a frase ganha bônus!",
    ],
    grupos: ['rir'],
    cor: '#f43f5e',
    nome: 'Voz ao contrário',
    icone: '🎙️',
    descricao: 'Imite uma frase de trás para frente: o app desvira a sua voz e dá a nota!',
    minJogadores: 2,
    Componente: AoContrarioGame,
    aoRenomearJogador: renomearNoAoContrario,
  },
  {
    id: 'cores',
    tela: 'tv',
    comoJogar: [
      "As garrafas coloridas têm uma ordem escondida. Troque as suas de lugar para descobrir qual é.",
      "Toque em Conferir: o app só diz quantas estão no lugar certo, nunca quais.",
      "Com uma TV ligada ao celular, jogue de costas: a turma vê a resposta e as trocas ao vivo!",
    ],
    grupos: ['raciocinio', 'rapida'],
    cor: '#06b6d4',
    nome: 'Ordem das cores',
    icone: '🌈',
    descricao: 'Descubra a ordem escondida das garrafas. O app só diz quantas estão certas!',
    minJogadores: 2,
    etiqueta: '🆕 nova',
    Componente: CoresGame,
    aoRenomearJogador: renomearNoCores,
  },
];

/** Baixa todas as brincadeiras em segundo plano (para abrirem na hora, mesmo offline). */
export function preCarregarJogos() {
  const carregar = () => {
    for (const caminho of [
      () => import('./impostor/ImpostorGame'), () => import('./batata/BatataGame'), () => import('./quemsou/QuemSouGame'),
      () => import('./mimica/MimicaGame'), () => import('./proibidas/ProibidasGame'), () => import('./provavel/ProvavelGame'),
      () => import('./verdade/VerdadeGame'), () => import('./cidade/CidadeGame'), () => import('./telefone/TelefoneGame'), () => import('./termometro/TermometroGame'), () => import('./quiz/QuizGame'), () => import('./maisoumenos/MaisOuMenosGame'), () => import('./stop/StopGame'), () => import('./emojis/EmojisGame'), () => import('./quemdisse/QuemDisseGame'), () => import('./pensando/PensandoGame'), () => import('./aocontrario/AoContrarioGame'), () => import('./cores/CoresGame'),
    ]) void caminho().catch(() => {});
  };
  if ('requestIdleCallback' in window) (window as Window & { requestIdleCallback: (f: () => void) => void }).requestIdleCallback(carregar);
  else setTimeout(carregar, 1500);
}
