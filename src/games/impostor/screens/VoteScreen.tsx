import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import type { Votos } from '../types';
import { AvatarCandidato, nomeCandidato } from './Candidato';
import { NINGUEM } from '../logic';

type Props = {
  eleitores: string[];     // quem vota (todos)
  candidatos: string[];    // em quem dá para votar (todos, ou só os empatados)
  desempate: boolean;
  aoTerminar: (votos: Votos) => void;
};

// Votação secreta: o celular passa de mão em mão e cada um escolhe um suspeito.
export default function VoteScreen({ eleitores, candidatos, desempate, aoTerminar }: Props) {
  const [indice, setIndice] = useState(0);
  const [votando, setVotando] = useState(false);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [votos, setVotos] = useState<Votos>({});

  const eleitor = eleitores[indice];

  // "Passe o celular" a cada novo eleitor
  useEffect(() => { if (!votando) vibrar('passar'); }, [indice, votando]);

  function confirmar() {
    if (!escolhido) return;
    tocar('voto');
    vibrar('confirmar');
    const novos = { ...votos, [eleitor]: escolhido };
    setVotos(novos);
    setEscolhido(null);
    setVotando(false);
    if (indice === eleitores.length - 1) aoTerminar(novos);
    else setIndice(indice + 1);
  }

  if (!votando) {
    return (
      <div className="tela tela-centro" key={eleitor}>
        <p className="sutil">{desempate ? '⚖️ Desempate · ' : '🗳️ Votação · '}voto {indice + 1} de {eleitores.length}</p>
        <p style={{ fontSize: '1.3rem' }}>📱 Passe o celular para</p>
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <Avatar nome={eleitor} tamanho={88} />
          <p className="gigante">{eleitor}</p>
        </div>
        <p className="sutil">O voto é secreto! 🤐</p>
        <Botao className="empurra" onClick={() => setVotando(true)}>Sou {eleitor}, votar</Botao>
      </div>
    );
  }

  // Ninguém vota em si mesmo.
  const opcoes = candidatos.filter((c) => c !== eleitor);
  // data-segredo: a animação de saída não mostra o voto para quem pega o celular depois
  return (
    <div className="tela" data-segredo>
      <h2 style={{ textAlign: 'center' }}>{eleitor}, quem é o impostor?</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {opcoes.map((nome) => (
          <button
            key={nome}
            className={`opcao ${escolhido === nome ? 'ativa' : ''}`}
            style={{
              fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
              ...(nome === NINGUEM ? { marginTop: 8, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,.6)' } : {}),
            }}
            onClick={() => { setEscolhido(nome); vibrar('leve'); }}
          >
            <AvatarCandidato nome={nome} tamanho={40} />
            <span style={{ flex: 1 }}>{nomeCandidato(nome)}</span>
            {escolhido === nome && <span>👈</span>}
          </button>
        ))}
      </div>
      <Botao cor="verde" className="empurra" disabled={!escolhido} onClick={confirmar} data-sem-som>
        ✅ Confirmar voto
      </Botao>
    </div>
  );
}
