import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar, { NomeComAvatar } from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { alvosPossiveis, ehLobisomem, lobisomensVivos, PAPEIS, pessoasNaNoite } from '../logic';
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
// IMPORTANTE: todos os papéis passam pelos MESMOS passos, com o mesmo som, as mesmas cores
// e o mesmo desenho de tela (papel + um quadro + escolha; depois a tela de "sua escolha").
// Assim ninguém descobre o papel de alguém olhando de longe ou contando os toques.
type PropsAcao = { partida: Partida; quem: string; acoes: AcoesNoite; aoConcluir: (a: AcoesNoite) => void };

function Acao({ partida, quem, acoes, aoConcluir }: PropsAcao) {
  const papel = partida.papeis[quem];
  const info = PAPEIS[papel];
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [confirmado, setConfirmado] = useState(false);
  const alvos = alvosPossiveis(partida, quem);
  const parceiros = papel === 'lobisomem' ? lobisomensVivos(partida).filter((n) => n !== quem) : [];

  const pergunta = {
    lobisomem: 'Quem a matilha vai atacar esta noite?',
    vidente: 'De quem você quer descobrir o segredo?',
    anjo: 'Quem você vai proteger esta noite?',
    aldeia: 'Antes de dormir: de quem você desconfia?',
  }[papel];

  // Primeiro toque em "Confirmar": mostra a tela de resultado (igual para todos os papéis)
  function confirmar() {
    if (!escolhido) return;
    vibrar('confirmar');
    tocar('revelar');
    setConfirmado(true);
  }

  // Segundo toque ("Entendi"): registra a escolha e passa o celular
  function passar() {
    if (!escolhido) return;
    aoConcluir({
      ataques: papel === 'lobisomem' ? { ...acoes.ataques, [quem]: escolhido } : acoes.ataques,
      protegido: papel === 'anjo' ? escolhido : acoes.protegido,
      visao: papel === 'vidente' ? escolhido : acoes.visao,
      suspeitas: papel === 'aldeia' ? { ...acoes.suspeitas, [quem]: escolhido } : acoes.suspeitas,
    });
  }

  if (confirmado && escolhido) {
    const lobo = ehLobisomem(partida, escolhido);
    const resultado = {
      lobisomem: { titulo: '🐺 Sua escolha', selo: '🐺 Alvo da matilha', texto: 'Se a matilha escolher pessoas diferentes, a sorte decide entre as mais escolhidas.' },
      vidente: { titulo: '🔮 Sua visão', selo: lobo ? '🐺 É LOBISOMEM!' : '🙂 Não é lobisomem', texto: 'Guarde isso com você… e use bem durante o dia!' },
      anjo: { titulo: '😇 Sua escolha', selo: '😇 Protegido esta noite', texto: 'Se os lobisomens atacarem essa pessoa, ela se salva.' },
      aldeia: { titulo: '🏡 Sua escolha', selo: '🤔 Sua desconfiança', texto: 'Se muita gente desconfiar da mesma pessoa, a cidade vai saber de manhã.' },
    }[papel];
    return (
      <div className="tela tela-centro" data-segredo>
        <p className="sutil">{resultado.titulo}</p>
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <Avatar nome={escolhido} tamanho={96} />
          <p className="gigante">{escolhido}</p>
          <p className="selo-visao">{resultado.selo}</p>
        </div>
        <p className="sutil">{resultado.texto}</p>
        <Botao cor="verde" className="empurra" onClick={passar}>Entendi, passar o celular ➜</Botao>
      </div>
    );
  }

  // Um quadro de informação para cada papel (todos têm um, para as telas ficarem parecidas)
  const quadro = {
    lobisomem: parceiros.length > 0 ? (
      <>
        <p style={{ fontWeight: 800, marginBottom: 6 }}>🐺 {parceiros.length > 1 ? 'Seus parceiros de matilha (não dá para atacá-los):' : 'Seu parceiro de matilha (não dá para atacar):'}</p>
        <div className="parceiros" style={{ justifyContent: 'flex-start' }}>
          {parceiros.map((n) => (
            <span key={n} style={{ display: 'inline-flex', flexDirection: 'column', gap: 2 }}>
              <NomeComAvatar nome={n} tamanho={30} />
              {acoes.ataques[n] && <small className="sutil">escolheu {acoes.ataques[n]}</small>}
            </span>
          ))}
        </div>
      </>
    ) : (
      <p>🐺 Sem parceiros: a caçada é toda sua. Disfarce bem durante o dia!</p>
    ),
    vidente: partida.visoes.length > 0 ? (
      <>
        <p style={{ fontWeight: 800, marginBottom: 6 }}>🔮 O que você já viu</p>
        {partida.visoes.map((v) => (
          <p key={`${v.dia}-${v.alvo}`}>Noite {v.dia}: <strong>{v.alvo}</strong> {v.ehLobisomem ? 'é 🐺 lobisomem' : 'não é lobisomem'}</p>
        ))}
      </>
    ) : (
      <p>🔮 Toda noite você descobre se uma pessoa é lobisomem. Use isso com cuidado!</p>
    ),
    anjo: <p>😇 {partida.ultimoProtegido && partida.vivos.includes(partida.ultimoProtegido) ? <>Ontem você protegeu <strong>{partida.ultimoProtegido}</strong>: hoje precisa ser outra pessoa.</> : 'Proteja alguém do ataque dos lobisomens.'}</p>,
    aldeia: <p>🏡 Você não tem poder à noite, mas seu voto de dia faz toda a diferença.</p>,
  }[papel];

  return (
    <div className="tela" data-segredo>
      <div className="cartao papel-cidade">
        <span className="papel-icone">{info.icone}</span>
        <div>
          <p className="sutil">{quem}, seu papel é</p>
          <p className="papel-nome">{info.nome}</p>
        </div>
      </div>

      <div className="cartao">{quadro}</div>

      <p style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.15rem' }}>{pergunta}</p>
      <div className="grade-jogadores">
        {pessoasNaNoite(partida, quem).map((n) => {
          const bloqueado = !alvos.includes(n); // parceiro de matilha, ou protegido na noite anterior
          return (
            <button
              key={n}
              className={`opcao ${escolhido === n ? 'ativa' : ''}`}
              disabled={bloqueado}
              style={bloqueado ? { opacity: 0.45 } : undefined}
              onClick={() => { setEscolhido(n); vibrar('leve'); }}
            >
              <Avatar nome={n} tamanho={44} />
              <span>{n}</span>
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
