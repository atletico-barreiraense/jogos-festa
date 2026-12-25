// Ponto de partida do app: pega a <div id="root"> do index.html
// e coloca o componente <App /> dentro dela.
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ProtecaoErro from './components/ProtecaoErro';
import { iniciarAtualizacao } from './lib/atualizacao';
import { ehAppNativo, iniciarNativo } from './lib/nativo';
import { iniciarAnimacoes } from './lib/animacoes';
import { iniciarTeclado } from './lib/teclado';
import { iniciarAbertura } from './lib/abertura';
import { aplicarTamanhoSalvo } from './lib/ajustes';
import { ehPainelDaTv, iniciarCanalDoNavegador, iniciarPainelDaTv } from './lib/painel';
import { iniciarSegundaTela } from './lib/segundaTela';
import '@fontsource-variable/nunito'; // fonte moderna, guardada no app (funciona offline)
import './styles/global.css';

const raiz = ReactDOM.createRoot(document.getElementById('root')!);

if (window.top !== window.self) {
  // 🔒 Outro site abriu o jogo dentro da página dele: mostra só um link para o jogo de verdade
  raiz.render(<a href={location.href} target="_blank" rel="noopener" style={{ color: '#fff', display: 'block', padding: 24 }}>Abrir o Jogos de Festa</a>);
  document.getElementById('abertura')?.remove();
} else if (ehPainelDaTv()) {
  // 📺 Esta página é o painel da TV: só mostra o que o celular manda
  iniciarPainelDaTv();
  void import('./tv/TvPainel').then(({ default: TvPainel }) => {
    raiz.render(<TvPainel />);
    iniciarAbertura();
  });
} else {
  abrirOJogo();
}

function abrirOJogo() {
  aplicarTamanhoSalvo(); // tamanho do texto escolhido nos Ajustes
  iniciarNativo();      // app Android: barras do sistema transparentes
  iniciarAtualizacao(); // procura versões novas do app
  iniciarAnimacoes(document.getElementById('root')); // anima trocas de tela, seleções e listas
  iniciarTeclado(document.getElementById('root'));   // setas, Enter e Esc (DeX, computador, TV)

  iniciarSegundaTela();      // app Android: painel na TV ligada ao celular
  if (!ehAppNativo) iniciarCanalDoNavegador(); // navegador: painel em outra janela (?tv)

  raiz.render(
    <React.StrictMode>
      {/* Última proteção: se algo der muito errado, mostra a tela de "Ops!" em vez de tela branca */}
      <ProtecaoErro>
        <App />
      </ProtecaoErro>
    </React.StrictMode>,
  );

  iniciarAbertura(); // a abertura (que está no index.html) sai quando o app estiver pronto
}
