// Tipos do Cidade dorme.

export type Papel = 'lobisomem' | 'vidente' | 'anjo' | 'aldeia';

export type ConfigCidade = {
  lobisomens: number;          // 0 = automático (pelo número de pessoas)
  vidente: boolean;
  anjo: boolean;
  revelarPapel: boolean;       // mostrar o papel de quem sai?
  tempoConversa: number;       // segundos de conversa de dia (0 = sem cronômetro)
  votacao: 'aberta' | 'secreta';
};

export type Saida = { nome: string; papel: Papel; como: 'ataque' | 'votacao'; dia: number };

export type Partida = {
  jogadores: string[];                 // ordem da roda
  papeis: Record<string, Papel>;
  vivos: string[];
  dia: number;                         // começa em 1 (primeira noite)
  ultimoProtegido: string | null;      // o anjo não protege a mesma pessoa duas noites seguidas
  visoes: { alvo: string; ehLobisomem: boolean; dia: number }[]; // o que a vidente já viu
  saidas: Saida[];
};

/** O que cada um fez durante a noite. */
export type AcoesNoite = {
  ataques: Record<string, string>;     // lobisomem -> alvo
  protegido: string | null;            // escolhido pelo anjo
  visao: string | null;                // escolhido pela vidente
  suspeitas: Record<string, string>;   // pessoa da aldeia -> de quem desconfia
};

export type ResultadoNoite = {
  atacado: string | null;              // quem os lobisomens escolheram
  salvo: boolean;                      // o anjo protegeu justamente essa pessoa
  maisSuspeito: { nome: string; votos: number } | null;
};

export type Vencedor = 'cidade' | 'lobisomens';

export type PlacarCidade = Record<string, { vitorias: number; partidas: number }>;
