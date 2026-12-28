import { useEffect, useState, type ReactNode } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import Avatar, { NomeComAvatar } from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { alvosPossiveis, ehLobisomem, lobisomensVivos, ordemDaNoite, PAPEIS, parDe, pessoasNaNoite, SEM_ACOES } from '../logic';
import type { AcoesNoite, Papel, Partida, Visao } from '../types';

type Props = {
  partida: Partida;
  fantasmas: boolean; // quem saiu também joga à noite
  aoTerminar: (acoes: AcoesNoite) => void;
};

// A noite: o celular passa por todos que ainda estão na cidade (e pelos fantasmas); cada um faz sua escolha escondido.
export default function NoiteScreen({ partida, fantasmas, aoTerminar }: Props) {
  const [indice, setIndice] = useState(0);
  const [vendo, setVendo] = useState(false);
  const [acoes, setAcoes] = useState<AcoesNoite>(SEM_ACOES);
  const ordem = ordemDaNoite(partida, fantasmas);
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
      <PassarCelular
        key={`passar-${quem}`}
        nome={quem}
        contexto={`🌙 Noite ${partida.dia} · ${indice + 1} de ${ordem.length}`}
        antes={indice === 0 ? <p className="cartao">A cidade dorme… O celular vai passar por todo mundo. Cada um faz sua escolha <strong>escondido</strong>.</p> : undefined}
        textoBotao={`Sou ${quem}, ver meu papel`}
        titulo={partida.vivos.includes(quem) ? undefined : '👻 Passe o celular para o fantasma de'}
        aoConfirmar={() => { tocar('revelar'); setVendo(true); }}
      />
    );
  }

  return <Acao key={quem} partida={partida} quem={quem} acoes={acoes} aoConcluir={concluir} />;
}

// ---------- A vez de uma pessoa: vê o papel e faz a escolha ----------
// IMPORTANTE: todos os papéis passam pelos MESMOS passos, com o mesmo som, as mesmas cores
// e o mesmo desenho de tela (papel + um quadro + escolha; depois a tela de "sua escolha").
// Assim ninguém descobre o papel de alguém olhando de longe ou contando os toques.
type PropsAcao = { partida: Partida; quem: string; acoes: AcoesNoite; aoConcluir: (a: AcoesNoite) => void };

/** O que muda de um papel para o outro: os textos e onde a escolha é anotada. */
type Vez = {
  icone: string;
  nome: string;
  pergunta: string;
  quadro: ReactNode;
  resultado: (escolhido: string) => { titulo: string; selo: string; texto: string };
  anotar: (escolhido: string) => Partial<AcoesNoite>;
};

const quemEh = (lobo: boolean) => (lobo ? '🐺 É LOBISOMEM!' : '🙂 Não é lobisomem');

/** O que Vidente e Cúmplice já descobriram. */
function Descobertas({ titulo, lista, vazio }: { titulo: string; lista: Visao[]; vazio: string }) {
  if (lista.length === 0) return <p>{vazio}</p>;
  return (
    <>
      <p style={{ fontWeight: 800, marginBottom: 6 }}>{titulo}</p>
      {lista.map((v) => (
        <p key={`${v.dia}-${v.alvo}`}>Noite {v.dia}: <strong>{v.alvo}</strong> {v.ehLobisomem ? 'é 🐺 lobisomem' : 'não é lobisomem'}</p>
      ))}
    </>
  );
}

function vezDe(partida: Partida, quem: string, acoes: AcoesNoite): Vez {
  // 👻 Quem já saiu da cidade
  if (!partida.vivos.includes(quem)) {
    return {
      icone: '👻',
      nome: 'Fantasma',
      pergunta: 'Que nome você quer sussurrar para a cidade?',
      quadro: <p>👻 De manhã, a cidade ouve <strong>dois nomes</strong>: um vem dos fantasmas, o outro é sorteado. Ajude… ou confunda!</p>,
      resultado: () => ({ titulo: '👻 Seu sussurro', selo: '👻 Nome sussurrado', texto: 'Se os fantasmas escolherem pessoas diferentes, vale o nome mais escolhido.' }),
      anotar: (n) => ({ sussurros: { ...acoes.sussurros, [quem]: n } }),
    };
  }

  const papel = partida.papeis[quem];
  const { icone, nome } = PAPEIS[papel];
  const desconfia = (quadro: ReactNode): Vez => ({
    icone,
    nome,
    pergunta: 'Antes de dormir: de quem você desconfia?',
    quadro,
    resultado: () => ({ titulo: `${icone} Sua escolha`, selo: '🤔 Sua desconfiança', texto: 'Se muita gente desconfiar da mesma pessoa, a cidade vai saber de manhã.' }),
    anotar: (n) => ({ suspeitas: { ...acoes.suspeitas, [quem]: n } }),
  });

  const vezes: Record<Papel, () => Vez> = {
    lobisomem: () => {
      const parceiros = lobisomensVivos(partida).filter((n) => n !== quem);
      return {
        icone,
        nome,
        pergunta: 'Quem a matilha vai atacar esta noite?',
        quadro: parceiros.length > 0 ? (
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
        resultado: () => ({ titulo: '🐺 Sua escolha', selo: '🐺 Alvo da matilha', texto: 'Se a matilha escolher pessoas diferentes, a sorte decide entre as mais escolhidas.' }),
        anotar: (n) => ({ ataques: { ...acoes.ataques, [quem]: n } }),
      };
    },
    vidente: () => ({
      icone,
      nome,
      pergunta: 'De quem você quer descobrir o segredo?',
      quadro: <Descobertas titulo="🔮 O que você já viu" lista={partida.visoes} vazio="🔮 Toda noite você descobre se uma pessoa é lobisomem. Use isso com cuidado!" />,
      resultado: (n) => ({ titulo: '🔮 Sua visão', selo: quemEh(ehLobisomem(partida, n)), texto: 'Guarde isso com você… e use bem durante o dia!' }),
      anotar: (n) => ({ visao: n }),
    }),
    anjo: () => ({
      icone,
      nome,
      pergunta: 'Quem você vai proteger esta noite?',
      quadro: <p>😇 {partida.ultimoProtegido && partida.vivos.includes(partida.ultimoProtegido) ? <>Ontem você protegeu <strong>{partida.ultimoProtegido}</strong>: hoje precisa ser outra pessoa.</> : 'Proteja alguém do ataque dos lobisomens.'}</p>,
      resultado: () => ({ titulo: '😇 Sua escolha', selo: '😇 Protegido esta noite', texto: 'Se os lobisomens atacarem essa pessoa, ela se salva.' }),
      anotar: (n) => ({ protegido: n }),
    }),
    pavio: () => ({
      icone,
      nome,
      pergunta: 'Se você sair da cidade, quem vai junto?',
      quadro: <p>🧨 Se você sair esta noite ou na votação de amanhã, leva junto quem marcar. Mire em quem parece lobisomem!</p>,
      resultado: () => ({ titulo: '🧨 Sua escolha', selo: '🧨 Na sua mira', texto: 'Vale até a votação de amanhã. Na próxima noite você marca de novo.' }),
      anotar: (n) => ({ marca: n }),
    }),
    cupido: () => (partida.par
      ? desconfia(<p>💘 Sua flecha já foi lançada. Agora, ajude a cidade a achar os lobisomens.</p>)
      : {
        icone,
        nome,
        pergunta: 'Com quem você vai formar par?',
        quadro: <p>💘 A partir de amanhã, se um dos dois sair da cidade, o outro vai junto. Escolha bem: é só uma vez!</p>,
        resultado: () => ({ titulo: '💘 Sua escolha', selo: '💘 Agora vocês são um par', texto: 'Essa pessoa vai ficar sabendo na próxima noite. Protejam-se!' }),
        anotar: (n) => ({ par: [quem, n] as [string, string] }),
      }),
    cumplice: () => ({
      icone,
      nome,
      pergunta: 'Quem você acha que é da matilha?',
      quadro: <Descobertas titulo="🎭 Sua busca pela matilha" lista={partida.buscas} vazio="🎭 Você vence com os lobisomens, mas não sabe quem são. Toda noite, procure um. De dia, atrapalhe a cidade!" />,
      resultado: (n) => ({ titulo: '🎭 Sua busca', selo: quemEh(ehLobisomem(partida, n)), texto: 'Guarde isso com você… e defenda a matilha sem dar na cara!' }),
      anotar: (n) => ({ busca: n }),
    }),
    coringa: () => desconfia(<p>🃏 Você joga por conta própria: vence se a cidade <strong>votar para tirar você</strong>. Pareça suspeito, mas não demais!</p>),
    aldeia: () => desconfia(<p>🏡 Você não tem poder à noite, mas seu voto de dia faz toda a diferença.</p>),
  };
  const vez = vezes[papel]();

  // 💘 Quem está num par vê isso no quadro (o Cupido escolhe na 1ª noite; a outra pessoa descobre na 2ª)
  const par = parDe(partida, quem);
  if (par && partida.vivos.includes(par)) {
    vez.quadro = <>{vez.quadro}<p style={{ marginTop: 8 }}>💘 Você e <strong>{par}</strong> são um par: se um sair, o outro vai junto.</p></>;
  }
  return vez;
}

function Acao({ partida, quem, acoes, aoConcluir }: PropsAcao) {
  const vez = vezDe(partida, quem, acoes);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [confirmado, setConfirmado] = useState(false);
  const alvos = alvosPossiveis(partida, quem);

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
    aoConcluir({ ...acoes, ...vez.anotar(escolhido) });
  }

  if (confirmado && escolhido) {
    const resultado = vez.resultado(escolhido);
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

  return (
    <div className="tela" data-segredo>
      <div className="cartao papel-cidade">
        <span className="papel-icone">{vez.icone}</span>
        <div>
          <p className="sutil">{quem}, seu papel é</p>
          <p className="papel-nome">{vez.nome}</p>
        </div>
      </div>

      <div className="cartao">{vez.quadro}</div>

      <p style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.15rem' }}>{vez.pergunta}</p>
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
