import { useEffect, useRef, useState } from 'react';
import Botao from '../../../components/Botao';
import { tocar, vibrar } from '../../../lib/sons';
import { usePainel, useTempoNaTv } from '../../../lib/usePainel';
import Prateleira from '../Prateleira';
import { conferir, mudou, textoCertas, textoTempo, trocar } from '../logic';
import type { ConfigCores, Mesa } from '../types';

type Props = {
  quem: string; contexto: string; config: ConfigCores; mesa: Mesa; pausado: boolean;
  aoMudar: (m: Mesa) => void; aoTerminar: (m: Mesa) => void;
};

// Uma pessoa jogando. O celular só mostra QUANTAS estão certas, e só depois de conferir.
export default function JogandoScreen({ quem, contexto, config, mesa, pausado, aoMudar, aoTerminar }: Props) {
  const [segundos, setSegundos] = useState(mesa.segundos);
  const [antes, setAntes] = useState<number | null>(null); // o número da conferida anterior
  const terminou = useRef(false);
  const restante = config.tempo > 0 ? Math.max(0, config.tempo - segundos) : null;

  useTempoNaTv(restante);
  // 📺 A única brincadeira em que a TV mostra a resposta antes da hora: quem joga está de costas.
  usePainel({
    etapa: contexto,
    garrafas: { ordem: mesa.ordem, resposta: config.respostaNaTv ? mesa.resposta : null, rotulo: `📱 ${quem}` },
    texto: mesa.ultima ? `✋ Conferiu ${mesa.conferidas}×. Na última: ${textoCertas(mesa.ultima.certas).toLowerCase()}` : 'Ainda não conferiu',
  });

  useEffect(() => {
    if (pausado) return;
    const id = setTimeout(() => setSegundos((s) => s + 1), 1000);
    return () => clearTimeout(id);
  }, [segundos, pausado]);

  useEffect(() => {
    if (restante === null || terminou.current) return;
    if (restante === 0) {
      terminou.current = true;
      tocar('tempo');
      vibrar('alarme');
      aoTerminar({ ...mesa, segundos });
    } else if (restante <= 5) {
      tocar('tique');
      vibrar('tique');
    }
  }, [restante]); // eslint-disable-line

  function trocou(a: number, b: number) {
    if (terminou.current) return;
    tocar('toque'); // o som é sempre igual: não conta se ficou certo
    vibrar('toque');
    aoMudar({ ...mesa, ordem: trocar(mesa.ordem, a, b), segundos });
  }

  function apertouConferir() {
    if (terminou.current || !mudou(mesa)) return;
    const r = conferir({ ...mesa, segundos });
    if (r.acertou) {
      terminou.current = true;
      aoTerminar(r.mesa);
      return;
    }
    tocar('revelar');
    vibrar('confirmar');
    setAntes(mesa.ultima?.certas ?? null);
    aoMudar(r.mesa);
  }

  const { ultima } = mesa;
  return (
    <div className="tela tela-centro tela-cores">
      <p className={`cronometro ${restante !== null && restante <= 5 ? 'acabando' : ''}`}>{textoTempo(restante ?? segundos)}</p>
      <div className="cartao resultado-conferida" aria-live="polite">
        {ultima ? (
          <div key={mesa.conferidas} className="aparecer">
            <p className="gigante">{textoCertas(ultima.certas)}</p>
            <p className="sutil">{antes !== null ? `Antes: ${antes} · ` : ''}Você conferiu {mesa.conferidas}×</p>
          </div>
        ) : (
          <div><p><strong>Quais estão no lugar certo?</strong></p><p className="sutil">Troque de lugar e toque em Conferir.</p></div>
        )}
      </div>
      <Prateleira ordem={mesa.ordem} aoTrocar={trocou} />
      <p className="sutil dica-cores">Toque em duas garrafas ou arraste para trocar.</p>
      <Botao cor="verde" className="empurra" onClick={apertouConferir} disabled={!mudou(mesa)}>{mudou(mesa) ? '✋ Conferir' : 'Troque alguma para conferir'}</Botao>
    </div>
  );
}
