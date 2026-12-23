import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { CASAS_ROUBADA, categoria, NIVEIS, proximo } from '../logic';
import Trilha from '../Trilha';
import type { Participante, Pergunta } from '../types';
import type { MarcaTv } from '../../../lib/painel';
import { usePainel, useTempoNaTv } from '../../../lib/usePainel';

type Props = {
  participantes: Participante[];
  posicoes: number[];
  trilha: number;
  atual: number;
  pergunta: Pergunta;
  opcoes: string[];             // as 4 alternativas, já embaralhadas
  tempo: number;
  pausado: boolean;
  aoAndar: (quem: number, casas: number) => void;
  aoContinuar: () => void;
};

type Etapa =
  | { nome: 'responder' }
  | { nome: 'errou'; escolhida: string | null }        // pergunta: o próximo quer roubar?
  | { nome: 'roubar'; desativada: string | null }
  | { nome: 'fim'; acertou: number | null; escolhida: string | null; desativada: string | null };

// A pergunta: o time da vez responde; se errar, o próximo pode roubar.
export default function PerguntaScreen({ participantes, posicoes, trilha, atual, pergunta, opcoes, tempo, pausado, aoAndar, aoContinuar }: Props) {
  const [etapa, setEtapa] = useState<Etapa>({ nome: 'responder' });
  const [restante, setRestante] = useState(tempo);
  const ladrao = proximo(atual, participantes.length);
  const nivel = NIVEIS[pergunta.nivel];
  const cat = categoria(pergunta.categoria);
  const respondendo = etapa.nome === 'responder' || etapa.nome === 'roubar';

  // Cronômetro (recomeça na roubada). Acabou o tempo = errou.
  useEffect(() => { setRestante(tempo); }, [etapa.nome, tempo]);
  useEffect(() => {
    if (!tempo || pausado || !respondendo) return;
    if (restante <= 0) { tocar('tempo'); vibrar('alarme'); responder(null); return; }
    if (restante <= 5) { tocar('tique'); vibrar('tique'); }
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [restante, pausado, respondendo]); // eslint-disable-line

  function responder(escolhida: string | null) {
    const certo = escolhida === pergunta.certa;
    if (etapa.nome === 'responder') {
      if (certo) {
        tocar('acerto'); vibrar('pegou');
        aoAndar(atual, nivel.casas);
        setEtapa({ nome: 'fim', acertou: atual, escolhida, desativada: null });
      } else {
        tocar('derrota'); vibrar('errou');
        setEtapa({ nome: 'errou', escolhida });
      }
    } else if (etapa.nome === 'roubar') {
      if (certo) { tocar('acerto'); vibrar('pegou'); aoAndar(ladrao, CASAS_ROUBADA); }
      else { tocar('derrota'); vibrar('errou'); }
      setEtapa({ nome: 'fim', acertou: certo ? ladrao : null, escolhida, desativada: etapa.desativada });
    }
  }

  const quem = (i: number) => (participantes[i].individual ? participantes[i].nome : `Time ${participantes[i].emoji} ${participantes[i].nome}`);

  // Cor de cada alternativa, conforme a etapa
  function classe(op: string): string {
    if (etapa.nome === 'errou') return op === etapa.escolhida ? 'errada' : '';
    if (etapa.nome === 'roubar') return op === etapa.desativada ? 'errada' : '';
    if (etapa.nome === 'fim') {
      if (op === pergunta.certa) return 'certa';
      if (op === etapa.escolhida || op === etapa.desativada) return 'errada';
    }
    return '';
  }

  useTempoNaTv(tempo > 0 && respondendo ? restante : null);
  usePainel({
    etapa: `${cat.icone} ${cat.nome} · ${nivel.nome}`,
    time: participantes[etapa.nome === 'roubar' ? ladrao : atual],
    titulo: pergunta.pergunta,
    itens: opcoes.map((op, i) => ({ rotulo: 'ABCD'[i], texto: op, marca: (classe(op) || undefined) as MarcaTv | undefined })),
    texto: etapa.nome === 'errou' ? `${etapa.escolhida ? '❌ Errou!' : '⏰ Acabou o tempo!'} ${quem(ladrao)} pode roubar!`
      : etapa.nome === 'roubar' ? '🔁 Valendo a roubada!'
        : etapa.nome === 'fim' ? `💡 ${pergunta.curiosidade}` : undefined,
  });

  return (
    <div className="tela">
      {etapa.nome === 'fim' && etapa.acertou !== null && posicoes[etapa.acertou] >= trilha && <Confete />}
      <Trilha participantes={participantes} posicoes={posicoes} trilha={trilha} destaque={etapa.nome === 'roubar' ? ladrao : atual} />

      <div className="cabecalho-pergunta">
        <span>{cat.icone} {cat.nome}</span>
        <span>{nivel.icone} {nivel.nome} · +{etapa.nome === 'roubar' ? CASAS_ROUBADA : nivel.casas}</span>
        {tempo > 0 && respondendo && <span className={`tempo-desenho ${restante <= 5 ? 'acabando' : ''}`}>⏱️ {restante}s</span>}
      </div>

      {etapa.nome === 'roubar' && <div className="faixa-time" style={{ background: participantes[ladrao].cor }}>🔁 {quem(ladrao)} tenta roubar!</div>}

      <p className="pergunta-texto">{pergunta.pergunta}</p>

      <div className="alternativas">
        {opcoes.map((op, i) => (
          <button
            key={op}
            className={`alternativa ${classe(op)}`}
            disabled={!respondendo || (etapa.nome === 'roubar' && op === etapa.desativada)}
            onClick={() => responder(op)}
            data-sem-som
          >
            <span className="letra">{'ABCD'[i]}</span>
            <span>{op}</span>
          </button>
        ))}
      </div>

      {etapa.nome === 'errou' && (
        <div className="aparecer empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="cartao" style={{ textAlign: 'center' }}>
            {etapa.escolhida ? '❌ Errou!' : '⏰ Acabou o tempo!'} <strong>{quem(ladrao)}</strong> pode roubar a pergunta e andar {CASAS_ROUBADA} casa.
          </p>
          <div className="linha-botoes">
            <Botao cor="fantasma" onClick={() => setEtapa({ nome: 'fim', acertou: null, escolhida: etapa.escolhida, desativada: null })}>Pular</Botao>
            <Botao cor="laranja" onClick={() => { vibrar('passar'); setEtapa({ nome: 'roubar', desativada: etapa.escolhida }); }}>🔁 Roubar!</Botao>
          </div>
        </div>
      )}

      {etapa.nome === 'fim' && (
        <div className="aparecer empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="resultado-pergunta">
            {etapa.acertou === null ? '😬 Ninguém acertou' : etapa.acertou === atual ? `🎉 Acertou! +${nivel.casas}` : `🔁 Roubou! +${CASAS_ROUBADA}`}
          </p>
          <p className="cartao">💡 <strong>Você sabia?</strong> {pergunta.curiosidade}</p>
          <Botao cor="verde" onClick={aoContinuar}>Continuar ➜</Botao>
        </div>
      )}
    </div>
  );
}
