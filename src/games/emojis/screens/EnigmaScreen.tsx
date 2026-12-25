import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import PlacarTimes from '../../../components/PlacarTimes';
import { tocar, vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import { categoriaEmojis, dicaDasLetras, pontosDoAcerto } from '../logic';
import type { Enigma } from '../types';
import { usePainel, useTempoNaTv } from '../../../lib/usePainel';

type Props = {
  enigma: Enigma;
  vez: number;
  total: number;
  time: Time | null;
  times: Time[] | null;
  pontosTimes: number[];
  totalJuntos: number;
  tempo: number;
  pausado: boolean;
  ultimo: boolean;
  aoTerminar: (pontos: number) => void;
};

/** Os emojis entram um de cada vez, "pulando". */
function Emojis({ texto }: { texto: string }) {
  // Navegadores mais antigos não têm o Intl.Segmenter: mostra os emojis todos juntos
  const partes = 'Segmenter' in Intl
    ? [...new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }).segment(texto)].map((s) => s.segment).filter((s) => s.trim())
    : [texto];
  return (
    <div className="enigma-emojis" aria-label={`Enigma: ${texto}`}>
      {partes.map((p, i) => <span key={i} style={{ animationDelay: `${0.1 + i * 0.12}s` }}>{p}</span>)}
    </div>
  );
}

// Um enigma: os emojis, as dicas, o tempo e a resposta.
export default function EnigmaScreen({ enigma, vez, total, time, times, pontosTimes, totalJuntos, tempo, pausado, ultimo, aoTerminar }: Props) {
  const [dicas, setDicas] = useState(0);
  const [revelado, setRevelado] = useState(false);
  const [acertou, setAcertou] = useState<boolean | null>(null);
  const [restante, setRestante] = useState(tempo);
  const cat = categoriaEmojis(enigma.categoria);
  const valendo = pontosDoAcerto(dicas);

  useEffect(() => { vibrar('toque'); }, []);

  // Cronômetro opcional: acabou o tempo, a resposta aparece (sem pontos)
  useEffect(() => {
    if (!tempo || pausado || revelado) return;
    if (restante <= 0) { tocar('tempo'); vibrar('alarme'); setRevelado(true); setAcertou(false); return; }
    if (restante <= 5) { tocar('tique'); vibrar('tique'); }
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [restante, pausado, revelado]); // eslint-disable-line

  useTempoNaTv(tempo > 0 && !revelado ? restante : null);
  usePainel({
    etapa: `${vez + 1} de ${total} · ${cat.icone} ${cat.nome}`, time, emojis: enigma.emojis,
    titulo: revelado ? enigma.resposta : dicas >= 2 ? dicaDasLetras(enigma.resposta).map((p) => p.join('\u00A0')).join('\u2003') : undefined,
    texto: acertou !== null ? (acertou ? `🎉 +${valendo}` : '😅 Dessa vez não') : dicas >= 1 ? `💡 ${enigma.dica}` : undefined,
    festa: acertou === true,
  });

  function pedirDica() {
    if (dicas >= 2) return;
    tocar('pulo'); vibrar('leve');
    setDicas(dicas + 1);
  }

  function decidir(certo: boolean) {
    setAcertou(certo);
    if (certo) { tocar('acerto'); vibrar('pegou'); } else { tocar('derrota'); vibrar('errou'); }
  }

  return (
    <div className="tela tela-centro">
      {acertou && dicas === 0 && <Confete quantidade={50} />}
      <div className="cabecalho-pergunta">
        <span>🧩 {vez + 1} de {total}</span>
        <span>{cat.icone} {cat.nome}</span>
        {tempo > 0 && !revelado && <span className={`tempo-desenho ${restante <= 5 ? 'acabando' : ''}`}>⏱️ {restante}s</span>}
      </div>
      {time && <div className="faixa-time" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>}

      <Emojis texto={enigma.emojis} />

      {dicas >= 1 && <p className="cartao dica-enigma aparecer">💡 {enigma.dica}</p>}
      {dicas >= 2 && (
        <div className="dica-letras aparecer" aria-label="Primeira letra de cada palavra">
          {dicaDasLetras(enigma.resposta).map((palavra, i) => (
            <span key={i} className="palavra-letras">{palavra.map((l, j) => <i key={j} className={l === '_' ? 'oculta' : ''}>{l === '_' ? '' : l}</i>)}</span>
          ))}
        </div>
      )}

      {revelado && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
          <p className="sutil">{restante <= 0 && tempo > 0 && acertou === false && dicas >= 0 ? '⏰ Acabou o tempo! A resposta era:' : 'A resposta é:'}</p>
          <p className="resposta-enigma">{enigma.resposta}</p>
        </div>
      )}

      {acertou !== null && (
        <p className="resultado-pergunta aparecer">{acertou ? `🎉 +${valendo} ${valendo === 1 ? 'ponto' : 'pontos'}` : '😅 Dessa vez não'}</p>
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
        {!revelado && (
          <>
            <Botao cor="fantasma" disabled={dicas >= 2} onClick={pedirDica}>
              {dicas === 0 ? '💡 Pedir uma dica (vale 2 pontos)' : dicas === 1 ? '🔤 Mostrar as letras (vale 1 ponto)' : '🔤 Sem mais dicas'}
            </Botao>
            <Botao onClick={() => { tocar('revelar'); setRevelado(true); }}>👀 Ver resposta (valendo {valendo})</Botao>
          </>
        )}
        {revelado && acertou === null && (
          <div className="linha-botoes">
            <Botao cor="vermelho" onClick={() => decidir(false)}>❌ Errou</Botao>
            <Botao cor="verde" onClick={() => decidir(true)}>✅ Acertamos!</Botao>
          </div>
        )}
        {acertou !== null && (
          <>
            {times ? <PlacarTimes times={times} pontos={pontosTimes.map((p, i) => p + (acertou && time && times[i] === time ? valendo : 0))} /> : (
              <p className="sutil" style={{ textAlign: 'center' }}>Total do grupo: <strong className="numero">{totalJuntos + (acertou ? valendo : 0)}</strong> pontos</p>
            )}
            <Botao cor="verde" onClick={() => aoTerminar(acertou ? valendo : 0)}>{ultimo ? '🏁 Ver resultado' : 'Próximo enigma ➜'}</Botao>
          </>
        )}
      </div>
    </div>
  );
}
