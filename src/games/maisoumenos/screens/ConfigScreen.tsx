import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import { vibrar } from '../../../lib/sons';
import { TIPOS } from '../logic';
import type { ConfigMaisOuMenos, PlacarMaisOuMenos } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigMaisOuMenos;
  placar: PlacarMaisOuMenos;
  aoMudar: (c: ConfigMaisOuMenos) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [{ valor: 0, texto: 'Livre' }, { valor: 10, texto: '10 s' }, { valor: 15, texto: '15 s' }];

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigMaisOuMenos>) => aoMudar({ ...config, ...parte });
  const ranking = jogadores.filter((j) => placar.vitorias?.[j]).sort((a, b) => placar.vitorias[b] - placar.vitorias[a]);

  function alternarTipo(id: string) {
    const tem = config.tipos.includes(id);
    if (tem && config.tipos.length <= 2) return; // pelo menos 2 tipos
    vibrar('leve');
    mudar({ tipos: tem ? config.tipos.filter((t) => t !== id) : [...config.tipos, id] });
  }

  return (
    <div className="tela">
      <Topo
        titulo="⚖️ Mais ou menos"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="duelo-exemplo">
          <span>🗼</span><b>VS</b><span>🗽</span>
        </div>
        <p>Qual é mais alto? Mais pesado? Mais antigo? Acerte em sequência e faça o recorde! 🔥</p>
        {placar.recorde && <p className="selo" style={{ marginTop: 8 }}>🏆 Recorde: {placar.recorde.sequencia} seguidas ({placar.recorde.nome})</p>}
      </div>

      <section className="cartao">
        <span className="rotulo">Tipos de pergunta</span>
        <div className="opcoes">
          {TIPOS.map((t) => (
            <button key={t.id} className={`opcao multipla ${config.tipos.includes(t.id) ? 'ativa' : ''}`} aria-pressed={config.tipos.includes(t.id)} onClick={() => alternarTipo(t.id)}>
              {t.icone} {t.nome}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Pelo menos 2 tipos.</p>
      </section>

      <section className="cartao">
        <span className="rotulo">Vezes de cada pessoa</span>
        <div className="opcoes">
          {[1, 2, 3].map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => mudar({ rodadas: r })}>{r}</button>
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
                <span className="pontos">{placar.vitorias[nome]} 🏆</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>⚖️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
