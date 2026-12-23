import Botao from '../../../components/Botao';
import { useNaTv } from '../../../components/AbrirJogo';
import Topo from '../../../components/Topo';
import Interruptor from '../../../components/Interruptor';
import type { ConfigProvavel, ModoProvavel } from '../types';

type Props = {
  config: ConfigProvavel;
  aoMudar: (c: ConfigProvavel) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const MODOS: { valor: ModoProvavel; icone: string; titulo: string; texto: string }[] = [
  { valor: 'apontar', icone: '👉', titulo: 'Apontar juntos', texto: 'Rápido: todo mundo aponta ao mesmo tempo.' },
  { valor: 'secreto', icone: '🤫', titulo: 'Voto secreto', texto: 'Cada um vota escondido, passando o celular.' },
];

export default function ConfigScreen({ config, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const naTv = useNaTv();
  const mudar = (parte: Partial<ConfigProvavel>) => aoMudar({ ...config, ...parte });
  return (
    <div className="tela">
      <Topo
        titulo="🙋 Quem é mais provável…"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🫵</div>
        <p>…de esquecer o próprio aniversário? 🤔 Todo mundo aponta para alguém!</p>
      </div>

      <section className="cartao">
        <span className="rotulo">Como votar</span>
        <div className="escolhas">
          {MODOS.map((m) => (
            <button key={m.valor} className={`escolha ${config.modo === m.valor ? 'ativa' : ''}`} onClick={() => mudar({ modo: m.valor })}>
              <span className="escolha-icone">{m.icone}</span>
              <strong>{m.titulo}</strong>
              <small>{naTv && m.valor === 'secreto' ? 'Precisa do celular na mão: na TV, todos veem os votos.' : m.texto}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Quantas perguntas</span>
        <div className="opcoes">
          {[10, 15, 20].map((q) => (
            <button key={q} className={`opcao ${config.quantidade === q ? 'ativa' : ''}`} onClick={() => mudar({ quantidade: q })}>{q}</button>
          ))}
        </div>
      </section>

      <Interruptor
        icone="🌶️"
        titulo="Perguntas apimentadas"
        descricao="Mais provocativas (namoro, ex, fofoca…), sem baixaria. Para adultos."
        ligado={config.apimentado}
        aoMudar={(apimentado) => mudar({ apimentado })}
      />

      {/* Botão de começar fixo no rodapé: sempre à mão, mesmo com a tela comprida */}
      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>▶️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
