// "Como jogar" do Palavras proibidas.
export default function RegrasProibidas() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Fazer alguém adivinhar a palavra <strong>sem dizer as 4 palavras proibidas</strong> (nem a própria palavra!).</p>

      <h3>🙈 Celular na testa</h3>
      <ol>
        <li>Quem adivinha põe o celular <strong>na testa, deitado de lado</strong>, sem olhar a tela.</li>
        <li>Os amigos veem a palavra e as proibidas, e dão as explicações.</li>
        <li><strong>⬇️ Abaixe a cabeça</strong> quando acertar (+1). <strong>⬆️ Levante</strong> para pular.</li>
        <li>Alguém falou uma proibida? Qualquer um toca em <strong>🚨 Falou!</strong> (−1).</li>
      </ol>

      <h3>✋ Celular na mão</h3>
      <ol>
        <li>Só quem explica vê a carta. Os outros adivinham.</li>
        <li><strong>👉 Arraste a carta para a direita</strong> quando acertarem, ou <strong>👈 para a esquerda</strong> para pular. Os botões também funcionam.</li>
        <li>Em times, alguém do outro time é o <strong>fiscal</strong> e olha a tela junto.</li>
      </ol>

      <h3>⭐ Pontos</h3>
      <p>Os pontos são de quem está na vez (em times, do time). No fim da vez, marcou algo errado? Toque na palavra da lista para corrigir.</p>

      <h3>🙅 Também não vale</h3>
      <ul>
        <li>Dizer pedaços das palavras (ex.: "sol" para "Solar"), nem palavras da mesma família.</li>
        <li>Fazer gestos ou mímica, soletrar, ou dizer "rima com…".</li>
        <li>Falar em outra língua a palavra proibida.</li>
      </ul>
      <h3>📺 Na TV ou no DeX</h3>
      <p>Ninguém põe a tela na testa: <strong>uns olham, os outros ficam de costas</strong>. Para marcar, use o toque, o mouse ou as setas: <strong>→ acertou</strong>, <strong>← pular</strong>.</p>
    </div>
  );
}
