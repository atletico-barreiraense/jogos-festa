// "Como jogar" do Pensando igual
export default function RegrasPensando() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Pensar igual à maioria! Não vale a resposta mais criativa: vale a que os outros também vão escrever.</p>

      <h3>💭 Cada rodada</h3>
      <ol>
        <li>Aparece um tema, como <em>"Uma fruta amarela"</em>.</li>
        <li>O celular passa de mão em mão e cada um escreve uma resposta escondido.</li>
        <li>O app junta as respostas iguais (sem ligar para acentos, maiúsculas ou plural).</li>
        <li>Respostas diferentes que querem dizer a mesma coisa? A turma toca nas duas para <strong>juntar</strong>.</li>
      </ol>

      <h3>⭐ Pontos</h3>
      <ul>
        <li>Quem está no <strong>grupo maior</strong> ganha 1 ponto.</li>
        <li>Empate entre os maiores: todos eles pontuam.</li>
        <li>Cada um escreveu uma coisa diferente? Ninguém pontua.</li>
      </ul>

      <h3>🏁 No final</h3>
      <p>Ganha quem fez mais pontos. Também aparecem a 💭 mente coletiva (quem mais combinou) e o 🦄 do contra (quem mais ficou sozinho).</p>
    </div>
  );
}
