import Botao from '../../../components/Botao';
import { useNaTv } from '../../../components/AbrirJogo';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import EscolhaTimes from '../../../components/EscolhaTimes';
import Interruptor from '../../../components/Interruptor';
import { timesValidos, type Time } from '../../../lib/times';
import type { ConfigProibidas, Jeito } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigProibidas;
  times: Time[];
  aoMudar: (c: ConfigProibidas) => void;
  aoMudarTimes: (t: Time[]) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [60, 90, 120];

const JEITOS: { valor: Jeito; icone: string; titulo: string; texto: string }[] = [
  { valor: 'testa', icone: '🙈', titulo: 'Na testa', texto: 'Quem adivinha não vê. Os amigos leem e explicam. Sem fiscal!' },
  { valor: 'mao', icone: '✋', titulo: 'Na mão', texto: 'Só quem explica vê a carta. O resto adivinha.' },
];

// 📺 Na TV ninguém põe a tela na testa: uns olham, os outros ficam de costas
const JEITOS_TV: typeof JEITOS = [
  { valor: 'testa', icone: '🙈', titulo: 'Um de costas', texto: 'Quem adivinha fica de costas. Os amigos leem e explicam. Sem fiscal!' },
  { valor: 'mao', icone: '✋', titulo: 'Um olhando', texto: 'Só quem explica olha a tela. O resto fica de costas e adivinha.' },
];

export default function ConfigScreen({ jogadores, config, times, aoMudar, aoMudarTimes, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const naTv = useNaTv();
  const mudar = (parte: Partial<ConfigProibidas>) => aoMudar({ ...config, ...parte });
  const emTimes = config.modo === 'times' && times.length >= 2;
  // Em times, conta quantas vezes cada time joga; cada um por si, quantas vezes cada pessoa joga
  const rodadas = emTimes ? config.rodadas : config.rodadasCada;
  const mudarRodadas = (n: number) => mudar(emTimes ? { rodadas: n } : { rodadasCada: n });

  return (
    <div className="tela">
      <Topo
        titulo="🚫 Palavras proibidas"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🤐</div>
        <p>Explique a palavra <strong>sem dizer as proibidas</strong>!</p>
      </div>

      <section className="cartao">
        <span className="rotulo">{naTv ? '📺 Quem olha a tela' : '📱 Onde fica o celular'}</span>
        <div className="escolhas">
          {(naTv ? JEITOS_TV : JEITOS).map((j) => (
            <button key={j.valor} className={`escolha ${config.jeito === j.valor ? 'ativa' : ''}`} aria-pressed={config.jeito === j.valor} onClick={() => mudar({ jeito: j.valor })}>
              <span className="escolha-icone">{j.icone}</span>
              <strong>{j.titulo}</strong>
              <small>{j.texto}</small>
            </button>
          ))}
        </div>
      </section>

      <EscolhaTimes
        jogadores={jogadores}
        times={times}
        modo={config.modo}
        aoMudarModo={(modo) => mudar({ modo })}
        aoMudarTimes={aoMudarTimes}
        textoCada="Todo mundo joga junto. Ganha quem somar mais pontos."
        textoTimes="Um time contra o outro."
      />

      <section className="cartao">
        <span className="rotulo">⏱️ Tempo de cada vez</span>
        <div className="opcoes">
          {TEMPOS.map((t) => (
            <button key={t} className={`opcao ${config.tempo === t ? 'ativa' : ''}`} onClick={() => mudar({ tempo: t })}>
              {t === 60 ? '1 min' : t === 90 ? '1 min e meio' : '2 min'}
            </button>
          ))}
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">🔁 Rodadas (vezes que cada {emTimes ? 'time' : 'um'} joga)</span>
        <div className="contador">
          <button onClick={() => mudarRodadas(rodadas - 1)} disabled={rodadas <= 1} aria-label="Menos">−</button>
          <span>{rodadas}</span>
          <button onClick={() => mudarRodadas(rodadas + 1)} disabled={rodadas >= (emTimes ? 6 : 3)} aria-label="Mais">+</button>
        </div>
      </section>

      <Interruptor
        icone="⏭️"
        titulo="Pular custa 1 ponto"
        descricao="Deixa o jogo mais difícil: pensar bem antes de pular!"
        ligado={config.pularCusta}
        aoMudar={(pularCusta) => mudar({ pularCusta })}
      />

      {/* Botão de começar fixo no rodapé: sempre à mão, mesmo com a tela comprida */}
      <div className="rodape-fixo">
        <Botao cor="verde" disabled={emTimes && !timesValidos(times)} onClick={aoComecar}>▶️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
