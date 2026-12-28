# 📝 Histórico de versões

Como funciona a numeração (`MAIOR.MENOR.CORREÇÃO`):
- **1.0.0** — lançamento oficial (antes disso, versões 0.x.y de desenvolvimento)
- **1.x.0** — novidade (uma brincadeira nova, um modo novo…)
- **1.x.y** — correção ou ajuste pequeno

A versão fica no campo `"version"` do `package.json` e aparece em **⚙️ Ajustes**.

---

## 1.17.0 — 28/12/2026 (brincadeira nova: Ordem das cores)
- 🌈 **Ordem das cores:** as garrafas têm uma ordem escondida. Troque as suas de lugar (tocando ou arrastando) e
  confira: o app só diz quantas estão certas, nunca quais. De 4 a 10 garrafas, cada cor com um símbolo.
- 🙋 **Cada um na sua vez:** vence quem completar conferindo menos vezes. Com uma TV ligada ao celular, quem joga
  fica de costas e a turma vê a resposta e as trocas lado a lado, ao vivo.
- 🔄 **Em roda:** a mesma ordem para todos, uma troca por vez. Vence quem completar.

## 1.16.0 — 28/12/2026 (Cidade dorme com mais papéis, fantasmas e surpresas)
- 🎪 **Cidade maluca:** um toque liga os papéis novos (conforme o tamanho do grupo), os fantasmas e as surpresas.
  O jeito clássico continua igual, e dá para escolher papel por papel.
- 🃏 **4 papéis novos:** 🧨 Pavio curto (se sair, leva junto quem marcou), 💘 Cupido (forma par: se um sai, o outro vai
  junto), 🎭 Cúmplice (ajuda os lobisomens sem saber quem são) e 🃏 Coringa (vence se a cidade votar para tirar).
  Todos têm os mesmos passos à noite, para ninguém se entregar.
- 👻 **Fantasmas:** quem sai continua jogando à noite e sussurra um nome. De manhã, a cidade ouve dois: um é dos
  fantasmas, o outro é sorteado.
- 🎴 **12 acontecimentos do dia,** que mudam a conversa ou a votação.
- 📜 **No fim,** a história de cada noite e o 👃 melhor faro.
- 🐛 Com "Mostrar o papel de quem sai" desligado, o som depois da votação entregava se era lobisomem. Agora é neutro.

## 1.15.1 — 27/12/2026 (Voz ao contrário sem trapaça)
- 🚫 **Voz ao contrário:** dava para tocar a frase ao contrário durante a gravação, e o microfone gravava o próprio
  alto-falante em vez da voz. Agora, enquanto grava, a frase para e os botões de ouvir ficam travados.

## 1.15.0 — 27/12/2026 (Voz ao contrário e instalação no iPhone)
- 🎙️ **Brincadeira nova: Voz ao contrário.** Uma pessoa grava uma frase escondido e o app toca de trás para frente.
  Cada um imita o som maluco, o app desvira a imitação e dá uma nota de 0 a 100. Quem adivinhar a frase ganha bônus.
  - A nota compara o som das duas falas no próprio celular, sem internet, e desconta voz fina ou grossa, volume e ritmo.
  - 120 frases, ou uma inventada na hora. Dá para ouvir devagar e gravar até 3 vezes.
  - As gravações ficam só na memória: nada é salvo nem enviado. O microfone só abre enquanto alguém grava.
- 🍎 **iPhone:** a tela inicial agora tem "📲 Instalar no iPhone", com o passo a passo.

## 1.14.3 — 25/12/2026 (App Android com chave secreta)
- 🔐 **Segurança do app Android:** o APK agora é assinado com uma chave secreta. No Android 9 ou mais novo, depois de
  atualizar, ninguém consegue trocar o app por uma imitação. A atualização instala por cima, sem perder nada.
  - No Android 7 e 8, o sistema não permite a troca, e o app continua com a chave antiga.

## 1.14.2 — 25/12/2026 (Celular dobrável aberto não é DeX)
- 🐛 **Dobráveis e tablets:** com a tela aberta, o app achava que estava no DeX ou na TV só porque a tela é grande.
  Aparecia o aviso "Está no DeX?", e o Quem sou eu? e o Palavras proibidas desligavam o celular na testa.
  Agora só TV, monitor e DeX de verdade contam; dobrável aberto e tablet jogam como um celular, usando a tela toda.
- 📺 A segunda tela dos dobráveis não é mais confundida com uma TV.

## 1.14.1 — 25/12/2026 (Revisão de erros e de segurança)
- 🧮 **Quem sou eu?, Palavras proibidas e Mímica:** se o tempo acabasse logo depois de tocar em "Acertou", a mesma
  carta aparecia duas vezes no resumo. Agora conta uma vez só.
- 🏆 **Mudar o nome de um jogador** não apaga mais as vitórias dele no Quiz, no Stop relâmpago e no Mais ou menos.
- 📱 **Quem sou eu? no iPhone:** o iPhone mede o movimento ao contrário do Android. O app agora descobre isso sozinho,
  para "abaixar" ser sempre acertou e "levantar" ser sempre pular.
- 🎨 **Desenho:** encostar outro dedo ou a palma da mão não estraga mais o traço.
- 💾 **Restaurar cópia:** se não couber no aparelho, os dados de antes continuam. Dados estragados não travam mais o app.
- 🔒 **Segurança do site:** o navegador só roda código do próprio jogo, e outro site não consegue abrir o jogo dentro dele.
- 🏪 **Play Store:** a versão da loja não manda mais baixar o APK do GitHub.

## 1.14.0 — 23/12/2026 (Celular + TV juntos)
- 📺 **Os segredos no celular, o placar na TV:** com o celular ligado numa TV ou monitor (por cabo ou sem fio), o app
  Android abre nela um painel com a vez de cada um, o cronômetro, o placar e os resultados. Papéis, palavras e votos
  só vão para a TV depois de aparecerem no celular.
  - Funciona com as 16 brincadeiras, inclusive as que têm segredo (Impostor, Cidade dorme…).
  - No DeX, o jogo precisa estar aberto na tela do celular.
  - Dá para desligar em ⚙️ Ajustes → "Painel na TV", ou tocando no aviso "📺" da tela inicial.
- 🧪 Testes novos conferem que nenhum segredo aparece na TV antes da hora.

## 1.13.0 — 23/12/2026 (Telas grandes: Samsung DeX, monitor, tablet e TV)
- 📺 **Usa a tela toda:** mais brincadeiras por linha, configurações e Ajustes em duas colunas, letras, avatares e
  botões maiores. No celular (em pé ou deitado), nada muda.
- ⌨️ **Mouse, teclado e controle:** as setas andam pelos botões (com um contorno amarelo no escolhido), Enter escolhe
  e Esc volta. No Quem sou eu? e no Palavras proibidas, → é "acertou" e ← é "pular".
- 🖥️ **Samsung DeX:** o app Android pede para abrir em tela cheia, a janela pode mudar de tamanho, e ligar ou
  desligar da TV não reinicia a partida. No celular, continua sempre em pé.
- 🏷️ **Etiquetas nas telas grandes:** "📺 boa na TV" (8 brincadeiras) ou "📱 melhor no celular" (as que têm segredo
  ou precisam passar o aparelho). Antes de abrir uma com segredo, o app avisa que todo mundo veria.
- 🙈 **Quem sou eu? e Palavras proibidas na TV:** em vez do celular na testa, quem adivinha fica de costas para a
  tela, e a turma marca os acertos. O sensor de movimento fica desligado nesse caso.

## 1.12.1 — 23/12/2026 (Impostor: Pergunta diferente sem "última chance")
- 💬 **Pergunta diferente:** o impostor pego não tenta mais adivinhar a pergunta, porque ela já apareceu para
  todos junto com as respostas. Pegaram o impostor, o grupo vence na hora.
  - Com a 🔍 testemunha ligada, o impostor ainda pode apontar quem ela é.

## 1.12.0 — 23/12/2026 (Continuar partidas e "fora hoje")
- 💾 **Partidas que continuam:** se o app fechar no meio, a brincadeira ganha a etiqueta "⏸️ continuar" na tela
  inicial. Ao abrir, o app pergunta: ▶️ Continuar ou 🆕 Começar outra.
  - Vale para 14 das 16 brincadeiras. Batata quente e Stop ficam de fora: são rápidas e têm bomba correndo.
  - A vez que ficou pela metade recomeça (assim ninguém pontua duas vezes); os pontos de antes ficam.
  - A partida é esquecida depois de 12 horas, ou quando o app muda de versão.
  - No Modo festa, a partida interrompida também continua.
- 💤 **Fora hoje:** em 👥 Jogadores, toque em "✅ Joga" para alguém ficar de fora sem sair do grupo. A pessoa
  mantém os pontos e volta sozinha depois de 12 horas (ou em "✅ Todo mundo joga").
- No Modo festa, quem já pontuou e foi embora continua no placar da noite.
- 🧪 Testes novos: 8 rápidos e 4 no navegador.

## 1.11.0 — 23/12/2026 (Modo festa: continuar de onde parou)
- 💾 **A festa fica guardada** a cada passo. Se o app fechar, a tela inicial mostra "🎉 Festa em andamento",
  com a brincadeira da vez, quem está na frente e quando começou: ▶️ Continuar ou 🏁 Encerrar.
  - Fechou no meio de uma brincadeira? A partida se perde, mas o placar da noite não: dá para jogar de novo
    ou tocar em "🏆 Já terminamos essa" e marcar quem ganhou.
  - ⏸️ **Continuar depois:** vai para a tela inicial sem perder a festa.
  - Cada perfil tem a própria festa em andamento.
- Mudar o nome de alguém no meio da festa leva os pontos junto (e também nas noites dos Destaques).
- Se alguém sair do perfil e faltar gente para a próxima brincadeira, o app avisa.
- 🧪 Testes novos: 5 rápidos e 1 no navegador.

## 1.10.0 — 23/12/2026 (Palavras proibidas mais fácil de usar e Quem sou eu? melhor)
- 🚫 **Palavras proibidas**: as cartas são as mesmas (4 proibidas); mudou o **jeito de usar o celular**.
  - 🙈 **Na testa** (o novo padrão): quem adivinha não vê a tela, e os amigos leem a palavra e as proibidas.
    Abaixar a cabeça = acertou; levantar = pular. Sem fiscal e sem esconder a tela.
  - ✋ **Na mão**: só quem explica vê. Agora dá para **arrastar a carta** (direita = acertaram, esquerda = pular),
    com botões maiores.
  - **Cada um por si** (a partir de 2 pessoas, sem montar times) ou **em times**, como antes.
- 🙈 **Quem sou eu?**: partida **em times** opcional.
- ✏️ Nos dois, **corrigir o resultado**: no fim da vez, toque na palavra marcada errado e a soma se acerta.
- 📚 **+105 palavras** de famosos, filmes e animais (valem também para Impostor e Mímica).
- 🧪 Testes novos: 3 rápidos e 3 no navegador.

## 1.9.0 — 23/12/2026 (Pacote de Natal e Ano-Novo, opcional)
- 🎄 **Pacote de Natal e Ano-Novo**, que começa **desligado**. Uma escolha só para o app todo:
  - 🚫 **Desligado:** tudo como sempre;
  - 🎲 **Misturado:** mais ou menos 1 em cada 3 é de Natal;
  - 🎄 **Só Natal:** tudo das festas (as categorias escolhidas ficam de lado).
- Conteúdo: 63 palavras e 18 pares parecidos (Impostor, Quem sou eu? e Mímica), 42 cartas de Palavras
  proibidas, 36 perguntas de Quiz, 24 enigmas de emojis, 24 perguntas de Quem disse? e 30 temas de Pensando igual.
- De 1º de dezembro a 6 de janeiro, a tela inicial oferece o pacote; "Agora não" dispensa até o ano seguinte.
  Fora da época, ele continua em ⚙️ Ajustes. Ligado, aparece um lembrete para mudar ou desligar.
- 🧪 Testes novos: 10 rápidos e 2 no navegador.

## 1.8.0 — 01/12/2026 (Modo festa)
- 🎉 **Modo festa** (na tela inicial, com 2 ou mais jogadores): várias brincadeiras em sequência,
  com um **placar da noite**.
  - Escolham de 3 a 6 brincadeiras (só aparecem as que dão para jogar com a turma) ou 🎲 sorteiem 4.
  - A cada brincadeira: ▶️ Jogar e, ao sair dela, **"Quem ganhou essa?"**: toquem em ordem no 1º (+3),
    2º (+2) e 3º (+1). Dá para "Ninguém pontua", pular a brincadeira ou voltar para ela.
  - Entre uma e outra: a trilha da noite e o placar. No fim: pódio com confete.
  - A noite fica guardada (por perfil) e aparece nos **Destaques**: 🎉 Noites de festa.
- Placares em telas centralizadas agora ficam com os nomes alinhados à esquerda.
- 🧪 Testes novos: 5 rápidos e 1 no navegador (uma festa inteira, com pulo e encerramento).

## 1.7.0 — 01/12/2026 (Destaques do grupo)
- 📊 **Destaques**, na tela inicial (ao lado do "Não sei o que jogar"), com os números do perfil em uso:
  - 🎮 as 3 brincadeiras **mais jogadas** e quantas foram abertas (o app conta a partir desta versão);
  - 🏆 **quem mais venceu**, somando as vitórias de todas as brincadeiras que guardam vencedor
    (as vitórias que já estavam guardadas entram na conta);
  - 👑 o **líder de cada brincadeira** (empate: todos os empatados, com a mesma medalha).
- Cada perfil tem os próprios destaques.
- 🧪 Testes novos: 5 rápidos e 1 no navegador.

## 1.6.0 — 01/12/2026 (Sortear brincadeira e texto maior)
- 🎲 **"Não sei o que jogar"** na tela inicial: uma roleta passa pelas brincadeiras e para numa delas
  (com som e vibração). Só entram as que dão para jogar com os jogadores do perfil, e a última
  jogada fica de fora. Depois: ▶️ Jogar ou 🔁 Girar de novo.
- 🔠 **Tamanho do texto** nos Ajustes: Normal, Grande (+12%) ou Enorme (+25%), no app todo.
  Vale já ao abrir o app. Todas as telas foram conferidas no Enorme (nada sai da tela).
- 🧪 Testes novos: 3 rápidos (sorteio) e 1 no navegador (sorteio e tamanho do texto).

## 1.5.0 — 01/12/2026 (Mais conteúdo)
- 🧠 **Quiz: +160 perguntas** (de 240 para 400): 20 novas em cada categoria (7 fáceis, 7 médias,
  6 difíceis), todas com curiosidade e só com fatos que não mudam com o tempo.
- 🧩 **Enigma de emojis: +80 enigmas** (de 120 para 200): 16 novos em cada tipo. Só com emojis que
  aparecem também em celulares mais antigos.
- 🌡️ **Termômetro: +40 escalas** (de 80 para 120), como "Pior emoji ↔ Melhor emoji".
- ⚡ **Stop relâmpago: +40 categorias** (de 60 para 100), como "Palavra com mais de 8 letras".
- Os testes do conteúdo agora conferem os novos totais (e nenhuma dica de enigma entrega a resposta).

## 1.4.0 — 01/12/2026 (Impostor: desenhado e pergunta diferente)
- 🎨 **Rodada desenhada:** um desenho só, feito por todos. Na sua vez, **um traço** na sua cor
  (dá para desfazer e refazer). Depois de duas voltas, aparece o desenho com a cor de cada um
  (e dá para fazer mais uma volta). Quem fez o traço estranho?
  - O quadro de desenho ganhou o "modo turno": cor fixa, limite de traços e os traços dos outros na tela.
- 💬 **Modo Pergunta diferente:** todos recebem uma pergunta ("Quantas horas você dorme?") e o
  impostor recebe outra parecida ("Quantas horas você passa no celular?"), sem saber.
  Cada um responde escondido; depois aparecem a pergunta do grupo e todas as respostas. **60 duplas.**
- 🧪 Testes novos: 4 rápidos e 1 no navegador (pergunta diferente e desenho completo).

## 1.3.0 — 01/12/2026 (Impostor: mímica, relâmpago e testemunha)
- 🤸 **Rodada de mímica:** na sua vez, mímica da palavra, sem falar e sem apontar para objetos.
  Funciona com todos os modos (sem dica, categoria, dica vaga ou palavra parecida). Tempo: 10, 15 ou 20 s.
- ⚡ **Rodada relâmpago:** uma palavra por pessoa, **5 segundos** cada, a vez passa sozinha e,
  depois de uma volta, já é a votação.
- 🔍 **Testemunha** (extra, com 1 impostor e 5+ jogadores): um inocente vê na carta quem é o impostor.
  Se o impostor for pego e errar a palavra, tem a **última cartada**: apontar a testemunha.
  Acertou? Rouba a vitória (+2). Errou? O grupo vence e a testemunha ganha +1 de bônus.
  A carta da testemunha tem o mesmo tamanho e os mesmos passos das outras (ninguém percebe).
- As cartas agora dizem o que fazer conforme a rodada ("Faça mímica dela…", "Uma palavra só…").
- 🧪 Testes novos: 4 rápidos (testemunha) e 1 no navegador (mímica, relâmpago e testemunha).

## 1.2.0 — 01/12/2026 (Brincadeira nova: Pensando igual)
- 💭 **Pensando igual**: aparece um tema ("Uma fruta amarela") e cada um escreve escondido.
  Ganha 1 ponto quem está no **grupo maior** (empate entre os maiores: todos pontuam).
  - O app junta sozinho as respostas iguais: sem ligar para acentos, maiúsculas, "o/a/um/uma" e plural
    ("Banana" = "as bananas", "limões" = "limão").
  - **Juntar:** a turma toca em duas respostas que querem dizer a mesma coisa ("Mexerica" e "Tangerina").
    Dá para desfazer.
  - **200 temas**; 5, 8 ou 12 rodadas; no fim: 🧠 mente coletiva e 🦄 do contra. Vitórias no perfil.
- 🧪 Testes novos: 10 rápidos (juntar respostas e pontos) e 1 no navegador (partida inteira).

## 1.1.0 — 01/12/2026 (Brincadeira nova: Quem disse?)
- 🗣️ **Quem disse?**: todos respondem a mesma pergunta escondido; o **detetive** da rodada lê as
  respostas embaralhadas e escolhe quem escreveu cada uma.
  - Pontos: detetive +1 por acerto; quem enganou o detetive também +1.
  - Cada pessoa é detetive uma vez (ou 3, 5 ou 8 rodadas).
  - **150 perguntas** em 3 temas (Leves, Imaginação, Sobre a turma), ou uma **pergunta da turma**.
  - Revelação uma a uma (✅/❌), pontos da rodada, e no fim: 🕵️ melhor detetive e 🎭 cara de paisagem.
  - Vitórias guardadas no perfil.
- 🧪 Testes novos: 10 rápidos (regras e perguntas) e 1 no navegador (partida inteira).

## 1.0.0 — 01/12/2026 (🎉 Lançamento oficial: pronto para a Play Store)
- 📱 **Android 16:** o app Android agora usa o Capacitor 8 e mira o **Android 16 (API 36)**, como a
  Play Store exige para apps novos. Funciona do Android 7 em diante.
- 📦 **Pacote da Play Store (.aab):** o GitHub monta sozinho o pacote assinado com a chave de envio
  (guardada nos segredos do GitHub, nunca no código). O APK das Releases continua existindo.
- 🔒 **Política de privacidade** (`privacidade.html`): o app não coleta nem envia dados.
- ℹ️ **"Sobre o app"** nos Ajustes: versão, privacidade e contato.
- 🧹 **Revisão de conteúdo:** saíram as últimas referências a bebida alcoólica.
- 🛍️ **Material da loja** (pasta `loja/`): textos, ícone, imagem de destaque e 8 capturas,
  geradas pelo `scripts/loja/capturas.cjs`.
- 📖 **`PUBLICAR.md`:** passo a passo para publicar no Play Console.
- ⚠️ Quem instalou o APK do GitHub precisa desinstalar antes de instalar pela Play Store
  (assinaturas diferentes). Use **Ajustes → Seus dados → Copiar backup** para não perder nada.

## 0.30.0 — 01/12/2026 (Polimento 2, etapas 3 e 4: mais conteúdo e "primeira vez")
- 📚 **Mais conteúdo** (sem repetir nada do que já existia):
  - Impostor, Mímica e Quem sou eu: **+196 palavras** (cada categoria passou de ~33 para ~50), todas com dica.
  - Palavras proibidas: **+101 cartas** (de 126 para 227).
  - Verdade ou desafio: **+115 cartas** (de 161 para 276), nos três níveis; nada de bebida,
    nada perigoso, nada de mandar mensagem para fora da roda.
  - Quem é mais provável: **+66 perguntas** (de 124 para 190).
- 💡 **"Primeira vez?"**: ao abrir uma brincadeira pela primeira vez (em cada perfil), aparece
  como jogar em 3 passos. Dá para desligar nos Ajustes ("Dicas de primeira vez"); ligar de novo
  mostra todas outra vez.
- 🧪 Teste novo no navegador para a "primeira vez" (28 no total).

## 0.29.0 — 01/12/2026 (Polimento 2, etapa 2: telas iguais em todo o app)
- 📱 **"Passe o celular" igual em todas as brincadeiras:** um só componente (`PassarCelular`), com o
  avatar num anel colorido girando, o nome grande e o botão verde. Usado em 11 telas de 10 brincadeiras.
- ✓ **Escolhas múltiplas** (categorias, tipos de pergunta) sempre com uma bolinha ○ que vira ✓.
- ⚙️ **Impostor:** dica, tempo e extras (cúmplices, surpresa, palhaço) ficam em "Mais opções",
  recolhido, com um resumo do que está valendo. A configuração ficou bem mais curta.
- 🔢 Telefone sem fio: "Quantas correntes: 1 · 2 · 3" (antes uma opção quebrava de linha).

## 0.28.0 — 01/12/2026 (Polimento 2, etapa 1: tela inicial organizada)
- 🗂️ **Filtros** no topo: Todas, ⭐ Favoritas, ⚡ Rápidas, 🤝 Em times, 🕵️ Segredo e blefe,
  🧠 Raciocínio e 😂 Para rir (o app lembra o último filtro escolhido).
- ⭐ **Favoritas:** toque na estrela de uma brincadeira; as favoritas aparecem sempre na frente.
- ▶️ **Jogar de novo:** as 3 últimas brincadeiras abertas, de cada perfil.
- 🧩 Os cartões se reorganizam com animação ao trocar de filtro.
- 🏠 O nome do perfil não é mais cortado (o botão de jogadores ficou compacto).
- 🧪 4 testes novos de regras e 1 teste no navegador para a tela inicial (27 no total).

## 0.27.0 — 01/12/2026 (Enigma de emojis)
- 🧩 **Nova brincadeira: Enigma de emojis!** (2 a 15 pessoas)
  - 120 enigmas em 5 categorias: filmes e desenhos, ditados populares, lugares, comidas e personagens.
  - Os emojis entram "pulando"; todo mundo chuta em voz alta.
  - 💡 Dicas: uma frase (vale 2 pontos) e depois as iniciais de cada palavra (vale 1); sem dica, 3 pontos.
  - Todos juntos (com recorde por perfil) ou em times; tempo opcional (30 s, 60 s ou livre).
  - Só emojis que existem há anos (aparecem certinho em celulares antigos).
- 🧪 5 testes novos (um garante que nenhuma dica entrega a resposta) e 1 no navegador (26 no total).

## 0.26.0 — 01/12/2026 (Stop relâmpago)
- 🔤 **Nova brincadeira: Stop relâmpago!** (2 a 15 pessoas)
  - Celular no meio da roda; a letra aparece "girando" e cada vez tem uma categoria nova.
  - Barra de tempo que muda de cor (verde, amarelo, vermelho) com tique-taque no final.
  - ✅ Valeu passa a vez; ❌ Não valeu ou tempo esgotado: 💥 perde uma vida.
  - 🔄 Trocar categoria (combinação impossível) sem perder vida.
  - Opções: 5, 8 ou 12 segundos; 1 a 3 vidas; "fica mais rápido" a cada letra; letras difíceis.
  - 60 categorias para todas as idades; o último que sobrar vence; vitórias por perfil.
- 🧪 5 testes novos de regras e 1 teste no navegador (25 no total).

## 0.25.0 — 30/11/2026 (Mais ou menos)
- ⚖️ **Nova brincadeira: Mais ou menos!** (2 a 15 pessoas)
  - Duas coisas lado a lado: qual é mais alto, mais pesado, mais rápido, o que aconteceu
    primeiro, qual país é maior, qual rio é mais longo (6 tipos, 105 itens).
  - Os números aparecem "contando" depois da resposta; acertou, a sequência 🔥 sobe.
  - Errou (ou acabou o tempo), passa o celular; 10 seguidas = "Perfeito!".
  - Só duplas com diferença clara (nada de comparação apertada onde as fontes discordam).
  - Vence quem acertar mais; recorde de sequência e vitórias por perfil.
- 🧪 7 testes novos de regras (um confere TODAS as duplas possíveis) e 1 no navegador (24 no total).

## 0.24.0 — 30/11/2026 (Quiz)
- 🧠 **Nova brincadeira: Quiz!** (2 a 15 pessoas)
  - Em times (2 a 4) ou cada um por si (até 8), cada um na sua pista da trilha.
  - 🎡 Roleta sorteia a categoria; o time escolhe a dificuldade: fácil +1 casa, médio +2, difícil +3.
  - 4 alternativas, tempo opcional (20 s, 30 s ou livre) e um "💡 Você sabia?" depois de cada pergunta.
  - 🔁 Errou? O próximo pode roubar (a errada fica bloqueada) e anda 1 casa se acertar.
  - 240 perguntas em 8 categorias (Brasil, Geografia, Ciência, História, Esportes, Cinema e TV,
    Música, Comidas e animais), só com fatos que não mudam; sem repetir no mesmo perfil.
  - 🏆 Placar de vitórias por perfil.
- 🧪 9 testes novos (incluindo um que confere todas as 240 perguntas) e 1 teste no navegador (23 no total).

## 0.23.0 — 30/11/2026 (Termômetro)
- 🌡️ **Nova brincadeira: Termômetro!** (2 a 15 pessoas)
  - Escala entre dois opostos e um alvo secreto; quem dá a dica vê o alvo sozinho e fala UMA dica.
  - O grupo arrasta o ponteiro de um medidor em meia-lua (com "tiques" de vibração ao arrastar).
  - 🎯 Na mosca: 4 pontos; perto: 3; quase: 2. Revelação animada das faixas, confete na mosca.
  - 🔄 Escala difícil? Dá para trocar uma vez por dica.
  - Modos: todos juntos (com avaliação e recorde por perfil) ou em times.
  - 80 escalas; tempo opcional para o grupo decidir.
- 🧪 7 testes novos de regras e 1 teste no navegador que arrasta o ponteiro (22 no total);
  teste da Mímica mais estável (espera a brincadeira carregar).

## 0.22.0 — 30/11/2026 (Telefone sem fio desenhado)
- ✏️ **Nova brincadeira: Telefone sem fio desenhado!** (4 a 12 pessoas)
  - Frase → desenho → palpite → desenho… cada um vê só o passo anterior.
  - 🎨 Quadro de desenho com o dedo: 8 cores, 3 pincéis, borracha, desfazer e limpar.
  - ⏱️ Tempo para desenhar (60 s, 90 s ou livre); acabou o tempo, o desenho vai como estiver.
  - 🎲 80 frases prontas para sortear (sem repetir no mesmo perfil).
  - 🎬 Revelação passo a passo da corrente inteira; de 1 a 3 correntes por partida.
- 🎨 **Correção:** desde a 0.20.0 as manchas de cor do fundo sumiam em várias telas (o fundo da
  página cobria as manchas). Voltaram, e um teste confere isso.
- 🧪 4 testes novos de regras e 1 teste no navegador que desenha de verdade (21 no total).

## 0.21.1 — 30/11/2026
- 🤫 **Cidade dorme: ninguém descobre o papel pela tela.** Antes, a Vidente tinha um passo a
  mais e um som diferente, e os papéis tinham cores e tamanhos de tela diferentes.
  Agora todos os papéis passam pelos mesmos passos (escolher → tela "sua escolha" → passar),
  com o mesmo som, a mesma cor e a grade de pessoas do mesmo tamanho.
- 😇 O Anjo da guarda não protege mais a si mesmo (regra mais comum, e deixa a tela igual à dos outros).

## 0.21.0 — 30/11/2026 (Cidade dorme)
- 🐺 **Nova brincadeira: Cidade dorme!** (5 a 15 pessoas)
  - Papéis secretos: 🐺 Lobisomem, 🔮 Vidente, 😇 Anjo da guarda e 🏡 Aldeia.
  - 🌙 À noite o celular passa por todos e cada um faz sua escolha escondido (todos escolhem
    algo, para ninguém ser descoberto pelo tempo com o celular). O fundo do app escurece.
  - ☀️ De dia: o que aconteceu à noite, "o mais suspeito da noite", conversa com cronômetro
    e votação aberta (todos apontam) ou secreta (passando o celular). Empate: ninguém sai.
  - Opções: número de lobisomens, Vidente e Anjo liga/desliga, mostrar ou não o papel de quem sai.
  - 🏆 Placar de vitórias por perfil; no fim, o papel de todo mundo.
- 🧪 12 testes novos de regras e 1 teste no navegador jogando duas partidas inteiras (20 no total).

## 0.20.0 — 30/11/2026 (Abertura do app)
- ✨ **Abertura em vidro líquido:** o fundo com manchas de cor surge, o vidro da logo se
  materializa com um balanço de gelatina, um reflexo de luz atravessa o vidro, os confetes
  estouram e o nome aparece.
- 🛬 Na saída, o vidro **voa até a logo do topo da tela inicial** e os cartões entram em cascata.
- 👆 Tocar na tela pula a abertura; com "reduzir movimento" ela é só um esmaecer rápido.
- ⚡ Aparece no primeiro instante (fica no `index.html`), servindo também de tela de carregamento.
- 🧪 Teste novo no navegador para a abertura (19 no total).

## 0.19.0 — 30/11/2026 (Perfis de grupo)
- 👥 **Perfis:** crie um perfil para cada grupo (Amigos, Família, Trabalho…) e troque na
  tela inicial. Nada de apagar e cadastrar todo mundo de novo ao jogar com outra turma.
- 🗂️ Cada perfil tem os **próprios jogadores, placares, históricos, times e palavras já
  sorteadas** (a família não recebe as palavras que os amigos já viram).
- ⚙️ Ajustes, categorias criadas e configurações dos jogos valem para todos os perfis.
- 🎉 Quem já usava o app: os jogadores e placares de antes viram o perfil "Meu grupo".
- ✏️ Renomear, trocar o ícone e apagar perfis (o último nunca é apagado).
- 🧪 Teste novo no navegador para os perfis (18 no total) e 7 testes novos de lógica.

## 0.18.1 — 30/11/2026
- 🪟 No topo da tela inicial, a logo aparece só com o vidro (sem o fundo colorido em volta),
  direto sobre o fundo do app.

## 0.18.0 — 30/11/2026 (Logo nova)
- 🎉 **Logo nova no estilo "vidro líquido":** fundo escuro com manchas de cor, um azulejo de
  vidro fosco e um lança-confete desenhado (não depende mais do emoji do celular).
- 📱 Atualizada em todo lugar: ícone do app Android (redondo, quadrado e em camadas),
  ícone do site instalado (PWA), iPhone e a aba do navegador.
- 🏠 A logo aparece no topo da tela inicial, flutuando de leve.
- 🛠️ Gerador da logo guardado no projeto (`scripts/logo/`), para mudar o desenho no futuro.

## 0.17.0 — 30/11/2026 (Animações fluidas)
- 🎬 **Troca de telas animada:** a tela velha sai deslizando e a nova entra, com os itens
  chegando em cascata. Ao voltar, o movimento vai para o outro lado.
- 🔍 **Seleção que desliza:** ao escolher uma opção, modo ou aba, uma "lente de vidro" viaja
  até a nova escolha. Na Batata quente, o destaque da vez passa de um jogador para o outro.
- 📋 **Listas vivas:** jogadores que entram, saem ou mudam de ordem (Organizar, placar)
  deslizam até o lugar novo.
- 🪟 Janelas somem suavemente; números do placar dão um pulinho ao mudar;
  botões com efeito de mola ao tocar.
- 🤐 Segredos protegidos: a carta do papel e os votos somem na hora, sem animação de saída,
  para ninguém ver de relance.
- ♿ Quem ativou "reduzir movimento" no celular continua sem animações.

## 0.16.0 — 30/11/2026 (Visual novo: vidro líquido)
- ✨ **Visual repaginado** no estilo "vidro líquido": fundo escuro com manchas de cor que flutuam
  devagar, cartões e botões de vidro fosco com brilho nas bordas, botões em formato de pílula.
- 🎨 Cada brincadeira tem **sua cor** no menu (quadradinho do ícone com brilho).
- 🔤 **Fonte nova (Nunito)**, mais moderna e fácil de ler; continua funcionando sem internet.
- 🃏 Cartas, janelas, abas, interruptores e placares redesenhados; textos secretos em cartões
  claros para ler bem.
- 📱 Barras do celular e tela de abertura do app na mesma cor do fundo novo.
- 🧪 Testes no navegador mais estáveis no GitHub (esperam a brincadeira carregar).

## 0.15.0 — 30/11/2026 (Polimento)
- 🏠 **Menu novo em grade**, com etiquetas (👥 3+, 📱 sensor, 🤝 times…) e "faltam N" quando
  falta gente; aviso de boas-vindas para cadastrar os jogadores na primeira vez.
- ▶️ **Botão "Começar" fixo** no rodapé de todas as configurações.
- ⚡ **App mais rápido:** cada brincadeira carrega só quando é aberta (arquivo principal 40% menor).
- 😵 **Tela de "Ops!"** em vez de tela branca se algo der errado; dados corrompidos não quebram mais as telas.
- 💾 **Backup:** copiar e restaurar todos os dados (site ↔ app ↔ outro celular) e apagar tudo, nos Ajustes.

## 0.14.0 — 30/11/2026 (Verdade ou desafio)
- 🔥 **Nova brincadeira: Verdade ou desafio!**
  - 🍾 Garrafa que gira numa roda com os avatares e para em alguém (nunca a mesma pessoa duas vezes seguidas).
  - 🗣️ Verdade ou 🎯 Desafio; depois de 2 verdades seguidas, desafio obrigatório.
  - Cartas com o nome de outro jogador ("Imite a Bia…") e cronômetro nos desafios com tempo.
  - ✅ Cumpriu (+1) ou 🐔 Arregou; no final, 🦁 o mais corajoso e 🐔 a galinha da noite.
  - Níveis 😇 Família, 😄 Amigos e 🌶️ Ousado (cada um inclui os anteriores); sem bebida,
    sem nada perigoso e sem mandar mensagem para quem está fora do jogo.

## 0.13.0 — 30/11/2026 (Quem é mais provável…)
- 🙋 **Nova brincadeira: Quem é mais provável…** O app mostra uma frase e todo mundo
  aponta para quem combina com ela.
  - 👉 **Apontar juntos:** "3, 2, 1… AGORA!" e vocês marcam quem recebeu mais dedos (empates valem).
  - 🤫 **Voto secreto:** o celular passa de mão em mão; pode votar em si mesmo; revelação com suspense.
  - 84 perguntas leves 😇 e 40 apimentadas 🌶️ (opcionais, sem baixaria).
  - No final, **👑 o mais provável da noite** e os títulos de cada um.

## 0.12.0 — 30/11/2026 (Palavras proibidas)
- 🚫 **Nova brincadeira: Palavras proibidas!** Em times, explique a palavra sem dizer
  as 4 proibidas que aparecem embaixo dela.
  - 126 cartas; um **fiscal** do outro time olha a tela e aperta **🚨 Falou proibida!** (−1).
  - ✅ Acertaram (+1), ⏭️ Pular (grátis, ou −1 com a regra "pular custa 1 ponto").
  - Usa os mesmos times da Mímica.
- 🗣️ Botões "Sou Ana, vamos lá!" (antes "estou pronto", no masculino) nos jogos com vez.

## 0.11.0 — 30/11/2026 (Mímica e times)
- 🎭 **Nova brincadeira: Mímica!** Em times, faça seu time adivinhar só com gestos.
  - Os times se alternam; dentro do time, quem faz a mímica vai mudando a cada vez.
  - ✅ Acertaram! / ⏭️ Pular, tela piscando, contagem 3-2-1, resumo da vez e placar dos times.
  - Usa as categorias de palavras (várias de uma vez, inclusive as personalizadas).
- 👥 **Sistema de times** (vai servir para os próximos jogos em equipe):
  2 a 4 times sorteados de forma equilibrada, tocar no jogador para trocar de time,
  times salvos para a próxima vez.

## 0.10.1 — 30/11/2026
- 📱 **App Android de ponta a ponta:** as barras do sistema (hora/bateria e navegação) ficam
  transparentes e o jogo ocupa a tela inteira, então as cores do jogo (como o verde do acerto)
  pegam a tela toda. O app informa a altura das barras para nada ficar escondido.
- 🙈 No Quem sou eu?, as barras do sistema somem enquanto o celular está na testa (tela cheia).

## 0.10.0 — 30/11/2026 (Quem sou eu?)
- 🙈 **Nova brincadeira: Quem sou eu?** Celular na testa, os amigos dão dicas.
  - **Abaixe a cabeça** = acertou ✅, **levante** = pulou ⏭️ (sensor de movimento),
    ou use os botões. Um movimento conta uma vez só.
  - A palavra **gira sozinha** para ficar em pé, seja qual for o lado do celular.
  - Usa as categorias de palavras (várias de uma vez, inclusive as personalizadas).
  - Contagem 3-2-1, tempo de 1 a 2 minutos, 1 a 3 rodadas, resumo de cada vez,
    vencedor por acertos e placar de vitórias.

## 0.9.0 — 30/11/2026 (Batata quente)
- 🥔 **Nova brincadeira: Batata quente!** Fale algo do tema e passe adiante antes que exploda.
  - 82 temas, tempo da bomba secreto (curto/médio/longo), 1 a 3 vidas; o último que sobrar vence.
  - 🚫 **Celular não se joga:** o sensor de movimento percebe quando o celular é jogado
    e a batata explode na hora em quem jogou.
  - 📱 Modo **Na mesa**, para o celular ficar parado no meio de todos.
  - Tique-taque, explosão com som e vibração, pausa que congela a bomba, placar de vitórias.

## 0.8.0 — 30/11/2026 (App Android)
- 🤖 **App Android** (Capacitor): o APK é gerado automaticamente no GitHub, na página de versões.
- 📳 No app, a vibração usa a **resposta tátil do sistema** (a mesma do teclado):
  mais precisa e **funciona no modo silencioso**.
- 📱 No app: tela sempre acesa durante a partida, botão voltar do Android integrado ao jogo,
  ícone e tela de abertura próprios, aviso quando sai um APK novo.
- 🪶 Força da vibração "Suave" agora é o padrão.

## 0.7.0 — 30/11/2026 (Fase 4: conteúdo)
- 📝 **Categorias personalizadas**: o grupo cria listas próprias pelo app
  (palavra + dica opcional + palavra parecida opcional). Mínimo de 5 palavras;
  com 3 palavras parecidas, a categoria também funciona no modo Palavra parecida.
- ⚽🎬🫀🇧🇷🏫 **5 categorias novas**: Esportes, Filmes e séries, Corpo humano, Brasil e Escola
  (agora são 11 prontas, todas com pares para o modo Palavra parecida).
- 💡 Revisão das dicas que entregavam a palavra fácil demais.

## 0.6.1 — 30/11/2026
- 🩺 Diagnóstico no botão **Testar vibração**: mostra se o navegador tem vibração,
  se recusou ou se aceitou (e o que conferir no celular).

## 0.6.0 — 30/11/2026
- 🎯 **Eliminação** com 2 ou mais impostores: o jogo continua até eliminarem todos.
- 🤝 Cúmplices mais claros (quadro com avatar) e cartas sempre da mesma altura.
- 📳 Vibração em muitos momentos (passar o celular, suspense, cronômetro, resultado),
  com escolha de força **Suave / Forte** e botão **Testar vibração**.
- ✨ Aviso de **nova versão disponível** na tela inicial.
- 🔢 Versão com número nos Ajustes.

## 0.5.0 — Modos do Impostor
- 🔀 Palavra parecida, ❓ Perguntas, 🤝 Cúmplices, 🎲 Rodada surpresa (rara), 🤡 Palhaço.

## 0.4.0 — Jogadores e placar
- 🦊 Avatares, editar e reordenar jogadores, histórico de partidas e destaques.

## 0.3.0 — Acabamento
- 🃏 Carta de segurar, ⏸️ pausa, ◀️ botão voltar do Android, 🔊 sons, ⚙️ ajustes,
  🥁 suspense, 🎉 confete, ❓ regras, testes automáticos.

## 0.2.0 — App instalável
- 📲 PWA (instala no celular e funciona sem internet) e publicação no GitHub Pages.

## 0.1.0 — Primeira versão
- 🕵️ Jogo do Impostor completo, cadastro de jogadores e 6 categorias de palavras.
