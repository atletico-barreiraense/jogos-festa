// "Como jogar" do Palavras proibidas.
export default function RegrasProibidas() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Fazer o seu time adivinhar a palavra <strong>sem dizer as palavras proibidas</strong>.</p>

      <h3>🚫 Como funciona</h3>
      <ol>
        <li>Os times se alternam. Na vez do seu time, alguém é o <strong>explicador</strong>.</li>
        <li>Aparece uma palavra e, embaixo, <strong>4 palavras proibidas</strong>. Explique sem dizer nenhuma delas, nem a palavra!</li>
        <li><strong>Um fiscal do outro time</strong> olha a tela junto. Falou uma proibida? Ele grita e toca em <strong>🚨 Falou proibida!</strong> (−1 ponto).</li>
        <li>Time acertou: <strong>✅ Acertaram</strong> (+1 ponto). Difícil demais: <strong>⏭️ Pular</strong>.</li>
        <li>Depois das rodadas, o time com mais pontos vence!</li>
      </ol>

      <h3>🙅 Também não vale</h3>
      <ul>
        <li>Dizer pedaços das palavras (ex.: "sol" para "Solar"), nem palavras da mesma família.</li>
        <li>Fazer gestos ou mímica, soletrar, ou dizer "rima com…".</li>
        <li>Falar em outra língua a palavra proibida.</li>
      </ul>
    </div>
  );
}
