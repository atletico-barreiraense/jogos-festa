import { useEffect, useRef, useState } from 'react';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { useDeteccaoQueda } from '../../../lib/queda';
import { proximo, vivos } from '../logic';
import type { ModoBatata, MotivoExplosao, Vidas } from '../types';

type Props = {
  jogadores: string[];
  vidas: Vidas;
  comecaCom: string;
  tema: string;
  tempoMs: number;     // quanto tempo a bomba dura (secreto!)
  modo: ModoBatata;
  pausado: boolean;    // menu de pausa aberto?
  aoExplodir: (quem: string, motivo: MotivoExplosao) => void;
};

const INTERVALO_MINIMO_MS = 500; // evita passar duas vezes sem querer

// A rodada: o tema, quem está com a batata e o botão de passar.
export default function RodadaScreen({ jogadores, vidas, comecaCom, tema, tempoMs, modo, pausado, aoExplodir }: Props) {
  const [atual, setAtual] = useState(comecaCom);
  const atualRef = useRef(atual);
  atualRef.current = atual;
  const restante = useRef(tempoMs);  // tempo que falta (atualizado ao pausar)
  const acabou = useRef(false);
  const ultimoPasse = useRef(0);

  function explodir(motivo: MotivoExplosao) {
    if (acabou.current) return;
    acabou.current = true;
    aoExplodir(atualRef.current, motivo);
  }

  // O relógio da bomba: usa a hora exata, então pausar e voltar não muda o tempo que faltava.
  useEffect(() => {
    if (pausado || acabou.current) return;
    const inicio = performance.now();
    const fim = inicio + restante.current;
    let proximoTique = inicio + 1000;
    const id = setInterval(() => {
      const agora = performance.now();
      if (agora >= fim) return explodir('tempo');
      if (agora >= proximoTique) {
        tocar('tictac');
        vibrar('leve');
        proximoTique += 1000;
      }
    }, 50);
    return () => {
      clearInterval(id);
      restante.current = Math.max(0, fim - performance.now());
    };
  }, [pausado]); // eslint-disable-line

  // 🚫 Celular jogado (modo mão em mão): explode em quem está na vez
  useDeteccaoQueda(modo === 'mao' && !pausado, () => explodir('jogou'));

  function passar() {
    const agora = performance.now();
    if (agora - ultimoPasse.current < INTERVALO_MINIMO_MS || acabou.current) return;
    ultimoPasse.current = agora;
    vibrar('toque');
    setAtual(proximo(jogadores, vidas, atualRef.current));
  }

  const restantes = vivos(jogadores, vidas);

  return (
    <div className="tela tela-centro">
      <div className="cartao tema-batata">
        <p className="sutil">🎯 Tema</p>
        <p className="tema-texto">{tema}</p>
      </div>

      {/* Quem ainda está no jogo, com as vidas */}
      <div className="vidas-roda">
        {restantes.map((j) => (
          <span key={j} className={`vida-jogador ${j === atual ? 'na-vez' : ''}`}>
            <Avatar nome={j} tamanho={30} />
            <small>{'❤️'.repeat(vidas[j])}</small>
          </span>
        ))}
      </div>

      <div key={atual} className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="batata-girando">🥔</div>
        <div className="nome-avatar">
          <Avatar nome={atual} tamanho={52} />
          <span className="gigante">{atual}</span>
        </div>
        <p className="sutil">{modo === 'mao' ? 'está com a batata! Fale e passe na mão 🤲' : 'é a sua vez! Fale e toque no botão'}</p>
      </div>

      <button className="botao-passar empurra" onClick={passar} data-sem-som>
        Falei! Passar ➜
      </button>
    </div>
  );
}
