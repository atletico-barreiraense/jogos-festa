// ============================================================
// 🎉 Modo festa: escolher as brincadeiras -> jogar uma -> "quem ganhou?" -> … -> pódio da noite.
// A brincadeira em si é aberta pelo App (onFestaJogar); quando ela fecha, voltamos para "quem ganhou?".
// ============================================================
import { useEffect, useRef, useState } from 'react';
import Topo from '../components/Topo';
import Botao from '../components/Botao';
import Avatar from '../components/Avatar';
import Confete from '../components/Confete';
import Confirmar from '../components/Confirmar';
import { partidaGuardada } from '../components/AbrirJogo';
import { JOGOS } from '../games/registry';
import type { FichaDoJogo } from '../games/tipos';
import {
  alternarColocacao, alternarJogo, guardarNoite, jogosDaFesta, jogosJogados, JOGOS_SORTEADOS, MAX_JOGOS_FESTA, MIN_JOGOS_FESTA, noPlacarDaNoite,
  PONTOS_COLOCACAO, rankingDaNoite, registrarResultado, sortearJogos, vencedoresDaNoite, type Festa, type Noite,
} from '../lib/festa';
import { useSalvo } from '../lib/useSalvo';
import { useVoltar } from '../lib/voltar';
import { tocar, vibrar } from '../lib/sons';

type Props = {
  festa: Festa;
  jogadores: string[];
  aoMudar: (f: Festa) => void;
  aoJogar: (jogo: FichaDoJogo) => void;
  aoSair: () => void;
  aoNovaFesta: () => void;
  aoPausar: () => void;      // vai ao início sem perder a festa
};

const jogo = (id: string) => JOGOS.find((j) => j.id === id)!;
const MEDALHAS = ['🥇', '🥈', '🥉'];
const nomes = (lista: string[]) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}` : lista[0]);

export default function FestaScreen({ festa, jogadores, aoMudar, aoJogar, aoSair, aoNovaFesta, aoPausar }: Props) {
  const [confirmarFim, setConfirmarFim] = useState(false);
  const [noites, setNoites] = useSalvo<Noite[]>('festa:noites', []);
  const guardada = useRef(false);
  const noPlacar = noPlacarDaNoite(jogadores, festa.pontos); // quem já foi embora continua no placar

  // A noite acabou: guarda uma vez só (para os Destaques)
  useEffect(() => {
    if (festa.fase !== 'fim' || guardada.current) return;
    guardada.current = true;
    setNoites(guardarNoite(noites, festa, noPlacar));
  }, [festa.fase]); // eslint-disable-line

  useVoltar(() => {
    if (confirmarFim) setConfirmarFim(false);
    else if (festa.fase === 'proxima' || festa.fase === 'resultado') setConfirmarFim(true);
    else aoSair();
  });

  const encerrar = () => { setConfirmarFim(false); aoMudar({ ...festa, fase: 'fim' }); };
  const janela = confirmarFim && (
    <Confirmar
      titulo="🏁 Encerrar a festa?"
      mensagem={Object.values(festa.pontos).some((p) => p > 0) ? 'O placar da noite fica como está agora.' : 'Ninguém pontuou ainda: a festa acaba sem vencedor.'}
      textoSim="Sim, encerrar"
      aoConfirmar={encerrar}
      aoCancelar={() => setConfirmarFim(false)}
    />
  );

  if (festa.fase === 'escolher') return <Escolher festa={festa} jogadores={jogadores} aoMudar={aoMudar} aoSair={aoSair} />;
  if (festa.fase === 'fim') return <Fim festa={festa} jogadores={noPlacar} aoNovaFesta={aoNovaFesta} aoSair={aoSair} />;
  if (festa.fase === 'resultado') {
    return <>
      <Resultado festa={festa} jogadores={jogadores} aoMudar={aoMudar} aoVoltarAoJogo={() => aoJogar(jogo(festa.jogos[festa.atual]))} />
      {janela}
    </>;
  }

  // Próxima brincadeira (ou voltando de uma)
  const proximo = jogo(festa.jogos[festa.atual]);
  const temPontos = Object.values(festa.pontos).some((p) => p > 0);
  const faltam = proximo.minJogadores - jogadores.length; // alguém pode ter saído do perfil no meio da festa
  return (
    <div className="tela">
      <Topo titulo="🎉 Modo festa" aoVoltar={() => setConfirmarFim(true)} />
      <p className="sutil" style={{ textAlign: 'center' }}>Brincadeira {festa.atual + 1} de {festa.jogos.length}</p>
      <div className="trilha-festa" aria-hidden>
        {festa.jogos.map((id, i) => (
          <span key={id} className={i < festa.atual ? 'feita' : i === festa.atual ? 'agora' : ''}>{jogo(id).icone}</span>
        ))}
      </div>
      <div className="cartao proxima-festa aparecer" style={{ ['--cor-jogo' as string]: proximo.cor }} key={proximo.id}>
        <span className="proxima-icone">{proximo.icone}</span>
        <strong>{proximo.nome}</strong>
        <small>{proximo.descricao}</small>
      </div>
      {faltam > 0 ? (
        <p className="aviso" style={{ textAlign: 'center' }}>⚠️ {faltam === 1 ? 'Falta 1 pessoa' : `Faltam ${faltam} pessoas`} para esta brincadeira. Pulem, ou chamem mais gente em Jogadores.</p>
      ) : festa.interrompida ? (
        <p className="aviso" style={{ textAlign: 'center' }}>
          O app fechou no meio desta brincadeira. {partidaGuardada(proximo.id)
            ? 'A partida e o placar da noite estão salvos: toquem em Jogar para continuar.'
            : 'O placar da noite está salvo: joguem de novo ou marquem quem ganhou.'}
        </p>
      ) : (
        <p className="sutil" style={{ textAlign: 'center' }}>Quando terminarem, saiam da brincadeira (←) para marcar quem ganhou.</p>
      )}
      {temPontos && <PlacarNoite festa={festa} jogadores={noPlacar} />}
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" disabled={faltam > 0} onClick={() => { vibrar('confirmar'); aoJogar(proximo); }}>▶️ Jogar {proximo.nome}</Botao>
        {festa.interrompida && <Botao cor="branco" onClick={() => aoMudar({ ...festa, fase: 'resultado', interrompida: false })}>🏆 Já terminamos essa</Botao>}
        <Botao cor="fantasma" onClick={() => aoMudar(registrarResultado(festa, null))}>⏭️ Pular esta brincadeira</Botao>
        <Botao cor="fantasma" onClick={aoPausar}>⏸️ Continuar depois</Botao>
        <Botao cor="fantasma" onClick={() => setConfirmarFim(true)}>🏁 Encerrar a festa</Botao>
      </div>
      {janela}
    </div>
  );
}

// ---------- 1. Escolher as brincadeiras da noite ----------
function Escolher({ festa, jogadores, aoMudar, aoSair }: { festa: Festa; jogadores: string[]; aoMudar: (f: Festa) => void; aoSair: () => void }) {
  const opcoes = jogosDaFesta(JOGOS, jogadores.length);
  const escolhidos = festa.jogos;
  const mudar = (jogos: string[]) => aoMudar({ ...festa, jogos });
  return (
    <div className="tela">
      <Topo titulo="🎉 Modo festa" aoVoltar={aoSair} />
      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🎉</div>
        <p>Várias brincadeiras em sequência e um <strong>placar da noite</strong>: 1º lugar ganha 3 pontos, 2º ganha 2 e 3º ganha 1.</p>
      </div>
      <section className="cartao">
        <span className="rotulo">Escolham de {MIN_JOGOS_FESTA} a {MAX_JOGOS_FESTA} brincadeiras ({escolhidos.length})</span>
        <div className="grade-festa">
          {opcoes.map((j) => {
            const ordem = escolhidos.indexOf(j.id);
            return (
              <button
                key={j.id}
                className={`opcao escolha-festa ${ordem >= 0 ? 'ativa' : ''}`}
                aria-pressed={ordem >= 0}
                aria-label={j.nome}
                disabled={ordem < 0 && escolhidos.length >= MAX_JOGOS_FESTA}
                onClick={() => { vibrar('leve'); mudar(alternarJogo(escolhidos, j.id)); }}
              >
                <span className="escolha-festa-icone">{j.icone}</span>
                <span>{j.nome}</span>
                {ordem >= 0 && <span className="ordem-festa">{ordem + 1}</span>}
              </button>
            );
          })}
        </div>
        <Botao cor="fantasma" style={{ marginTop: 12 }} onClick={() => { tocar('revelar'); mudar(sortearJogos(opcoes, Math.min(JOGOS_SORTEADOS, opcoes.length))); }}>
          🎲 Sortear {JOGOS_SORTEADOS}
        </Botao>
      </section>
      <div className="rodape-fixo">
        <Botao cor="verde" disabled={escolhidos.length < MIN_JOGOS_FESTA} onClick={() => aoMudar({ ...festa, jogos: escolhidos, fase: 'proxima' })}>
          🎉 Começar a festa
        </Botao>
      </div>
    </div>
  );
}

// ---------- 2. Quem ganhou a brincadeira? ----------
function Resultado({ festa, jogadores, aoMudar, aoVoltarAoJogo }: { festa: Festa; jogadores: string[]; aoMudar: (f: Festa) => void; aoVoltarAoJogo: () => void }) {
  const [podio, setPodio] = useState<string[]>([]);
  const atual = jogo(festa.jogos[festa.atual]);
  const confirmar = (p: string[] | null) => {
    tocar(p && p.length ? 'vitoria' : 'toque');
    vibrar('confirmar');
    aoMudar(registrarResultado(festa, p));
  };
  return (
    <div className="tela">
      <p className="sutil" style={{ textAlign: 'center' }}>{atual.icone} {atual.nome} · brincadeira {festa.atual + 1} de {festa.jogos.length}</p>
      <h1 style={{ fontSize: '1.7rem' }}>🏆 Quem ganhou essa?</h1>
      <p className="sutil" style={{ textAlign: 'center' }}>Toquem em ordem: primeiro quem ficou em 1º, depois o 2º e o 3º. Tocar de novo tira.</p>
      <div className="grade-jogadores">
        {jogadores.map((n) => {
          const lugar = podio.indexOf(n);
          return (
            <button key={n} className={`opcao ${lugar >= 0 ? 'ativa' : ''}`} onClick={() => { vibrar('leve'); setPodio(alternarColocacao(podio, n)); }}>
              <Avatar nome={n} tamanho={44} />
              <span>{n}</span>
              {lugar >= 0 && <span className="lugar-festa">{MEDALHAS[lugar]} +{PONTOS_COLOCACAO[lugar]}</span>}
            </button>
          );
        })}
      </div>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" disabled={podio.length === 0} onClick={() => confirmar(podio)} data-sem-som>✅ Confirmar</Botao>
        <Botao cor="fantasma" onClick={() => confirmar([])}>🤷 Ninguém pontua</Botao>
        <Botao cor="fantasma" onClick={aoVoltarAoJogo}>↩️ Voltar para a brincadeira</Botao>
      </div>
    </div>
  );
}

// ---------- Placar da noite ----------
function PlacarNoite({ festa, jogadores }: { festa: Festa; jogadores: string[] }) {
  return (
    <section className="cartao">
      <span className="rotulo">🏆 Placar da noite</span>
      <ol className="lista">
        {rankingDaNoite(jogadores, festa.pontos).map((n) => (
          <li key={n}>
            <Avatar nome={n} tamanho={30} />
            <span className="nome">{n}</span>
            <span className="pontos">{festa.pontos[n] ?? 0}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------- 3. Fim da noite ----------
function Fim({ festa, jogadores, aoNovaFesta, aoSair }: { festa: Festa; jogadores: string[]; aoNovaFesta: () => void; aoSair: () => void }) {
  const vencedores = vencedoresDaNoite(jogadores, festa.pontos);
  const jogados = jogosJogados(festa);
  useEffect(() => {
    tocar(vencedores.length ? 'vitoria' : 'toque');
    if (vencedores.length) vibrar('vitoria');
  }, []); // eslint-disable-line
  return (
    <div className="tela tela-centro">
      {vencedores.length > 0 && <Confete />}
      <div className="emoji-grande aparecer">{vencedores.length ? '🏆' : '🎈'}</div>
      {vencedores.length > 0 ? (
        <>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {vencedores.map((v) => <Avatar key={v} nome={v} tamanho={vencedores.length > 1 ? 72 : 96} />)}
          </div>
          <h1>{nomes(vencedores)} {vencedores.length > 1 ? 'venceram a noite!' : 'venceu a noite!'}</h1>
        </>
      ) : (
        <h1>Fim da festa!</h1>
      )}
      {jogados.length > 0 && (
        <p className="sutil">
          {jogados.length} {jogados.length === 1 ? 'brincadeira jogada' : 'brincadeiras jogadas'}: {jogados.map((id) => jogo(id).icone).join(' ')}
        </p>
      )}
      {Object.values(festa.pontos).some((p) => p > 0) && <div style={{ width: '100%' }}><PlacarNoite festa={festa} jogadores={jogadores} /></div>}
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoNovaFesta}>🎉 Nova festa</Botao>
        <Botao cor="fantasma" onClick={aoSair}>🏠 Voltar ao início</Botao>
      </div>
    </div>
  );
}
