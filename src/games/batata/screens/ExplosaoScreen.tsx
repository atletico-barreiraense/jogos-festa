import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import type { MotivoExplosao } from '../types';

type Props = {
  quem: string;
  motivo: MotivoExplosao;
  vidasRestantes: number;
  tema: string;
  aoContinuar: () => void;
  textoContinuar: string;
};

// 💥 A batata explodiu!
export default function ExplosaoScreen({ quem, motivo, vidasRestantes, tema, aoContinuar, textoContinuar }: Props) {
  useEffect(() => {
    tocar('explosao');
    vibrar('explosao');
  }, []);

  const saiu = vidasRestantes === 0;
  return (
    <div className="tela tela-centro tela-explosao">
      <div className="explosao-emoji">💥</div>
      {motivo === 'jogou' ? (
        <h1>🚫 Celular não se joga!</h1>
      ) : (
        <h1>BUM!</h1>
      )}
      <div className="nome-avatar aparecer" style={{ justifyContent: 'center' }}>
        <Avatar nome={quem} tamanho={64} />
        <span className="gigante">{quem}</span>
      </div>
      <p style={{ fontSize: '1.3rem' }}>
        {motivo === 'jogou' ? 'jogou o celular e ficou com a batata!' : 'ficou com a batata quente!'}
      </p>
      <p className="aviso">
        {saiu ? `💔 ${quem} perdeu a última vida e saiu do jogo!` : `${quem} perdeu uma vida: ${'❤️'.repeat(vidasRestantes)}`}
      </p>
      <p className="sutil">O tema era: {tema}</p>
      <Botao cor="verde" className="empurra" onClick={aoContinuar}>{textoContinuar}</Botao>
    </div>
  );
}
