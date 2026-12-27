import { BONUS_ADIVINHOU, TENTATIVAS } from './logic';

// "Como jogar" do Voz ao contrário
export default function RegrasAoContrario() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Imitar uma frase tocada <strong>de trás para frente</strong>. O app desvira a sua imitação: se ficou boa, dá para entender a frase!</p>

      <h3>🎙️ Cada rodada</h3>
      <ol>
        <li>Quem é <strong>mestre</strong> vai para um canto e grava uma frase, sem ninguém ouvir.</li>
        <li>O app toca a frase ao contrário para todos.</li>
        <li>Cada um ouve e imita aquele som maluco. Dá para gravar até {TENTATIVAS} vezes.</li>
        <li>O app desvira as imitações, uma por uma, e dá uma nota de 0 a 100.</li>
        <li>A turma tenta adivinhar qual era a frase.</li>
      </ol>

      <h3>⭐ Pontos</h3>
      <ul>
        <li>Cada um ganha a <strong>nota da própria imitação</strong>.</li>
        <li>Quem é mestre ganha a <strong>média</strong> das notas: vale escolher uma frase boa de imitar.</li>
        <li>Adivinhou a frase primeiro: <strong>+{BONUS_ADIVINHOU}</strong>.</li>
      </ul>

      <h3>💡 Dicas</h3>
      <p>Ouça devagar (🐢), divida em pedaços e copie o som, sem tentar entender. Um lugar sem barulho ajuda na nota.</p>

      <h3>🔒 As gravações</h3>
      <p>Ficam só na memória do celular e somem quando a rodada termina. Nada é salvo nem enviado.</p>
    </div>
  );
}
