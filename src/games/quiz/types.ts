// Tipos do Quiz em times.

export type Nivel = 'facil' | 'medio' | 'dificil';

export type Pergunta = {
  id: string;
  categoria: string;
  nivel: Nivel;
  pergunta: string;
  certa: string;
  erradas: string[];
  curiosidade: string;
};

/** Quem joga: um time, ou uma pessoa sozinha (modo "cada um por si"). */
export type Participante = { nome: string; emoji: string; cor: string; jogadores: string[]; individual: boolean };

export type ConfigQuiz = {
  modo: 'times' | 'individual';
  trilha: number;          // casas até a chegada
  tempo: number;           // segundos para responder (0 = livre)
  categorias: string[];    // ids das categorias que valem
};

export type PlacarQuiz = Record<string, number>; // vitórias por pessoa
