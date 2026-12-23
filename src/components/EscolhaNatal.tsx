import { useState } from 'react';
import Botao from './Botao';
import Janela from './Janela';
import { useAjustes } from '../lib/ajustes';
import { JOGOS_COM_NATAL, OPCOES_NATAL, temporadaDeNatal } from '../lib/natal';
import { useSalvo } from '../lib/useSalvo';
import { useVoltar } from '../lib/voltar';
import { vibrar } from '../lib/sons';

// As três opções do pacote de Natal: desligado, misturado ou só Natal.
export default function EscolhaNatal() {
  const { ajustes, mudarAjustes } = useAjustes();
  return (
    <>
      <div className="opcoes">
        {OPCOES_NATAL.map((o) => (
          <button
            key={o.valor}
            className={`opcao ${ajustes.natal === o.valor ? 'ativa' : ''}`}
            aria-pressed={ajustes.natal === o.valor}
            onClick={() => { vibrar('leve'); mudarAjustes({ natal: o.valor }); }}
          >
            {o.icone} {o.nome}
          </button>
        ))}
      </div>
      <p className="sutil" style={{ marginTop: 8 }}>{OPCOES_NATAL.find((o) => o.valor === ajustes.natal)?.texto}</p>
    </>
  );
}

function JanelaNatal({ aoFechar }: { aoFechar: () => void }) {
  useVoltar(aoFechar);
  return (
    <Janela titulo="🎄 Natal e Ano-Novo" aoFechar={aoFechar}>
      <p style={{ textAlign: 'center' }}>Palavras, perguntas e enigmas das festas para {JOGOS_COM_NATAL}.</p>
      <div><EscolhaNatal /></div>
      <p className="sutil" style={{ textAlign: 'center' }}>Dá para mudar quando quiser, aqui ou em ⚙️ Ajustes.</p>
      <Botao cor="verde" onClick={aoFechar}>Pronto</Botao>
    </Janela>
  );
}

/** Na configuração das brincadeiras: só aparece com o pacote ligado, para ninguém estranhar. */
export function AvisoNatal() {
  const { ajustes } = useAjustes();
  if (ajustes.natal === 'nao') return null;
  return (
    <section className="cartao cartao-natal">
      <span className="rotulo">🎄 Pacote de Natal e Ano-Novo</span>
      <EscolhaNatal />
    </section>
  );
}

/**
 * Na tela inicial: na época das festas, um convite (que dá para dispensar até o ano que vem).
 * Com o pacote ligado, vira um lembrete pequeno, para desligar fácil quando as festas passarem.
 */
export function ConviteNatal() {
  const { ajustes } = useAjustes();
  const [dispensado, setDispensado] = useSalvo<number>('menu:natal-dispensado', 0);
  const [aberta, setAberta] = useState(false);
  const temporada = temporadaDeNatal(new Date());
  const ligado = ajustes.natal !== 'nao';
  const janela = aberta && <JanelaNatal aoFechar={() => setAberta(false)} />;

  if (ligado) {
    return (
      <>
        <button className="lembrete-natal" onClick={() => setAberta(true)}>
          🎄 Pacote de Natal: <strong>{OPCOES_NATAL.find((o) => o.valor === ajustes.natal)?.nome}</strong> · mudar
        </button>
        {janela}
      </>
    );
  }
  if (!janela && (temporada === null || dispensado === temporada)) return null;
  return (
    <>
      <section className="cartao cartao-natal convite-natal" aria-label="Pacote de Natal">
        <span className="convite-natal-icone" aria-hidden>🎄</span>
        <span className="convite-natal-texto">
          <strong>Pacote de Natal e Ano-Novo</strong>
          <small>Quer colocar as festas nas brincadeiras? É opcional.</small>
        </span>
        <span className="convite-natal-botoes">
          <button className="opcao" onClick={() => setAberta(true)}>Ver opções</button>
          <button className="opcao" onClick={() => { vibrar('leve'); if (temporada !== null) setDispensado(temporada); }}>Agora não</button>
        </span>
      </section>
      {janela}
    </>
  );
}
