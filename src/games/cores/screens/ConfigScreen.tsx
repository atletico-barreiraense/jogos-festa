import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import Interruptor from '../../../components/Interruptor';
import Garrafa from '../Garrafa';
import { CORES, QUANTIDADES, TEMPOS } from '../logic';
import type { ConfigCores, PlacarCores } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigCores;
  placar: PlacarCores;
  aoMudar: (c: ConfigCores) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const NIVEL: Record<number, string> = { 4: 'Fácil', 6: 'Médio', 8: 'Difícil', 10: 'Mestre' };

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const comVitoria = jogadores.filter((n) => placar[n] > 0).sort((a, b) => placar[b] - placar[a]);
  return (
    <div className="tela">
      <Topo
        titulo="🌈 Ordem das cores"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="vitrine-garrafas" aria-hidden="true">{CORES.slice(0, config.quantas).map((c) => <Garrafa key={c.id} cor={c.id} />)}</div>
        <p>As garrafas têm uma <strong>ordem escondida</strong>. O app só diz quantas estão no lugar certo!</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Jeito de jogar</span>
        <div className="escolhas">
          <button className={`escolha ${config.modo === 'cada' ? 'ativa' : ''}`} onClick={() => aoMudar({ ...config, modo: 'cada' })}>
            <span className="escolha-icone">🙋</span>
            <strong>Cada um na sua vez</strong>
            <small>Vence quem completar conferindo menos vezes.</small>
          </button>
          <button className={`escolha ${config.modo === 'roda' ? 'ativa' : ''}`} onClick={() => aoMudar({ ...config, modo: 'roda' })}>
            <span className="escolha-icone">🔄</span>
            <strong>Em roda</strong>
            <small>Uma troca por vez. Vence quem completar.</small>
          </button>
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Garrafas</span>
        <div className="opcoes">
          {QUANTIDADES.map((q) => (
            <button key={q} className={`opcao ${config.quantas === q ? 'ativa' : ''}`} onClick={() => aoMudar({ ...config, quantas: q })}>{q}</button>
          ))}
        </div>
        <p className="sutil">{NIVEL[config.quantas]}</p>
      </section>

      {config.modo === 'cada' && (
        <section className="cartao">
          <span className="rotulo">Tempo de cada pessoa</span>
          <div className="opcoes">
            {TEMPOS.map((t) => (
              <button key={t} className={`opcao ${config.tempo === t ? 'ativa' : ''}`} onClick={() => aoMudar({ ...config, tempo: t })}>{t === 0 ? 'Livre' : `${t / 60} min`}</button>
            ))}
          </div>
        </section>
      )}

      {config.modo === 'cada' && (
        <section className="cartao">
          <Interruptor
            icone="📺"
            titulo="Resposta na TV"
            descricao="Com uma TV ligada ao celular, a turma vê a resposta e as trocas ao vivo. Quem joga fica de costas para ela."
            ligado={config.respostaNaTv}
            aoMudar={(v) => aoMudar({ ...config, respostaNaTv: v })}
          />
        </section>
      )}

      {comVitoria.length > 0 && (
        <section className="cartao">
          <span className="rotulo">🏆 Vitórias</span>
          <ol className="lista">
            {comVitoria.map((nome) => (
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
        <Botao cor="verde" onClick={aoComecar}>🌈 Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
