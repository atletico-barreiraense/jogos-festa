import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { contarVotos } from '../logic';
import type { Decisao, Partida, Placar, Resultado } from '../types';
import PlacarLista from './PlacarLista';

type Props = {
  partida: Partida;
  resultado: Resultado;
  decisao: Decisao | null;   // null = ainda não decidido
  placar: Placar;
  aoDecidir: (impostorAcertou: boolean) => void;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
  aoVerPlacar: () => void;
};

type Etapa = 'votos' | 'suspense' | 'revelado';
const TEMPO_SUSPENSE = 1800; // milissegundos

// Revelação em etapas: votos -> suspense -> (última chance do impostor) -> palavra e placar.
export default function ResultScreen({ partida, resultado, decisao, placar, aoDecidir, aoJogarDeNovo, aoSair, aoVerPlacar }: Props) {
  const [etapa, setEtapa] = useState<Etapa>('votos');
  const { acusado, votos } = resultado;
  const acusadoEhImpostor = acusado !== null && partida.impostores.includes(acusado);

  function revelar() {
    if (acusado === null) {
      // Ninguém acusado: não há suspense, vai direto para o resultado.
      aoDecidir(false);
      setEtapa('revelado');
      return;
    }
    setEtapa('suspense');
    tocar('suspense');
  }

  // Depois do suspense, mostra a resposta.
  useEffect(() => {
    if (etapa !== 'suspense') return;
    const id = setTimeout(() => {
      setEtapa('revelado');
      vibrar(acusadoEhImpostor ? [80, 60, 80] : 200);
      if (!acusadoEhImpostor) aoDecidir(false); // inocente: já dá para pontuar
    }, TEMPO_SUSPENSE);
    return () => clearTimeout(id);
  }, [etapa]); // eslint-disable-line

  if (etapa === 'votos') return <TelaVotos votos={votos} acusado={acusado} aoRevelar={revelar} />;

  if (etapa === 'suspense') {
    return (
      <div className="tela tela-centro">
        <div className="emoji-grande balancar">🥁</div>
        <Avatar nome={acusado ?? ''} tamanho={88} />
        <p style={{ fontSize: '1.4rem' }}>{acusado} é…</p>
        <p className="gigante pulsando">???</p>
      </div>
    );
  }

  // Impostor pego tenta adivinhar a palavra.
  if (acusadoEhImpostor && decisao === null) {
    return (
      <div className="tela tela-centro">
        <div className="emoji-grande aparecer">🎯</div>
        <h1 className="aparecer">Pegaram o impostor: {acusado}!</h1>
        <div className="cartao">
          <p style={{ fontSize: '1.2rem' }}>
            <strong>Última chance:</strong> {acusado}, diga em voz alta qual você acha que é a palavra secreta.
          </p>
        </div>
        <p>O grupo decide: acertou?</p>
        <div className="linha-botoes empurra">
          <Botao cor="verde" onClick={() => aoDecidir(true)}>✅ Acertou</Botao>
          <Botao cor="vermelho" onClick={() => aoDecidir(false)}>❌ Errou</Botao>
        </div>
      </div>
    );
  }

  return <TelaFinal {...{ partida, acusado, acusadoEhImpostor, decisao, placar, aoJogarDeNovo, aoSair, aoVerPlacar }} />;
}

// ---------- Etapa 1: contagem dos votos ----------
function TelaVotos({ votos, acusado, aoRevelar }: { votos: Resultado['votos']; acusado: string | null; aoRevelar: () => void }) {
  const ordenados = Object.entries(contarVotos(votos)).sort((a, b) => b[1] - a[1]);
  return (
    <div className="tela tela-centro">
      <h1>🗳️ Votos</h1>
      <ul className="lista">
        {ordenados.map(([nome, qtd], i) => (
          <li key={nome} className="aparecer" style={{ animationDelay: `${i * 0.12}s` }}>
            <Avatar nome={nome} tamanho={36} />
            <span className="nome">{nome}</span>
            <span className="pontos">{'✋'.repeat(qtd)} {qtd}</span>
          </li>
        ))}
      </ul>
      {acusado ? (
        <p style={{ fontSize: '1.3rem' }}>O grupo acusou <strong>{acusado}</strong>!</p>
      ) : (
        <p style={{ fontSize: '1.3rem' }}>Empatou de novo! Ninguém foi acusado.</p>
      )}
      <Botao className="empurra" onClick={aoRevelar} data-sem-som>
        {acusado ? `🥁 ${acusado} é o impostor?` : '🕵️ Ver o resultado'}
      </Botao>
    </div>
  );
}

// ---------- Etapa final: quem venceu, a palavra e o placar ----------
type PropsFinal = {
  partida: Partida;
  acusado: string | null;
  acusadoEhImpostor: boolean;
  decisao: Decisao | null;
  placar: Placar;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
  aoVerPlacar: () => void;
};

function TelaFinal({ partida, acusado, acusadoEhImpostor, decisao, placar, aoJogarDeNovo, aoSair, aoVerPlacar }: PropsFinal) {
  const impostorAcertou = decisao?.impostorAcertou ?? false;
  const ganhos = decisao?.ganhos ?? {};
  const grupoVenceu = acusadoEhImpostor && !impostorAcertou;
  const plural = partida.impostores.length > 1;

  useEffect(() => { tocar(grupoVenceu ? 'vitoria' : 'derrota'); }, []); // eslint-disable-line

  let emoji: string;
  let titulo: string;
  if (grupoVenceu) [emoji, titulo] = ['🎉', 'O grupo venceu!'];
  else if (impostorAcertou) [emoji, titulo] = ['😎', `${acusado} adivinhou a palavra!`];
  else if (acusado) [emoji, titulo] = ['😱', `${acusado} era inocente!`];
  else [emoji, titulo] = ['🕵️', `${plural ? 'Os impostores escaparam' : 'O impostor escapou'}!`];

  return (
    <div className="tela">
      {grupoVenceu && <Confete />}
      <div style={{ textAlign: 'center' }}>
        <div className="emoji-grande aparecer">{emoji}</div>
        <h1 className="aparecer" style={{ animationDelay: '.1s' }}>{titulo}</h1>
      </div>

      <div className="papel aparecer" style={{ animationDelay: '.25s' }}>
        <p className="sutil">A palavra era</p>
        <p className="gigante">{partida.palavra.palavra}</p>
        <p className="sutil">{plural ? 'Impostores' : 'Impostor'}: <strong>{partida.impostores.join(', ')}</strong></p>
      </div>

      {Object.keys(ganhos).length > 0 && (
        <p className="aviso" style={{ textAlign: 'center' }}>
          Pontos nesta partida: {Object.entries(ganhos).map(([n, p]) => `${n} +${p}`).join(' · ')}
        </p>
      )}

      <h2>🏆 Placar</h2>
      <PlacarLista jogadores={partida.jogadores} placar={placar} />

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="branco" onClick={aoVerPlacar}>📊 Ver histórico e destaques</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Mudar configurações</Botao>
      </div>
    </div>
  );
}
