import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import TimesEditor from '../../../components/TimesEditor';
import type { Categoria } from '../../../data/palavras';
import { timesValidos, type Time } from '../../../lib/times';
import type { ConfigMimica } from '../types';

type Props = {
  jogadores: string[];
  categorias: Categoria[];
  config: ConfigMimica;
  times: Time[];
  aoMudar: (c: ConfigMimica) => void;
  aoMudarTimes: (t: Time[]) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [60, 90, 120];

export default function ConfigScreen({ jogadores, categorias, config, times, aoMudar, aoMudarTimes, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigMimica>) => aoMudar({ ...config, ...parte });
  const escolhidas = config.categorias.filter((id) => categorias.some((c) => c.id === id));
  const alternar = (id: string) =>
    mudar({ categorias: escolhidas.includes(id) ? escolhidas.filter((x) => x !== id) : [...escolhidas, id] });
  const podeComecar = escolhidas.length > 0 && timesValidos(times);

  return (
    <div className="tela">
      <Topo
        titulo="🎭 Mímica"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🎭</div>
        <p>Faça seu time adivinhar <strong>só com gestos</strong>. Nada de falar!</p>
      </div>

      <TimesEditor jogadores={jogadores} times={times} aoMudar={aoMudarTimes} />

      <section className="cartao">
        <span className="rotulo">Categorias (escolha uma ou mais)</span>
        <div className="opcoes">
          {categorias.map((c) => (
            <button key={c.id} className={`opcao multipla ${escolhidas.includes(c.id) ? 'ativa' : ''}`} aria-pressed={escolhidas.includes(c.id)} onClick={() => alternar(c.id)}>
              {c.icone} {c.nome}
            </button>
          ))}
        </div>
        {escolhidas.length === 0 && <p className="sutil" style={{ marginTop: 8 }}>⚠️ Escolha pelo menos uma categoria.</p>}
      </section>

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

      {/* Botão de começar fixo no rodapé: sempre à mão, mesmo com a tela comprida */}
      <div className="rodape-fixo">
        <Botao cor="verde" disabled={!podeComecar} onClick={aoComecar}>▶️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
