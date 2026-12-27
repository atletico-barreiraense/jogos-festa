import { useEffect, useState, type CSSProperties } from 'react';
import Avatar from '../../../components/Avatar';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import { usePainel } from '../../../lib/usePainel';
import { tocar, vibrar } from '../../../lib/sons';
import { comentario } from '../logic';
import type { Imitacao } from '../types';
import { BotoesOuvir, Onda, useTocador } from '../Som';

type Props = { imitacao: Imitacao; indice: number; total: number; aoCalcular: () => number; ultima: boolean; aoContinuar: (nota: number) => void };

// O show: a imitação desvirada, e depois a nota.
export default function ShowScreen({ imitacao, indice, total, aoCalcular, ultima, aoContinuar }: Props) {
  const som = useTocador();
  const [nota] = useState(aoCalcular);
  const [ouviu, setOuviu] = useState(false);
  const [mostrada, setMostrada] = useState(0); // o número subindo até a nota
  const contou = ouviu && mostrada === nota;
  const { emoji, texto } = comentario(nota);

  usePainel({
    etapa: `Imitação ${indice + 1} de ${total}`, chamada: '🔁 Desvirando a voz de', pessoas: [imitacao.autor],
    ...(contou ? { emojis: emoji, titulo: `${nota} ${nota === 1 ? 'ponto' : 'pontos'}`, texto, festa: nota >= 65 } : {}),
  });

  useEffect(() => {
    if (!ouviu || mostrada === nota) return;
    const t = setTimeout(() => setMostrada(Math.min(nota, mostrada + Math.max(1, Math.round(nota / 30)))), 30);
    return () => clearTimeout(t);
  }, [ouviu, mostrada, nota]);
  useEffect(() => {
    if (!contou) return;
    if (nota >= 65) { tocar('vitoria'); vibrar('vitoria'); } else if (nota >= 20) { tocar('acerto'); vibrar('confirmar'); } else { tocar('pulo'); vibrar('errou'); }
  }, [contou]); // eslint-disable-line

  return (
    <div className="tela tela-centro">
      {contou && nota >= 65 && <Confete quantidade={40} />}
      <p className="sutil">Imitação {indice + 1} de {total}</p>
      <div style={{ alignSelf: 'center', lineHeight: 0 }}><Avatar nome={imitacao.autor} tamanho={76} /></div>
      <h2>{ouviu ? `A voz de ${imitacao.autor}, desvirada` : `${imitacao.autor}, desvirando…`}</h2>
      <div className="cartao cartao-som">
        <Onda audio={imitacao.desvirado} tocando={som.tocando} />
        {ouviu
          ? <BotoesOuvir audio={imitacao.desvirado} som={som} texto="De novo" />
          : (
            <Botao cor="amarelo" disabled={som.tocando !== null} data-sem-som onClick={() => som.tocar(imitacao.desvirado, 1, () => setOuviu(true))}>
              {som.tocando ? '🔊 Escutem…' : '🔁 Desvirar e ouvir'}
            </Botao>
          )}
      </div>
      {ouviu && (
        <div className="nota-voz aparecer" style={{ '--nota': mostrada } as CSSProperties}>
          <div className="nota-circulo"><strong>{mostrada}</strong></div>
          <p style={{ visibility: contou ? 'visible' : 'hidden' }}>{emoji} {texto}</p>
        </div>
      )}
      <Botao cor="verde" className="empurra" disabled={!contou} onClick={() => { som.calar(); aoContinuar(nota); }}>
        {ultima ? '🤔 Que frase era?' : '➡️ Próxima imitação'}
      </Botao>
    </div>
  );
}
