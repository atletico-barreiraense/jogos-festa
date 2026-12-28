// "Como jogar" do Cidade dorme.
export default function RegrasCidade() {
  return (
    <div className="regras">
      <h3>🎯 Objetivo</h3>
      <p>
        Na cidade há <strong>🐺 lobisomens</strong> disfarçados. A <strong>cidade</strong> vence se tirar todos eles.
        Os <strong>lobisomens</strong> vencem quando ficam em número igual ao resto da cidade.
      </p>

      <h3>🃏 Papéis</h3>
      <ul>
        <li><strong>🐺 Lobisomem:</strong> à noite, escolhe alguém para atacar. Os lobisomens sabem quem são os parceiros.</li>
        <li><strong>🔮 Vidente:</strong> à noite, descobre se uma pessoa é lobisomem.</li>
        <li><strong>😇 Anjo da guarda:</strong> à noite, protege alguém do ataque (não pode proteger a si mesmo nem repetir a pessoa da noite anterior).</li>
        <li><strong>🧨 Pavio curto:</strong> toda noite marca alguém. Se sair da cidade até a votação seguinte, leva essa pessoa junto.</li>
        <li><strong>💘 Cupido:</strong> na primeira noite, forma par com alguém. A partir da manhã, se um sair, o outro vai junto.</li>
        <li><strong>🎭 Cúmplice:</strong> vence com os lobisomens, mas não sabe quem são. Toda noite procura um. Para a Vidente, não é lobisomem.</li>
        <li><strong>🃏 Coringa:</strong> joga por conta própria. Vence na hora se a cidade votar para tirar o Coringa.</li>
        <li><strong>🏡 Aldeia:</strong> não tem poder à noite, mas vota de dia. Marca de quem desconfia.</li>
      </ul>

      <p className="sutil">Vocês escolhem quais papéis entram. Se escolherem mais do que cabem, a sorte decide.</p>

      <h3>🌙 A noite</h3>
      <ol>
        <li>O celular passa por <strong>todo mundo</strong> que ainda está na cidade.</li>
        <li>Cada um vê o próprio papel e faz sua escolha escondido.</li>
        <li>Todos passam pelos mesmos passos, com as mesmas telas: assim ninguém descobre o papel de ninguém pelo tempo com o celular.</li>
      </ol>

      <h3>☀️ O dia</h3>
      <ol>
        <li>O celular conta o que aconteceu à noite.</li>
        <li>Todos conversam: quem parece lobisomem? (Vale blefar!)</li>
        <li>Votação: o mais votado sai da cidade. Empate: ninguém sai.</li>
      </ol>

      <h3>✨ Extras</h3>
      <ul>
        <li><strong>👻 Fantasmas:</strong> quem saiu continua recebendo o celular à noite e sussurra um nome. De manhã, a cidade ouve dois nomes: um dos fantasmas e um sorteado.</li>
        <li><strong>🎴 Acontecimentos do dia:</strong> surpresas que mudam a conversa ou a votação.</li>
      </ul>

      <h3>🤝 Combinados</h3>
      <ul>
        <li>Quem saiu da cidade não fala mais sobre o jogo (nem os fantasmas: só sussurram pelo celular!).</li>
        <li>Ninguém mostra a tela do celular para os outros.</li>
      </ul>
    </div>
  );
}
