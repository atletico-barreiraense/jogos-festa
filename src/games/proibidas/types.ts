// Os "formatos" dos dados do Palavras proibidas.
import type { ResultadoTesta } from '../../components/NaTesta';

// Uma carta: a palavra e as 4 palavras que não podem ser ditas
export type CartaProibida = { palavra: string; proibidas: string[] };

// 🙈 testa: quem adivinha põe o celular na testa (os amigos veem a carta e explicam)
// ✋ mao: quem explica segura o celular (só essa pessoa vê a carta)
export type Jeito = 'testa' | 'mao';

export type ConfigProibidas = {
  jeito: Jeito;
  modo: 'cada' | 'times';
  tempo: number;        // segundos por vez
  rodadas: number;      // em times: quantas vezes cada TIME joga
  rodadasCada: number;  // cada um por si: quantas vezes cada PESSOA joga
  pularCusta: boolean;  // pular tira 1 ponto?
};

export type Resultado = ResultadoTesta;

// O que aconteceu com cada carta numa vez
export type JogadaProibida = { carta: CartaProibida; resultado: Resultado };

// Placar: quantas partidas cada JOGADOR venceu (com o time)
export type PlacarProibidas = Record<string, number>;
