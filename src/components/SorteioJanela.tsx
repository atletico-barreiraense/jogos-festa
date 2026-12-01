// ============================================================
// 🎲 "Não sei o que jogar": uma roleta passa pelas brincadeiras e para numa delas.
// ============================================================
import { useEffect, useMemo, useState } from 'react';
import Janela from './Janela';
import Botao from './Botao';
import { JOGOS } from '../games/registry';
import type { FichaDoJogo } from '../games/tipos';
import { candidatasDoSorteio, passosDaRoleta, sortearBrincadeira } from '../lib/menu';
import { tocar, vibrar } from '../lib/sons';
import { useVoltar } from '../lib/voltar';

type Props = {
  totalJogadores: number;
  ultima?: string;                       // a última brincadeira jogada (fica de fora)
  aoJogar: (jogo: FichaDoJogo) => void;
  aoFechar: () => void;
};

const semMovimento = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function SorteioJanela({ totalJogadores, ultima, aoJogar, aoFechar }: Props) {
  const candidatas = useMemo(() => candidatasDoSorteio(JOGOS, totalJogadores, ultima), [totalJogadores, ultima]);
  const [giro, setGiro] = useState(0); // muda a cada "girar de novo" (e a roleta recomeça do zero)
  useVoltar(aoFechar);
  return (
    <Janela titulo="🎲 Não sei o que jogar" aoFechar={aoFechar}>
      <Roleta key={giro} candidatas={candidatas} totalJogadores={totalJogadores} aoJogar={aoJogar} aoGirar={() => setGiro(giro + 1)} />
    </Janela>
  );
}

type PropsRoleta = { candidatas: FichaDoJogo[]; totalJogadores: number; aoJogar: (jogo: FichaDoJogo) => void; aoGirar: () => void };

function Roleta({ candidatas, totalJogadores, aoJogar, aoGirar }: PropsRoleta) {
  const [sorteada] = useState(() => sortearBrincadeira(candidatas));
  const passos = useMemo(() => passosDaRoleta(candidatas, sorteada, semMovimento() ? 0 : 18), [candidatas, sorteada]);
  const [passo, setPasso] = useState(0);
  const parou = passo >= passos.length - 1;
  const atual = passos[passo].jogo;

  useEffect(() => {
    if (parou) {
      tocar('vitoria');
      vibrar('confirmar');
      return;
    }
    const id = setTimeout(() => {
      tocar('tique');
      vibrar('leve');
      setPasso((p) => p + 1);
    }, passos[passo + 1].espera);
    return () => clearTimeout(id);
  }, [passo, parou, passos]);

  return (
    <>
      <div className={`roleta-jogo ${parou ? 'parou' : ''}`} style={{ ['--cor-jogo' as string]: atual.cor }} aria-live="polite">
        <span className="roleta-jogo-icone" key={passo}>{atual.icone}</span>
        <strong>{atual.nome}</strong>
        {parou && <small className="aparecer">{atual.descricao}</small>}
      </div>
      <p className="sutil" style={{ textAlign: 'center' }}>
        {parou ? `Sorteada entre ${candidatas.length} brincadeiras que dão para jogar com ${Math.max(totalJogadores, 2)} pessoas.` : 'Girando…'}
      </p>
      <Botao cor="verde" disabled={!parou} onClick={() => aoJogar(sorteada)}>▶️ Jogar {parou ? sorteada.nome : ''}</Botao>
      <Botao cor="fantasma" disabled={!parou} onClick={aoGirar}>🔁 Girar de novo</Botao>
    </>
  );
}
