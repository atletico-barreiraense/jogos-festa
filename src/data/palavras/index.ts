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
];
