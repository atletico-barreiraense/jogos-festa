// ============================================================
// O "maestro" do app: guarda a lista de jogadores e decide
// qual tela aparece agora.
// ============================================================
import { useState } from 'react';
import HomeScreen from './screens/HomeScreen';
import PlayersScreen from './screens/PlayersScreen';
import { useSalvo } from './lib/useSalvo';
import type { FichaDoJogo } from './games/tipos';

// As telas possíveis. "jogo" leva junto qual brincadeira foi escolhida.
type Tela =
  | { nome: 'inicio' }
  | { nome: 'jogadores'; depois?: FichaDoJogo }
  | { nome: 'jogo'; jogo: FichaDoJogo };

export default function App() {
  const [jogadores, setJogadores] = useSalvo<string[]>('jogadores', []);
  const [tela, setTela] = useState<Tela>({ nome: 'inicio' });

  function escolherJogo(jogo: FichaDoJogo) {
    // Sem jogadores suficientes? Vai primeiro para o cadastro.
    if (jogadores.length < jogo.minJogadores) {
      setTela({ nome: 'jogadores', depois: jogo });
    } else {
      setTela({ nome: 'jogo', jogo });
    }
  }

  return (
    <main className="app">
      {tela.nome === 'inicio' && (
        <HomeScreen
          totalJogadores={jogadores.length}
          aoEscolherJogo={escolherJogo}
          aoAbrirJogadores={() => setTela({ nome: 'jogadores' })}
        />
      )}

      {tela.nome === 'jogadores' && (
        <PlayersScreen
          jogadores={jogadores}
          aoMudar={setJogadores}
          jogoDepois={tela.depois}
          aoVoltar={() => setTela({ nome: 'inicio' })}
          aoContinuar={() => tela.depois && setTela({ nome: 'jogo', jogo: tela.depois })}
        />
      )}

      {tela.nome === 'jogo' && (
        <tela.jogo.Componente jogadores={jogadores} aoSair={() => setTela({ nome: 'inicio' })} />
      )}
    </main>
  );
}
