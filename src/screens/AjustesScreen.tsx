import Topo from '../components/Topo';
import { useAjustes } from '../lib/ajustes';
import { tocar } from '../lib/sons';

// Ajustes gerais: som, vibração e jeito de revelar o papel secreto.
export default function AjustesScreen({ aoVoltar }: { aoVoltar: () => void }) {
  const { ajustes, mudarAjustes } = useAjustes();

  return (
    <div className="tela">
      <Topo titulo="⚙️ Ajustes" aoVoltar={aoVoltar} />

      <Interruptor
        icone={ajustes.som ? '🔊' : '🔇'}
        titulo="Sons"
        descricao="Efeitos ao tocar, revelar, no fim do tempo e na vitória"
        ligado={ajustes.som}
        aoMudar={(som) => {
          mudarAjustes({ som });
          if (som) setTimeout(() => tocar('revelar'), 50);
        }}
      />

      <Interruptor
        icone="📳"
        titulo="Vibração"
        descricao="O celular vibra em momentos importantes"
        ligado={ajustes.vibracao}
        aoMudar={(vibracao) => {
          mudarAjustes({ vibracao });
          if (vibracao) navigator.vibrate?.(120);
        }}
      />

      <section className="cartao">
        <span className="rotulo">🃏 Como ver o papel secreto</span>
        <div className="opcoes">
          <button className={`opcao ${ajustes.revelar === 'segurar' ? 'ativa' : ''}`} onClick={() => mudarAjustes({ revelar: 'segurar' })}>
            ✋ Segurar o dedo
          </button>
          <button className={`opcao ${ajustes.revelar === 'tocar' ? 'ativa' : ''}`} onClick={() => mudarAjustes({ revelar: 'tocar' })}>
            👆 Tocar
          </button>
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>
          {ajustes.revelar === 'segurar'
            ? 'O papel aparece só enquanto o dedo está na carta. Soltou, escondeu! Mais seguro contra espiadas.'
            : 'Toque para virar a carta e toque em "Esconder" antes de passar o celular.'}
        </p>
      </section>

      <p className="sutil empurra" style={{ textAlign: 'center' }}>
        Jogos de Festa · feito com 💜
      </p>
    </div>
  );
}

type PropsInterruptor = {
  icone: string;
  titulo: string;
  descricao: string;
  ligado: boolean;
  aoMudar: (ligado: boolean) => void;
};

function Interruptor({ icone, titulo, descricao, ligado, aoMudar }: PropsInterruptor) {
  return (
    <button className="ajuste" role="switch" aria-checked={ligado} onClick={() => aoMudar(!ligado)}>
      <span style={{ fontSize: '1.8rem' }}>{icone}</span>
      <span className="texto">
        {titulo}
        <small>{descricao}</small>
      </span>
      <span className={`interruptor ${ligado ? 'ligado' : ''}`} />
    </button>
  );
}
