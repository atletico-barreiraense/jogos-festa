// "Como jogar" do Telefone sem fio desenhado.
export default function RegrasTelefone() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Não tem ganhador: o objetivo é ver a frase se transformar pelo caminho… e rir no final!</p>

      <h3>✏️ Como funciona</h3>
      <ol>
        <li>Quem começa <strong>escreve uma frase</strong> (ou sorteia uma pronta).</li>
        <li>O próximo vê <strong>só a frase</strong> e faz um <strong>desenho</strong> dela.</li>
        <li>O seguinte vê <strong>só o desenho</strong> e escreve o que acha que é.</li>
        <li>E assim vai, alternando desenho e palpite, até todo mundo participar.</li>
        <li>🎬 No final, o app mostra a corrente inteira, do começo ao fim.</li>
      </ol>

      <h3>🤝 Combinados</h3>
      <ul>
        <li>No desenho, nada de escrever letras ou números!</li>
        <li>Ninguém espia a vez dos outros.</li>
        <li>Não precisa desenhar bem: quanto mais torto, mais engraçado.</li>
      </ul>
    </div>
  );
}
