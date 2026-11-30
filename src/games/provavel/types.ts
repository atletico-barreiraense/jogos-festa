// Os "formatos" dos dados do Quem é mais provável…

// 👉 todos apontam ao mesmo tempo  |  🤫 cada um vota em segredo
export type ModoProvavel = 'apontar' | 'secreto';

export type ConfigProvavel = {
  modo: ModoProvavel;
  apimentado: boolean;   // inclui as perguntas 🌶️?
  quantidade: number;    // quantas perguntas na partida
};

// Títulos: nome -> frases que a pessoa "ganhou"
export type Titulos = Record<string, string[]>;
