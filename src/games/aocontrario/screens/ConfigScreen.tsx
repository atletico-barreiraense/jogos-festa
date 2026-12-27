import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import { temMicrofone } from '../../../lib/microfone';
import { ranking, RODADAS } from '../logic';
import type { ConfigAoContrario, PlacarAoContrario } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigAoContrario;
  placar: PlacarAoContrario;
  aoMudar: (c: ConfigAoContrario) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const comVitoria = ranking(jogadores.filter((n) => placar[n] > 0), placar);
  return (
    <div className="tela">
      <Topo
        titulo="🎙️ Voz ao contrário"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🎙️</div>
        <p>Imite uma frase <strong>de trás para frente</strong>. O app desvira a sua voz e dá a nota!</p>
      </div>

      {!temMicrofone() && <p className="aviso-microfone" role="alert">⚠️ Este aparelho (ou navegador) não deixa usar o microfone, e a brincadeira precisa dele.</p>}

      <section className="cartao">
        <span className="rotulo">Rodadas</span>
        <div className="opcoes">
          {RODADAS.map((r) => (
            <button key={r} className={`opcao ${config.rodadas === r ? 'ativa' : ''}`} onClick={() => aoMudar({ ...config, rodadas: r })}>{r}</button>
          ))}
        </div>
        <p className="sutil">Quem grava a frase muda a cada rodada.</p>
      </section>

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

      <p className="sutil" style={{ textAlign: 'center' }}>🔒 As vozes ficam só na memória do celular: nada é salvo nem enviado.</p>

      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar} disabled={!temMicrofone()}>🎙️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
