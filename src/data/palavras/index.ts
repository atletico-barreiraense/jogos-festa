// ============================================================
// Junta todas as categorias de palavras numa lista só.
// Para criar uma categoria nova: crie um .json igual aos outros
// nesta pasta e acrescente ele na lista CATEGORIAS abaixo.
// ============================================================
import comida from './comida.json';
import lugares from './lugares.json';
import animais from './animais.json';
import profissoes from './profissoes.json';
import objetos from './objetos.json';
import famosos from './famosos.json';
import esportes from './esportes.json';
import filmes from './filmes.json';
import corpo from './corpo.json';
import brasil from './brasil.json';
import escola from './escola.json';
import parecidas from './parecidas.json';

export type Palavra = { palavra: string; dica: string };

export type Categoria = {
  id: string;
  nome: string;
  icone: string;
  palavras: Palavra[];
};

export const CATEGORIAS: Categoria[] = [
  { id: 'comida', ...comida },
  { id: 'lugares', ...lugares },
  { id: 'animais', ...animais },
  { id: 'profissoes', ...profissoes },
  { id: 'objetos', ...objetos },
  { id: 'famosos', ...famosos },
  { id: 'esportes', ...esportes },
  { id: 'filmes', ...filmes },
  { id: 'corpo', ...corpo },
  { id: 'brasil', ...brasil },
  { id: 'escola', ...escola },
];

// Pares de palavras parecidas, usados no modo "Palavra parecida".
// Para cada categoria (pelo id), uma lista de pares: [palavra, palavra parecida].
export const PARECIDAS: Record<string, [string, string][]> = parecidas as unknown as Record<string, [string, string][]>;
