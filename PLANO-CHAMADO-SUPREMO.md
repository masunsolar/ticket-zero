# Plano: atualização "Chamado Supremo"

Fases mais longas e tensas, e um final novo com dois chefes e a fusão deles. A arquitetura não muda:
`src/sim` simula em passo fixo, `src/data` descreve, `src/scenes` desenha.

## Estado de partida
113 testes passando, build ok, nenhum bug conhecido.

## Marco 1: movimento novo e ritmo
- **Deslize** (baixo + pulo em chão firme). Em plataforma de atravessar, o mesmo comando continua descendo.
  O corpo fica com 14 px e cabe em vãos de 1 bloco; se acabar embaixo de um teto baixo, continua até sair.
- **Parry**: tiros `rosa` são rebatidos apertando pulo no ar perto deles. Dá impulso e carrega o especial.
- `src/data/ritmo.ts`: distância entre checkpoints e frequência de inimigos por dificuldade.

## Marco 2: fases
- Peças novas em `props.ts`: garra, bobina, desmorona, torreta, gaveta, braço, porta, queda (forro, laudos, toner),
  goteira e segredo. Somadas às que existem (esteira, prensa, choque, ventilador, elevador, cabeçote, folha).
- Todas são função do tick ou de "tick em que disparou": previsíveis, testáveis e sem temporizador solto.
- Trecho com câmera automática (`auto` na seção) e mini-chefe (inimigo grande dentro de uma `arena`).
- Mini-chefes saem de uma tabela (`enemies/mini.ts`): nome, vida, sprite e lista de golpes.
- Cada uma das 9 fases: seções novas, 3 armadilhas diferentes ou mais, 1 mini-chefe e 1 segredo.

## Marco 3: chefes Ultimate
- Nomes, falas e cenas dos três em `src/data/supremos.ts`. No código os ids são neutros (`gaucho`, `exigente`, `supremo`).
- Os dois herdam de `Cliente`: já ganham janelas de erro, pilhas, bugs e o "faz pra mim?".
- Reinício rápido dentro da arena, sem gastar continue, e barra de progresso ao morrer.

## Marco 4: fusão
- Três formas em um chefe só, como a Impressora-Mãe: Colosso, Tempestade (voo) e Ticket Infinito (perseguição).
- Checkpoint entre formas, menos em Sexta às 17h59. Câmera lenta no último golpe.

## Marco 5: qualidade
Robô nas 3 dificuldades, revisão dos ataques com hitbox visível, morte em qualquer momento, 60 FPS na Forma 2,
menu de debug por chefe e forma, partida completa no navegador, README.

## Regras de justiça
1. Aviso visual e sonoro antes de toda armadilha e de todo ataque.
2. Sempre existe um jeito de escapar (pular, deitar, deslizar, sair da área ou rebater).
3. Inimigo que nasce dentro da tela aparece piscando e sem ferir.
4. Checkpoint antes de trecho pesado, mini-chefe e chefe.
