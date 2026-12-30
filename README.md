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
| `npm test` | Regras, robô que atravessa as 16 fases e prova de esquiva e duração de todos os chefes (Node, uns 4 minutos) |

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
- **Baixo** deita; **baixo + pulo** desce da plataforma ou, no chão firme, **desliza** por vãos baixos.
  Segurar o pulo vai mais alto.
- **Parry**: aperte pulo no ar perto de um tiro **rosa** para rebatê-lo. Dá impulso e 1/4 da barra de especial.
- Tudo pode ser trocado em **CONTROLES**. Setas, Enter e Esc sempre funcionam nos menus, mesmo após
  um remapeamento ruim.
- No celular, os botões aparecem no primeiro toque na tela. Use deitado.
- **F3** mostra FPS, hitboxes e contagem de objetos. Na tela de título, ↑ ↑ ↓ ↓ ← → ← → e dois tiros (ou B A)
  dão 30 vidas.
- O progresso fica em um cookie do navegador: **CONTINUAR** volta ao começo da fase mais avançada. Limpar
  os cookies, trocar de navegador ou jogar em aba anônima começa do zero.

## Itens

Derrube os drones para pegar o que eles carregam. O Kauã também solta itens, e nos chefes passa um
drone de tempos em tempos.

| Letra | Item | Efeito |
|---|---|---|
| M, S, L, F | Armas | Teclado Mecânico, Ar Comprimido, Laser e Format C: |
| C | Café (comum) | 8 s andando e atirando um pouco mais rápido. A xícara também absorve um toque, mas não quedas |
| E | Monstrão 220V (raro) | 10 s com velocidade e cadência bem maiores; encostar derruba inimigos comuns. Depois, 2 s de ressaca |
| A | Touro Alado (raro) | 10 s voando. No fim, plana até um chão seguro |
| V | Crachá | Mais uma vida (Almoxarifado, Reunião, Núcleo e Gestora) |
| F5 | Atualizar | Limpa os inimigos comuns da tela e poupa chefes (A Sonda Caiu) |
| R | Já tentou reiniciar? | Limpa a tela (Núcleo de Impressão) |

Só um energético vale por vez: pegar outro substitui. O tempo aparece abaixo da barra de especial e
pisca nos últimos 2 segundos. Morrer ou trocar de fase encerra o efeito; pausar congela.

## Os Clientes (atualização Dia do Suporte)

Homenagem ao Dia do Suporte da Uniware e a quem atende laboratório o dia inteiro. São quatro fases
curtas entre a sala do Dr. Prazo e o Núcleo de Impressão. Personagens, exames e telas são inventados.

| Cliente | Quer que você | Marca registrada |
|---|---|---|
| Dona Urgência | Libere os laudos dela | Carimbos e uma fila de pacientes na arena |
| Seu Só-Um-Minutinho | Aceite o acesso remoto | Cabo que puxa (pule 3 vezes), cronômetros e um pêndulo |
| Doutor Cliquei-em-Tudo | Recadastre os exames | 40 janelas, faixas "EXCLUIR" e bugs em sequência |
| A Gestora do "Era Pra Ontem" | Faça quatro coisas ao mesmo tempo | O analisador bloqueia tiros: mire nela |

Todos também usam:

- **Laudos** que voltam como bumerangue ou caem em pilhas sólidas. Atire na pilha para abrir caminho.
- **Mensagens de erro**: seguram tiros e servem de plataforma. Atire no **OK** para fechar.
- **Bug impossível**: controles invertidos, chão de planilha, Téo duplicado, gravidade ao contrário ou
  tela travada. O aviso no meio da tela aparece 1,7 s antes e diz o que fazer.
- **"Faz pra mim?"**: cumpra a tarefa e ganhe meia barra de especial; ignore e o chefe recupera 8% da vida.

**CHEFES: OS CLIENTES**, no menu, joga só essas lutas e não mexe no progresso da campanha. Em
desenvolvimento, **F2** entrega qualquer item.

## A Sonda Caiu (fase 8 da campanha)

Fica entre a Gestora e o Núcleo de Impressão. A Sonda é usada pelo cliente, mas o servidor é nosso: quando
ela cai, todos os telefones tocam. Tudo é inventado e simulado: a fase não se conecta a nada.

**Fila de chamados** (barra no topo): sobe sozinha e desce quando você derrota clientes ou religa um serviço.
Se encher, custa uma vida e volta ao checkpoint com a barra zerada. Ela para em salas travadas e no chefe,
para não punir quem está aprendendo uma luta.

| Trecho | O que tem |
|---|---|
| Navegador | Abas que piscam e fecham, paredes de "tempo de conexão esgotado", item **F5** |
| App | Plataformas que param de responder, círculos de carregamento que cortam, telas brancas |
| Sala do servidor | Três chaves: acerte 3 tiros em cada uma, **na ordem do painel**. Errou, vem choque (pule) e a sala recomeça |
| TSPrint | Esteira ao contrário e o primeiro trabalho da fila, travado. Destrua-o e religue o serviço |

| Chefe | Como luta | Ponto fraco |
|---|---|---|
| Fase 1: A Sonda Caída | Cabos do chão e da parede, pacotes que somem e voltam, onda de "reiniciando" | LEDs **vermelhos** |
| Fase 2: TSPrint | Leques de laudos, atolamentos que viram parede, cópias que tiram cópia | Bandeja **aberta**, entre os ataques |
| Fase 3: os dois | O rolete puxa tudo e a Sonda cai de novo | A mesma bandeja |

O ritmo da fila por dificuldade fica em
`src/data/ritmo.ts` (`fila`, em passos de 1/60 s até encher, e `atendido`, quanto cada cliente alivia).

## Três jeitos novos de jogar

| Fase | Como se joga | Chefe |
|---|---|---|
| 2. Jardim Alagado | Dois andares e água embaixo. **↓ na água mergulha** e nada acerta, menos quando a água pisca: aí leva choque | Irrigação Inteligente |
| 4. Túnel de Cabos | Vista de trás. Ande para os lados e atire para o fundo: derrube as câmeras, depois o quadro, e a porta abre | Firewall |
| 7. A Fachada | Subida por fora do prédio, com dois caminhos por andar, calhas que transbordam e andaimes | Split de 90 mil BTUs |

**Por que o túnel não é 3D de verdade.** A simulação continua plana: o "fundo" é só uma altura da tela
(`y` menor é mais longe), e `src/sim/frente.ts` diz o tamanho das coisas em cada altura. Assim, pulo,
tiro, colisão e testes são os mesmos das outras fases. A desvantagem é que o Téo não anda para o
fundo, só entre as salas.

## Chamado Supremo (final do jogo)

**Fases mais difíceis.** As fases ficaram mais longas. Cada uma tem pelo menos 3 armadilhas
diferentes, um mini-chefe e um segredo (procure uma parede com uma rachadura discreta). Tudo pisca e faz
som antes de ferir, e há checkpoint antes dos trechos pesados.

**Três lutas depois da Impressora-Mãe:**

| Chefe | Como luta | Dica |
|---|---|---|
| Rinelson ZTK | Teleporte, telefone tocando alto e baixo, grade de laser, erros em sequência, controles trocados | A silhueta mostra onde ele vai aparecer |
| Araújo Júlia | Chuva de laudos, carimbos gigantes, fila que empurra, computadores que se multiplicam | Verde é seguro. A partir da 2ª fase, ela manda refazer a primeira entrega |
| O Chamado Supremo | 5 fases: Colosso (duas), Tempestade voando e Ticket Infinito na esteira (duas) | No Colosso, só o monitor aceso leva dano |

Perder nessas lutas não gasta continue: a luta recomeça em menos de 2 segundos, com a arma que você
tinha ao entrar, e uma barra mostra até onde você chegou.

**Para editar:**

| O quê | Onde |
|---|---|
| Nomes, falas e cenas dos três chefes | `src/data/supremos.ts` |
| Distância entre checkpoints e frequência de inimigos | `src/data/ritmo.ts` |
| Ataques de cada fase do Supremo | `COMBOS`, em `src/sim/bosses/supremo.ts` |

Os três são caricaturas inventadas. Se um nome lembrar alguém de verdade, troque antes de compartilhar.

## Chefes em fases

Todo chefe comum tem 3 fases, Rinelson e Araújo Júlia têm 4 e o Chamado Supremo tem 5. Cada fase traz ataques novos e
muda a arena; a última é o desespero. Entre elas o chefe se transforma por cerca de 2 segundos: fica invulnerável, os
tiros somem e o dano que sobrou se perde.

- **Continue:** volta na fase em que você caiu. Na Sexta às 17h59, volta ao começo do chefe.
- **Debug:** em desenvolvimento, **F2** começa qualquer chefe em qualquer fase (← →) e mostra vida, dano por segundo
  e tempo de luta. **F3** mostra os mesmos números durante o jogo.
- **Números:** duração, vida e o motivo de cada escolha estão no [BALANCEAMENTO.md](BALANCEAMENTO.md).

Para criar uma fase nova num chefe: some um item à lista de ataques, escreva o `case` do golpe em `attack` e o que muda
na arena em `setup`. A troca, a invulnerabilidade e a limpeza já vêm de `src/sim/bosses/base.ts`.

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
Node em menos de dois segundos. Foi assim que os testes acharam degraus altos demais na Sala dos Servidores, que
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

**Efeitos com dono.** Voo, gravidade e controles invertidos ficam no jogador e no mundo da fase, nunca
em variável global. O jogador relê a gravidade a cada passo (`w.bugs.on('gravidade')`), em vez de
receber "liga" e "desliga": não existe um "desliga" para alguém esquecer. O único bug que altera a fase,
o chão de planilha, é desfeito em um lugar só (`Bugs.end`), chamado ao acabar o tempo, morrer ou vencer.

**Clientes com classe base.** `bosses/cliente.ts` cuida do que é comum (laudos, janelas, bugs, tarefas) e
cada chefe descreve só os próprios ataques e a ordem deles. Um quinto cliente seria um arquivo novo,
uma fase em `levels/clientes.ts` e uma cena.

**Fases pelo que são, não pelo número.** O código perguntava "é a fase 4?" para tocar a música final.
Com fases novas no meio, isso quebraria. Agora música e nome ficam na lista de `levels/index.ts`, e o
save tem versão: quem já estava na última fase continua nela.

**Piso com contador de versão.** Toda mudança na grade soma 1 em `grid.version`; a cena repinta quando
o número muda, e só os blocos diferentes. Quem altera o chão não precisa avisar ninguém.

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

**Prova de que dá para desviar.** "Difícil, mas justo" não se garante no olho. `tests/esquiva.ts` copia o
mundo e testa, a cada 8 passos, todas as combinações de comando, guardando as rotas que sobrevivem (busca
em feixe). Quando todas morrem, volta um pouco e refaz o trecho olhando à frente. Se nenhuma atravessa a luta sem levar um golpe, o teste falha e diz em qual ataque parou. Isso
prova que a saída existe, não que ela é fácil de enxergar: para isso é preciso gente jogando.

**Armadilha é função do tempo.** Cada peça guarda só o passo em que foi acionada e calcula o resto a partir
daí. Não há `setTimeout`, então morrer, pausar ou reiniciar não deixa nada agendado.

**Chaves são inimigos, atolamentos são chão.** A chave de serviço é um inimigo que não ataca: já sabia levar
tiro de qualquer arma e segurar a porta da sala, então não precisou de código novo para isso. O trabalho
atolado faz o contrário: ao parar, escreve quatro blocos na grade, e a física o trata como parede. Ao ser
destruído, apaga os mesmos quatro.

**Câmera lenta fora da simulação.** No golpe final, quem desacelera é o relógio da cena, que entrega menos
tempo ao acumulador. A física continua em passos de 1/60 s, e a interpolação mantém o movimento liso.

## Experimente mudar

1. `FEEL.gravity` e `FEEL.jump` em `src/sim/const.ts`.
2. Um inimigo a mais em `src/data/levels/fase1.ts`; rode `npm test` para ver se a fase ainda passa.
3. Uma arma nova em `src/sim/weapons.ts`: nome, cadência, função `fire` e `special`.
