import { useEffect, useRef, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { LETRAS_COMUNS } from '../logic';
import type { Categoria } from '../types';
import { usePainel, useTempoNaTv } from '../../../lib/usePainel';

type Props = {
  jogadores: string[];
  vidas: Record<string, number>;
  atual: string;
  letra: string;
  categoria: Categoria;
  tempo: number;            // segundos desta letra
  numeroLetra: number;
  vez: number;              // muda a cada resposta (reinicia a barra)
  pausado: boolean;
  aoValeu: () => void;
  aoPerder: (motivo: 'tempo' | 'naovaleu') => void;
  aoTrocarCategoria: () => void;
};

// O jogo: a letra (que aparece girando), a categoria, de quem é a vez e a barra de tempo.
export default function JogoScreen(props: Props) {
  const { letra, numeroLetra } = props;
  const [revelada, setRevelada] = useState(false);
  const [valendo, setValendo] = useState(false);
  const [mostrando, setMostrando] = useState(LETRAS_COMUNS[0]);

  // A letra nova aparece "girando" pelas outras até parar
  useEffect(() => {
    let passos = 0;
    let id = 0;
    const girar = () => {
      passos++;
      if (passos >= 14) {
        setMostrando(letra);
        setRevelada(true);
        tocar('revelar');
        vibrar('confirmar');
        return;
      }
      setMostrando(LETRAS_COMUNS[Math.floor(Math.random() * LETRAS_COMUNS.length)]);
      tocar('tique');
      id = window.setTimeout(girar, 40 + passos * 12);
    };
    id = window.setTimeout(girar, 200);
    return () => clearTimeout(id);
  }, [letra, numeroLetra]);

  usePainel(valendo ? null : { etapa: `Letra ${numeroLetra + 1}`, chamada: revelada ? 'A letra é' : 'Sorteando a letra…', letra: revelada ? letra : '?', texto: `Quem começa: ${props.atual}` });

  if (!valendo) {
    return (
      <div className="tela tela-centro">
        <p className="sutil">🔤 Letra {numeroLetra + 1}</p>
        <div className={`letra-stop ${revelada ? 'revelada' : 'girando'}`}>{mostrando}</div>
        <p style={{ fontSize: '1.15rem' }}>Celular no meio da roda! Quem começa: <strong>{props.atual}</strong></p>
        <p className="sutil">⏱️ {props.tempo} segundos por resposta</p>
        <Botao cor="verde" className="empurra" disabled={!revelada} onClick={() => { vibrar('alerta'); setValendo(true); }}>▶️ Valendo!</Botao>
      </div>
    );
  }
  return <Rodando key={`${props.vez}-${props.categoria.nome}`} {...props} />;
}

function Rodando({ jogadores, vidas, atual, letra, categoria, tempo, pausado, aoValeu, aoPerder, aoTrocarCategoria }: Props) {
  const total = tempo * 1000;
  const [restante, setRestante] = useState(total);
  const ultimoTique = useRef(Math.ceil(tempo));
  const acabou = useRef(false);

  // A barra de tempo (pausa junto com o menu de pausa)
  useEffect(() => {
    if (pausado) return;
    let quadro = 0;
    let antes = performance.now();
    const passo = (agora: number) => {
      const delta = agora - antes;
      antes = agora;
      setRestante((r) => {
        const novo = Math.max(0, r - delta);
        const segundos = Math.ceil(novo / 1000);
        if (segundos < ultimoTique.current && segundos <= 3 && segundos > 0) { ultimoTique.current = segundos; tocar('tique'); vibrar('tique'); }
        if (novo <= 0 && !acabou.current) { acabou.current = true; setTimeout(() => aoPerder('tempo'), 0); }
        return novo;
      });
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [pausado]); // eslint-disable-line

  useTempoNaTv(Math.ceil(restante / 1000));
  usePainel({ letra, titulo: `${categoria.icone} ${categoria.nome}`, chamada: `Vez de ${atual}` });

  const fracao = restante / total;
  const cor = fracao > 0.5 ? 'ok' : fracao > 0.25 ? 'atencao' : 'perigo';
  const restam = jogadores.filter((j) => vidas[j] > 0);

  return (
    <div className="tela tela-centro">
      <div className="vidas-roda">
        {restam.map((j) => (
          <span key={j} className={`vida-jogador ${j === atual ? 'na-vez' : ''}`}>
            <Avatar nome={j} tamanho={30} />
            <small>{'❤️'.repeat(vidas[j])}</small>
          </span>
        ))}
      </div>

      <div className="stop-desafio aparecer">
        <div className="letra-stop revelada">{letra}</div>
        <p className="stop-categoria">{categoria.icone} {categoria.nome}</p>
      </div>

      <div className="nome-avatar aparecer" style={{ justifyContent: 'center' }}>
        <Avatar nome={atual} tamanho={52} />
        <span className="gigante">{atual}</span>
      </div>

      <div className={`barra-tempo ${cor}`} role="progressbar" aria-valuemin={0} aria-valuemax={tempo} aria-valuenow={Math.ceil(restante / 1000)}>
        <i style={{ width: `${fracao * 100}%` }} />
        <span>{Math.ceil(restante / 1000)}s</span>
      </div>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
        <button className="botao-passar verde" onClick={() => { vibrar('confirmar'); tocar('acerto'); aoValeu(); }} data-sem-som>✅ Valeu!</button>
        <div className="linha-botoes">
          <Botao cor="fantasma" onClick={() => { vibrar('leve'); aoTrocarCategoria(); }}>🔄 Trocar</Botao>
          <Botao cor="vermelho" onClick={() => aoPerder('naovaleu')}>❌ Não valeu</Botao>
        </div>
      </div>
    </div>
  );
}
