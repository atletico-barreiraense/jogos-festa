// Ponto de partida do app: pega a <div id="root"> do index.html
// e coloca o componente <App /> dentro dela.
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '@fontsource-variable/fredoka'; // fonte arredondada, guardada no app (funciona offline)
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
