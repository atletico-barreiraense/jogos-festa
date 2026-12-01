// "Como jogar" do Quem disse?
export default function RegrasQuemDisse() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Responder sem se entregar… e descobrir quem escreveu cada resposta quando for a sua vez de ser detetive.</p>

      <h3>🗣️ Cada rodada</h3>
      <ol>
        <li>Aparece uma pergunta para todo mundo (dá para trocar ou escrever uma pergunta da turma).</li>
        <li>O celular passa de mão em mão e cada um escreve a sua resposta escondido. O detetive da rodada não escreve.</li>
        <li>O detetive lê as respostas, embaralhadas, e escolhe quem escreveu cada uma.</li>
        <li>Revelação: cada resposta mostra quem escreveu de verdade.</li>
      </ol>

      <h3>⭐ Pontos</h3>
      <ul>
        <li>O detetive ganha <strong>1 ponto por acerto</strong>.</li>
        <li>Quem <strong>enganou o detetive</strong> também ganha 1 ponto. Vale responder de um jeito que não pareça você!</li>
      </ul>

      <h3>🏁 No final</h3>
      <p>Ganha quem fez mais pontos. Também aparecem o 🕵️ melhor detetive e a 🎭 cara de paisagem (quem mais enganou).</p>
    </div>
  );
}
