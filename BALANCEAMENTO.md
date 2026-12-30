# Balanceamento dos chefes

Duração alvo no Analista, sem morrer: **60 a 90 s** nos chefes comuns, **cerca de 2 min** nos Ultimate e
**4 a 5 min** no final. Nada pode derrubar um chefe em menos da metade do mínimo.

## Por que morriam rápido

1. **Dano repetido (bug).** Um tiro comparava com cada hitbox do chefe em separado. O laser atravessa, então um
   só tiro acertava duas partes sobrepostas e voltava a acertar a cada poucos quadros: 20 de dano em vez de 2. O
   disquete do Format C contava duas vezes, no impacto e na explosão.
2. **Especial que se pagava.** O dano do especial enchia a própria barra. De perto, um puxava o outro.
3. **Pouca vida para o dano.** 85 a 140 de vida contra 7 a 20 de dano por segundo, e até 37 com o Monstrão.
4. **Dano que vazava.** O golpe que fechava um estágio já tirava vida do seguinte.

## O que mudou

- Cada tiro lembra em quem já bateu (`Bullet.hit`) e todo dano em chefe entra por `World.hitBoss`.
- O especial não recarrega com o próprio dano.
- Contra chefes, cada arma tem um multiplicador (`boss`, em `src/sim/weapons.ts` e `src/sim/energy.ts`). Contra
  inimigos comuns, nada mudou.
- A vida é dividida em faixas. Ao fim de uma, o chefe se transforma por cerca de 2 s: fica invulnerável, os tiros
  somem e o dano que sobrou se perde.
- Os ataques saem de um saco embaralhado: todos aparecem antes de algum repetir.

| Arma | Dano por tiro antes | Dano por tiro em chefes agora |
|---|---|---|
| Grampeador | 1 | 1,1 |
| Teclado Mecânico | 1 | 0,6 |
| Ar Comprimido (cada um dos 5) | 1 | 0,4 |
| Laser | 2 (20 com o bug) | 1,7 |
| Format C: | 5 (3 + 2) | 2,85 |

Com energético, o tiro em chefe vale 0,8 com o café e 0,52 com o Monstrão, porque a cadência sobe. O energético
continua ajudando a fugir, mas não encurta mais a luta pela metade.

## Antes e depois

| Chefe | Antes (média) | Depois (média) | Pior caso antes | Pior caso depois | Vida antes | Vida depois |
|---|---|---|---|---|---|---|
| Seu Valdemar | 13 s | **78 s** | 0,5 s | 38 s | 85 | 310 |
| Irrigação Inteligente | 16 s | **82 s** | 0,5 s | 39 s | 88 | 310 |
| Impressauro | 53 s | **89 s** | 8,3 s | 38 s | 105 | 106 |
| Firewall | 25 s | **76 s** | 5,4 s | 36 s | 84 + portas | 140 + portas |
| Hidra de Cabos | 19 s | **88 s** | 1,6 s | 38 s | 88 | 225 |
| Dr. Prazo | 19 s | **75 s** | 0,7 s | 40 s | 120 | 310 |
| Split 90 mil BTUs | 14 s | **71 s** | 1,0 s | 40 s | 90 | 310 |
| Dona Urgência | 13 s | **74 s** | 0,5 s | 41 s | 85 | 310 |
| Seu Só-Um-Minutinho | 16 s | **74 s** | 0,7 s | 41 s | 90 (+15%) | 310 |
| Doutor Cliquei-em-Tudo | 16 s | **72 s** | 0,5 s | 39 s | 95 | 310 |
| A Gestora | 17 s | **74 s** | 0,7 s | 39 s | 110 | 310 |
| Sonda / TSPrint | 41 s | **85 s** | 4,5 s | 33 s | 58 + 52 | 132 |
| Impressora-Mãe | 48 s | **80 s** | 7,1 s | 47 s | 3 × 95 | 310 |
| Rinelson ZTK | 20 s | **1 min 56 s** | 0,8 s | 66 s | 130 | 500 |
| Araújo Júlia | 21 s | **1 min 55 s** | 0,8 s | 66 s | 140 | 500 |
| O Chamado Supremo | 51 s | **4 min 47 s** | 7,5 s | 2 min 15 s | 3 × 85 | 1060 |

- **Média:** as cinco armas, acertando 55% dos tiros.
- **Pior caso:** colado no chefe, 100% de acerto, usando especiais, com a melhor combinação de arma e energético.

## Como a vida foi calculada

`tests/medida.ts` põe um atirador de verdade na simulação e conta os passos até o chefe cair. A conta não é só
"vida ÷ dano por segundo", porque o chefe passa parte do tempo se transformando, fora de alcance ou com o ponto fraco
fechado. Por isso o Impressauro, que só abre a bandeja a cada dois ataques, tem 106 de vida e dura mais que quem tem 310.

`tests/duracao.test.ts` repete essa medição a cada `npm test`: se alguém mexer numa arma e estragar a tabela, ele falha.

## Fases

| Chefe | Fase 1 | Fases do meio | Última: desespero |
|---|---|---|---|
| Seu Valdemar | Arremessos e cabos | Tomadas: colunas de choque, sem plataformas | **Mexeu em tudo**: cabos e notebooks juntos, luminárias caindo no escuro |
| Irrigação Inteligente | Jato, chuva e folhas | Gêiseres | **Tempestade**: segunda mangueira, enxurrada e jatos em cruz |
| Impressauro | Sopro e pisão | Esteira ao contrário, prensas e investida | **Fúria**: sem plataformas, avalanche de caixas |
| Firewall | Rajada, colunas e viga | Fileiras de pacotes com uma abertura | **Cerco**: laterais em chamas e descarga rasteira |
| Hidra de Cabos | 3 cabeças, leque | 4 cabeças, chicote e curto | **5 cabeças** e rack mais baixo |
| Dr. Prazo | E-mails em CC e planilhas | Cadeiras rolando e datas caindo, sem mesas | **Ultimato**: contagem regressiva com uma faixa segura e cobrança |
| Split 90 mil BTUs | Sopro e gelo | Desce até você e congela meia laje | **Nevasca**: faixa segura que anda e estilhaços |
| Dona Urgência | Carimbos e fila | Painel de senhas | **Emergência**: macas dos dois lados e carimbo por cima |
| Seu Só-Um-Minutinho | Cabo e cronômetros | Meio-dia: as horas fecham em volta | **Pêndulo** que não para mais |
| Doutor Cliquei-em-Tudo | Cliques e 40 janelas | Apaga o cadastro e seleciona a arena | **Tela azul**: janelas quicando em cascata |
| A Gestora | Quatro pedidos a pé | Sobe no analisador: tubos e códigos de barras | **Curto-circuito**: centrífuga e interfaceamento |
| Sonda / TSPrint | A Sonda Caída | O TSPrint levanta | **Os dois juntos**: rolete que puxa e nova queda |
| Impressora-Mãe | Gabinete | Cabeça voadora e cartuchos | **Perseguição**: letras PC LOAD e fusor derretendo |
| Rinelson ZTK | Teleporte e ligação | Grade de laser, erros e controles; 3ª: boleadeira | **4ª, Boiada**: telefones chifrudos com sequência de erros |
| Araújo Júlia | Chuva de laudos e carimbo | Fila e multiplicação; 3ª: lupa | **4ª, Risco**: caneta vermelha e tudo de novo |
| O Chamado Supremo | Colosso | 2ª: o teto desaba e o abraço; 3ª: Tempestade aérea; 4ª: esteira | **5ª, Reabertura**: ataques dos dois combinados |

## Checkpoints

No Estagiário e no Analista, continuar volta na fase em que você caiu. Na Sexta às 17h59, volta ao começo do chefe.
Em qualquer dificuldade, perder uma vida (e não a última) não reinicia a luta.

## Como sabemos que dá para desviar

`tests/esquiva.ts` procura, com a física e as hitboxes reais, um caminho sem levar golpe em cada fase de cada chefe
(Analista), e na última fase também na Sexta. Isso prova que existe saída, não que ela é fácil de enxergar.
