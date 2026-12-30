# Plano: fase nova "A Sonda Caiu"

Entra logo antes do Núcleo de Impressão, onde mora a Impressora-Mãe. Nada se conecta a servidor nenhum: tudo é simulado.

## Estado de partida
240 testes passando, build ok, nenhum bug conhecido.

## Marco 1: percurso
- **Fila de chamados** (`src/sim/sonda.ts`): sobe com o tempo, desce ao derrotar inimigos e religar serviços. Cheia, custa
  uma vida e volta ao checkpoint. Para durante filas travadas e no chefe, e zera sempre que o Téo renasce.
  O ritmo por dificuldade fica em `src/data/ritmo.ts`.
- **Navegador**: abas que piscam e fecham, parede de "tempo de conexão esgotado", item F5.
- **App**: plataforma que para de responder, serra de carregamento e tela branca que sobe do chão.
- **Sala do servidor**: três chaves (inimigos sem ataque) dentro de uma `arena`, na ordem do painel.
- Mini-chefe, segredo, tema, música e cenas de abertura e desfecho. O save migra para a versão 5.

## Marco 2: TSPrint
- Corredor com esteira contra o Téo e a sala do trabalho travado: ele solta trabalhos que viram blocos de verdade na grade.
  Destruí-lo libera a chave que religa o serviço.

## Marco 3: chefe
- Um chefe em duas formas, como a Impressora-Mãe. Continue volta na forma em que o Téo caiu.
- Provas de esquiva, testes de estado, menu de debug, README e verificação no navegador.
