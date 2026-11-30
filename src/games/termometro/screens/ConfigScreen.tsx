import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import TimesEditor from '../../../components/TimesEditor';
import { maxTimes, type Time } from '../../../lib/times';
import Medidor from '../Medidor';
import type { ConfigTermometro, PlacarTermometro } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigTermometro;
  times: Time[];
  placar: PlacarTermometro;
  aoMudar: (c: ConfigTermometro) => void;
  aoMudarTimes: (t: Time[]) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [{ valor: 0, texto: 'Livre' }, { valor: 60, texto: '60 s' }, { valor: 90, texto: '90 s' }];

export default function ConfigScreen({ jogadores, config, times, placar, aoMudar, aoMudarTimes, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigTermometro>) => aoMudar({ ...config, ...parte });
  const podeTimes = maxTimes(jogadores.length) >= 2;
  const recorde = placar.recordes?.[String(config.rodadas)];

  return (
    <div className="tela">
      <Topo
        titulo="🌡️ Termômetro"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <Medidor escala={{ esquerda: 'Comida ruim', direita: 'Comida boa' }} alvo={82} ponteiro={78} />
        <p>Uma dica, um ponteiro… e muita discussão! Será que vocês estão na mesma frequência?</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Modo</span>
        <div className="escolhas">
          <button className={`escolha ${config.modo === 'juntos' ? 'ativa' : ''}`} onClick={() => mudar({ modo: 'juntos' })}>
            <span className="escolha-icone">🤝</span>
            <strong>Todos juntos</strong>
            <small>O grupo soma pontos e tenta bater o recorde.</small>
          </button>
          <button
            className={`escolha ${config.modo === 'times' ? 'ativa' : ''}`}
            disabled={!podeTimes}
            style={!podeTimes ? { opacity: 0.5 } : undefined}
            onClick={() => mudar({ modo: 'times' })}
          >
            <span className="escolha-icone">⚔️</span>
            <strong>Times</strong>
            <small>{podeTimes ? 'Os times se alternam. Quem fizer mais pontos vence.' : 'Precisa de 4 pessoas ou mais.'}</small>
          </button>
        </div>
      </section>

      {config.modo === 'times' && podeTimes && <TimesEditor jogadores={jogadores} times={times} aoMudar={aoMudarTimes} />}

      <section className="cartao">
        <span className="rotulo">Quantas dicas</span>
        <div className="opcoes">
          {[8, 12, 16].map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => mudar({ rodadas: r })}>{r}</button>
          ))}
        </div>
        {config.modo === 'juntos' && (
          <p className="sutil" style={{ marginTop: 8 }}>
            {recorde !== undefined ? `🏆 Recorde deste perfil com ${config.rodadas} dicas: ${recorde} pontos` : 'Ainda sem recorde com esse número de dicas.'}
          </p>
        )}
      </section>

      <section className="cartao">
        <span className="rotulo">Tempo para o grupo decidir</span>
        <div className="opcoes">
          {TEMPOS.map((t) => (
            <button key={t.valor} className={`opcao ${config.tempo === t.valor ? 'ativa' : ''}`} onClick={() => mudar({ tempo: t.valor })}>{t.texto}</button>
          ))}
        </div>
      </section>

      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>🌡️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
