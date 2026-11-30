// "Como jogar" do Quiz em times.
export default function RegrasQuiz() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Responder perguntas de conhecimentos gerais e ser o primeiro a chegar ao fim da trilha. 🏁</p>

      <h3>🧠 Como funciona</h3>
      <ol>
        <li>Na sua vez, a roleta sorteia a <strong>categoria</strong>.</li>
        <li>Vocês escolhem a dificuldade: <strong>🟢 Fácil</strong> anda 1 casa, <strong>🟡 Médio</strong> anda 2, <strong>🔴 Difícil</strong> anda 3.</li>
        <li>Leiam a pergunta, conversem e toquem na resposta antes do tempo acabar.</li>
        <li>Acertou: anda na trilha. Errou: o <strong>próximo pode roubar</strong> (respondendo entre as que sobraram) e anda 1 casa se acertar.</li>
        <li>Quem chegar primeiro à linha de chegada vence!</li>
      </ol>

      <h3>🤝 Combinados</h3>
      <ul>
        <li>Nada de pesquisar na internet!</li>
        <li>No modo times, só o time da vez responde (os outros ficam quietinhos… até a roubada).</li>
      </ul>
    </div>
  );
}
