// "Como jogar" do Termômetro.
export default function RegrasTermometro() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Acertar onde está o alvo secreto na escala, só com <strong>uma dica</strong> de quem viu o alvo.</p>

      <h3>🌡️ Como funciona</h3>
      <ol>
        <li>O app sorteia uma escala entre dois opostos, como <strong>Comida ruim ↔ Comida boa</strong>.</li>
        <li>Quem dá a dica pega o celular sozinho e vê onde está o alvo.</li>
        <li>Pensa numa dica que caia ali (ex.: alvo quase em "boa": <em>lasanha da vó</em>), fala em voz alta e esconde o alvo.</li>
        <li>O grupo conversa e arrasta o ponteiro até onde acha que a dica fica.</li>
        <li>O alvo aparece: <strong>4 pontos</strong> na mosca, <strong>3</strong> perto, <strong>2</strong> quase.</li>
      </ol>

      <h3>🤝 Combinados</h3>
      <ul>
        <li>A dica é uma só: nada de explicar, apontar ou fazer careta!</li>
        <li>Quem deu a dica não ajuda o grupo a decidir.</li>
        <li>Modo times: cada time dá dicas para o próprio time, na sua vez.</li>
      </ul>
    </div>
  );
}
