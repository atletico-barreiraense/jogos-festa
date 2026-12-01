import { useEffect, useState } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import { tocar, vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import Medidor from '../Medidor';
import type { Escala } from '../types';

type Props = {
  pessoa: string;
  time: Time | null;
  escala: Escala;
  alvo: number;
  vez: number;
  total: number;
  podeTrocar: boolean;
  aoTrocarEscala: () => void;
  aoEsconder: () => void;
};

// Quem dá a dica: pega o celular sozinho, vê o alvo e pensa na dica.
export default function DicaScreen({ pessoa, time, escala, alvo, vez, total, podeTrocar, aoTrocarEscala, aoEsconder }: Props) {
  const [vendo, setVendo] = useState(false);
  useEffect(() => { vibrar('passar'); }, []);

  if (!vendo) {
    return (
      <PassarCelular
        key="passar"
        nome={pessoa}
        contexto={`🌡️ Dica ${vez + 1} de ${total}`}
        antes={time ? <div className="faixa-time" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div> : undefined}
        dica={`Só ${pessoa} pode ver o alvo! 🙈`}
        textoBotao={`Sou ${pessoa}, ver o alvo`}
        aoConfirmar={() => { tocar('revelar'); setVendo(true); }}
      />
    );
  }

  return (
    <div className="tela tela-centro" data-segredo key="alvo">
      <p className="sutil">🎯 O alvo secreto</p>
      <Medidor escala={escala} alvo={alvo} />
      <p className="cartao">
        Pense numa <strong>dica</strong> que fique <strong>neste ponto</strong> da escala. Depois esconda o alvo e fale a dica em voz alta (só a dica!).
      </p>
      {podeTrocar && <Botao cor="fantasma" onClick={() => { vibrar('leve'); aoTrocarEscala(); }}>🔄 Escala difícil? Trocar (uma vez)</Botao>}
      <Botao cor="verde" className="empurra" onClick={() => { vibrar('confirmar'); aoEsconder(); }}>🙈 Esconder e mostrar para o grupo</Botao>
    </div>
  );
}
