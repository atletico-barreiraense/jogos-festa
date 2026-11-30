import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import type { ConfigVerdade, Nivel } from '../types';

type Props = {
  config: ConfigVerdade;
  aoMudar: (c: ConfigVerdade) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const NIVEIS: { valor: Nivel; icone: string; titulo: string; texto: string }[] = [
  { valor: 'familia', icone: '😇', titulo: 'Família', texto: 'Para todas as idades.' },
  { valor: 'amigos', icone: '😄', titulo: 'Amigos', texto: 'Mais atrevido.' },
  { valor: 'ousado', icone: '🌶️', titulo: 'Ousado', texto: 'Para adultos, sem baixaria.' },
];

export default function ConfigScreen({ config, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigVerdade>) => aoMudar({ ...config, ...parte });
  return (
    <div className="tela">
      <Topo
        titulo="🔥 Verdade ou desafio"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🍾</div>
        <p>Gire a garrafa e escolha: <strong>verdade</strong> ou <strong>desafio</strong>?</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Nível</span>
        <div className="escolhas" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          {NIVEIS.map((n) => (
            <button key={n.valor} className={`escolha ${config.nivel === n.valor ? 'ativa' : ''}`} onClick={() => mudar({ nivel: n.valor })}>
              <span className="escolha-icone">{n.icone}</span>
              <strong>{n.titulo}</strong>
              <small>{n.texto}</small>
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Cada nível inclui as cartas dos anteriores.</p>
      </section>

      <section className="cartao">
        <span className="rotulo">Quantas rodadas</span>
        <div className="opcoes">
          {[10, 20, 30].map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => mudar({ rodadas: r })}>{r}</button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Dá para encerrar antes pelo menu de pausa.</p>
      </section>

      {/* Botão de começar fixo no rodapé: sempre à mão, mesmo com a tela comprida */}
      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>▶️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
