import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';

type Props = { quem: string; vidas: number; motivo: 'tempo' | 'naovaleu'; fimDeJogo: boolean; aoContinuar: () => void };

// 💥 Alguém perdeu uma vida.
export default function ExplosaoScreen({ quem, vidas, motivo, fimDeJogo, aoContinuar }: Props) {
  useEffect(() => { tocar('explosao'); vibrar('explosao'); }, []);
  const saiu = vidas <= 0;
  return (
    <div className="tela tela-centro tela-explosao">
      <div className="explosao-emoji">💥</div>
      <p className="sutil">{motivo === 'tempo' ? '⏰ Acabou o tempo!' : '❌ Não valeu!'}</p>
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Avatar nome={quem} tamanho={80} />
        <p className="gigante">{saiu ? `${quem} saiu do jogo!` : `${quem} perdeu uma vida`}</p>
        <p style={{ fontSize: '1.6rem' }}>{saiu ? '😵' : '❤️'.repeat(vidas)}</p>
      </div>
      <Botao cor={fimDeJogo ? 'verde' : 'amarelo'} className="empurra" onClick={aoContinuar}>{fimDeJogo ? '🏆 Ver quem venceu' : '🔤 Próxima letra'}</Botao>
    </div>
  );
}
