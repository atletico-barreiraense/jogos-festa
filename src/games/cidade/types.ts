// Tipos do Cidade dorme.

export type PapelEspecial = 'vidente' | 'anjo' | 'pavio' | 'cupido' | 'cumplice' | 'coringa';
export type Papel = 'lobisomem' | 'aldeia' | PapelEspecial;

/** Quem vence junto. O Coringa joga sozinho. */
export type Time = 'cidade' | 'lobisomens' | 'coringa';

export type ConfigCidade = {
  lobisomens: number;          // 0 = automático (pelo número de pessoas)
  vidente: boolean;
  anjo: boolean;
  pavio: boolean;
  cupido: boolean;
  cumplice: boolean;
  coringa: boolean;
  fantasmas: boolean;          // quem saiu continua jogando à noite e sussurra pistas
  acontecimentos: boolean;     // surpresas durante o dia
  revelarPapel: boolean;       // mostrar o papel de quem sai?
  tempoConversa: number;       // segundos de conversa de dia (0 = sem cronômetro)
  votacao: 'aberta' | 'secreta';
};

export type Saida = { nome: string; papel: Papel; como: 'ataque' | 'votacao' | 'par' | 'pavio'; dia: number };

export type Visao = { alvo: string; ehLobisomem: boolean; dia: number };

/** O que aconteceu numa noite (só aparece no fim da partida). */
export type RegistroNoite = {
  dia: number;
  atacado: string | null;
  salvo: boolean;
  acoes: AcoesNoite;
};

export type Partida = {
  jogadores: string[];                 // ordem da roda
  papeis: Record<string, Papel>;
  vivos: string[];
  dia: number;                         // começa em 1 (primeira noite)
  ultimoProtegido: string | null;      // o anjo não protege a mesma pessoa duas noites seguidas
  visoes: Visao[];                     // o que a vidente já viu
  buscas: Visao[];                     // o que o cúmplice já descobriu
  par: [string, string] | null;        // Cupido e a pessoa escolhida: se um sai, o outro vai junto
  marca: string | null;                // quem o Pavio curto leva junto, se sair hoje
  acontecimento: string | null;        // o de hoje (id)
  acontecimentosUsados: string[];
  historia: RegistroNoite[];
  saidas: Saida[];
};

/** O que cada um fez durante a noite. */
export type AcoesNoite = {
  ataques: Record<string, string>;     // lobisomem -> alvo
  protegido: string | null;            // escolhido pelo anjo
  visao: string | null;                // escolhido pela vidente
  suspeitas: Record<string, string>;   // quem não tem poder -> de quem desconfia
  busca: string | null;                // escolhido pelo cúmplice
  marca: string | null;                // escolhido pelo pavio curto
  par: [string, string] | null;        // [cupido, pessoa escolhida] (só na primeira noite)
  sussurros: Record<string, string>;   // fantasma -> quem acha que é lobisomem
};

export type ResultadoNoite = {
  atacado: string | null;              // quem os lobisomens escolheram
  salvo: boolean;                      // o anjo protegeu justamente essa pessoa
  maisSuspeito: { nome: string; votos: number } | null;
  saidas: Saida[];                     // quem saiu nesta noite (o atacado e quem foi junto)
  sussurro: [string, string] | null;   // os dois nomes que os fantasmas sussurraram
};

export type Vencedor = Time;

export type PlacarCidade = Record<string, { vitorias: number; partidas: number }>;
