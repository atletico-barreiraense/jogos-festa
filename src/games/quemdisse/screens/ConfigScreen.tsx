import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import Avatar from '../../../components/Avatar';
import { TEMAS } from '../logic';
import type { ConfigQuemDisse, PlacarQuemDisse, Tema } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigQuemDisse;
  placar: PlacarQuemDisse;
  aoMudar: (c: ConfigQuemDisse) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const RODADAS = [0, 3, 5, 8];

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigQuemDisse>) => aoMudar({ ...config, ...parte });
  const ranking = Object.keys(placar).filter((n) => jogadores.includes(n) && placar[n] > 0).sort((a, b) => placar[b] - placar[a]);

  function alternarTema(id: Tema) {
    const tem = config.temas.includes(id);
    if (tem && config.temas.length <= 1) return; // pelo menos 1 tema
    mudar({ temas: tem ? config.temas.filter((t) => t !== id) : [...config.temas, id] });
  }

  return (
    <div className="tela">
      <Topo
        titulo="🗣️ Quem disse?"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🕵️</div>
        <p>Todos respondem em segredo. O detetive tenta descobrir <strong>quem disse</strong> cada resposta!</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Rodadas</span>
        <div className="opcoes">
          {RODADAS.map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => mudar({ rodadas: r })}>
              {r === 0 ? `Uma vez cada (${jogadores.length})` : r}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>A cada rodada, uma pessoa diferente é o detetive.</p>
      </section>

      <section className="cartao">
        <span className="rotulo">Temas das perguntas</span>
        <div className="opcoes">
          {TEMAS.map((t) => (
            <button key={t.id} className={`opcao multipla ${config.temas.includes(t.id) ? 'ativa' : ''}`} onClick={() => alternarTema(t.id)} aria-pressed={config.temas.includes(t.id)}>
              {t.icone} {t.nome}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Em cada rodada também dá para escrever uma pergunta da turma.</p>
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
        <Botao cor="verde" onClick={aoComecar}>🗣️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
