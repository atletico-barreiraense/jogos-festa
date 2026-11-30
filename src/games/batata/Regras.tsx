// "Como jogar" da Batata quente.
export default function RegrasBatata() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Não ficar com a batata quando ela <strong>explodir</strong>! O último que sobrar vence.</p>

      <h3>🥔 Como funciona</h3>
      <ol>
        <li>O app mostra um <strong>tema</strong> (ex.: "Uma fruta").</li>
        <li>Quem está com a batata fala algo do tema e toca em <strong>"Falei! Passar"</strong>. A vez passa para o próximo da roda.</li>
        <li><strong>Não vale repetir</strong> o que alguém já falou, nem ficar enrolando. O grupo é o juiz!</li>
        <li>Em algum momento <strong>secreto</strong>, a batata explode. Quem estiver na vez perde uma vida ❤️.</li>
        <li>Perdeu todas as vidas? Sai do jogo. Quem perdeu começa a próxima rodada, com um tema novo.</li>
      </ol>

      <h3>🚫 Celular não se joga!</h3>
      <p>No modo <strong>Mão em mão</strong>, passe o celular <strong>na mão</strong>. Se o celular perceber que foi jogado (voando pelo ar), a batata explode na hora em quem jogou.</p>
      <p>No modo <strong>Na mesa</strong>, o celular fica parado no meio de todos: cada um fala e toca nele na sua vez.</p>
    </div>
  );
}
