import { JOGOS } from '../games/registry';
import { noPlacarDaNoite, quandoComecou, vencedoresDaNoite, type Festa } from '../lib/festa';
import { vibrar } from '../lib/sons';

type Props = { festa: Festa; jogadores: string[]; aoContinuar: (f: Festa) => void };

// Na tela inicial, no lugar do botão do Modo festa: a festa que parou no meio.
export default function FestaPendente({ festa, jogadores, aoContinuar }: Props) {
  const lideres = vencedoresDaNoite(noPlacarDaNoite(jogadores, festa.pontos), festa.pontos);
  const proxima = JOGOS.find((j) => j.id === festa.jogos[festa.atual]);
  const frente = lideres.length === 1 ? `${lideres[0]} está na frente` : lideres.length > 1 ? `${lideres.join(' e ')} empatam na frente` : 'Ninguém pontuou ainda';
  return (
    <section className="festa-pendente" aria-label="Festa em andamento">
      <span className="festa-pendente-texto">
        <strong>🎉 Festa em andamento</strong>
        <small>Brincadeira {festa.atual + 1} de {festa.jogos.length}: {proxima?.icone} {proxima?.nome}</small>
        <small>{frente} · começou {quandoComecou(festa.inicio)}</small>
      </span>
      <span className="festa-pendente-botoes">
        <button className="opcao ativa" onClick={() => { vibrar('confirmar'); aoContinuar(festa); }}>▶️ Continuar</button>
        <button className="opcao" onClick={() => aoContinuar({ ...festa, fase: 'fim' })}>🏁 Encerrar</button>
      </span>
    </section>
  );
}
