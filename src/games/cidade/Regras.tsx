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
        <li><strong>🏡 Aldeia:</strong> não tem poder à noite, mas vota de dia. Marca de quem desconfia.</li>
      </ul>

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

      <h3>🤝 Combinados</h3>
      <ul>
        <li>Quem saiu da cidade não fala mais sobre o jogo (pode assistir!).</li>
        <li>Ninguém mostra a tela do celular para os outros.</li>
      </ul>
    </div>
  );
}
