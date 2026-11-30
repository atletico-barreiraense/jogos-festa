// "Como jogar" do Quem é mais provável…
export default function RegrasProvavel() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Descobrir quem da roda é o mais provável de fazer cada coisa. Ninguém perde: é só diversão!</p>

      <h3>👉 Apontar juntos</h3>
      <ol>
        <li>Leia a pergunta em voz alta.</li>
        <li>Toque em <strong>3, 2, 1… Apontem!</strong>. No "AGORA!", todo mundo aponta para alguém ao mesmo tempo.</li>
        <li>Marque quem recebeu mais dedos: essa pessoa ganha o título! (Empatou? Marque os empatados.)</li>
      </ol>

      <h3>🤫 Voto secreto</h3>
      <p>Para as perguntas mais polêmicas: o celular passa de mão em mão e cada um vota escondido. Pode votar em si mesmo! Depois vem a revelação.</p>

      <h3>👑 No final</h3>
      <p>Aparece quem é <strong>o mais provável da noite</strong> e os títulos de cada um.</p>
    </div>
  );
}
