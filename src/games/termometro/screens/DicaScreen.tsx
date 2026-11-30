import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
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
      <div className="tela tela-centro" key="passar">
        <p className="sutil">🌡️ Dica {vez + 1} de {total}</p>
        {time && <div className="faixa-time" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>}
        <p style={{ fontSize: '1.3rem' }}>📱 Passe o celular para</p>
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <Avatar nome={pessoa} tamanho={88} />
          <p className="gigante">{pessoa}</p>
        </div>
        <p className="sutil">Só {pessoa} pode ver o alvo! 🙈</p>
        <Botao className="empurra" onClick={() => { tocar('revelar'); setVendo(true); }}>Sou {pessoa}, ver o alvo</Botao>
      </div>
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
