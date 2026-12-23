// Ponto de partida do app: pega a <div id="root"> do index.html
// e coloca o componente <App /> dentro dela.
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ProtecaoErro from './components/ProtecaoErro';
import { iniciarAtualizacao } from './lib/atualizacao';
import { iniciarNativo } from './lib/nativo';
import { iniciarAnimacoes } from './lib/animacoes';
import { iniciarTeclado } from './lib/teclado';
import { iniciarAbertura } from './lib/abertura';
import { aplicarTamanhoSalvo } from './lib/ajustes';
import '@fontsource-variable/nunito'; // fonte moderna, guardada no app (funciona offline)
import './styles/global.css';

aplicarTamanhoSalvo(); // tamanho do texto escolhido nos Ajustes
iniciarNativo();      // app Android: barras do sistema transparentes
iniciarAtualizacao(); // procura versões novas do app
iniciarAnimacoes(document.getElementById('root')); // anima trocas de tela, seleções e listas
iniciarTeclado(document.getElementById('root'));   // setas, Enter e Esc (DeX, computador, TV)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* Última proteção: se algo der muito errado, mostra a tela de "Ops!" em vez de tela branca */}
    <ProtecaoErro>
      <App />
    </ProtecaoErro>
  </React.StrictMode>,
);

iniciarAbertura(); // a abertura (que está no index.html) sai quando o app estiver pronto
