// "Como jogar" da Mímica.
export default function RegrasMimica() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Fazer o seu time adivinhar o máximo de palavras só com gestos, antes do tempo acabar.</p>

      <h3>🎭 Como funciona</h3>
      <ol>
        <li>Os times se alternam. Na vez do seu time, o app diz quem vai fazer a mímica.</li>
        <li>Só quem faz a mímica olha a tela. Aparece uma palavra: faça a mímica <strong>sem falar e sem fazer sons</strong>!</li>
        <li>O time acertou? Toque em <strong>✅ Acertaram!</strong> e vem outra palavra. Difícil demais? <strong>⏭️ Pular</strong>.</li>
        <li>Cada acerto vale <strong>1 ponto</strong> para o time.</li>
        <li>Depois das rodadas, o time com mais pontos vence!</li>
      </ol>

      <h3>🚫 Não vale</h3>
      <ul>
        <li>Falar, cochichar ou fazer barulhos.</li>
        <li>Escrever no ar ou apontar letras.</li>
        <li>Apontar para objetos que estão na sala (a não ser que o grupo combine que pode).</li>
      </ul>
    </div>
  );
}
