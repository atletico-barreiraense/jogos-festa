# 🗺️ Plano do projeto

Roteiro combinado e decisões tomadas, para não esquecer nada.

## ✅ Feito
- **Etapa 1:** menu, cadastro de jogadores, Impostor completo, listas de palavras.
- **PWA** (instalável e offline) e publicação automática no GitHub Pages.
- **Fase 1 (acabamento):** testes automáticos, botão voltar do Android, menu de pausa,
  carta de segurar/tocar, sons e vibração, ajustes, suspense, confete, regras, tela acesa.
- **Fase 2 (jogadores e placar):** avatar (emoji + cor), editar e reordenar jogadores,
  histórico de partidas e destaques (melhor detetive, melhor impostor...).

## 🔜 Próximas fases
- **Fase 3 (modos do Impostor):** Palavra parecida, Cúmplices, Rodada surpresa,
  Perguntas e o papel extra Palhaço.
- **Fase 4 (conteúdo):** categorias personalizadas, novas categorias, revisão das dicas.
- **Depois:** novas brincadeiras (só quando o app estiver bem polido) e app Android (Capacitor).

## 📌 Decisões
- **Pontuação:** votou no impostor pego = +1; impostor que escapou = +2;
  impostor pego que adivinhou a palavra = +2.
- **Dica do impostor:** três níveis — sem dica, categoria, dica vaga da palavra.
- **Revelar papel:** segurar o dedo (padrão) ou tocar.
- **Sons:** ligados por padrão, com opção de desligar.
- **Rodada surpresa (Fase 3): tem que ser RARA.**
  - chance de ~1 em 12 partidas (≈ 8%);
  - nunca duas seguidas: depois de uma, as próximas 3 partidas são normais com certeza;
  - vem desligada; o grupo liga se quiser.
