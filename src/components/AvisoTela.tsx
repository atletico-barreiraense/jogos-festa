import { useState } from 'react';
import Botao from './Botao';
import Janela from './Janela';
import { useVoltar } from '../lib/voltar';
import { useTelona } from '../lib/telona';
import { ehAppNativo } from '../lib/nativo';
import type { FichaDoJogo } from '../games/tipos';

const avisadas = new Set<string>(); // só uma vez por brincadeira, até o app fechar

/**
 * 📱 Numa tela grande, avisa que a brincadeira tem segredos antes de alguém ver o papel dos outros.
 * Também aparece se o celular for ligado na TV no meio da partida.
 */
export default function AvisoTela({ jogo, aoVoltar }: { jogo: FichaDoJogo; aoVoltar: () => void }) {
  const telona = useTelona();
  const [visto, setVisto] = useState(() => avisadas.has(jogo.id));
  if (!telona || visto || jogo.tela !== 'celular') return null;
  return <Aviso jogo={jogo} aoVoltar={aoVoltar} aoContinuar={() => { avisadas.add(jogo.id); setVisto(true); }} />;
}

function Aviso({ jogo, aoVoltar, aoContinuar }: { jogo: FichaDoJogo; aoVoltar: () => void; aoContinuar: () => void }) {
  useVoltar(aoVoltar);
  return (
    <Janela titulo="📱 Melhor no celular" aoFechar={aoVoltar}>
      <p style={{ textAlign: 'center' }}>
        <strong>{jogo.nome}</strong> tem coisas que só uma pessoa pode ver. Numa TV ou monitor, <strong>todo mundo veria</strong>!
      </p>
      <p className="sutil" style={{ textAlign: 'center' }}>Num tablet que passa de mão em mão, pode jogar normalmente.</p>
      {ehAppNativo && <p className="cartao" style={{ textAlign: 'center' }}>💡 Está no DeX? Feche o jogo aqui e abra na <strong>tela do celular</strong>: ele guarda os segredos, e a TV mostra o placar.</p>}
      <Botao cor="verde" onClick={aoVoltar}>📺 Escolher outra brincadeira</Botao>
      <Botao cor="branco" onClick={aoContinuar}>Jogar assim mesmo</Botao>
    </Janela>
  );
}
