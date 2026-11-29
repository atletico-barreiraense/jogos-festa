import type { Placar } from '../types';

const MEDALHAS = ['🥇', '🥈', '🥉'];

// Lista de jogadores ordenada por pontos.
export default function PlacarLista({ jogadores, placar }: { jogadores: string[]; placar: Placar }) {
  const ordenados = [...jogadores].sort((a, b) => (placar[b] ?? 0) - (placar[a] ?? 0));
  return (
    <ol className="lista">
      {ordenados.map((nome) => {
        const pontos = placar[nome] ?? 0;
        // Empatados ficam na mesma posição: posição = 1 + quantos têm MAIS pontos.
        const posicao = 1 + jogadores.filter((j) => (placar[j] ?? 0) > pontos).length;
        const medalha = pontos > 0 ? MEDALHAS[posicao - 1] : undefined;
        return (
          <li key={nome}>
            <span>{medalha ?? `${posicao}.`}</span>
            <span className="nome">{nome}</span>
            <span className="pontos">{pontos} pt{pontos === 1 ? '' : 's'}</span>
          </li>
        );
      })}
    </ol>
  );
}
