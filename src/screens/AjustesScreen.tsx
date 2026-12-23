import Topo from '../components/Topo';
import Interruptor from '../components/Interruptor';
import { salvar } from '../lib/storage';
import { useAjustes, type TamanhoTexto } from '../lib/ajustes';
import Botao from '../components/Botao';
import SeusDados from '../components/SeusDados';
import EscolhaNatal from '../components/EscolhaNatal';
import { JOGOS_COM_NATAL } from '../lib/natal';
import { useState } from 'react';
import { ajustarForca, configurarSons, diagnosticarVibracao, tocar, vibrar, VIBRACOES } from '../lib/sons';
import { COMMIT, DATA_BUILD, VERSAO } from '../lib/atualizacao';

const URL_PRIVACIDADE = 'https://atletico-barreiraense.github.io/jogos-festa/privacidade.html';
const URL_CONTATO = 'https://github.com/atletico-barreiraense/jogos-festa/issues';
import { ehAppNativo } from '../lib/nativo';
import { ligarPainelNaTv, useSegundaTela } from '../lib/segundaTela';

// Ajustes gerais: som, vibração e jeito de revelar o papel secreto.
const TAMANHOS: { valor: TamanhoTexto; nome: string; amostra: number }[] = [
  { valor: 'normal', nome: 'Normal', amostra: 1 },
  { valor: 'grande', nome: 'Grande', amostra: 1.2 },
  { valor: 'enorme', nome: 'Enorme', amostra: 1.4 },
];

export default function AjustesScreen({ aoVoltar }: { aoVoltar: () => void }) {
  const { ajustes, mudarAjustes } = useAjustes();
  const tv = useSegundaTela();
  const [diagnostico, setDiagnostico] = useState<ReturnType<typeof diagnosticarVibracao> | null>(null);

  return (
    <div className="tela duas-colunas">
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
          if (vibracao) {
            configurarSons({ ...ajustes, vibracao: true });
            setTimeout(() => (ehAppNativo ? vibrar('pegou') : navigator.vibrate?.(ajustarForca(VIBRACOES.pegou, ajustes.forcaVibracao === 'forte'))), 50); // amostra
          }
        }}
      />

      <Interruptor
        icone="💡"
        titulo="Dicas de primeira vez"
        descricao="Mostra como jogar em 3 passos na primeira vez que uma brincadeira é aberta (em cada perfil). Ligar de novo mostra todas outra vez."
        ligado={ajustes.dicasPrimeiraVez}
        aoMudar={(dicasPrimeiraVez) => {
          mudarAjustes({ dicasPrimeiraVez });
          if (dicasPrimeiraVez) salvar('menu:tutoriais', []);
        }}
      />

      {ehAppNativo && (
        <Interruptor
          icone="📺"
          titulo="Painel na TV"
          descricao="Com o celular ligado numa TV (cabo, Smart View ou DeX), ela mostra o placar, o tempo e de quem é a vez. Os segredos ficam no celular. No DeX, abra o jogo na tela do celular."
          ligado={tv.ligado}
          aoMudar={ligarPainelNaTv}
        />
      )}

      <section className="cartao">
        <span className="rotulo">🔠 Tamanho do texto</span>
        <div className="opcoes">
          {TAMANHOS.map((t) => (
            <button
              key={t.valor}
              className={`opcao ${ajustes.tamanhoTexto === t.valor ? 'ativa' : ''}`}
              aria-label={`Texto ${t.nome}`}
              onClick={() => mudarAjustes({ tamanhoTexto: t.valor })}
            >
              <span style={{ fontSize: `${t.amostra}rem`, fontWeight: 900, lineHeight: 1 }}>Aa</span> {t.nome}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Letras maiores no app todo: bom para quem enxerga pior ou joga de longe.</p>
      </section>

      <section className="cartao">
        <span className="rotulo">🎄 Pacote de Natal e Ano-Novo</span>
        <EscolhaNatal />
        <p className="sutil">Vale para {JOGOS_COM_NATAL}.</p>
      </section>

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
            {ehAppNativo
              ? 'Escolha a que for mais gostosa na mão.'
              : 'Se você só ouve o zumbido mas não sente na mão, use Forte.'}
          </p>
          <Botao
            cor="branco"
            style={{ marginTop: 10 }}
            data-sem-som // sem o "clique": assim dá para saber se o que você sente é só a vibração
            onClick={() => setDiagnostico(diagnosticarVibracao())}
          >
            📳 Testar vibração
          </Botao>
          {diagnostico && (
            <p className="aviso" style={{ marginTop: 10 }}>
              {diagnostico === 'sem-recurso' &&
                '❌ Este navegador não tem vibração. Acontece no iPhone e em alguns navegadores (como o Firefox). No Android, use o Chrome.'}
              {diagnostico === 'recusou' &&
                '❌ O navegador recusou a vibração. Tente abrir o app pelo Chrome e tocar no botão de novo.'}
              {diagnostico === 'nativo' &&
                '✅ Usando a resposta tátil do sistema (a mesma do teclado). Funciona até no modo silencioso, se a "resposta ao toque" estiver ligada nas configurações do celular.'}
              {diagnostico === 'aceitou' &&
                '✅ O navegador aceitou o pedido. Se o celular não vibrou, confira: modo silencioso ou "Não perturbe", economia de bateria e a intensidade da vibração nas configurações do celular.'}
            </p>
          )}
        </section>
      )}
      {!ehAppNativo && (
        <p className="sutil" style={{ textAlign: 'center', fontSize: '.85rem' }}>
          No navegador, a vibração não funciona no modo silencioso nem no iPhone.
          No <strong>app Android</strong>, ela usa a resposta tátil do sistema e funciona no silencioso.
        </p>
      )}

      <SeusDados />

      <section className="cartao sobre-app empurra">
        <span className="rotulo">ℹ️ Sobre o app</span>
        <p>
          <strong>Jogos de Festa</strong> · versão {VERSAO}{ehAppNativo ? ' (app Android)' : ''}
          <br />
          <span className="sutil">{new Date(DATA_BUILD).toLocaleDateString('pt-BR')} · compilação {COMMIT}</span>
        </p>
        <p className="sutil">🔒 Seus dados ficam só neste aparelho: o app não coleta nem envia nada.</p>
        <div className="sobre-links">
          <a className="botao-mini-link" href={URL_PRIVACIDADE} target="_blank" rel="noopener noreferrer">🔒 Política de privacidade</a>
          <a className="botao-mini-link" href={URL_CONTATO} target="_blank" rel="noopener noreferrer">💬 Sugestões e problemas</a>
        </div>
        <p className="sutil" style={{ textAlign: 'center', marginTop: 4 }}>Feito com 💜</p>
      </section>
    </div>
  );
}
