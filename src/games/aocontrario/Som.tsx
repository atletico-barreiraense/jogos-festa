// ============================================================
// Peças de som do Voz ao contrário: tocar, gravar e o desenho da onda.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Botao from '../../components/Botao';
import { ErroMicrofone, gravar, tocarGravacao, type Audio, type FalhaMicrofone, type Gravacao } from '../../lib/microfone';
import { vibrar } from '../../lib/sons';
import { cortarSilencio, desenhoDaOnda, nivelar } from './nota';

export type Tocando = { audio: Audio; velocidade: number } | null;

/** Toca um som de cada vez; para sozinho ao sair da tela. */
export function useTocador() {
  const [tocando, setTocando] = useState<Tocando>(null);
  const parar = useRef<() => void>(() => {});
  const vez = useRef(0);

  const tocar = useCallback((audio: Audio, velocidade = 1, aoFim?: () => void) => {
    parar.current();
    const minha = ++vez.current;
    setTocando({ audio, velocidade });
    parar.current = tocarGravacao(audio, velocidade, () => {
      if (vez.current !== minha) return; // outro som já começou (ou a tela fechou)
      setTocando(null);
      aoFim?.();
    });
  }, []);
  const calar = useCallback(() => { vez.current++; parar.current(); setTocando(null); }, []);
  useEffect(() => () => { vez.current++; parar.current(); }, []);
  return { tocando, tocar, calar };
}

const BARRAS = 36;

/** O desenho do som. Enquanto toca, as barrinhas acendem da esquerda para a direita. */
export function Onda({ audio, tocando }: { audio: Audio; tocando: Tocando }) {
  const alturas = useMemo(() => desenhoDaOnda(audio, BARRAS), [audio]);
  const ativo = tocando?.audio === audio;
  const segundos = ativo ? audio.amostras.length / audio.taxa / tocando.velocidade : 0;
  return (
    <div className={`onda ${ativo ? 'tocando' : ''}`} aria-hidden>
      {alturas.map((a, i) => (
        <i key={i} style={{ height: `${Math.max(6, a * 100)}%`, animationDelay: `${(i / BARRAS) * segundos}s` }} />
      ))}
    </div>
  );
}

const AVISOS: Record<FalhaMicrofone | 'mudo', string> = {
  negado: 'O app está sem permissão para usar o microfone. Libere o microfone para este app (ou site) nas configurações do celular e toque de novo.',
  'sem-microfone': 'Não achei um microfone neste aparelho. Esta brincadeira precisa de um.',
  falhou: 'O microfone não respondeu. Feche outros apps que estejam usando o microfone e tente de novo.',
  mudo: 'Não ouvi nada! Fale mais alto e mais perto do celular.',
};

type PropsGravador = {
  segundos: number;
  rotulo: string;
  aoGravar: (audio: Audio) => void;
  aoOcupar?: (ocupado: boolean) => void; // true do toque em gravar até o som ficar pronto
};

/** O botão de gravar: toque para começar, toque para parar (ou espere o tempo acabar). */
export function Gravador({ segundos, rotulo, aoGravar, aoOcupar }: PropsGravador) {
  const [estado, setEstado] = useState<'parado' | 'abrindo' | 'gravando' | 'preparando'>('parado');
  const [erro, setErro] = useState<keyof typeof AVISOS | null>(null);
  const gravacao = useRef<Gravacao | null>(null);
  const naTela = useRef(true);
  const botao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    naTela.current = true;
    return () => { naTela.current = false; gravacao.current?.cancelar(); };
  }, []);

  useEffect(() => {
    aoOcupar?.(estado !== 'parado');
    return () => aoOcupar?.(false);
  }, [estado]); // eslint-disable-line

  async function tocarBotao() {
    if (estado === 'gravando') { gravacao.current?.parar(); return; }
    if (estado !== 'parado') return;
    setErro(null);
    setEstado('abrindo');
    try {
      const g = await gravar(segundos, (nivel) => botao.current?.style.setProperty('--nivel', String(nivel)));
      if (!naTela.current) { g.cancelar(); return; }
      gravacao.current = g;
      setEstado('gravando');
      const bruto = await g.pronto;
      gravacao.current = null;
      if (!naTela.current) return;
      setEstado('preparando');
      const audio = nivelar(cortarSilencio(bruto));
      if (audio.amostras.length === 0) { vibrar('errou'); setErro('mudo'); setEstado('parado'); return; }
      vibrar('confirmar');
      aoGravar(audio);
    } catch (e) {
      gravacao.current = null;
      if (!naTela.current) return;
      setErro(e instanceof ErroMicrofone ? e.motivo : 'falhou');
    }
    if (naTela.current) setEstado('parado');
  }

  return (
    <div className="gravador">
      <button
        ref={botao}
        className={`gravador-botao ${estado}`}
        style={{ '--segundos': `${segundos}s` } as CSSProperties}
        onClick={() => void tocarBotao()}
        aria-label={estado === 'gravando' ? 'Parar de gravar' : rotulo}
        data-sem-som
      >
        <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="46" pathLength="100" /></svg>
        <span>{estado === 'gravando' ? '⏹️' : '🎙️'}</span>
      </button>
      <p className="gravador-texto" role="status">
        {estado === 'gravando' ? <strong>Gravando… fale agora!</strong> : estado === 'abrindo' ? 'Abrindo o microfone…' : estado === 'preparando' ? 'Preparando o som…' : rotulo}
      </p>
      {erro && <p className="aviso-microfone" role="alert">⚠️ {AVISOS[erro]}</p>}
    </div>
  );
}

type PropsOuvir = { audio: Audio; som: ReturnType<typeof useTocador>; texto?: string; travado?: boolean };

/** Ouvir (de novo) e ouvir devagar. Travado enquanto o microfone grava. */
export function BotoesOuvir({ audio, som, texto = 'Ouvir', travado = false }: PropsOuvir) {
  const ativo = som.tocando?.audio === audio;
  return (
    <div className="botoes-ouvir">
      <Botao cor="amarelo" disabled={travado} onClick={() => (ativo ? som.calar() : som.tocar(audio))} data-sem-som>{ativo ? '⏹️ Parar' : `▶️ ${texto}`}</Botao>
      <Botao cor="branco" disabled={travado} onClick={() => som.tocar(audio, 0.65)} aria-label="Ouvir devagar" data-sem-som>🐢 Devagar</Botao>
    </div>
  );
}
