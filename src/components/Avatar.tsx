// ============================================================
// Avatar do jogador: bolinha colorida com um emoji.
// Os jogos só conhecem os NOMES; este Context deixa qualquer tela
// achar o emoji e a cor de alguém a partir do nome.
// ============================================================
import { createContext, useContext, type ReactNode } from 'react';
import type { Jogador } from '../lib/jogadores';

const Contexto = createContext<Jogador[]>([]);

export function JogadoresProvider({ jogadores, children }: { jogadores: Jogador[]; children: ReactNode }) {
  return <Contexto.Provider value={jogadores}>{children}</Contexto.Provider>;
}

/** Todos os jogadores cadastrados, com emoji e cor. */
export function useTodosJogadores(): Jogador[] {
  return useContext(Contexto);
}

/** Acha o jogador pelo nome (ou um avatar neutro, se não achar). */
export function useJogador(nome: string): Jogador {
  const lista = useContext(Contexto);
  return lista.find((j) => j.nome === nome) ?? { nome, emoji: '🙂', cor: '#888' };
}

type Props = { nome: string; tamanho?: number };

export default function Avatar({ nome, tamanho = 40 }: Props) {
  const { emoji, cor } = useJogador(nome);
  return <AvatarDesenho emoji={emoji} cor={cor} tamanho={tamanho} />;
}

/** O desenho em si (usado também na tela de editar, antes de salvar). */
export function AvatarDesenho({ emoji, cor, tamanho = 40 }: { emoji: string; cor: string; tamanho?: number }) {
  const medida = (px: number) => `calc(${px}px * var(--escala-tela, 1))`; // cresce nas telas grandes, junto com as letras
  return (
    <span
      className="avatar"
      style={{ width: medida(tamanho), height: medida(tamanho), fontSize: medida(tamanho * 0.58), background: cor }}
      aria-hidden
    >
      {emoji}
    </span>
  );
}

/** Avatar + nome lado a lado. */
export function NomeComAvatar({ nome, tamanho = 32 }: { nome: string; tamanho?: number }) {
  return (
    <span className="nome-avatar">
      <Avatar nome={nome} tamanho={tamanho} />
      <span>{nome}</span>
    </span>
  );
}
