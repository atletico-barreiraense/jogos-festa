// ============================================================
// Controla as fases do jogo do Impostor:
// configurar -> revelar papéis -> falas -> votação -> resultado
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { novaPartida } from './logic';
import type { Config, Partida } from './types';
import ConfigScreen from './screens/ConfigScreen';
import RevealScreen from './screens/RevealScreen';

type Fase = 'config' | 'revelar' | 'falas';

const CONFIG_PADRAO: Config = { numImpostores: 1, categoriaId: 'aleatoria', dica: 'palavra', tempoFala: 0 };

export default function ImpostorGame({ jogadores, aoSair }: PropsDoJogo) {
  const [config, setConfig] = useSalvo<Config>('impostor:config', CONFIG_PADRAO);
  const [usadas, setUsadas] = useSalvo<string[]>('impostor:usadas', []);
  const [fase, setFase] = useState<Fase>('config');
  const [partida, setPartida] = useState<Partida | null>(null);

  function comecar() {
    const nova = novaPartida(jogadores, config, usadas);
    setUsadas([...usadas, nova.palavra.palavra].slice(-150)); // guarda só as últimas 150
    setPartida(nova);
    setFase('revelar');
  }

  function cancelar() {
    if (window.confirm('Cancelar esta partida?')) setFase('config');
  }

  if (fase === 'config' || !partida) {
    return (
      <ConfigScreen
        totalJogadores={jogadores.length}
        config={config}
        aoMudar={setConfig}
        aoComecar={comecar}
        aoVoltar={aoSair}
        aoVerPlacar={() => alert('Em breve')}
      />
    );
  }

  if (fase === 'revelar') {
    return <RevealScreen partida={partida} dica={config.dica} aoTerminar={() => setFase('falas')} aoSair={cancelar} />;
  }

  return <p className="cartao">Todos viram! (falas em construção)</p>;
}
