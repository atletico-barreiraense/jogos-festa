import Topo from '../components/Topo';
import Interruptor from '../components/Interruptor';
import { useAjustes } from '../lib/ajustes';
import Botao from '../components/Botao';
import { ajustarForca, configurarSons, tocar, vibrar, VIBRACOES } from '../lib/sons';
import { COMMIT, DATA_BUILD, VERSAO } from '../lib/atualizacao';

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
        descricao="O celular vibra ao passar a vez, no suspense, no fim do tempo e nos resultados (só Android)"
        ligado={ajustes.vibracao}
        aoMudar={(vibracao) => {
          mudarAjustes({ vibracao });
          if (vibracao) setTimeout(() => navigator.vibrate?.(ajustarForca(VIBRACOES.pegou, ajustes.forcaVibracao === 'forte')), 50); // amostra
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

      {ajustes.vibracao && (
        <section className="cartao">
          <span className="rotulo">📳 Força da vibração</span>
          <div className="opcoes">
            {(['suave', 'forte'] as const).map((f) => (
              <button
                key={f}
                className={`opcao ${ajustes.forcaVibracao === f ? 'ativa' : ''}`}
                data-sem-som
                onClick={() => {
                  mudarAjustes({ forcaVibracao: f });
                  configurarSons({ ...ajustes, forcaVibracao: f }); // já vale para a amostra abaixo
                  vibrar('pegou');
                }}
              >
                {f === 'suave' ? '🪶 Suave' : '💪 Forte'}
              </button>
            ))}
          </div>
          <p className="sutil" style={{ marginTop: 8 }}>
            Se você só ouve o zumbido mas não sente na mão, use <strong>Forte</strong>.
          </p>
          <Botao
            cor="branco"
            style={{ marginTop: 10 }}
            data-sem-som // sem o "clique": assim dá para saber se o que você sente é só a vibração
            onClick={() => {
              // Toca alguns padrões em sequência para sentir como são
              vibrar('passar');
              setTimeout(() => vibrar('toque'), 800);
              setTimeout(() => vibrar('pegou'), 1500);
            }}
          >
            📳 Testar vibração
          </Botao>
        </section>
      )}
      <p className="sutil" style={{ textAlign: 'center', fontSize: '.85rem' }}>
        No iPhone, apps feitos para o navegador não conseguem vibrar (limitação da Apple).
      </p>

      <p className="sutil empurra" style={{ textAlign: 'center' }}>
        Jogos de Festa · feito com 💜
        <br />
        <strong>Versão {VERSAO}</strong> · {new Date(DATA_BUILD).toLocaleDateString('pt-BR')}
        <br />
        <small style={{ opacity: 0.6 }}>compilação {COMMIT}</small>
      </p>
    </div>
  );
}
