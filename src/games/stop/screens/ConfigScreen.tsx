import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import Interruptor from '../../../components/Interruptor';
import type { ConfigStop, PlacarStop } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigStop;
  placar: PlacarStop;
  aoMudar: (c: ConfigStop) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigStop>) => aoMudar({ ...config, ...parte });
  const ranking = jogadores.filter((j) => placar[j]).sort((a, b) => placar[b] - placar[a]);
  return (
    <div className="tela">
      <Topo
        titulo="⚡ Stop relâmpago"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="letra-stop pequena">M</div>
        <p>🍎 Fruta com M… rápido! Celular no meio da roda, respostas na ponta da língua. ⚡</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Tempo para responder</span>
        <div className="opcoes">
          {[5, 8, 12].map((t) => (
            <button key={t} className={`opcao ${config.tempo === t ? 'ativa' : ''}`} onClick={() => mudar({ tempo: t })}>{t} s</button>
          ))}
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Vidas</span>
        <div className="opcoes">
          {[1, 2, 3].map((v) => (
            <button key={v} className={`opcao ${config.vidas === v ? 'ativa' : ''}`} onClick={() => mudar({ vidas: v })}>{'❤️'.repeat(v)}</button>
          ))}
        </div>
      </section>

      <section className="cartao" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Interruptor icone="⚡" titulo="Fica mais rápido" descricao="Cada letra nova tem 1 segundo a menos (no mínimo 3)." ligado={config.acelerar} aoMudar={(v) => mudar({ acelerar: v })} />
        <Interruptor icone="🧩" titulo="Letras difíceis" descricao="Inclui H, I, J, O, Q, U e Z." ligado={config.dificeis} aoMudar={(v) => mudar({ dificeis: v })} />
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
        <Botao cor="verde" onClick={aoComecar}>⚡ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
