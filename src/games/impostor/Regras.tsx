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
        <li><strong>Última chance:</strong> se o impostor for pego, ele ainda pode adivinhar a palavra e virar o jogo. (Menos na Pergunta diferente, em que todos já viram a pergunta.)</li>
      </ol>

      <h3>🏆 Pontos</h3>
      <ul>
        <li>✋ Votou no impostor que foi pego: <strong>+1</strong></li>
        <li>🕵️ Impostor que escapou: <strong>+2</strong></li>
        <li>😎 Impostor pego que adivinhou a palavra: <strong>+2</strong></li>
        <li>🤡 Palhaço que foi votado: <strong>+3</strong></li>
        <li>🙅 Rodada sem impostor: quem votou "Ninguém é impostor": <strong>+1</strong></li>
        <li>🔍 Testemunha, quando o grupo pega o impostor (e ele não descobre a testemunha): <strong>+1</strong></li>
      </ul>

      <h3>🕵️🕵️ Com 2 ou mais impostores</h3>
      <p>Pegar um só não basta! O mais votado <strong>sai do jogo</strong> e o app revela se era impostor ou inocente. Enquanto sobrar impostor, tem nova rodada de falas e nova votação (quem saiu só assiste).</p>
      <ul>
        <li>🎉 O grupo vence quando <strong>todos</strong> os impostores forem eliminados.</li>
        <li>🕵️ Os impostores vencem se um deles <strong>adivinhar a palavra</strong> ao ser pego, ou se ficarem <strong>em número igual ou maior</strong> que os inocentes.</li>
        <li>✋ Cada voto certo vale <strong>+1</strong>; se os impostores vencerem, <strong>cada impostor</strong> ganha +2.</li>
      </ul>

      <h3>🎭 Modos</h3>
      <ul>
        <li><strong>Clássico:</strong> o impostor sabe que é o impostor (e pode receber uma dica).</li>
        <li><strong>🔀 Palavra parecida:</strong> o impostor recebe uma palavra <em>parecida</em> (ex.: Praia × Piscina) e <strong>não sabe que é o impostor</strong>. Todo mundo desconfia de todo mundo!</li>
        <li><strong>💬 Pergunta diferente:</strong> todos recebem uma pergunta (ex.: "Quantas horas você dorme?") e o impostor recebe outra parecida ("Quantas horas você passa no celular?"), sem saber. Cada um responde escondido; depois aparecem a pergunta do grupo e todas as respostas. Quem destoou? Como todos já viram a pergunta, o impostor pego <strong>não tem última chance</strong>: o grupo vence na hora.</li>
      </ul>

      <h3>🗣️ Rodadas</h3>
      <ul>
        <li><strong>🗣️ Falas:</strong> cada um diz uma palavra ou frase curta, na roda.</li>
        <li><strong>❓ Perguntas:</strong> o app sorteia quem pergunta para quem. Cada um pergunta e responde uma vez por rodada.</li>
        <li><strong>🤸 Mímica:</strong> sem falar! Na sua vez, faça uma mímica da palavra (sem apontar para objetos). O impostor imita o que viu… e torce.</li>
        <li><strong>⚡ Relâmpago:</strong> uma palavra só, com <strong>5 segundos</strong> cada. A vez passa sozinha e, depois de uma volta, já é a votação.</li>
        <li><strong>🎨 Desenhado:</strong> um desenho só, feito por todos. Na sua vez, faça <strong>um traço</strong> na sua cor e passe o celular. Depois de duas voltas, aparece o desenho com a cor de cada um. Quem fez o traço estranho?</li>
      </ul>

      <h3>✨ Extras</h3>
      <ul>
        <li><strong>🤝 Cúmplices:</strong> com 2 ou mais impostores (precisa de 7+ jogadores), cada impostor vê na própria carta quem é o parceiro. Assim, um pode ajudar o outro: concordar com o que o parceiro falou, desviar a desconfiança... Sem os cúmplices, cada impostor joga sozinho e nem sabe quem é o outro!</li>
        <li><strong>🎲 Rodada surpresa:</strong> rara! De vez em quando ninguém é impostor (ou todos são). Na votação aparece a opção "Ninguém é impostor".</li>
        <li><strong>🤡 Palhaço:</strong> um inocente sabe a palavra, mas ganha se for votado. Ele tenta parecer suspeito, sem exagerar!</li>
        <li><strong>🔍 Testemunha:</strong> com 1 impostor e 5+ jogadores, um inocente vê na carta quem é o impostor. Ele ajuda o grupo sem se entregar: se o impostor for pego e errar a palavra, tem uma <strong>última cartada</strong>: apontar a testemunha. Acertou? O impostor rouba a vitória!</li>
      </ul>

      <h3>💡 Dicas</h3>
      <ul>
        <li>Impostor: preste atenção nas falas dos outros antes da sua vez.</li>
        <li>Empate na votação? Tem desempate. Empatou de novo, ninguém é acusado.</li>
      </ul>
    </div>
  );
}
