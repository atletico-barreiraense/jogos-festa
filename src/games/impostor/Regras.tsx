// Texto de "Como jogar" o Impostor. Aparece numa janela.
export default function Regras() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Todo mundo recebe a mesma <strong>palavra secreta</strong>, menos o <strong>impostor</strong>. O grupo tenta descobrir quem é; o impostor tenta se disfarçar e adivinhar a palavra.</p>

      <h3>🃏 Como funciona</h3>
      <ol>
        <li><strong>Passe o celular:</strong> cada um vê o próprio papel escondido dos outros.</li>
        <li><strong>Falas:</strong> na sua vez, diga <em>uma palavra ou frase curta</em> sobre a palavra secreta. Nem óbvio demais (o impostor descobre), nem vago demais (vão desconfiar de você!).</li>
        <li><strong>Votação:</strong> cada um vota em segredo em quem acha que é o impostor.</li>
        <li><strong>Última chance:</strong> se o impostor for pego, ele ainda pode adivinhar a palavra e virar o jogo.</li>
      </ol>

      <h3>🏆 Pontos</h3>
      <ul>
        <li>✋ Votou no impostor que foi pego: <strong>+1</strong></li>
        <li>🕵️ Impostor que escapou: <strong>+2</strong></li>
        <li>😎 Impostor pego que adivinhou a palavra: <strong>+2</strong></li>
      </ul>

      <h3>💡 Dicas</h3>
      <ul>
        <li>Impostor: preste atenção nas falas dos outros antes da sua vez.</li>
        <li>Empate na votação? Tem desempate. Empatou de novo, ninguém é acusado.</li>
      </ul>
    </div>
  );
}
