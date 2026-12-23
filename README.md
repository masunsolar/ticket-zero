# TICKET ZERO

Run-and-gun 2D de navegador. Sexta-feira, 17h59: a Impressora-Mãe ganhou consciência, 847 chamados
abriram ao mesmo tempo e o Téo, analista de suporte, só tem um grampeador.

Toda a arte, os sons e as músicas são gerados por código. Não há nenhum asset baixado.

## Como rodar

```bash
npm install
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento, com menu de debug em **F2** |
| `npm run build` | Checa os tipos e gera o site estático em `dist/` |
| `npm run preview` | Serve o `dist/` para conferir. Abrir o `index.html` direto do disco não funciona: módulos JS exigem HTTP |
| `npm test` | Regras e robô que atravessa as 5 fases (Node, poucos segundos) |

Testes no navegador (precisam do Playwright, que não vem instalado para manter o projeto leve). Com
o `npm run dev` ligado:

```bash
npm i --no-save playwright && npx playwright install chromium
node tests/e2e.mjs
node tests/navegador.mjs
```

## Controles

| Ação | Mouse | Teclado | Gamepad |
|---|---|---|---|
| Mover | | WASD ou setas | Direcional ou analógico |
| Mirar | Cursor, em qualquer ângulo | Direções, em 8 ângulos | Direcional ou analógico |
| Pular | | Espaço ou X | A |
| Atirar | Botão esquerdo | Z ou J | X |
| Especial | Botão direito | V ou K | Y |
| Mirar parado | | C ou Shift | RB |
| Pausar | | Esc ou P | Start |

- A mira segue o cursor a partir do primeiro clique e volta às direções quando você atira pelo teclado.
- O **especial** gasta a barra inteira, protege por um instante e muda com a arma. A barra enche ao
  derrotar inimigos e acertar chefes, e continua cheia mesmo se você cair.
- **Baixo** deita; **baixo + pulo** desce da plataforma. Segurar o pulo vai mais alto.
- Tudo pode ser trocado em **CONTROLES**. Setas, Enter e Esc sempre funcionam nos menus, mesmo após
  um remapeamento ruim.
- No celular, os botões aparecem no primeiro toque na tela. Use deitado.
- **F3** mostra FPS, hitboxes e contagem de objetos. Na tela de título, um código antigo ainda vale.

## Itens

Derrube os drones para pegar o que eles carregam. O Kauã também solta itens.

| Letra | Item | Efeito |
|---|---|---|
| M, S, L, F | Armas | Teclado Mecânico, Ar Comprimido, Laser e Format C: |
| C | Café | Absorve um toque. Não protege de quedas |
| V | Crachá | Mais uma vida (fases 2, 4 e 5) |
| R | Já tentou reiniciar? | Limpa a tela (fase 5) |

## Arquitetura

O jogo tem duas metades, e a dependência só vai em um sentido:

```
teclado / mouse / gamepad / toque
        │
     input  ──►  sim: World.step() a 60 Hz  ──►  painter (Phaser desenha)
                        │
                        └──►  fila de nomes de sons  ──►  audio (Web Audio)
```

| Pasta | Conteúdo |
|---|---|
| `src/sim` | O jogo em si: física, jogador, armas, câmera, inimigos, chefes. Não importa Phaser nem usa o DOM |
| `src/data` | Dificuldades, cutscenes e fases: só dados |
| `src/scenes` | Telas do Phaser: título, opções, controles, cutscene, jogo, créditos |
| `src/ui` | `painter.ts` (desenho com objetos reaproveitados) e `touch.ts` |
| `src/art` | Pixels em texto e formas viram um atlas de sprites |
| `src/audio` | Sintetizador, efeitos e músicas escritas como texto |
| `src/input` | Entrada única, remapeamento e Konami |
| `tests` | Regras, robô e navegador |

Por onde começar a ler: `src/sim/const.ts` (os números do controle), `src/sim/player.ts`,
`src/sim/world.ts` (método `step`) e `src/scenes/game.ts` (método `advance`).

## Por que foi feito assim

**Simulação separada do Phaser.** Como `src/sim` é TypeScript puro, dá para jogar uma fase inteira em
Node em menos de dois segundos. Foi assim que os testes acharam degraus altos demais na fase 3, que
no olho passariam. O custo é não usar a física pronta do Phaser, mas um run-and-gun precisa de pouco:
caixas contra blocos (`physics.ts`, ~100 linhas).

**Passo fixo com interpolação.** Se cada quadro movesse o Téo um pouco, em 144 Hz ele correria 2,4
vezes mais rápido que em 60 Hz. Multiplicar por `delta` corrige a velocidade, mas o pulo passa a
variar com o monitor. Aqui o tempo real entra em um acumulador e sai em fatias iguais de 1/60 s; o
que sobra (`alpha`) mistura a posição anterior com a atual só no desenho. Mesma física em qualquer
tela, movimento liso em todas.

**Toques retidos (latch).** Em 144 Hz há quadros sem nenhum passo da simulação. Uma tecla apertada e
solta nesse intervalo sumiria. O `input` guarda o toque até um passo consumi-lo.

**Coyote time e jump buffer.** O jogador erra o tempo por poucos quadros e culpa o jogo. Guardar o
pulo apertado cedo (8 passos) e aceitar o atrasado (7 passos) faz o controle parecer justo. Mude em
`const.ts` e sinta a diferença.

**Object pooling.** Criar e descartar centenas de tiros faz o coletor de lixo pausar o jogo no pior
momento. `pool.ts` reaproveita objetos com um sinal `active`.

**Desenho imediato.** A cada quadro, o mundo diz "desenhe este sprite aqui" e o `ScreenPainter`
empresta uma imagem de um conjunto fixo. Não existe sprite para sincronizar nem esquecer de destruir,
que é a causa clássica de vazamento entre reinícios.

**Entrada e áudio únicos.** Os ouvintes de teclado são registrados uma vez, fora das cenas. Reiniciar
a fase 100 vezes não acumula nenhum.

**Fases como dados.** Cada fase é uma lista de trechos com blocos, inimigos e falas em coordenadas
locais. Inserir um trecho no meio não desloca os outros na mão. O formato está em `src/sim/level.ts`.

**Zoom inteiro em pixels físicos.** Escalar 480x270 por 2,37 deixa pixels de tamanhos diferentes. O
jogo usa o maior múltiplo inteiro que cabe, contando a escala do sistema (`devicePixelRatio`).
Celulares são a exceção: ali vale preencher a tela.

**Músicas prontas na memória.** Cada música é sintetizada uma vez e vira um buffer em loop. Tocar
nota por nota com temporizadores atrasaria quando o navegador estivesse ocupado.

## Experimente mudar

1. `FEEL.gravity` e `FEEL.jump` em `src/sim/const.ts`.
2. Um inimigo a mais em `src/data/levels/fase1.ts`; rode `npm test` para ver se a fase ainda passa.
3. Uma arma nova em `src/sim/weapons.ts`: nome, cadência, função `fire` e `special`.
