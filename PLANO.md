# 🗺️ Plano do projeto

Roteiro combinado e decisões tomadas, para não esquecer nada.

## ✅ Feito
- **Etapa 1:** menu, cadastro de jogadores, Impostor completo, listas de palavras.
- **PWA** (instalável e offline) e publicação automática no GitHub Pages.
- **Fase 1 (acabamento):** testes automáticos, botão voltar do Android, menu de pausa,
  carta de segurar/tocar, sons e vibração, ajustes, suspense, confete, regras, tela acesa.
- **Fase 2 (jogadores e placar):** avatar (emoji + cor), editar e reordenar jogadores,
  histórico de partidas e destaques (melhor detetive, melhor impostor...).
- **Fase 3 (modos do Impostor):** Palavra parecida, Perguntas, Cúmplices,
  Rodada surpresa (rara) e Palhaço. Eliminação com 2+ impostores. (v0.5–0.6)
- **Fase 4 (conteúdo):** categorias personalizadas, 5 categorias novas (11 no total),
  revisão das dicas. (v0.7.0)

## 🔜 Próximas fases
- **App Android (Capacitor):** APK gerado no GitHub; vibração com resposta tátil do sistema. (v0.8.0)
- **Batata quente** (v0.9.0), com detector de celular jogado e modo Na mesa.
- **Quem sou eu?** (v0.10.0), com gestos de cabeça pelo sensor e palavra que gira sozinha.
- **Mímica** (v0.11.0) e **sistema de times** reaproveitável.
- **Palavras proibidas** (v0.12.0), com fiscal do outro time e 126 cartas.
- **Quem é mais provável…** (v0.13.0), com apontar juntos ou voto secreto.
- **Verdade ou desafio** (v0.14.0): garrafa desenhada, 3 níveis, desafio obrigatório após 2 verdades.
- **Polimento 1** (v0.15.0): menu em grade, Começar fixo, carregamento por brincadeira,
  tela de erro, dados corrompidos tratados, backup/restaurar/apagar.
- **Testes automáticos no repositório** (Playwright, rodam no GitHub antes de publicar) e
  **visual novo "vidro líquido"** com fonte Nunito e cor própria por brincadeira (v0.16.0).
- **Animações fluidas** em todo o app por um motor único (`src/lib/animacoes.ts`) (v0.17.0).
- **Logo nova** no estilo vidro líquido, gerada por `scripts/logo/gerar.py` (v0.18.0).
- **Perfis de grupo** (v0.19.0).
- **Abertura do app** em vidro líquido, com o vidro voando até a logo da tela inicial (v0.20.0).
- **Cidade dorme** (v0.21.0): lobisomem, vidente, anjo da guarda e aldeia; noite passando o celular por todos.
- **Telefone sem fio desenhado** (v0.22.0), com quadro de desenho reaproveitável (`QuadroDesenho.tsx`).
- **Termômetro** (v0.23.0): escala, alvo secreto, uma dica e o ponteiro; juntos ou em times.
- **Quiz** (v0.24.0): roleta de categoria, dificuldade = casas na trilha, roubada; 240 perguntas.
- **Mais ou menos** (v0.25.0): duplas com diferença clara, sequência e recorde por perfil.
- **Stop relâmpago** (v0.26.0): letra + categoria, barra de tempo, vidas; celular no meio da roda.
- **Enigma de emojis** (v0.27.0): 120 enigmas, dicas que valem menos pontos; juntos ou times.
- **Polimento 2** (a partir da v0.28.0), em etapas: 1) tela inicial com filtros, favoritas e jogar de novo ✅;
  2) telas iguais ("Passe o celular", escolhas com ✓, Impostor com "Mais opções") ✅; 3) mais conteúdo ✅;
  4) resumo de "como jogar" na primeira vez ✅ (v0.30.0).
- **Todas as brincadeiras planejadas estão prontas.**
- **Versão 1.0.0** (lançamento): Capacitor 8 / Android 16, pacote `.aab` assinado no GitHub,
  política de privacidade, "Sobre o app", material da loja (`loja/`) e guia `PUBLICAR.md`.
  Próximo: conta de desenvolvedor, teste fechado (12 pessoas, 14 dias) e produção (sem pressa).
- **Depois da 1.0**, em 3 etapas:
  1) brincadeiras novas: **Quem disse?** ✅ (v1.1.0) e **Pensando igual** ✅ (v1.2.0);
  2) modos novos do Impostor (mímica, relâmpago e testemunha ✅ v1.3.0; desenhado e pergunta diferente ✅ v1.4.0) e mais conteúdo ✅ v1.5.0 (Quiz 400, Emojis 200, Termômetro 120, Stop 100);
  3) ajustes: sortear brincadeira e texto maior ✅ (v1.6.0), destaques do grupo ✅ (v1.7.0) e modo festa ✅ (v1.8.0).
- **Pacote de Natal e Ano-Novo** ✅ (v1.9.0), opcional e desligado no começo.
- **Retorno de quem jogou:** a preferida é o Quem sou eu?; o Palavras proibidas agradou, mas o jeito dele
  não é muito fácil. Os dois melhorados ✅ (v1.10.0): o celular vai na testa também no Palavras proibidas
  (o pedido foi facilitar o uso, NÃO as palavras: continuam 4 proibidas por carta).
  **Continuar a festa de onde parou** ✅ (v1.11.0).
  **Continuar as partidas longas e "fora hoje"** ✅ (v1.12.0).
  **Telas grandes: DeX, monitor, tablet e TV** ✅ (v1.13.0).
  **Celular + TV juntos (painel na TV)** ✅ (v1.14.0): testado numa TV de verdade e funcionou.
  **Voz ao contrário** e passo a passo para instalar no iPhone ✅ (v1.15.0).
  **Cidade dorme** com mais papéis, fantasmas, acontecimentos e história ✅ (v1.16.0). Próximo: mais funções nas outras.
  **Ordem das cores** (ideia do dono do jogo, com foto das garrafas) ✅ (v1.17.0).
  Próximo: melhorar o resto, de preferência com o que a turma contar depois de jogar.
- **Depois:** novas brincadeiras (só quando o app estiver bem polido) e app Android (Capacitor).

## 🔢 Versões
- Desde a **1.0.0**: novidade grande sobe o do meio (1.1.0); correção pequena sobe o último (1.0.1);
  mudança enorme sobe o primeiro (2.0.0). Antes era `0.x.y`. Histórico em `CHANGELOG.md`.
- A cada publicação: aumentar `"version"` no `package.json` e anotar no `CHANGELOG.md`.

## 📌 Decisões
- **Ordem das cores:** é a única em que a TV mostra a resposta antes da hora, de propósito: quem joga fica de costas.
  O celular nunca diz quais estão certas, e o som da troca é sempre igual. Em roda, a resposta não vai para a TV.
- **Cidade dorme, papéis novos:** todo papel precisa caber em "escolher UMA pessoa + confirmar" (mesmos passos para
  todos). Por isso o Pavio curto marca à noite quem levaria junto, e o Cupido forma par consigo. O par só vale a partir
  da manhã. Ligaram mais papéis do que cabem: a sorte decide, e sobra sempre 1 pessoa na aldeia.
- **Fantasmas** falam por dois nomes (um é sorteado), para uma Vidente fantasma não entregar o jogo.
- **Voz ao contrário:** os sons ficam só na memória (nunca em `localStorage`); por isso, ao continuar uma partida,
  a rodada recomeça na vez do mestre. A nota foi ajustada com fala sintética em português; falta ajustar com vozes reais.
- **iPhone:** vai pelo site instalado (Tela de Início). App na App Store exige um Mac e conta paga da Apple: por enquanto, não.
- **Quiz:** só perguntas com fatos que não mudam com o tempo (nada de "atual campeão" ou
  "atual presidente"). Cada pergunta tem uma curiosidade. Um teste confere o banco inteiro.
- **Cidade dorme:** à noite TODOS fazem uma escolha (a aldeia marca uma desconfiança), para
  ninguém ser descoberto pelo tempo com o celular. Todos os papéis têm os MESMOS passos,
  som, cores e tamanho de tela (pedido do usuário: a Vidente se entregava pelo passo a mais).
  Anjo não protege a si mesmo. Empate na votação: ninguém sai.
- **Perfis:** jogadores, times, placares, históricos e palavras já sorteadas são de cada perfil;
  ajustes, categorias criadas e configurações dos jogos são de todos. O perfil "principal"
  usa as chaves antigas (quem já usava o app não perde nada).
- **Animações:** telas com segredo (carta do papel, votos) nunca deixam cópia animada ao sair.
- **Pontuação:** votou no impostor pego = +1; impostor que escapou = +2;
  impostor pego que adivinhou a palavra = +2.
- **Dica do impostor:** três níveis — sem dica, categoria, dica vaga da palavra.
- **Revelar papel:** segurar o dedo (padrão) ou tocar.
- **Sons:** ligados por padrão, com opção de desligar.
- **Vibração:** força "Suave" por padrão. No site, a vibração comum (bloqueada no silencioso,
  não existe no iPhone). No app Android, a resposta tátil do sistema (funciona no silencioso).
- **Assinatura do APK:** chave secreta (a de envio da Play Store), nos segredos do GitHub. A antiga, que era
  pública, só passa o bastão para ela (`scripts/android/assinar-apk.sh`), e as atualizações instalam por cima.
  Antes da Play Store, trocar por chave secreta nos secrets do GitHub.
- **Rodada surpresa (Fase 3): tem que ser RARA.**
  - chance de ~1 em 12 partidas (≈ 8%);
  - nunca duas seguidas: depois de uma, as próximas 3 partidas são normais com certeza;
  - vem desligada; o grupo liga se quiser.
  - (implementado: `CHANCE_SURPRESA` e `PARTIDAS_ENTRE_SURPRESAS` em `src/games/impostor/logic.ts`)
- **Palhaço:** só com 5+ jogadores; ganha +3 se for votado; não aparece em rodada surpresa.
- **Palavra parecida:** sem dica (o impostor nem sabe que é); sem cúmplices; surpresa só "ninguém".
- **Eliminação (2+ impostores):** pegar um só não basta. O mais votado sai e o app revela o papel;
  o jogo continua até eliminarem todos (grupo vence) ou até os impostores ficarem em número
  igual/maior que os inocentes, ou um impostor pego adivinhar a palavra (impostores vencem).
  Pontos: +1 por voto certo em cada rodada; impostores vencendo, +2 para cada impostor.
  Com 1 impostor continua como antes (uma votação só).
- **Batata quente:** a vez só passa pelo botão (jogar o celular não adianta); celular jogado
  (queda livre detectada pelo sensor) = batata explode em quem jogou. Quem perde começa a
  próxima rodada. App em segundo plano = pausa automática.
- **Quem sou eu?:** abaixar a cabeça (tela para o chão, z < −6,5) = acertou; levantar
  (z > 6,5) = pulou; precisa voltar à posição normal (|z| < 4) antes do próximo gesto.
  A carta na tela quando o tempo acaba aparece no resumo (⏰) e não volta para o baralho.
- **Times:** 2 a 4, mínimo 2 pessoas por time, salvos na chave `times` (servem para todos os
  jogos em equipe). Mímica: os times se alternam e o ator gira dentro do time; vitória conta
  para cada jogador do time vencedor.
- **Palavras proibidas:** acertou +1, proibida −1, pular 0 (ou −1 com a regra ligada); a vez
  pode dar pontos negativos. O fiscal sugerido é quem vai explicar na próxima vez (outro time).
- **Textos neutros:** o app não sabe o gênero de ninguém; evitar "pronto/pronta" e afins.
- **Verdade ou desafio:** nada de bebida, nada perigoso, nada de mandar mensagem/ligar para
  quem está fora do jogo (um teste confere palavras como "cerveja"). Garrafa desenhada em CSS
  (o emoji 🍾 aponta para lados diferentes em cada celular).
- **Categorias personalizadas:** mínimo 5 palavras para jogar; 3 palavras parecidas para o modo
  Palavra parecida; sem dica escrita, o impostor recebe o nome da categoria. "Aleatória" sorteia
  só entre as prontas.
- **"Ninguém é impostor" na votação:** aparece em TODA partida quando a surpresa está ligada,
  para não entregar quando é uma rodada surpresa.
- **Pergunta diferente (Impostor):** sem última chance para o impostor pego, porque a pergunta do grupo já
  apareceu para todos. Com a testemunha ligada, ele ainda pode apontar quem ela é.
- **Telas grandes:** as etiquetas e o aviso de segredo só aparecem nelas. O aviso surge uma vez por brincadeira
  até o app fechar, e também se o celular for ligado na TV no meio da partida.
- **Ideia para a 1.14.0 (ainda não aprovada):** celular + TV juntos, com o segredo no celular e o placar na TV.
