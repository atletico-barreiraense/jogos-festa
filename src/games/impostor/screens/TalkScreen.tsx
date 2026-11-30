import { useState } from 'react';
import Botao from '../../../components/Botao';
import Timer from '../../../components/Timer';
import Avatar from '../../../components/Avatar';

type Props = {
  ordemFala: string[];
  tempoFala: number;   // 0 = sem cronômetro
  pausado: boolean;    // menu de pausa aberto?
  aoVotar: () => void;
};

// Rodadas de falas: cada um, na sua vez, diz algo sobre a palavra secreta.
export default function TalkScreen({ ordemFala, tempoFala, pausado, aoVotar }: Props) {
  const [rodada, setRodada] = useState(1);
  const [vez, setVez] = useState(0);
  const fimDaRodada = vez >= ordemFala.length;

  if (fimDaRodada) {
    return (
      <div className="tela tela-centro" key="fim">
        <div className="emoji-grande balancar">🤔</div>
        <h1>Fim da rodada {rodada}!</h1>
        <p>Já dá para desconfiar de alguém?</p>
        <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Botao cor="verde" onClick={aoVotar}>🗳️ Ir para a votação</Botao>
          <Botao onClick={() => { setRodada(rodada + 1); setVez(0); }}>🔁 Mais uma rodada</Botao>
        </div>
      </div>
    );
  }

  const quemFala = ordemFala[vez];
  return (
    <div className="tela tela-centro" key={`${rodada}-${vez}`}>
      <p className="sutil">Rodada {rodada} · vez {vez + 1} de {ordemFala.length}</p>
      <p className="cartao">Diga <strong>uma palavra ou frase curta</strong> sobre a palavra secreta, sem entregar demais!</p>
      <p style={{ fontSize: '1.3rem', marginTop: 16 }}>Agora é a vez de</p>
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Avatar nome={quemFala} tamanho={88} />
        <p className="gigante">🎤 {quemFala}</p>
      </div>

      {tempoFala > 0 && <Timer key={`${rodada}-${vez}`} segundos={tempoFala} pausadoDeFora={pausado} />}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={() => setVez(vez + 1)}>
          {vez === ordemFala.length - 1 ? 'Terminar rodada ✔' : `Próximo: ${ordemFala[vez + 1]} ▶`}
        </Botao>
        <Botao cor="fantasma" onClick={aoVotar}>🗳️ Pular para a votação</Botao>
      </div>
    </div>
  );
}
