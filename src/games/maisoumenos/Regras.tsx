// "Como jogar" do Mais ou menos.
export default function RegrasMaisOuMenos() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Acertar o máximo de comparações seguidas: o que é mais alto, mais pesado, mais antigo…</p>

      <h3>⚖️ Como funciona</h3>
      <ol>
        <li>Na sua vez, aparecem duas coisas e uma pergunta (ex.: <strong>Qual é mais alto?</strong>).</li>
        <li>Toque na sua resposta: os números aparecem na hora.</li>
        <li>Acertou? A sequência sobe 🔥 e vem outra dupla. Errou? Passa o celular.</li>
        <li>10 acertos seguidos: <strong>Perfeito!</strong> e a vez termina.</li>
        <li>No fim, vence quem acertou mais (empate: a maior sequência desempata).</li>
      </ol>

      <h3>📏 Os números</h3>
      <ul>
        <li>São valores aproximados, de fontes conhecidas.</li>
        <li>O app só compara coisas com uma diferença clara: nada de empate técnico!</li>
      </ul>
    </div>
  );
}
