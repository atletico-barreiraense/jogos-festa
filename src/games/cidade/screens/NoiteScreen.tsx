import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar, { NomeComAvatar } from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { alvosPossiveis, ehLobisomem, lobisomensVivos, PAPEIS } from '../logic';
import type { AcoesNoite, Partida } from '../types';

type Props = {
  partida: Partida;
  aoTerminar: (acoes: AcoesNoite) => void;
};

const SEM_ACOES: AcoesNoite = { ataques: {}, protegido: null, visao: null, suspeitas: {} };

// A noite: o celular passa por todos que ainda estão na cidade; cada um faz sua escolha escondido.
export default function NoiteScreen({ partida, aoTerminar }: Props) {
  const [indice, setIndice] = useState(0);
  const [vendo, setVendo] = useState(false);
  const [acoes, setAcoes] = useState<AcoesNoite>(SEM_ACOES);
  const ordem = partida.vivos;
  const quem = ordem[indice];

  useEffect(() => { if (!vendo) vibrar('passar'); }, [indice, vendo]);

  function concluir(novas: AcoesNoite) {
    setAcoes(novas);
    setVendo(false);
    if (indice === ordem.length - 1) aoTerminar(novas);
    else setIndice(indice + 1);
  }

  if (!vendo) {
    return (
      <div className="tela tela-centro" key={`passar-${quem}`}>
        <p className="sutil">🌙 Noite {partida.dia} · {indice + 1} de {ordem.length}</p>
        {indice === 0 && <p className="cartao">A cidade dorme… O celular vai passar por todo mundo. Cada um faz sua escolha <strong>escondido</strong>.</p>}
        <p style={{ fontSize: '1.3rem' }}>📱 Passe o celular para</p>
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <Avatar nome={quem} tamanho={88} />
          <p className="gigante">{quem}</p>
        </div>
        <p className="sutil">Os outros: nada de espiar! 🙈</p>
        <Botao className="empurra" onClick={() => { tocar('revelar'); setVendo(true); }}>Sou {quem}, ver meu papel</Botao>
      </div>
    );
  }

  return <Acao key={quem} partida={partida} quem={quem} acoes={acoes} aoConcluir={concluir} />;
}

// ---------- A vez de uma pessoa: vê o papel e faz a escolha ----------
type PropsAcao = { partida: Partida; quem: string; acoes: AcoesNoite; aoConcluir: (a: AcoesNoite) => void };

function Acao({ partida, quem, acoes, aoConcluir }: PropsAcao) {
  const papel = partida.papeis[quem];
  const info = PAPEIS[papel];
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [visao, setVisao] = useState<boolean | null>(null); // resultado da vidente, depois de confirmar
  const alvos = alvosPossiveis(partida, quem);
  const parceiros = papel === 'lobisomem' ? lobisomensVivos(partida).filter((n) => n !== quem) : [];

  const pergunta = {
    lobisomem: 'Quem a matilha vai atacar esta noite?',
    vidente: 'De quem você quer descobrir o segredo?',
    anjo: 'Quem você vai proteger esta noite?',
    aldeia: 'Boa noite! Antes de dormir: de quem você desconfia?',
  }[papel];

  function confirmar() {
    if (!escolhido) return;
    vibrar('confirmar');
    if (papel === 'vidente' && visao === null) {
      tocar('suspense');
      setVisao(ehLobisomem(partida, escolhido));
      return;
    }
    const novas: AcoesNoite = {
      ataques: papel === 'lobisomem' ? { ...acoes.ataques, [quem]: escolhido } : acoes.ataques,
      protegido: papel === 'anjo' ? escolhido : acoes.protegido,
      visao: papel === 'vidente' ? escolhido : acoes.visao,
      suspeitas: papel === 'aldeia' ? { ...acoes.suspeitas, [quem]: escolhido } : acoes.suspeitas,
    };
    aoConcluir(novas);
  }

  // A vidente vê o resultado antes de passar o celular
  if (visao !== null && escolhido) {
    return (
      <div className="tela tela-centro" data-segredo>
        <p className="sutil">🔮 Sua visão</p>
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <Avatar nome={escolhido} tamanho={96} />
          <p className="gigante">{escolhido}</p>
          <p className={`selo-visao ${visao ? 'lobo' : ''}`}>{visao ? '🐺 É LOBISOMEM!' : '🙂 Não é lobisomem'}</p>
        </div>
        <p className="sutil">Guarde isso com você… e use bem durante o dia!</p>
        <Botao cor="verde" className="empurra" onClick={confirmar}>Entendi, passar o celular ➜</Botao>
      </div>
    );
  }

  return (
    <div className="tela" data-segredo>
      <div className={`cartao papel-cidade papel-${papel}`}>
        <span className="papel-icone">{info.icone}</span>
        <div>
          <p className="sutil">{quem}, seu papel é</p>
          <p className="papel-nome">{info.nome}</p>
        </div>
      </div>

      {parceiros.length > 0 && (
        <div className="cartao">
          <p style={{ fontWeight: 800, marginBottom: 6 }}>🐺 {parceiros.length > 1 ? 'Seus parceiros de matilha:' : 'Seu parceiro de matilha:'}</p>
          <div className="parceiros" style={{ justifyContent: 'flex-start' }}>
            {parceiros.map((n) => (
              <span key={n} style={{ display: 'inline-flex', flexDirection: 'column', gap: 2 }}>
                <NomeComAvatar nome={n} tamanho={30} />
                {acoes.ataques[n] && <small className="sutil">escolheu {acoes.ataques[n]}</small>}
              </span>
            ))}
          </div>
        </div>
      )}

      {papel === 'vidente' && partida.visoes.length > 0 && (
        <div className="cartao">
          <p style={{ fontWeight: 800, marginBottom: 6 }}>🔮 O que você já viu</p>
          {partida.visoes.map((v) => (
            <p key={`${v.dia}-${v.alvo}`}>Noite {v.dia}: <strong>{v.alvo}</strong> {v.ehLobisomem ? 'é 🐺 lobisomem' : 'não é lobisomem'}</p>
          ))}
        </div>
      )}

      <p style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.15rem' }}>{pergunta}</p>
      <div className="grade-jogadores">
        {alvos.map((n) => {
          const bloqueado = papel === 'anjo' && n === partida.ultimoProtegido;
          return (
            <button
              key={n}
              className={`opcao ${escolhido === n ? 'ativa' : ''}`}
              disabled={bloqueado}
              style={bloqueado ? { opacity: 0.45 } : undefined}
              onClick={() => { setEscolhido(n); vibrar('leve'); }}
            >
              <Avatar nome={n} tamanho={44} />
              <span>{n === quem ? `${n} (você)` : n}</span>
              {bloqueado && <small className="sutil">protegido ontem</small>}
            </button>
          );
        })}
      </div>

      <Botao cor="verde" className="empurra" disabled={!escolhido} onClick={confirmar} data-sem-som>
        ✅ Confirmar
      </Botao>
    </div>
  );
}
