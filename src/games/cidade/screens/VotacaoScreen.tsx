import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar, { AvatarDesenho } from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { NINGUEM_SAI } from '../logic';
import type { Partida } from '../types';

type Props = {
  partida: Partida;
  secreta: boolean;
  aoTerminar: (votos: Record<string, string>) => void;
};

/** Um botão de candidato (pessoa ou "ninguém sai"). */
function Candidato({ nome, ativo, aoEscolher }: { nome: string; ativo: boolean; aoEscolher: () => void }) {
  const ninguem = nome === NINGUEM_SAI;
  return (
    <button className={`opcao ${ativo ? 'ativa' : ''}`} onClick={aoEscolher} style={ninguem ? { gridColumn: '1 / -1', flexDirection: 'row', justifyContent: 'center' } : undefined}>
      {ninguem ? <AvatarDesenho emoji="🙅" cor="#3a3a6a" tamanho={36} /> : <Avatar nome={nome} tamanho={44} />}
      <span>{ninguem ? 'Ninguém sai hoje' : nome}</span>
    </button>
  );
}

// Votação do dia: aberta (um voto só, combinado por todos) ou secreta (passando o celular).
export default function VotacaoScreen({ partida, secreta, aoTerminar }: Props) {
  const [indice, setIndice] = useState(0);
  const [votando, setVotando] = useState(!secreta);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [votos, setVotos] = useState<Record<string, string>>({});
  const eleitores = partida.vivos;
  const eleitor = eleitores[indice];

  useEffect(() => { if (secreta && !votando) vibrar('passar'); }, [indice, votando, secreta]);

  function confirmar() {
    if (!escolhido) return;
    tocar('voto');
    vibrar('confirmar');
    if (!secreta) return aoTerminar({ cidade: escolhido });
    const novos = { ...votos, [eleitor]: escolhido };
    setVotos(novos);
    setEscolhido(null);
    setVotando(false);
    if (indice === eleitores.length - 1) aoTerminar(novos);
    else setIndice(indice + 1);
  }

  if (secreta && !votando) {
    return (
      <div className="tela tela-centro" key={`passar-${eleitor}`}>
        <p className="sutil">🗳️ Votação secreta · voto {indice + 1} de {eleitores.length}</p>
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

  const candidatos = secreta ? eleitores.filter((n) => n !== eleitor) : eleitores;
  return (
    <div className="tela" data-segredo={secreta || undefined}>
      <h2 style={{ textAlign: 'center' }}>{secreta ? `${eleitor}, quem deve sair da cidade?` : '🗳️ Quem sai da cidade?'}</h2>
      {!secreta && (
        <p className="cartao" style={{ textAlign: 'center' }}>
          Contem até 3 e <strong>todos apontam juntos</strong> para quem querem tirar. Marquem aqui o mais apontado.
        </p>
      )}
      <div className="grade-jogadores">
        {candidatos.map((n) => <Candidato key={n} nome={n} ativo={escolhido === n} aoEscolher={() => { setEscolhido(n); vibrar('leve'); }} />)}
        <Candidato nome={NINGUEM_SAI} ativo={escolhido === NINGUEM_SAI} aoEscolher={() => { setEscolhido(NINGUEM_SAI); vibrar('leve'); }} />
      </div>
      <Botao cor="verde" className="empurra" disabled={!escolhido} onClick={confirmar} data-sem-som>
        ✅ {secreta ? 'Confirmar voto' : 'Confirmar'}
      </Botao>
    </div>
  );
}
