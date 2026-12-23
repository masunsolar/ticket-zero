# PLANO DA ATUALIZAÇÃO: DIA DO SUPORTE

## Situação antes de mexer
- 58 testes, build, menus, mouse e abertura de fases e chefes sem erro. Pior quadro medido: 8,7 ms.
- Pontos frágeis que esta atualização quebraria, corrigidos antes de usar:
  1. A fase final era reconhecida por `level === 4` (música, repintura do piso) e o menu de debug usava `% 5`.
  2. O progresso salvo parava em 4. Com fases novas no meio, "4" passaria a apontar para outra fase.
  3. Checkpoint e porta do chefe vertical exigiam pé no chão: voando, daria para passar por cima.
  4. O piso só era repintado em dois casos especiais, com testes por quadro. Agora há um contador de versão.
  5. A cutscene era escolhida pelo número da fase, sem lugar para um modo só de chefes.

## Decisões
- **Efeitos vivem no jogador e no mundo da fase, nunca em variável global.** Morrer limpa; trocar de fase
  ou reiniciar cria um mundo novo. É o que garante que voo, gravidade e controles voltem ao normal.
- **Café** ganha a velocidade e mantém a xícara que aguenta um toque, pedida antes.
- **Nomes próprios no jogo**: as latas são "Monstrão 220V" e "Touro Alado", sem marca de terceiros.
- **Clientes são 4 fases curtas** (corredor + luta) entre a 4 e a final. Assim checkpoint, continue,
  debug e testes já existentes funcionam sem caso especial.
- **Ataques comuns** ficam em uma classe base `Cliente`; cada chefe só escreve o que é dele.

## Marcos
1. Energéticos: café, Monstrão, Touro Alado, HUD, sons, testes.
2. Estrutura do capítulo: lista de fases, progresso, cutscenes, modo Chefes e as peças de luta
   (laudos, pilhas, janelas de erro, bugs impossíveis, "faz pra mim?").
3. Os 4 chefes, com arte, falas, cutscenes e cenário de laboratório.
4. Qualidade: robô em todas as dificuldades, navegador, desempenho, debug, README.
