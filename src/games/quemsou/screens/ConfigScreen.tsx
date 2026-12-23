import Botao from '../../../components/Botao';
import { useNaTv } from '../../../components/AbrirJogo';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import Avatar from '../../../components/Avatar';
import EscolhaTimes from '../../../components/EscolhaTimes';
import { timesValidos, type Time } from '../../../lib/times';
import type { Categoria } from '../../../data/palavras';
import type { ConfigQuemSou, PlacarQuemSou } from '../types';

type Props = {
  jogadores: string[];
  categorias: Categoria[];   // prontas + personalizadas jogáveis
  config: ConfigQuemSou;
  placar: PlacarQuemSou;
  times: Time[];             // vazio = gente de menos para times
  aoMudar: (c: ConfigQuemSou) => void;
  aoMudarTimes: (t: Time[]) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [60, 90, 120];

export default function ConfigScreen({ jogadores, categorias, config, placar, times, aoMudar, aoMudarTimes, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const naTv = useNaTv();
  const mudar = (parte: Partial<ConfigQuemSou>) => aoMudar({ ...config, ...parte });
  const escolhidas = config.categorias.filter((id) => categorias.some((c) => c.id === id));
  const totalPalavras = categorias.filter((c) => escolhidas.includes(c.id)).reduce((s, c) => s + c.palavras.length, 0);
  const ranking = [...jogadores].filter((j) => (placar[j] ?? 0) > 0).sort((a, b) => (placar[b] ?? 0) - (placar[a] ?? 0)).slice(0, 3);

  function alternar(id: string) {
    mudar({ categorias: escolhidas.includes(id) ? escolhidas.filter((x) => x !== id) : [...escolhidas, id] });
  }

  return (
    <div className="tela">
      <Topo
        titulo="🙈 Quem sou eu?"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🙈</div>
        {naTv
          ? <p>Quem adivinha fica <strong>de costas para a tela</strong>. Os amigos dão dicas e marcam os acertos!</p>
          : <p>Celular na testa, os amigos dão dicas. <strong>Abaixe a cabeça</strong> para acertar, <strong>levante</strong> para pular!</p>}
      </div>

      {ranking.length > 0 && (
        <div className="cartao">
          <span className="rotulo">🏆 Mais vitórias</span>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {ranking.map((j, i) => (
              <span key={j} className="nome-avatar" style={{ gap: 6 }}>
                {['🥇', '🥈', '🥉'][i]} <Avatar nome={j} tamanho={28} /> {j} ({placar[j]})
              </span>
            ))}
          </div>
        </div>
      )}

      <section className="cartao">
        <span className="rotulo">Categorias (escolha uma ou mais)</span>
        <div className="opcoes">
          {categorias.map((c) => (
            <button key={c.id} className={`opcao multipla ${escolhidas.includes(c.id) ? 'ativa' : ''}`} aria-pressed={escolhidas.includes(c.id)} onClick={() => alternar(c.id)}>
              {c.icone} {c.nome}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>
          {escolhidas.length === 0 ? '⚠️ Escolha pelo menos uma categoria.' : `${totalPalavras} palavras no baralho.`}
        </p>
      </section>

      <EscolhaTimes
        jogadores={jogadores}
        times={times}
        modo={config.modo}
        aoMudarModo={(modo) => mudar({ modo })}
        aoMudarTimes={aoMudarTimes}
        textoCada="Todos dão dicas. Ganha quem acertar mais."
        textoTimes="Só o seu time dá as dicas para você."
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
        <span className="rotulo">🔁 Rodadas (vezes que cada um joga)</span>
        <div className="contador">
          <button onClick={() => mudar({ rodadas: config.rodadas - 1 })} disabled={config.rodadas <= 1} aria-label="Menos">−</button>
          <span>{config.rodadas}</span>
          <button onClick={() => mudar({ rodadas: config.rodadas + 1 })} disabled={config.rodadas >= 3} aria-label="Mais">+</button>
        </div>
      </section>

      {/* Botão de começar fixo no rodapé: sempre à mão, mesmo com a tela comprida */}
      <div className="rodape-fixo">
        <Botao cor="verde" disabled={escolhidas.length === 0 || (config.modo === 'times' && times.length > 0 && !timesValidos(times))} onClick={aoComecar}>▶️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
