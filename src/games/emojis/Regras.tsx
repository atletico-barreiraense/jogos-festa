// "Como jogar" do Enigma de emojis.
export default function RegrasEmojis() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Descobrir o que os emojis escondem: um filme, um ditado popular, um lugar, uma comida ou um personagem.</p>

      <h3>🧩 Como funciona</h3>
      <ol>
        <li>Os emojis aparecem na tela. Todo mundo chuta em voz alta!</li>
        <li>Travou? Peçam uma dica: <strong>💡 dica</strong> (uma frase) e depois <strong>🔤 letras</strong> (a primeira letra de cada palavra).</li>
        <li>Alguém falou? Toquem em <strong>👀 Ver resposta</strong> e confiram.</li>
        <li>Acertaram sem dica: <strong>3 pontos</strong>. Com uma dica: <strong>2</strong>. Com as duas: <strong>1</strong>.</li>
      </ol>

      <h3>🤝 Modos</h3>
      <ul>
        <li><strong>Todos juntos:</strong> o grupo soma pontos e tenta bater o recorde.</li>
        <li><strong>Times:</strong> cada time chuta só na sua vez; o outro time fica de fiscal (e de boca fechada!).</li>
      </ul>
    </div>
  );
}
