# PLANO: TICKET ZERO

## Ideia central
O jogo é dividido em duas metades que só se conversam em um sentido:

```
teclado/gamepad/toque -> InputManager -> [ sim: World.step() a 60 Hz ] -> Painter (Phaser desenha)
                                              |-> fila de sons -> Web Audio
```

- `src/sim` não importa Phaser nem toca no DOM. Isso permite testar colisão, armas, chefes e até
  fases inteiras em Node, em milissegundos.
- `src/scenes` e `src/ui` usam Phaser só para desenhar, trocar de tela e medir tempo.

## Pastas
| Pasta | Conteúdo |
|---|---|
| `src/sim` | Física, jogador, armas, câmera, mundo |
| `src/sim/enemies`, `src/sim/bosses` | Um módulo por família de inimigo / por chefe |
| `src/data` | Dificuldades, cutscenes e fases (só dados) |
| `src/art` | Matrizes de pixels, rig dos personagens, atlas, cenários |
| `src/audio` | Sintetizador, efeitos e músicas |
| `src/input` | Teclado, gamepad, toque e remapeamento |
| `src/scenes` | Título, opções, controles, jogo, cutscene, créditos |
| `tests` | Vitest (regras + robô que atravessa as fases) e Playwright (navegador) |

## Marcos
1. **Fatia jogável**: movimento, tiro em 8 direções, 2 inimigos, trecho da fase 1, F3.
2. **Combate completo**: armas, drones, 8 inimigos, fase 1 com checkpoint e Seu Valdemar.
3. **Fases 2 a 5** com mecânicas e chefes.
4. **Casca do jogo**: título, opções, remapeamento, cutscenes, continues, créditos, som, save.
5. **Qualidade**: testes, robô de ponta a ponta, desempenho, vazamentos, build, README.
6. **Extras**: toque. (O co-op local existiu e foi removido a pedido; o mouse com especiais entrou no lugar.)

## Riscos e como serão tratados
- *Jogador preso*: uma busca automática usa a física real para provar que cada fase tem caminho.
- *Velocidade diferente por monitor*: passo fixo de 1/60 s com interpolação no desenho.
- *Vazamento entre reinícios*: entrada e áudio são únicos e globais; tudo que é da cena morre com ela.
