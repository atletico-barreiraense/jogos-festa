import { useEffect, useRef, useState } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { chaveDupla, formatar, MAX_SEQUENCIA, respostaCerta, sortearDupla, tipoPorId } from '../logic';
import type { Dupla, Item, ResultadoPessoa } from '../types';
import { usePainel, useTempoNaTv } from '../../../lib/usePainel';

type Props = {
  pessoa: string;
  vez: number;
  totalVezes: number;
  tipos: string[];
  tempo: number;
  pausado: boolean;
  vistas: string[];                    // duplas que já saíram nesta partida
  resultados: Record<string, ResultadoPessoa>;
  proxima: string | null;              // quem joga depois (null = fim)
  aoMarcarVista: (chave: string) => void;
  aoTerminar: (sequencia: number) => void;
};

/** Número que "conta" até o valor (os anos aparecem direto). */
function Contador({ item, tipoId }: { item: Item; tipoId: string }) {
  const tipo = tipoPorId(tipoId);
  const [valor, setValor] = useState(tipo.unidade ? 0 : item.valor);
  useEffect(() => {
    if (!tipo.unidade) return;
    let quadro = 0;
    const inicio = performance.now();
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / 700);
      setValor(item.valor * (1 - (1 - t) ** 3));
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [item, tipo.unidade]);
  return <span className="duelo-valor">{formatar(item, tipo, valor)}</span>;
}

// A vez de uma pessoa: duplas em sequência até errar (ou chegar a 10).
export default function TurnoScreen({ pessoa, vez, totalVezes, tipos, tempo, pausado, vistas, resultados, proxima, aoMarcarVista, aoTerminar }: Props) {
  const [jogando, setJogando] = useState(false);
  const [sequencia, setSequencia] = useState(0);
  const [dupla, setDupla] = useState<Dupla>(() => sortearDupla(tipos, vistas));
  const [escolha, setEscolha] = useState<Item | null | 'tempo'>(null);
  const [restante, setRestante] = useState(tempo);
  const vistasAqui = useRef<string[]>([...vistas]);

  useEffect(() => { vibrar('passar'); }, []);

  const respondido = escolha !== null;
  const certa = respostaCerta(dupla);
  const acertou = escolha !== null && escolha !== 'tempo' && escolha.nome === certa.nome;
  const perfeito = acertou && sequencia >= MAX_SEQUENCIA;
  const acabou = respondido && (!acertou || perfeito);

  // Cronômetro opcional: acabou o tempo = errou
  useEffect(() => { setRestante(tempo); }, [dupla, tempo]);
  useEffect(() => {
    if (!jogando || !tempo || pausado || respondido) return;
    if (restante <= 0) { tocar('tempo'); vibrar('alarme'); setEscolha('tempo'); return; }
    if (restante <= 3) { tocar('tique'); vibrar('tique'); }
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [restante, jogando, pausado, respondido]); // eslint-disable-line

  function escolher(item: Item) {
    if (respondido) return;
    setEscolha(item);
    aoMarcarVista(chaveDupla(dupla));
    vistasAqui.current.push(chaveDupla(dupla));
    if (item.nome === certa.nome) {
      const nova = sequencia + 1;
      setSequencia(nova);
      tocar(nova >= MAX_SEQUENCIA ? 'vitoria' : 'acerto');
      vibrar(nova >= MAX_SEQUENCIA ? 'vitoria' : 'pegou');
    } else {
      tocar('derrota');
      vibrar('errou');
    }
  }

  function proximaDupla() {
    setDupla(sortearDupla(tipos, vistasAqui.current));
    setEscolha(null);
  }

  const tipoTv = tipoPorId(dupla.tipo);
  useTempoNaTv(jogando && tempo > 0 && !respondido ? restante : null);
  usePainel(jogando ? {
    etapa: `${pessoa} · 🔥 ${sequencia}`,
    titulo: `${tipoTv.icone} ${tipoTv.pergunta}`,
    itens: [dupla.a, dupla.b].map((item) => ({
      rotulo: item.emoji, texto: item.nome,
      // Os números só vão para a TV depois da resposta
      ...(respondido ? { detalhe: formatar(item, tipoTv), marca: item.nome === certa.nome ? 'certa' as const : 'errada' as const } : {}),
    })),
    texto: !respondido ? undefined : perfeito ? '🌟 Sequência perfeita!' : acertou ? '✅ Acertou!' : escolha === 'tempo' ? '⏰ Acabou o tempo!' : '❌ Errou!',
  } : null);

  if (!jogando) {
    return (
      <PassarCelular
        key="passar"
        nome={pessoa}
        contexto={`⚖️ Vez ${vez + 1} de ${totalVezes}`}
        dica={resultados[pessoa]?.acertos ? `Até agora: ${resultados[pessoa].acertos} acertos` : null}
        textoBotao={`Sou ${pessoa}, começar`}
        aoConfirmar={() => { tocar('revelar'); setJogando(true); }}
      />
    );
  }

  const tipo = tipoPorId(dupla.tipo);
  const classe = (item: Item) => !respondido ? '' : item.nome === certa.nome ? 'certa' : escolha !== 'tempo' && escolha?.nome === item.nome ? 'errada' : 'outra';

  return (
    <div className="tela">
      {perfeito && <Confete />}
      <div className="duelo-topo">
        <span className="sequencia">🔥 <span className="numero">{sequencia}</span></span>
        <span className="sutil">{pessoa}</span>
        {tempo > 0 && !respondido && <span className={`tempo-desenho ${restante <= 3 ? 'acabando' : ''}`}>⏱️ {restante}s</span>}
      </div>

      <h2 className="duelo-pergunta" key={chaveDupla(dupla)}>{tipo.icone} {tipo.pergunta}</h2>

      <div className="duelo" key={`d-${chaveDupla(dupla)}`}>
        {[dupla.a, dupla.b].map((item) => (
          <button key={item.nome} className={`duelo-cartao ${classe(item)}`} disabled={respondido} onClick={() => escolher(item)} data-sem-som>
            <span className="duelo-emoji">{item.emoji}</span>
            <span className="duelo-nome">{item.nome}</span>
            {respondido && <Contador item={item} tipoId={dupla.tipo} />}
          </button>
        ))}
        <span className="duelo-vs" aria-hidden>VS</span>
      </div>

      {respondido && (
        <div className="aparecer empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="resultado-pergunta">
            {perfeito ? `🌟 Perfeito! ${MAX_SEQUENCIA} seguidas!` : acertou ? '✅ Acertou!' : escolha === 'tempo' ? '⏰ Acabou o tempo!' : '❌ Errou!'}
          </p>
          {acabou && <p className="cartao" style={{ textAlign: 'center' }}>{pessoa} fez uma sequência de <strong>{sequencia}</strong> {sequencia === 1 ? 'acerto' : 'acertos'}.</p>}
          {acabou ? (
            <Botao cor="verde" onClick={() => aoTerminar(sequencia)}>{proxima ? `Passar para ${proxima} ➜` : '🏁 Ver resultado'}</Botao>
          ) : (
            <Botao cor="verde" onClick={proximaDupla}>Próxima ➜</Botao>
          )}
        </div>
      )}
    </div>
  );
}
