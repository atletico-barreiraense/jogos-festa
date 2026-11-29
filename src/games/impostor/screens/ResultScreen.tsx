import { useState } from 'react';
import Botao from '../../../components/Botao';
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
};

// Revelação em etapas: quem foi acusado -> última chance do impostor -> palavra e placar.
export default function ResultScreen({ partida, resultado, decisao, placar, aoDecidir, aoJogarDeNovo, aoSair }: Props) {
  const [revelado, setRevelado] = useState(false);
  const { acusado, votos } = resultado;
  const acusadoEhImpostor = acusado !== null && partida.impostores.includes(acusado);
  const contagem = contarVotos(votos);

  // Etapa 1: mostrar os votos e o acusado, com suspense.
  if (!revelado) {
    const ordenados = Object.entries(contagem).sort((a, b) => b[1] - a[1]);
    return (
      <div className="tela tela-centro">
        <h1>🗳️ Votos</h1>
        <ul className="lista">
          {ordenados.map(([nome, qtd]) => (
            <li key={nome}><span className="nome">{nome}</span><span className="pontos">{'✋'.repeat(qtd)} {qtd}</span></li>
          ))}
        </ul>
        {acusado ? (
          <p style={{ fontSize: '1.3rem' }}>O grupo acusou <strong>{acusado}</strong>!</p>
        ) : (
          <p style={{ fontSize: '1.3rem' }}>Empatou de novo! Ninguém foi acusado.</p>
        )}
        <Botao className="empurra" onClick={() => {
          setRevelado(true);
          // Se não pegaram um impostor, não há "última chance": já dá para pontuar.
          if (!acusadoEhImpostor) aoDecidir(false);
        }}>
          🥁 Revelar
        </Botao>
      </div>
    );
  }

  // Etapa 2: impostor pego tenta adivinhar a palavra.
  if (acusadoEhImpostor && decisao === null) {
    return (
      <div className="tela tela-centro">
        <div className="emoji-grande">🎯</div>
        <h1>Pegaram o impostor: {acusado}!</h1>
        <div className="cartao">
          <p style={{ fontSize: '1.2rem' }}><strong>Última chance:</strong> {acusado}, diga em voz alta qual você acha que é a palavra secreta.</p>
        </div>
        <p>O grupo decide: acertou?</p>
        <div className="linha-botoes empurra">
          <Botao cor="verde" onClick={() => aoDecidir(true)}>✅ Acertou</Botao>
          <Botao cor="vermelho" onClick={() => aoDecidir(false)}>❌ Errou</Botao>
        </div>
      </div>
    );
  }

  // Etapa 3: resultado final.
  const impostorAcertou = decisao?.impostorAcertou ?? false;
  const ganhos = decisao?.ganhos ?? {};
  const grupoVenceu = acusadoEhImpostor && !impostorAcertou;
  const plural = partida.impostores.length > 1;

  let titulo: string;
  if (grupoVenceu) titulo = '🎉 O grupo venceu!';
  else if (impostorAcertou) titulo = `😎 ${acusado} adivinhou a palavra!`;
  else if (acusado) titulo = `😱 ${acusado} era inocente!`;
  else titulo = `🕵️ ${plural ? 'Os impostores escaparam' : 'O impostor escapou'}!`;

  return (
    <div className="tela">
      <h1>{titulo}</h1>
      <div className="papel">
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
        <Botao cor="fantasma" onClick={aoSair}>🏠 Menu</Botao>
      </div>
    </div>
  );
}
