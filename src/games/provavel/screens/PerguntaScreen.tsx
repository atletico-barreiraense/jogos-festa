import { useEffect, useState } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { APIMENTADAS, maisVotadosSecreto } from '../logic';
import type { ModoProvavel } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  pergunta: string;
  numero: number;
  total: number;
  jogadores: string[];
  modo: ModoProvavel;
  ultima: boolean;
  aoTerminar: (ganhadores: string[]) => void;
};

type Etapa =
  | { nome: 'pergunta' }
  | { nome: 'contagem'; n: number }
  | { nome: 'agora' }
  | { nome: 'escolher' }
  | { nome: 'votando'; indice: number; votos: Record<string, string>; vendo: boolean }
  | { nome: 'suspense'; votos: Record<string, string> }
  | { nome: 'resultado'; ganhadores: string[]; contagem?: Record<string, number> };

// Uma pergunta, do começo ao fim: frase -> apontar (ou votar em segredo) -> título.
export default function PerguntaScreen({ pergunta, numero, total, jogadores, modo, ultima, aoTerminar }: Props) {
  const [etapa, setEtapa] = useState<Etapa>({ nome: 'pergunta' });
  const [escolhidos, setEscolhidos] = useState<string[]>([]);
  const apimentada = APIMENTADAS.includes(pergunta);

  // 3, 2, 1… AGORA!
  useEffect(() => {
    if (etapa.nome === 'contagem') {
      tocar('tique'); vibrar('leve');
      const id = setTimeout(() => setEtapa(etapa.n > 1 ? { nome: 'contagem', n: etapa.n - 1 } : { nome: 'agora' }), 800);
      return () => clearTimeout(id);
    }
    if (etapa.nome === 'agora') {
      tocar('revelar'); vibrar('pegou');
      const id = setTimeout(() => setEtapa({ nome: 'escolher' }), 1400);
      return () => clearTimeout(id);
    }
    if (etapa.nome === 'suspense') {
      tocar('suspense'); vibrar('suspense');
      const votos = etapa.votos;
      const id = setTimeout(() => {
        const r = maisVotadosSecreto(votos);
        setEtapa({ nome: 'resultado', ganhadores: r.ganhadores, contagem: r.contagem });
      }, 1800);
      return () => clearTimeout(id);
    }
    if (etapa.nome === 'resultado' && etapa.ganhadores.length > 0) {
      tocar('vitoria'); vibrar('vitoria');
    }
  }, [etapa]);

  const frase = { etapa: `Pergunta ${numero} de ${total}`, chamada: 'Quem é mais provável de…', titulo: `${pergunta}?` };
  usePainel(
    etapa.nome === 'contagem' ? { ...frase, letra: String(etapa.n) }
      : etapa.nome === 'agora' ? { emojis: '🫵', titulo: 'AGORA! Todo mundo aponta!' }
        : etapa.nome === 'votando' ? { ...frase, texto: `🤫 Voto ${etapa.indice + 1} de ${jogadores.length}: ${jogadores[etapa.indice]}` }
          : etapa.nome === 'suspense' ? { ...frase, texto: '🥁 ???' }
            : etapa.nome === 'resultado' ? (etapa.ganhadores.length
              ? { chamada: `👑 ${pergunta}?`, pessoas: etapa.ganhadores, texto: etapa.contagem && Object.entries(etapa.contagem).sort((a, b) => b[1] - a[1]).map(([n, v]) => `${n} ${v}`).join(' · '), festa: true }
              : { chamada: `${pergunta}?`, titulo: '🤷 Ninguém levou essa!' })
              : frase,
  );

  const cartaoPergunta = (
    <div className="papel aparecer" style={{ width: '100%', padding: '28px 18px' }}>
      <p className="sutil">{apimentada ? '🌶️ ' : ''}Quem é mais provável de…</p>
      <p style={{ fontSize: '1.9rem', fontWeight: 800, lineHeight: 1.2 }}>{pergunta}?</p>
    </div>
  );

  // ---------- Etapa: a pergunta ----------
  if (etapa.nome === 'pergunta') {
    return (
      <div className="tela tela-centro">
        <p className="sutil">Pergunta {numero} de {total}</p>
        {cartaoPergunta}
        <p className="sutil">Leia em voz alta!</p>
        <div className="empurra" style={{ width: '100%' }}>
          {modo === 'apontar' ? (
            <button className="botao-passar" onClick={() => setEtapa({ nome: 'contagem', n: 3 })} data-sem-som>🫵 3, 2, 1… Apontem!</button>
          ) : (
            <Botao cor="verde" onClick={() => setEtapa({ nome: 'votando', indice: 0, votos: {}, vendo: false })}>🤫 Começar votação secreta</Botao>
          )}
        </div>
      </div>
    );
  }

  // ---------- Etapas do "apontar juntos" ----------
  if (etapa.nome === 'contagem') {
    return (
      <div className="tela tela-centro">
        {cartaoPergunta}
        <p key={etapa.n} className="testa-contagem aparecer" style={{ fontSize: '9rem' }}>{etapa.n}</p>
      </div>
    );
  }
  if (etapa.nome === 'agora') {
    return (
      <div className="tela tela-centro piscar-laranja">
        <p className="explosao-emoji">👉</p>
        <p className="gigante" style={{ fontSize: '4rem' }}>AGORA!</p>
        <p style={{ fontSize: '1.3rem' }}>Todo mundo aponta!</p>
      </div>
    );
  }
  if (etapa.nome === 'escolher') {
    const alternar = (j: string) => setEscolhidos(escolhidos.includes(j) ? escolhidos.filter((x) => x !== j) : [...escolhidos, j]);
    return (
      <div className="tela">
        {cartaoPergunta}
        <h2 style={{ textAlign: 'center' }}>Quem recebeu mais dedos? 🫵</h2>
        <p className="sutil" style={{ textAlign: 'center' }}>Empatou? Marque todos os empatados.</p>
        <div className="grade-jogadores">
          {jogadores.map((j) => (
            <button key={j} className={`opcao ${escolhidos.includes(j) ? 'ativa' : ''}`} onClick={() => { alternar(j); vibrar('leve'); }}>
              <Avatar nome={j} tamanho={44} />
              <span>{j}</span>
            </button>
          ))}
        </div>
        <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Botao cor="verde" disabled={escolhidos.length === 0} onClick={() => setEtapa({ nome: 'resultado', ganhadores: escolhidos })}>✅ Confirmar</Botao>
          <Botao cor="fantasma" onClick={() => setEtapa({ nome: 'resultado', ganhadores: [] })}>🤷 Ninguém / pular</Botao>
        </div>
      </div>
    );
  }

  // ---------- Etapas do "voto secreto" ----------
  if (etapa.nome === 'votando') {
    const eleitor = jogadores[etapa.indice];
    if (!etapa.vendo) {
      return (
        <PassarCelular
          key={eleitor}
          nome={eleitor}
          contexto={`🤫 Voto ${etapa.indice + 1} de ${jogadores.length}`}
          dica="O voto é secreto! 🤐"
          textoBotao={`Sou ${eleitor}, votar`}
          aoConfirmar={() => setEtapa({ ...etapa, vendo: true })}
        />
      );
    }
    return (
      <div className="tela" data-segredo>
        <p className="sutil" style={{ textAlign: 'center' }}>{eleitor}, em quem você vota? (pode ser você!)</p>
        {cartaoPergunta}
        <div className="grade-jogadores">
          {jogadores.map((j) => (
            <button key={j} className={`opcao ${escolhidos[0] === j ? 'ativa' : ''}`} onClick={() => { setEscolhidos([j]); vibrar('leve'); }}>
              <Avatar nome={j} tamanho={44} />
              <span>{j}</span>
            </button>
          ))}
        </div>
        <Botao
          cor="verde"
          className="empurra"
          disabled={escolhidos.length === 0}
          data-sem-som
          onClick={() => {
            tocar('voto'); vibrar('confirmar');
            const votos = { ...etapa.votos, [eleitor]: escolhidos[0] };
            setEscolhidos([]);
            if (etapa.indice + 1 < jogadores.length) setEtapa({ nome: 'votando', indice: etapa.indice + 1, votos, vendo: false });
            else setEtapa({ nome: 'suspense', votos });
          }}
        >
          ✅ Confirmar voto
        </Botao>
      </div>
    );
  }
  if (etapa.nome === 'suspense') {
    return (
      <div className="tela tela-centro">
        {cartaoPergunta}
        <div className="emoji-grande balancar">🥁</div>
        <p className="gigante pulsando">???</p>
      </div>
    );
  }

  // ---------- Resultado: quem ganhou o título ----------
  const { ganhadores, contagem } = etapa;
  return (
    <div className="tela tela-centro">
      {ganhadores.length > 0 && <Confete quantidade={50} />}
      {cartaoPergunta}
      {ganhadores.length === 0 ? (
        <p style={{ fontSize: '1.4rem' }}>🤷 Ninguém levou essa!</p>
      ) : (
        <>
          <p style={{ fontSize: '1.2rem' }}>👑 O título vai para…</p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            {ganhadores.map((g) => (
              <div key={g} className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <Avatar nome={g} tamanho={80} />
                <strong style={{ fontSize: '1.5rem' }}>{g}</strong>
                {contagem && <small>{contagem[g]} {contagem[g] === 1 ? 'voto' : 'votos'}</small>}
              </div>
            ))}
          </div>
        </>
      )}
      {contagem && (
        <p className="sutil">
          Votos: {Object.entries(contagem).sort((a, b) => b[1] - a[1]).map(([n, v]) => `${n} ${v}`).join(' · ')}
        </p>
      )}
      <Botao cor="verde" className="empurra" onClick={() => aoTerminar(ganhadores)}>
        {ultima ? '👑 Ver o mais provável da noite' : '▶️ Próxima pergunta'}
      </Botao>
    </div>
  );
}
