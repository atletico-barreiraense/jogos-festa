import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import TimesEditor from '../../../components/TimesEditor';
import Interruptor from '../../../components/Interruptor';
import { timesValidos, type Time } from '../../../lib/times';
import type { ConfigProibidas } from '../types';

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

export default function ConfigScreen({ jogadores, config, times, aoMudar, aoMudarTimes, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigProibidas>) => aoMudar({ ...config, ...parte });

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
        <p>Explique a palavra para o seu time <strong>sem dizer as proibidas</strong>!</p>
      </div>

      <TimesEditor jogadores={jogadores} times={times} aoMudar={aoMudarTimes} />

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
        <span className="rotulo">🔁 Rodadas (vezes que cada time joga)</span>
        <div className="contador">
          <button onClick={() => mudar({ rodadas: config.rodadas - 1 })} disabled={config.rodadas <= 1} aria-label="Menos">−</button>
          <span>{config.rodadas}</span>
          <button onClick={() => mudar({ rodadas: config.rodadas + 1 })} disabled={config.rodadas >= 6} aria-label="Mais">+</button>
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
        <Botao cor="verde" disabled={!timesValidos(times)} onClick={aoComecar}>▶️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
