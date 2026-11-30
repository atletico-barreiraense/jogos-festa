// "Como jogar" do Verdade ou desafio.
export default function RegrasVerdade() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Responder com sinceridade ou cumprir desafios. Quem cumprir mais é o mais corajoso!</p>

      <h3>🍾 Como funciona</h3>
      <ol>
        <li>Gire a garrafa: ela para apontando para alguém.</li>
        <li>A pessoa escolhe <strong>🗣️ Verdade</strong> (responder uma pergunta) ou <strong>🎯 Desafio</strong> (fazer alguma coisa).</li>
        <li>Escolheu verdade 2 vezes seguidas? Na próxima, é desafio obrigatório!</li>
        <li>Cumpriu: <strong>✅ +1 ponto</strong>. Não quis fazer: <strong>🐔 Arregou</strong> (ganha uma galinha).</li>
        <li>No final: 🦁 o mais corajoso e 🐔 a galinha da noite.</li>
      </ol>

      <h3>🤝 Combinados</h3>
      <ul>
        <li>Ninguém é obrigado a nada: arregar faz parte do jogo!</li>
        <li>Respeito sempre. Se alguém ficar desconfortável, pule a carta.</li>
      </ul>
    </div>
  );
}
