// "Como jogar" do Stop relâmpago.
export default function RegrasStop() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>Responder rápido e ser o último a ficar no jogo!</p>

      <h3>⚡ Como funciona</h3>
      <ol>
        <li>Coloquem o celular no meio da roda.</li>
        <li>O app sorteia uma <strong>letra</strong> e mostra uma <strong>categoria</strong> e de quem é a vez (ex.: <em>Fruta com M — vez da Ana</em>).</li>
        <li>A pessoa responde em voz alta antes do tempo acabar, e alguém toca em <strong>✅ Valeu!</strong></li>
        <li>A vez passa para o próximo, com a <strong>mesma letra</strong> e outra categoria.</li>
        <li>💥 Perde uma vida quem deixar o tempo acabar, ou se o grupo tocar em <strong>❌ Não valeu</strong>.</li>
        <li>Depois de cada 💥, uma letra nova. Quem perder todas as vidas sai. O último que sobrar vence!</li>
      </ol>

      <h3>🤝 Não vale</h3>
      <ul>
        <li>Repetir uma resposta que já foi dita com a mesma letra.</li>
        <li>Inventar palavra ou responder fora da categoria.</li>
        <li>Combinação impossível? Toquem em <strong>🔄 Trocar categoria</strong> (ninguém perde vida).</li>
      </ul>
    </div>
  );
}
