// ============================================================
// O "maestro" do app: guarda a lista de jogadores e decide
// qual tela aparece agora.
// ============================================================
import { Suspense, useEffect, useMemo, useState } from 'react';
import HomeScreen from './screens/HomeScreen';
import PlayersScreen from './screens/PlayersScreen';
import AjustesScreen from './screens/AjustesScreen';
import { useSalvo } from './lib/useSalvo';
import { AjustesProvider } from './lib/ajustes';
import { tocar } from './lib/sons';
import { useVoltar } from './lib/voltar';
import type { FichaDoJogo } from './games/tipos';
import { JOGOS, preCarregarJogos } from './games/registry';
import ProtecaoErro from './components/ProtecaoErro';
import { JogadoresProvider } from './components/Avatar';
import { migrarJogadores, type Jogador } from './lib/jogadores';

// As telas possíveis. "jogo" leva junto qual brincadeira foi escolhida.
type Tela =
  | { nome: 'inicio' }
  | { nome: 'ajustes' }
  | { nome: 'jogadores'; depois?: FichaDoJogo }
  | { nome: 'jogo'; jogo: FichaDoJogo };

export default function App() {
  return (
    <AjustesProvider>
      <Telas />
    </AjustesProvider>
  );
}

function Telas() {
  // O que está salvo pode estar no formato antigo (só nomes): migrarJogadores converte.
  const [salvos, setJogadores] = useSalvo<unknown>('jogadores', []);
  const jogadores = useMemo(() => migrarJogadores(salvos), [salvos]);
  const nomes = useMemo(() => jogadores.map((j) => j.nome), [jogadores]);
  const [tela, setTela] = useState<Tela>({ nome: 'inicio' });
  const irParaInicio = () => setTela({ nome: 'inicio' });

  // Botão voltar do celular nas telas simples. (Os jogos cuidam do próprio voltar.)
  useVoltar(tela.nome === 'ajustes' || tela.nome === 'jogadores' ? irParaInicio : null);

  // Um "clique" baixinho em todo botão tocado.
  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button:not([data-sem-som])')) tocar('toque');
    };
    document.addEventListener('click', aoClicar);
    return () => document.removeEventListener('click', aoClicar);
  }, []);

  // Depois que o app abre, baixa as brincadeiras em segundo plano
  useEffect(() => { preCarregarJogos(); }, []);

  // Volta para o topo da página a cada troca de tela.
  useEffect(() => { window.scrollTo(0, 0); }, [tela]);

  function escolherJogo(jogo: FichaDoJogo) {
    // Sem jogadores suficientes? Vai primeiro para o cadastro.
    if (jogadores.length < jogo.minJogadores) {
      setTela({ nome: 'jogadores', depois: jogo });
    } else {
      setTela({ nome: 'jogo', jogo });
    }
  }

  // Avisa todos os jogos que alguém mudou de nome (para manter os pontos da pessoa).
  function renomear(antigo: string, novo: string) {
    for (const jogo of JOGOS) jogo.aoRenomearJogador?.(antigo, novo);
  }

  return (
    <JogadoresProvider jogadores={jogadores}>
    <main className="app">
      {tela.nome === 'inicio' && (
        <HomeScreen
          totalJogadores={jogadores.length}
          aoEscolherJogo={escolherJogo}
          aoAbrirJogadores={() => setTela({ nome: 'jogadores' })}
          aoAbrirAjustes={() => setTela({ nome: 'ajustes' })}
        />
      )}

      {tela.nome === 'ajustes' && <AjustesScreen aoVoltar={irParaInicio} />}

      {tela.nome === 'jogadores' && (
        <PlayersScreen
          jogadores={jogadores}
          aoMudar={(novos: Jogador[]) => setJogadores(novos)}
          aoRenomear={renomear}
          jogoDepois={tela.depois}
          aoVoltar={irParaInicio}
          aoContinuar={() => tela.depois && setTela({ nome: 'jogo', jogo: tela.depois })}
        />
      )}

      {tela.nome === 'jogo' && (
        // Se algo der errado dentro de uma brincadeira, mostra a tela de "Ops!" com volta ao início
        <ProtecaoErro key={tela.jogo.id} aoVoltar={irParaInicio}>
          <Suspense fallback={<Carregando />}>
            <tela.jogo.Componente jogadores={nomes} aoSair={irParaInicio} />
          </Suspense>
        </ProtecaoErro>
      )}
    </main>
    </JogadoresProvider>
  );
}

// Enquanto uma brincadeira carrega (quase sempre é instantâneo)
function Carregando() {
  return (
    <div className="tela tela-centro carregando">
      <div className="emoji-grande balancar">🎲</div>
      <p>Carregando…</p>
    </div>
  );
}
