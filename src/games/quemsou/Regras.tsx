// "Como jogar" do Quem sou eu?
export default function RegrasQuemSou() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Adivinhar o máximo de palavras antes do tempo acabar, com a ajuda dos amigos.</p>

      <h3>🙈 Como funciona</h3>
      <ol>
        <li>Na sua vez, coloque o celular <strong>na testa, deitado de lado</strong>, com a tela virada para os amigos. Você não pode ver a palavra!</li>
        <li>Os amigos dão dicas (sem falar a palavra, nem pedaços dela).</li>
        <li><strong>⬇️ Abaixe a cabeça</strong> quando acertar. <strong>⬆️ Levante a cabeça</strong> para pular.</li>
        <li>Quando o tempo acabar, aparece a lista do que você acertou e pulou.</li>
        <li>Marcou errado sem querer? Toque na palavra da lista para corrigir.</li>
        <li>Todos jogam uma vez por rodada. Quem somar mais acertos vence!</li>
      </ol>

      <h3>⚔️ Em times (opcional)</h3>
      <p>Os times se alternam, e só o seu time dá as dicas para você. Vence o time com mais acertos.</p>

      <h3>💡 Dicas</h3>
      <ul>
        <li>A palavra se vira sozinha para ficar em pé, de qualquer lado que o celular estiver.</li>
        <li>Também dá para tocar nos botões <strong>Pular</strong> e <strong>Acertou</strong>, se preferir.</li>
        <li>Suas categorias personalizadas também aparecem aqui!</li>
      </ul>
      <h3>📺 Na TV ou no DeX</h3>
      <p>Em vez do celular na testa, quem adivinha fica <strong>de costas para a tela</strong>. Quem dá as dicas marca os acertos com o toque, o mouse ou as setas: <strong>→ acertou</strong>, <strong>← pular</strong>.</p>
    </div>
  );
}
