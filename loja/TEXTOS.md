# Textos da Play Store

Copie e cole cada parte no Play Console (**Crescer → Presença na loja → Página principal da loja**).

## Nome do app (até 30 caracteres)

```
Jogos de Festa: Brincadeiras
```

## Descrição curta (até 80 caracteres)

```
Impostor, mímica, quiz e mais 13 brincadeiras para jogar com um celular só!
```

## Descrição completa (até 4.000 caracteres)

```
Chegou a turma? Pegue o celular e comece a brincadeira! 🎉

Jogos de Festa reúne 16 brincadeiras para jogar em grupo com UM celular só, passando de mão em mão. Não precisa de internet, não precisa de cadastro e não tem anúncio.

🎲 AS BRINCADEIRAS
🕵️ Impostor – todos sabem a palavra secreta… menos o impostor!
🥔 Batata quente – fale rápido e passe adiante antes que exploda
🙈 Quem sou eu? – celular na testa e os amigos dão as dicas
🎭 Mímica – em times, só com gestos
🚫 Palavras proibidas – explique sem dizer as palavras proibidas
🙋 Quem é mais provável… – todo mundo aponta para alguém
🍾 Verdade ou desafio – gire a garrafa e escolha
🐺 Cidade dorme – lobisomens disfarçados na cidade
✏️ Telefone sem fio desenhado – frase vira desenho, desenho vira frase
🌡️ Termômetro – uma dica, um ponteiro e um alvo secreto
🧠 Quiz – 240 perguntas, roleta e trilha até a chegada
⚖️ Mais ou menos – mais alto, mais pesado ou mais antigo?
⚡ Stop relâmpago – uma letra, uma categoria e poucos segundos
🧩 Enigma de emojis – que filme ou ditado os emojis escondem?
🗣️ Quem disse? – respostas secretas e um detetive para descobrir quem escreveu
💭 Pensando igual – escreva o que a maioria vai escrever

✨ FEITO PARA A RODA DE AMIGOS
• Cadastre os jogadores uma vez, com nome, emoji e cor
• Perfis de grupo: um para os amigos, outro para a família…
• Placar, times e histórico de partidas
• Favoritas e filtros para achar a brincadeira certa rápido
• Dicas de "como jogar" na primeira vez de cada jogo
• Visual em vidro, animações suaves, sons e vibração (dá para desligar)

🔒 SEUS DADOS SÃO SEUS
Tudo fica guardado só no seu aparelho. O app não coleta, não envia e não vende nenhum dado. Dá para fazer uma cópia de segurança e levar para outro celular.

👨‍👩‍👧 PARA TODA A TURMA
Os níveis para adultos de "Verdade ou desafio" e "Quem é mais provável…" vêm desligados: só aparecem se alguém escolher.

Bora jogar? 🥳
```

## Outras informações

| Campo | Valor |
|---|---|
| Categoria | Jogos → **Casual** (ou Festa/Palavras, se aparecer) |
| Tags sugeridas | Festa, Multijogador local, Palavras, Trivia |
| Política de privacidade | https://atletico-barreiraense.github.io/jogos-festa/privacidade.html |
| Site | https://atletico-barreiraense.github.io/jogos-festa/ |
| E-mail de contato | o seu e-mail (o Google exige um; ele aparece na página da loja) |

## Imagens (pasta `loja/`)

| Arquivo | Onde vai |
|---|---|
| `icone-512.png` | Ícone do app (512×512) |
| `destaque-1024x500.png` | Recurso gráfico (1024×500) |
| `captura-1-…` até `captura-8-…` | Capturas de tela do telefone (1080×1920) |

Para gerar as imagens de novo (por exemplo, depois de mudar o visual):

    npm run build
    npx vite preview --port 4173
    node scripts/loja/capturas.cjs      (em outro terminal)
