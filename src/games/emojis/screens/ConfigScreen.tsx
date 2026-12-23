import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import TimesEditor from '../../../components/TimesEditor';
import { maxTimes, type Time } from '../../../lib/times';
import { vibrar } from '../../../lib/sons';
import { CATEGORIAS_EMOJIS } from '../logic';
import type { ConfigEmojis, PlacarEmojis } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigEmojis;
  times: Time[];
  placar: PlacarEmojis;
  aoMudar: (c: ConfigEmojis) => void;
  aoMudarTimes: (t: Time[]) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [{ valor: 30, texto: '30 s' }, { valor: 60, texto: '60 s' }, { valor: 0, texto: 'Livre' }];

export default function ConfigScreen({ jogadores, config, times, placar, aoMudar, aoMudarTimes, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigEmojis>) => aoMudar({ ...config, ...parte });
  const podeTimes = maxTimes(jogadores.length) >= 2;
  const recorde = placar.recordes?.[String(config.rodadas)];

  function alternarCategoria(id: string) {
    const tem = config.categorias.includes(id);
    if (tem && config.categorias.length <= 1) return;
    vibrar('leve');
    mudar({ categorias: tem ? config.categorias.filter((c) => c !== id) : [...config.categorias, id] });
  }

  return (
    <div className="tela">
      <Topo
        titulo="🧩 Enigma de emojis"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="enigma-emojis pequeno">🦁👑</div>
        <p>Que filme é esse? 🤔 Descubram o que os emojis escondem!</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Modo</span>
        <div className="escolhas">
          <button className={`escolha ${config.modo === 'juntos' ? 'ativa' : ''}`} onClick={() => mudar({ modo: 'juntos' })}>
            <span className="escolha-icone">🤝</span>
            <strong>Todos juntos</strong>
            <small>O grupo soma pontos e tenta bater o recorde.</small>
          </button>
          <button className={`escolha ${config.modo === 'times' ? 'ativa' : ''}`} disabled={!podeTimes} style={!podeTimes ? { opacity: 0.5 } : undefined} onClick={() => mudar({ modo: 'times' })}>
            <span className="escolha-icone">⚔️</span>
            <strong>Times</strong>
            <small>{podeTimes ? 'Cada time chuta na sua vez.' : 'Precisa de 4 pessoas ou mais.'}</small>
          </button>
        </div>
      </section>

      {config.modo === 'times' && podeTimes && <TimesEditor jogadores={jogadores} times={times} aoMudar={aoMudarTimes} />}

      <section className="cartao">
        <span className="rotulo">Categorias</span>
        <div className="opcoes">
          {CATEGORIAS_EMOJIS.map((c) => (
            <button key={c.id} className={`opcao multipla ${config.categorias.includes(c.id) ? 'ativa' : ''}`} aria-pressed={config.categorias.includes(c.id)} onClick={() => alternarCategoria(c.id)}>
              {c.icone} {c.nome}
            </button>
          ))}
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Quantos enigmas</span>
        <div className="opcoes">
          {[10, 15, 20].map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => mudar({ rodadas: r })}>{r}</button>
          ))}
        </div>
        {config.modo === 'juntos' && (
          <p className="sutil" style={{ marginTop: 8 }}>{recorde !== undefined ? `🏆 Recorde deste perfil com ${config.rodadas} enigmas: ${recorde} pontos` : 'Ainda sem recorde com esse número de enigmas.'}</p>
        )}
      </section>

      <section className="cartao">
        <span className="rotulo">Tempo por enigma</span>
        <div className="opcoes">
          {TEMPOS.map((t) => (
            <button key={t.valor} className={`opcao ${config.tempo === t.valor ? 'ativa' : ''}`} onClick={() => mudar({ tempo: t.valor })}>{t.texto}</button>
          ))}
        </div>
      </section>

      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>🧩 Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
