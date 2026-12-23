import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import Avatar from '../../../components/Avatar';
import TimesEditor from '../../../components/TimesEditor';
import { maxTimes, type Time } from '../../../lib/times';
import { vibrar } from '../../../lib/sons';
import { CATEGORIAS, MAX_INDIVIDUAL, TRILHAS } from '../logic';
import type { ConfigQuiz, PlacarQuiz } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigQuiz;
  times: Time[];
  placar: PlacarQuiz;
  aoMudar: (c: ConfigQuiz) => void;
  aoMudarTimes: (t: Time[]) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [{ valor: 20, texto: '20 s' }, { valor: 30, texto: '30 s' }, { valor: 0, texto: 'Livre' }];

export default function ConfigScreen({ jogadores, config, times, placar, aoMudar, aoMudarTimes, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigQuiz>) => aoMudar({ ...config, ...parte });
  const podeTimes = maxTimes(jogadores.length) >= 2;
  const podeIndividual = jogadores.length <= MAX_INDIVIDUAL;
  const ranking = jogadores.filter((j) => placar[j]).sort((a, b) => placar[b] - placar[a]);

  function alternarCategoria(id: string) {
    const tem = config.categorias.includes(id);
    if (tem && config.categorias.length <= 2) return; // pelo menos 2 categorias
    vibrar('leve');
    mudar({ categorias: tem ? config.categorias.filter((c) => c !== id) : [...config.categorias, id] });
  }

  return (
    <div className="tela">
      <Topo
        titulo="🧠 Quiz"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🧠</div>
        <p>Perguntas de conhecimentos gerais, uma trilha e muita torcida. Quem chega primeiro? 🏁</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Modo</span>
        <div className="escolhas">
          <button className={`escolha ${config.modo === 'times' ? 'ativa' : ''}`} disabled={!podeTimes} style={!podeTimes ? { opacity: 0.5 } : undefined} onClick={() => mudar({ modo: 'times' })}>
            <span className="escolha-icone">⚔️</span>
            <strong>Times</strong>
            <small>{podeTimes ? 'De 2 a 4 times, a partir de 4 pessoas.' : 'Precisa de 4 pessoas ou mais.'}</small>
          </button>
          <button className={`escolha ${config.modo === 'individual' ? 'ativa' : ''}`} disabled={!podeIndividual} style={!podeIndividual ? { opacity: 0.5 } : undefined} onClick={() => mudar({ modo: 'individual' })}>
            <span className="escolha-icone">🙋</span>
            <strong>Cada um por si</strong>
            <small>{podeIndividual ? 'Cada pessoa anda na própria pista.' : `Até ${MAX_INDIVIDUAL} pessoas.`}</small>
          </button>
        </div>
      </section>

      {config.modo === 'times' && podeTimes && <TimesEditor jogadores={jogadores} times={times} aoMudar={aoMudarTimes} />}

      <section className="cartao">
        <span className="rotulo">Categorias</span>
        <div className="opcoes">
          {CATEGORIAS.map((c) => (
            <button key={c.id} className={`opcao multipla ${config.categorias.includes(c.id) ? 'ativa' : ''}`} onClick={() => alternarCategoria(c.id)} aria-pressed={config.categorias.includes(c.id)}>
              {c.icone} {c.nome}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Pelo menos 2 categorias. As perguntas não se repetem até acabarem.</p>
      </section>

      <section className="cartao">
        <span className="rotulo">Trilha</span>
        <div className="opcoes">
          {TRILHAS.map((t) => (
            <button key={t.casas} className={`opcao ${config.trilha === t.casas ? 'ativa' : ''}`} onClick={() => mudar({ trilha: t.casas })}>{t.nome} ({t.casas})</button>
          ))}
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Tempo para responder</span>
        <div className="opcoes">
          {TEMPOS.map((t) => (
            <button key={t.valor} className={`opcao ${config.tempo === t.valor ? 'ativa' : ''}`} onClick={() => mudar({ tempo: t.valor })}>{t.texto}</button>
          ))}
        </div>
      </section>

      {ranking.length > 0 && (
        <section className="cartao">
          <span className="rotulo">🏆 Vitórias</span>
          <ol className="lista">
            {ranking.map((nome) => (
              <li key={nome}>
                <Avatar nome={nome} tamanho={34} />
                <span className="nome">{nome}</span>
                <span className="pontos">{placar[nome]} 🏆</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>🧠 Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
