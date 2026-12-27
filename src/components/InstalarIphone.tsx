import { useState } from 'react';
import Botao from './Botao';
import Janela from './Janela';
import { ehAppNativo } from '../lib/nativo';
import { navegadorDeOutroApp, podeInstalarNoIphone } from '../lib/iphone';
import { useVoltar } from '../lib/voltar';

// 🍎 No iPhone, instala-se pelo menu "Compartilhar". O app mostra o caminho.
export default function InstalarIphone() {
  const [aberta, setAberta] = useState(false);
  if (ehAppNativo || !podeInstalarNoIphone()) return null;
  return (
    <>
      <Botao cor="fantasma" onClick={() => setAberta(true)}>📲 Instalar no iPhone</Botao>
      {aberta && <Passos aoFechar={() => setAberta(false)} />}
    </>
  );
}

function Passos({ aoFechar }: { aoFechar: () => void }) {
  useVoltar(aoFechar);
  const outroApp = navegadorDeOutroApp(navigator.userAgent);
  return (
    <Janela titulo="📲 Instalar no iPhone" aoFechar={aoFechar}>
      <div className="regras">
        {outroApp && <p>⚠️ Você abriu o jogo dentro de outro app. Primeiro, use o menu dele para <strong>abrir no Safari</strong>.</p>}
        <ol>
          <li>
            Toque em <strong>Compartilhar</strong>{' '}
            <svg className="icone-compartilhar" viewBox="0 0 24 24" aria-hidden><path d="M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2" /></svg>
            , na barra do Safari. (Se não aparecer, toque antes em <strong>•••</strong>.)
          </li>
          <li>Desça a lista e toque em <strong>Adicionar à Tela de Início</strong>.</li>
          <li>Toque em <strong>Adicionar</strong>. Pronto: abra o jogo pelo ícone novo!</li>
        </ol>
        <p>Assim ele abre em tela cheia, funciona sem internet, e o iPhone não apaga os seus dados quando você fica dias sem jogar.</p>
        <p className="sutil">O app instalado começa vazio. Já tem jogadores e placares aqui? Copie em <strong>⚙️ Ajustes → Seus dados</strong> e cole lá.</p>
      </div>
      <Botao onClick={aoFechar}>Entendi!</Botao>
    </Janela>
  );
}
