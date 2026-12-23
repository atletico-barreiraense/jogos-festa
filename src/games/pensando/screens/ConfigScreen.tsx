import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import Avatar from '../../../components/Avatar';
import { RODADAS } from '../logic';
import type { ConfigPensando, PlacarPensando } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigPensando;
  placar: PlacarPensando;
  aoMudar: (c: ConfigPensando) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const ranking = Object.keys(placar).filter((n) => jogadores.includes(n) && placar[n] > 0).sort((a, b) => placar[b] - placar[a]);
  return (
    <div className="tela">
      <Topo
        titulo="💭 Pensando igual"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">💭</div>
        <p>Cada um escreve escondido. Ganha ponto quem <strong>pensou igual à maioria</strong>!</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Rodadas</span>
        <div className="opcoes">
          {RODADAS.map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => aoMudar({ ...config, rodadas: r })}>{r}</button>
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
        <Botao cor="verde" onClick={aoComecar}>💭 Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
