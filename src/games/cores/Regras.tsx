// "Como jogar" do Ordem das cores
export default function RegrasCores() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Existe uma ordem escondida de garrafas coloridas. Descubra qual é, trocando as suas de lugar!</p>

      <h3>👆 Como trocar</h3>
      <p>Toque numa garrafa e depois na outra, ou arraste uma até a outra.</p>

      <h3>🙋 Cada um na sua vez</h3>
      <ul>
        <li>Arrume as garrafas e toque em <strong>Conferir</strong>. O app só diz <strong>quantas</strong> estão no lugar certo, nunca quais.</li>
        <li>Vence quem completar conferindo <strong>menos vezes</strong>. Empatou? Vale o menor tempo.</li>
        <li>Se o tempo acabar, vale quantas garrafas ficaram no lugar.</li>
        <li><strong>📺 Com uma TV ligada ao celular:</strong> quem joga fica de costas para ela. A turma vê a resposta e as trocas ao vivo, mas não pode dar dica!</li>
      </ul>

      <h3>🔄 Em roda</h3>
      <ul>
        <li>A ordem é a mesma para todos, e ninguém vê a resposta (nem na TV).</li>
        <li>Na sua vez, troque <strong>duas garrafas</strong>. O app diz quantas ficaram certas e passa a vez.</li>
        <li>Quem fizer a troca que completa a ordem vence.</li>
      </ul>

      <h3>💡 Dica</h3>
      <p>Troque só duas por vez e compare com o número de antes: se subiu, você está no caminho.</p>
    </div>
  );
}
