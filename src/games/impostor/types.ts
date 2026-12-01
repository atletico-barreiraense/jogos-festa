// Os "formatos" dos dados do jogo do Impostor.
import type { Categoria, Palavra } from '../../data/palavras';

export type TipoDica = 'nenhuma' | 'categoria' | 'palavra';

// 🎭 clássico: o impostor sabe que é impostor
// 🔀 parecida: o impostor recebe outra palavra e não sabe que é impostor
// 💬 pergunta: todos respondem uma pergunta; o impostor recebeu outra (e não sabe)
export type Modo = 'classico' | 'parecida' | 'pergunta';

// 🗣️ falas em roda · ❓ perguntas de um para outro · 🎭 mímica · ⚡ relâmpago (1 palavra, 5 segundos)
// 🎨 desenho: um desenho só, cada um faz um traço por vez
export type Rodadas = 'falas' | 'perguntas' | 'mimica' | 'relampago' | 'desenho';

// Rodada surpresa: ninguém é impostor, ou todos são
export type Surpresa = 'nenhum' | 'todos';

// O que é escolhido na tela de configuração.
export type Config = {
  modo: Modo;
  rodadas: Rodadas;
  numImpostores: number;
  categoriaId: string;   // id de uma categoria ou 'aleatoria'
  dica: TipoDica;        // só vale no modo clássico
  tempoFala: number;     // segundos por fala; 0 = sem cronômetro
  cumplices: boolean;    // impostores sabem quem são os parceiros
  surpresa: boolean;     // rodada surpresa (rara) ligada?
  palhaco: boolean;      // papel extra do palhaço ligado?
  testemunha: boolean;   // papel extra da testemunha ligado?
};

// Tudo o que foi sorteado para uma partida.
export type Partida = {
  modo: Modo;
  jogadores: string[];
  impostores: string[];          // vazio = ninguém; todos = rodada surpresa "todos"
  categoria: Categoria;
  palavra: Palavra;              // a palavra do grupo
  palavraImpostor: string | null; // modo parecida: a palavra que o impostor recebe
  palhaco: string | null;
  testemunha: string | null;     // um inocente que sabe quem é o impostor
  surpresa: Surpresa | null;
  ordemFala: string[];           // quem fala primeiro, segundo...
};

// Votos: quem votou -> em quem votou (um nome ou NINGUEM).
export type Votos = Record<string, string>;

// Resultado final da votação.
export type Resultado = {
  votos: Votos;
  acusado: string | null;   // um nome, NINGUEM, ou null (empate sem decisão)
};

// Placar acumulado: nome -> pontos.
export type Placar = Record<string, number>;

// O que foi decidido no fim da partida.
export type Decisao = {
  impostorAcertou: boolean;  // impostor pego adivinhou a palavra?
  ganhos: Placar;            // pontos ganhos nesta partida
  desfecho: Desfecho;        // como a partida terminou
  eliminados: string[];      // modo eliminação: quem saiu, em ordem
  apontada?: string | null;  // quem o impostor pego apontou como testemunha
};

// Como a partida terminou
export type Desfecho =
  | 'grupo'        // grupo pegou o impostor e ele errou a palavra
  | 'adivinhou'    // impostor foi pego mas adivinhou a palavra
  | 'inocente'     // grupo acusou um inocente
  | 'escapou'      // impostor escapou (empate ou votaram em "ninguém")
  | 'semImpostor'  // rodada surpresa: grupo acertou que não tinha impostor
  | 'palhaco'      // o palhaço foi votado e venceu
  | 'testemunha'   // impostor pego, mas descobriu a testemunha e roubou a vitória
  | 'maioria';     // eliminação: impostores ficaram em número igual ou maior que os inocentes

// Uma linha do histórico de partidas
export type RegistroPartida = {
  data: number;          // momento em que terminou (milissegundos desde 1970)
  palavra: string;
  palavraImpostor?: string | null;
  categoria: string;
  icone: string;
  jogadores: string[];
  impostores: string[];
  palhaco?: string | null;
  testemunha?: string | null;
  apontada?: string | null;
  surpresa?: Surpresa | null;
  acusado: string | null;
  eliminados?: string[];
  desfecho: Desfecho;
  ganhos: Placar;
};

// Modo eliminação (2+ impostores): o que já aconteceu nas votações anteriores.
export type EstadoEliminacao = {
  eliminados: string[];  // quem já saiu, em ordem
  acertos: Placar;       // votos certos de cada um (cada voto num impostor eliminado = +1)
};
