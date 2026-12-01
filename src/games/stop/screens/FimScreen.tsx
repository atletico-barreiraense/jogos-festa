import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';

type Props = { vencedor: string; letras: number; aoJogarDeNovo: () => void; aoSair: () => void };

export default function FimScreen({ vencedor, letras, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);
  return (
    <div className="tela tela-centro">
      <Confete />
      <div className="emoji-grande aparecer">🏆</div>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Avatar nome={vencedor} tamanho={96} /></div>
      <h1>{vencedor} venceu!</h1>
      <p className="cartao">Sobreviveu a <strong>{letras}</strong> {letras === 1 ? 'letra' : 'letras'} sem travar. ⚡</p>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
