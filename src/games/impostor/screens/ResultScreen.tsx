import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { contarVotos, desfechoDe, NINGUEM, temUltimaChance, usaEliminacao } from '../logic';
import Avatar from '../../../components/Avatar';
import type { Decisao, Desfecho, Partida, Placar, Resultado } from '../types';
import type { Painel } from '../../../lib/painel';
import PlacarLista from './PlacarLista';
import { AvatarCandidato, nomeCandidato } from './Candidato';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  partida: Partida;
  resultado: Resultado;
  decisao: Decisao | null;   // null = ainda não decidido
  placar: Placar;
  aoDecidir: (impostorAcertou: boolean, apontada?: string | null) => void;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
  aoVerPlacar: () => void;
};

type Etapa = 'votos' | 'suspense' | 'revelado' | 'testemunha';
const TEMPO_SUSPENSE = 1800; // milissegundos

// Revelação em etapas: votos -> suspense -> (última chance do impostor) -> palavra e placar.
export default function ResultScreen({ partida, resultado, decisao, placar, aoDecidir, aoJogarDeNovo, aoSair, aoVerPlacar }: Props) {
  const [etapa, setEtapa] = useState<Etapa>('votos');
  const { acusado, votos } = resultado;
  const acusadoEhImpostor = acusado !== null && partida.impostores.includes(acusado);

  // A testemunha só existe com 1 impostor: pego (e sem adivinhar), ele ainda pode apontar quem é
  const temTestemunha = partida.testemunha !== null && !usaEliminacao(partida);

  function revelar() {
    if (acusado === null) {
      // Ninguém acusado: não há suspense, vai direto para o resultado.
      aoDecidir(false);
      setEtapa('revelado');
      return;
    }
    setEtapa('suspense');
    tocar('suspense');
    vibrar('suspense'); // rufar de tambor também na mão
  }

  // Depois do suspense, mostra a resposta.
  useEffect(() => {
    if (etapa !== 'suspense') return;
    const id = setTimeout(() => {
      setEtapa('revelado');
      const acertaram = acusadoEhImpostor || (acusado === NINGUEM && partida.impostores.length === 0);
      vibrar(acertaram ? 'pegou' : 'errou');
      if (acusadoEhImpostor && temUltimaChance(partida)) return;      // ele tenta adivinhar a palavra
      if (acusadoEhImpostor && temTestemunha) setEtapa('testemunha'); // ou vai direto apontar a testemunha
      else aoDecidir(false);                                          // sem última chance: já dá para pontuar
    }, TEMPO_SUSPENSE);
    return () => clearTimeout(id);
  }, [etapa]); // eslint-disable-line

  usePainel(painelDoResultado(partida, resultado, etapa, decisao));

  if (etapa === 'votos') return <TelaVotos votos={votos} acusado={acusado} aoRevelar={revelar} />;

  if (etapa === 'suspense') {
    return (
      <div className="tela tela-centro">
        <div className="emoji-grande balancar">🥁</div>
        {acusado === NINGUEM ? (
          <p style={{ fontSize: '1.4rem' }}>Será que não tinha impostor…</p>
        ) : (
          <>
            <AvatarCandidato nome={acusado ?? ''} tamanho={88} />
            <p style={{ fontSize: '1.4rem' }}>{acusado} é…</p>
          </>
        )}
        <p className="gigante pulsando">???</p>
      </div>
    );
  }

  // Impostor pego errou a palavra, mas ainda pode apontar a testemunha.
  if (acusadoEhImpostor && decisao === null && etapa === 'testemunha' && acusado) {
    return <TelaTestemunha partida={partida} impostor={acusado} aoApontar={(nome) => aoDecidir(false, nome)} />;
  }

  // Impostor pego tenta adivinhar a palavra.
  if (acusadoEhImpostor && decisao === null) {
    return (
      <div className="tela tela-centro">
        <div className="emoji-grande aparecer">🎯</div>
        <h1 className="aparecer">Pegaram o impostor: {acusado}!</h1>
        {partida.surpresa === 'todos' && <p className="selo aparecer">🎲 Rodada surpresa: TODOS eram impostores!</p>}
        <div className="cartao">
          <p style={{ fontSize: '1.2rem' }}>
            <strong>Última chance:</strong> {acusado},{' '}
            {partida.modo === 'parecida'
              ? 'agora que sabe que era o impostor, diga em voz alta qual era a palavra do grupo.'
              : 'diga em voz alta qual você acha que é a palavra secreta.'}
          </p>
        </div>
        {usaEliminacao(partida) && (
          <p className="sutil">Se acertar, os impostores vencem na hora! Se errar, {acusado} sai do jogo.</p>
        )}
        <p>O grupo decide: acertou?</p>
        <div className="linha-botoes empurra">
          <Botao cor="verde" onClick={() => aoDecidir(true)}>✅ Acertou</Botao>
          <Botao cor="vermelho" onClick={() => (temTestemunha ? setEtapa('testemunha') : aoDecidir(false))}>❌ Errou</Botao>
        </div>
      </div>
    );
  }

  return <TelaFinal {...{ partida, acusado, decisao, placar, aoJogarDeNovo, aoSair, aoVerPlacar }} />;
}

/** 📺 A TV acompanha as mesmas etapas do celular: nada aparece nela antes da hora. */
export function painelDoResultado(partida: Partida, { acusado, votos }: Resultado, etapa: Etapa, decisao: Decisao | null): Painel | null {
  const pessoa = acusado !== null && acusado !== NINGUEM ? [acusado] : [];
  if (etapa === 'votos') {
    return {
      chamada: '🗳️ Os votos',
      itens: Object.entries(contarVotos(votos)).sort((a, b) => b[1] - a[1]).map(([n, q]) => ({ texto: nomeCandidato(n), detalhe: `✋ ${q}` })),
      texto: acusado === null ? 'Empatou de novo! Ninguém foi acusado.' : acusado === NINGUEM ? 'O grupo acha que não tem impostor!' : `O grupo acusou ${acusado}!`,
    };
  }
  if (etapa === 'suspense') return { chamada: acusado === NINGUEM ? 'Será que não tinha impostor…' : `${acusado} é…`, pessoas: pessoa, titulo: '🥁 ???' };
  if (decisao === null) {
    if (acusado === null || !partida.impostores.includes(acusado)) return null;
    return {
      chamada: '🎯 Pegaram o impostor!', pessoas: pessoa,
      texto: etapa === 'testemunha' ? '🔍 Última cartada: quem era a testemunha?' : partida.modo === 'parecida' ? 'Última chance: qual era a palavra do grupo?' : 'Última chance: qual é a palavra secreta?',
    };
  }
  const [emoji, titulo] = tituloDoFinal(decisao.desfecho, partida, acusado);
  return {
    emojis: emoji, titulo,
    itens: [
      { texto: partida.modo === 'pergunta' ? 'A pergunta' : 'A palavra', detalhe: partida.palavra.palavra },
      { texto: partida.impostores.length > 1 ? 'Impostores' : 'Impostor', detalhe: partida.impostores.join(', ') || 'ninguém!' },
      ...(partida.palhaco ? [{ texto: '🤡 Palhaço', detalhe: partida.palhaco }] : []),
      ...(partida.testemunha ? [{ texto: '🔍 Testemunha', detalhe: partida.testemunha }] : []),
    ],
    festa: decisao.desfecho === 'grupo' || decisao.desfecho === 'semImpostor' || decisao.desfecho === 'palhaco',
  };
}

// ---------- Última cartada: o impostor pego aponta a testemunha ----------
function TelaTestemunha({ partida, impostor, aoApontar }: { partida: Partida; impostor: string; aoApontar: (nome: string) => void }) {
  const [escolhido, setEscolhido] = useState<string | null>(null);
  return (
    <div className="tela tela-centro">
      <div className="emoji-grande aparecer">🔍</div>
      <h1>Última cartada!</h1>
      <p className="cartao" style={{ fontSize: '1.1rem' }}>
        {temUltimaChance(partida) ? 'Errou… mas' : `Pegaram ${impostor}! Mas`} tinha uma <strong>testemunha</strong> que sabia quem era o impostor.
        {' '}{impostor}, aponte quem você acha que é: se acertar, rouba a vitória!
      </p>
      <div className="grade-jogadores" style={{ width: '100%' }}>
        {partida.jogadores.filter((j) => j !== impostor).map((n) => (
          <button key={n} className={`opcao ${escolhido === n ? 'ativa' : ''}`} onClick={() => { setEscolhido(n); vibrar('leve'); }}>
            <Avatar nome={n} tamanho={44} />
            <span>{n}</span>
          </button>
        ))}
      </div>
      <Botao cor="verde" className="empurra" disabled={!escolhido} onClick={() => escolhido && aoApontar(escolhido)}>
        🔍 É {escolhido ?? '…'}!
      </Botao>
    </div>
  );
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
            <AvatarCandidato nome={nome} tamanho={36} />
            <span className="nome">{nomeCandidato(nome)}</span>
            <span className="pontos">{'✋'.repeat(qtd)} {qtd}</span>
          </li>
        ))}
      </ul>
      <p style={{ fontSize: '1.3rem' }}>
        {acusado === null && 'Empatou de novo! Ninguém foi acusado.'}
        {acusado === NINGUEM && <>O grupo acha que <strong>não tem impostor</strong>!</>}
        {acusado !== null && acusado !== NINGUEM && <>O grupo acusou <strong>{acusado}</strong>!</>}
      </p>
      <Botao className="empurra" onClick={aoRevelar} data-sem-som>
        {acusado === null ? '🕵️ Ver o resultado' : acusado === NINGUEM ? '🥁 Não tem impostor mesmo?' : `🥁 ${acusado} é o impostor?`}
      </Botao>
    </div>
  );
}

// ---------- Etapa final: quem venceu, a palavra e o placar ----------
type PropsFinal = {
  partida: Partida;
  acusado: string | null;
  decisao: Decisao | null;
  placar: Placar;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
  aoVerPlacar: () => void;
};

// Emoji e título para cada final possível.
function tituloDoFinal(desfecho: Desfecho, partida: Partida, acusado: string | null): [string, string] {
  const plural = partida.impostores.length > 1;
  switch (desfecho) {
    case 'grupo': return ['🎉', 'O grupo venceu!'];
    case 'semImpostor': return ['🎉', 'Acertaram: não tinha impostor!'];
    case 'adivinhou': return ['😎', `${acusado} adivinhou a palavra!`];
    case 'palhaco': return ['🤡', `${acusado} era o palhaço e venceu!`];
    case 'testemunha': return ['🔍', `${acusado} descobriu a testemunha!`];
    case 'inocente':
      if (partida.impostores.length === 0) return ['😅', 'Não tinha impostor nenhum!'];
      return ['😱', `${acusado} era inocente!`];
    case 'escapou':
      if (acusado === NINGUEM) return ['🕵️', 'Tinha impostor, sim!'];
      return ['🕵️', `${plural ? 'Os impostores escaparam' : 'O impostor escapou'}!`];
    case 'maioria':
      return ['🕵️', 'Os impostores dominaram!'];
  }
}

function TelaFinal({ partida, acusado, decisao, placar, aoJogarDeNovo, aoSair, aoVerPlacar }: PropsFinal) {
  const ganhos = decisao?.ganhos ?? {};
  const desfecho = decisao?.desfecho ?? desfechoDe(partida, acusado, decisao?.impostorAcertou ?? false, decisao?.apontada ?? null);
  const eliminados = decisao?.eliminados ?? [];
  const grupoVenceu = desfecho === 'grupo' || desfecho === 'semImpostor';
  const [emoji, titulo] = tituloDoFinal(desfecho, partida, acusado);
  const plural = partida.impostores.length > 1;

  useEffect(() => {
    tocar(grupoVenceu || desfecho === 'palhaco' ? 'vitoria' : 'derrota');
    // Espera um pouco para não "atropelar" a vibração da revelação
    const id = setTimeout(() => vibrar(grupoVenceu || desfecho === 'palhaco' ? 'vitoria' : 'derrota'), 700);
    return () => clearTimeout(id);
  }, []); // eslint-disable-line

  let quemEra: string;
  if (partida.surpresa === 'nenhum') quemEra = 'Ninguém era impostor!';
  else if (partida.surpresa === 'todos') quemEra = 'TODOS eram impostores!';
  else quemEra = `${plural ? 'Impostores' : 'Impostor'}: ${partida.impostores.join(', ')}`;

  return (
    <div className="tela">
      {(grupoVenceu || desfecho === 'palhaco') && <Confete />}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="emoji-grande aparecer">{emoji}</div>
        <h1 className="aparecer" style={{ animationDelay: '.1s' }}>{titulo}</h1>
        {partida.surpresa && <p className="selo aparecer" style={{ animationDelay: '.2s' }}>🎲 Rodada surpresa!</p>}
      </div>

      <div className="papel aparecer" style={{ animationDelay: '.25s' }}>
        <p className="sutil">{partida.modo === 'pergunta' ? 'A pergunta era' : 'A palavra era'}</p>
        <p className={partida.modo === 'pergunta' ? 'gigante carta-pergunta' : 'gigante'}>{partida.palavra.palavra}</p>
        {partida.palavraImpostor && partida.impostores.length > 0 && (
          <p>A do impostor era <strong>{partida.palavraImpostor}</strong></p>
        )}
        <p className="sutil"><strong>{quemEra}</strong></p>
        {partida.palhaco && <p className="sutil">🤡 Palhaço: <strong>{partida.palhaco}</strong></p>}
        {partida.testemunha && (
          <p className="sutil">
            🔍 Testemunha: <strong>{partida.testemunha}</strong>
            {decisao?.apontada && decisao.apontada !== partida.testemunha && <> (o impostor apontou {decisao.apontada})</>}
          </p>
        )}
      </div>

      {desfecho === 'maioria' && (
        <p className="aviso" style={{ textAlign: 'center' }}>Os impostores ficaram em número igual ou maior que os inocentes. Não dá mais para ganhar no voto!</p>
      )}

      {eliminados.length > 0 && (
        <div className="cartao">
          <p className="rotulo">Eliminados, em ordem:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {eliminados.map((n, i) => (
              <span key={n} className="nome-avatar" style={{ gap: 6 }}>
                {i + 1}. <Avatar nome={n} tamanho={28} /> {n} {partida.impostores.includes(n) ? '🕵️' : '😇'}
              </span>
            ))}
          </div>
        </div>
      )}

      {Object.keys(ganhos).length > 0 ? (
        <p className="aviso" style={{ textAlign: 'center' }}>
          Pontos nesta partida: {Object.entries(ganhos).map(([n, p]) => `${n} +${p}`).join(' · ')}
        </p>
      ) : (
        <p className="aviso" style={{ textAlign: 'center' }}>Ninguém pontuou nesta partida.</p>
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
