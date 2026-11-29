import { useState } from 'react';
import Botao from '../../../components/Botao';
import Confirmar from '../../../components/Confirmar';
import Topo from '../../../components/Topo';
import type { Placar } from '../types';
import PlacarLista from './PlacarLista';

type Props = {
  jogadores: string[];
  placar: Placar;
  aoZerar: () => void;
  aoVoltar: () => void;
};

// Tela do placar acumulado, com as regras de pontuação.
export default function PlacarScreen({ jogadores, placar, aoZerar, aoVoltar }: Props) {
  const [confirmando, setConfirmando] = useState(false);
  return (
    <div className="tela">
      <Topo titulo="🏆 Placar" aoVoltar={aoVoltar} />
      <PlacarLista jogadores={jogadores} placar={placar} />
      <div className="cartao">
        <p className="rotulo">Como pontuar</p>
        <p>✋ Votou no impostor que foi pego: <strong>+1</strong></p>
        <p>🕵️ Impostor que escapou: <strong>+2</strong></p>
        <p>😎 Impostor pego que adivinhou a palavra: <strong>+2</strong></p>
      </div>
      <Botao
        cor="vermelho"
        className="empurra"
        onClick={() => setConfirmando(true)}
      >
        🗑️ Zerar placar
      </Botao>
      {confirmando && (
        <Confirmar
          titulo="🗑️ Zerar placar?"
          mensagem="Os pontos de todo mundo voltam para zero. Não dá para desfazer."
          textoSim="Sim, zerar"
          aoConfirmar={() => { aoZerar(); setConfirmando(false); }}
          aoCancelar={() => setConfirmando(false)}
        />
      )}
    </div>
  );
}
