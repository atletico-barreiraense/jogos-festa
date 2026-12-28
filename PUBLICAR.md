# Como publicar o Jogos de Festa na Play Store

Guia passo a passo, do zero até o app aparecer na loja.
Os textos e as imagens já estão prontos na pasta [`loja/`](loja/TEXTOS.md).

> **Resumo do caminho:** criar a conta (US$ 25) → criar o app → **teste fechado com 12 pessoas por 14 dias** → pedir acesso à produção → publicar.
> Do começo ao fim, conte com **3 a 4 semanas**: a maior parte é esperar o teste fechado.

---

## 0. Antes de começar: a chave de envio

O Google só aceita pacotes assinados com a **chave de envio** (`jogos-de-festa-upload.jks`).
Ela **não fica no código** (é segredo). Ela fica em dois lugares:

1. **Com você**, guardada em lugar seguro (Google Drive, pendrive…), junto com a senha.
2. **Nos segredos do GitHub**, para o robô do GitHub montar o pacote sozinho.

### Colocar a chave nos segredos do GitHub (uma vez só)

1. Abra o repositório no GitHub → **Settings** → **Secrets and variables** → **Actions**.
2. Clique em **New repository secret** e crie os dois segredos:

| Name | Secret (o que colar) |
|---|---|
| `PLAY_UPLOAD_KEYSTORE_BASE64` | todo o conteúdo do arquivo `chave-em-texto.txt` |
| `PLAY_UPLOAD_KEYSTORE_SENHA` | a senha que está em `senha.txt` |

3. Pronto. A partir daí, cada envio para o `main` gera também o pacote da loja (`.aab`).

> ⚠️ **Não perca a chave nem a senha.** Desde a versão 1.14.3, ela também assina o APK das Releases.
> Sem ela, quem instalou pelo GitHub não consegue mais atualizar (só desinstalando e instalando de novo).

> Para a Play Store, se perder a chave, dá para pedir uma chave nova ao Google
> (Play Console → Integridade do app → Assinatura do app → "Solicitar redefinição da chave de envio"),
> mas leva alguns dias. Se fizer isso, **não troque os dois segredos acima**: o APK precisa continuar com
> a chave de hoje. Crie segredos separados para a chave nova da Play Store.

### Onde pegar o pacote `.aab`

GitHub → aba **Actions** → clique na última execução de **"Android (APK)"** com ✅ →
lá embaixo, em **Artifacts**, baixe **`jogos-de-festa-…-play-store`**. Dentro do zip está o
`jogos-de-festa-X.Y.Z-play.aab`. É esse arquivo que vai para o Play Console.

> O APK das Releases do GitHub continua existindo, mas a Play Store entrega o app com **outra assinatura**
> (a que o Google guarda).
> Quem instalou pelo GitHub precisa **desinstalar antes** de instalar pela Play Store.
> Para não perder jogadores e placares: **Ajustes → Seus dados → 📤 Copiar backup** antes,
> e **📥 Restaurar backup** depois.

---

## 1. Criar a conta de desenvolvedor

1. Acesse **play.google.com/console** com a conta Google que vai ser a "dona" do app.
2. Escolha **Conta pessoal** (para uma pessoa só).
3. Pague a taxa única de **US$ 25** (cartão de crédito internacional).
4. Faça a **verificação de identidade**: documento com foto e comprovante de endereço.
   O Google também pede um **número de telefone** e confirma que você tem um **celular Android**
   (pelo app Play Console no celular). Pode levar alguns dias para aprovar.

> O nome que aparece na loja como "desenvolvedor" é escolhido aqui. Pode ser, por exemplo,
> "Jogos de Festa" ou o seu nome.

---

## 2. Criar o app

1. Play Console → **Criar app**.
2. Preencha:
   - **Nome do app:** `Jogos de Festa: Brincadeiras`
   - **Idioma padrão:** Português (Brasil) – pt-BR
   - **App ou jogo:** Jogo
   - **Gratuito ou pago:** Gratuito (⚠️ depois não dá para mudar para pago)
3. Aceite as declarações e clique em **Criar app**.

---

## 3. Configurar o app ("Painel" → "Configurar seu app")

O Play Console mostra uma lista de tarefas. Respostas para cada uma:

### Política de privacidade
`https://atletico-barreiraense.github.io/jogos-festa/privacidade.html`

### Acesso ao app
**Todas as funcionalidades estão disponíveis sem acesso especial** (não tem login).

### Anúncios
**Não, meu app não contém anúncios.**

### Classificação do conteúdo (questionário IARC)
- E-mail: o seu.
- Categoria: **Jogo**.
- Violência: **Não** (o "lobisomem" do Cidade dorme é só um papel, sem violência mostrada).
- Medo/terror: **Não**.
- Sexualidade: responda **Sim para "referências sexuais leves / insinuações"**, porque os níveis
  adultos opcionais ("Ousado" e "Apimentado") têm perguntas atrevidas. Sem nudez.
- Linguagem imprópria: **Não**.
- Drogas, álcool, tabaco: **Não** (o conteúdo foi revisado e não fala de bebida).
- Apostas/jogos de azar: **Não**.
- Interação entre usuários / compartilhamento de dados / localização: **Não**.
- Compras digitais: **Não**.

A classificação deve sair por volta de **12 a 14 anos** no Brasil (ClassInd). Tudo bem.

### Público-alvo e conteúdo
- Faixas etárias: marque **16-17** e **18 ou mais** (ou **13-15, 16-17, 18+**).
- **Não** marque faixas abaixo de 13: aí o app entraria nas regras de "Famílias", bem mais rígidas.
- "O app pode atrair crianças sem querer?": **Não**.

### Segurança dos dados (Data safety)
- **O app coleta ou compartilha dados do usuário?** → **Não**.
- O app pede o **microfone** (Voz ao contrário), mas o som é usado só no aparelho e não é guardado: para o Google, isso não é coleta.
- Pronto, é só isso. (Tudo fica no aparelho; o backup é um texto que a própria pessoa copia.)

### Apps governamentais / financeiros / de saúde / notícias
Responda **Não** para todos.

### Categoria e contato (Presença na loja → Configurações da loja)
- Categoria: **Casual** (ou "Palavras"/"Trivia", se preferir).
- E-mail de contato: o seu (obrigatório; aparece na loja).
- Site: `https://atletico-barreiraense.github.io/jogos-festa/`

### Página principal da loja
Copie os textos de [`loja/TEXTOS.md`](loja/TEXTOS.md) e envie as imagens da pasta `loja/`:
- **Ícone:** `icone-512.png`
- **Recurso gráfico:** `destaque-1024x500.png`
- **Capturas de tela do telefone:** `captura-1-inicio.png` até `captura-8-destaques.png`
  (pode usar as mesmas para "tablet de 7 e 10 polegadas", se pedir — é opcional).

---

## 4. Teste fechado (obrigatório para contas pessoais novas)

O Google exige que contas pessoais criadas depois de novembro de 2023 façam um
**teste fechado com pelo menos 12 testadores, que fiquem inscritos por 14 dias seguidos**,
antes de liberar a produção.

1. **Testar e lançar → Testes → Teste fechado → Criar faixa** (ou usar a "Alpha").
2. **Testadores:** crie uma lista de e-mails com **pelo menos 12 pessoas** (de preferência 15–20,
   porque sempre alguém esquece). Precisam ser contas Google que usam Android.
3. **Países:** Brasil (e outros, se quiser).
4. **Criar versão:**
   - Na primeira vez, o Console pergunta sobre a **Assinatura de apps do Google Play**:
     aceite **"Usar chave gerada pelo Google"** (recomendado). Sua chave `.jks` vira só a
     "chave de envio"; a chave final quem guarda é o Google.
   - Envie o arquivo **`jogos-de-festa-1.0.0-play.aab`**.
   - Notas da versão: `Primeira versão na Play Store! 🎉 18 brincadeiras para jogar com um celular só.`
5. **Revisar e lançar.** A primeira análise do Google leva de algumas horas a alguns dias.
6. Quando aprovar, copie o **link de participação** (aparece na faixa de teste) e mande para
   os testadores. Cada um precisa:
   1. abrir o link e tocar em **"Torne-se um testador"**;
   2. instalar o app pela Play Store;
   3. **não sair do teste** durante os 14 dias (de preferência, abrir o app algumas vezes).
7. Conte **14 dias seguidos** a partir de quando o 12º testador entrou.

> Dica: durante o teste, se arrumar algo, aumente a versão (ex.: 1.0.1), deixe o GitHub gerar o
> novo `.aab` e envie numa nova versão da mesma faixa. Os testadores recebem a atualização.

---

## 5. Pedir acesso à produção

Depois dos 14 dias, o Painel mostra **"Solicitar acesso à produção"**. O Google faz algumas perguntas:
- Como foi o recrutamento dos testadores (amigos e família).
- O que os testadores acharam e o que você mudou.
- Por que o app está pronto (ex.: "testado em vários celulares, sem erros, todas as 14
  brincadeiras funcionando").

Responda com sinceridade e em detalhes. A resposta costuma sair em até **7 dias**.

---

## 6. Publicar em produção 🎉

1. **Testar e lançar → Produção → Criar versão**.
2. Clique em **"Adicionar da biblioteca"** e escolha o mesmo `.aab` do teste (ou um mais novo).
3. Países: **Brasil** (e Portugal, Angola, Moçambique… se quiser, já que o app é em português).
4. **Revisar e lançar.** Depois da análise (horas a alguns dias), o app aparece na loja.

---

## 7. Atualizações futuras

1. Mude o código, aumente a versão no `package.json` (ex.: `1.0.0` → `1.1.0`) e envie para o `main`.
2. O GitHub gera o `.aab` novo sozinho (o `versionCode` sobe junto com a versão).
3. Play Console → Produção → **Criar versão** → envie o `.aab` novo → escreva as novidades → lançar.

> A versão no `package.json` **sempre precisa subir**: o Google recusa um pacote com
> `versionCode` igual ou menor que o anterior.

---

## Regras que o Google pode cobrar depois

- **Android alvo (targetSdk):** o app já usa o **Android 16 (API 36)**, o exigido para apps novos
  a partir de 31/08/2026. Todo ano o Google sobe essa exigência — quando chegar o aviso,
  é só atualizar o Capacitor.
- **Política de privacidade:** o link precisa continuar funcionando (ele está no GitHub Pages).
- **Conta inativa:** contas sem atividade por muito tempo podem ser fechadas. Entre no
  Play Console de vez em quando e responda os e-mails do Google.

### Fontes
- Testes para contas pessoais novas: https://support.google.com/googleplay/android-developer/answer/14151465
- Requisito de API alvo: https://developer.android.com/google/play/requirements/target-sdk
- Segurança dos dados: https://support.google.com/googleplay/android-developer/answer/10787469
- Assinatura de apps do Google Play: https://support.google.com/googleplay/android-developer/answer/9842756
