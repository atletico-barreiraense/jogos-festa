import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import type { ConfigTelefone } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigTelefone;
  aoMudar: (c: ConfigTelefone) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [{ valor: 60, texto: '60 s' }, { valor: 90, texto: '90 s' }, { valor: 0, texto: 'Livre' }];

export default function ConfigScreen({ jogadores, config, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigTelefone>) => aoMudar({ ...config, ...parte });
  const desenhos = Math.floor(jogadores.length / 2);
  return (
    <div className="tela">
      <Topo
        titulo="✏️ Telefone sem fio"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🎨</div>
        <p>Frase vira desenho, desenho vira frase… Onde será que vai parar?</p>
        <p className="sutil" style={{ marginTop: 6 }}>
          Com {jogadores.length} pessoas: cada corrente tem {jogadores.length} passos ({desenhos} desenhos).
        </p>
      </div>

      <section className="cartao">
        <span className="rotulo">Quantas correntes</span>
        <div className="opcoes">
          {[1, 2, 3].map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => mudar({ rodadas: r })} aria-label={`${r} ${r === 1 ? 'corrente' : 'correntes'}`}>
              {r}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Cada corrente começa com uma pessoa diferente.</p>
      </section>

      <section className="cartao">
        <span className="rotulo">Tempo para desenhar</span>
        <div className="opcoes">
          {TEMPOS.map((t) => (
            <button key={t.valor} className={`opcao ${config.tempoDesenho === t.valor ? 'ativa' : ''}`} onClick={() => mudar({ tempoDesenho: t.valor })}>
              {t.texto}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Quando o tempo acaba, o desenho vai do jeito que estiver.</p>
      </section>

      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>✏️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
