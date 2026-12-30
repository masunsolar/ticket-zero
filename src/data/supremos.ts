import type { Who } from '../sim/types';

/**
 * TUDO o que os chefes finais dizem está aqui: nomes, frases, gritos de ataque e cenas.
 * São caricaturas inventadas. Para trocar um nome ou uma piada, mexa só neste arquivo.
 * Regras do texto: MAIÚSCULAS (a fonte do jogo não tem minúsculas) e gritos com até 24 letras.
 */
interface Supremo {
  name: string;
  /** Pedido mostrado na apresentação da luta. */
  quote: string;
  /** Nome curto do ticket, nas cenas. */
  ticket: string;
  /** Como aparece nos créditos. */
  credito: string;
  /** Falas de rádio durante a luta, em ordem. */
  lines: string[];
  /** Ao entrar em cada fase a partir da 2ª. */
  stages: string[];
  /** Balão no aviso de cada ataque: ensina o que vem. */
  cries: Record<string, string>;
  entrada: [Who, string][];
  derrota: [Who, string][];
  /** Só na fusão: a cena em que os dois viram um, o aviso das asas e a faixa da vitória. */
  fusao?: [Who, string][];
  asas?: string;
  fechado?: string;
}

export const SUPREMOS = {
  gaucho: {
    name: 'RINELSON ZTK',
    quote: 'ATENDE ESSE TELEFONE, TCHÊ! CHAMADO EU NÃO ABRO!',
    ticket: 'LIGAÇÃO 1 DE 47',
    credito: 'AINDA NA LINHA, TCHÊ',
    lines: [
      'BAH! LIGUEI TRÊS VEZES NO MESMO MINUTO E TU NÃO ATENDEU, VIVENTE!',
      'CHAT? CHAT É PRA QUEM TEM TEMPO, TCHÊ. EU TENHO TELEFONE!',
      'ABRIR CHAMADO? MAS NEM QUE A VACA TUSSA NO GALPÃO!',
      'MAS QUE BARBARIDADE! TÁ MAIS LENTO QUE CHIMARRÃO ENTUPIDO!',
      'EU NÃO TÔ NERVOSO. EU TÔ CALIBRADO.',
    ],
    stages: ['MAS BAH! AGORA TU ME TIROU DOS EIXO, GURI! LIGANDO DE NOVO!', 'PEGA A BOLEADEIRA, QUE ESSE GURI É LIGEIRO, TCHÊ!', 'ACABOU A ERVA E ACABOU A PACIÊNCIA! REDISCAGEM AUTOMÁTICA, TCHÊ!'],
    cries: { teleporte: 'TÔ AÍ NUM UPA!', ligacao: 'ATENDE, TCHÊ!', grade: 'CERCA DE LASER!', sequencia: 'OLHA ESSES ERRO!', erros: 'E ESSES AQUI?', controles: 'MEXI NOS TEU BOTÃO!', corre: 'SAI, QUE EU VOU PASSAR!', boleadeira: 'OLHA A BOLEADEIRA!', boiada: 'LÁ VEM A BOIADA!' },
    entrada: [
      ['gaucho', 'MAS BAH, ATÉ QUE ENFIM! TÔ LIGANDO DESDE ANTES DE TER O PROBLEMA, TCHÊ!'],
      ['teo', 'O SENHOR JÁ ABRIU UM CHAMADO?'],
      ['gaucho', 'NÃO ABRO CHAMADO, NÃO ENTRO EM CHAT. TU VAI ME ATENDER AGORA, E POR TELEFONE!'],
      ['duda', 'TÉO, ELE É METADE HOMEM, METADE DISCADOR AUTOMÁTICO. TIRO ROSA DÁ PARA REBATER: PULA NO AR.'],
    ],
    derrota: [
      ['gaucho', 'BAH... E SE EU TIVESSE ABERTO UM CHAMADO?'],
      ['teo', 'TERIA LEVADO CINCO MINUTOS.'],
      ['gaucho', 'CINCO MINUTOS? MAS QUE BARBARIDADE. EU DEIXAVA O MATE ESFRIAR.'],
    ],
  },
  exigente: {
    name: 'ARAÚJO JÚLIA',
    quote: 'JÁ QUE VOCÊ ESTÁ AQUI... NÃO, ASSIM NÃO TÁ BOM.',
    ticket: 'AJUSTE DO AJUSTE DO AJUSTE',
    credito: 'AINDA NÃO TÁ BOM',
    lines: [
      'EU PEDI AZUL. ESSE AZUL ESTÁ MUITO AZUL. ARRUMA.',
      'ENQUANTO VOCÊ ARRUMAVA ESSE, DEU O MESMO ERRO EM MAIS QUATRO COMPUTADORES.',
      'FICOU BOM? NÃO. FICOU MENOS PIOR. FAZ DE NOVO.',
      'NÃO PRECISA TER PRESSA. É SÓ PRA HOJE. ATÉ AS CINCO. SÃO SEIS.',
      'EU NÃO SOU CHATA. O SEU TRABALHO É QUE TEM MUITO DETALHE ERRADO.',
    ],
    stages: ['EU VOU TER QUE EXPLICAR TUDO DE NOVO? A FILA INTEIRA ESTÁ ESPERANDO!', 'DEIXA EU OLHAR ISSO DE PERTO. COM A LUPA.', 'CHEGA! AGORA EU MESMA CARIMBO. INDEFERIDO! INDEFERIDO! INDEFERIDO!'],
    cries: { chuva: 'CONFERE UM POR UM!', carimbo: 'INDEFERIDO!', fila: 'ANDA, QUE TEM FILA!', faz: 'JÁ QUE VOCÊ ESTÁ AQUI...', multiplica: 'DEU NESSE TAMBÉM!', laudos: 'REFAZ TODOS!', bug: 'EU SÓ CLIQUEI EM SALVAR', pilhas: 'E ESSES AQUI?', lupa: 'DEIXA EU VER DE PERTO', risco: 'TÁ TUDO ERRADO!' },
    entrada: [
      ['exigente', 'VOCÊ É O TÉCNICO? ESPERAVA ALGUÉM MAIS... RESOLVIDO.'],
      ['teo', 'QUAL É O PROBLEMA?'],
      ['exigente', 'ERA UM. ENQUANTO VOCÊ PERGUNTAVA, DEU EM MAIS QUATRO COMPUTADORES. E ESSA PERGUNTA NÃO FICOU BOA.'],
      ['duda', 'ELA VAI MANDAR REFAZER TUDO, TÉO. QUEBRA OS COMPUTADORES ANTES QUE ELES SE MULTIPLIQUEM.'],
    ],
    derrota: [
      ['exigente', 'TÁ. PODE FECHAR. MAS EU VOU AVALIAR COM TRÊS ESTRELAS.'],
      ['teo', 'DE CINCO?'],
      ['exigente', 'DE DEZ.'],
    ],
  },
  supremo: {
    name: 'O CHAMADO SUPREMO',
    quote: 'ATENDE AGORA! E ASSIM NÃO TÁ BOM, TCHÊ!',
    ticket: 'TICKET INFINITO',
    credito: 'FECHADO. DE VERDADE',
    lines: [
      'LIGA! REFAZ! LIGA! REFAZ! E ANOTA AÍ, QUE EU NÃO VOU REPETIR, TCHÊ!',
      'TÁ VOANDO? QUEM TE AUTORIZOU A VOAR NO HORÁRIO DE ATENDIMENTO?',
      'EU REABRO! EU REABRO! EU REABRO DE NOVO, VIVENTE!',
    ],
    stages: ['ATENDEU UM SÓ? ENTÃO ATENDE OS DOIS! DESCE TUDO, TCHÊ!', 'O CHÃO TAMBÉM NÃO FICOU BOM. TIRA TUDO E FAZ DE NOVO!', 'ESSE TICKET NÃO FECHA NUNCA! CORRE, QUE EU TÔ NA TUA COLA, TCHÊ!', 'REABERTO! REABERTO! REABERTO COM PRIORIDADE!'],
    cries: { soco: 'SOCO NA MESA!', torretas: 'ERRO! ERRO! ERRO!', varre: 'TIRA ISSO DAÍ!', sinais: 'ATENDE, TCHÊ!', espiral: 'ANOTA TUDO ISSO!', cortina: 'PASSA PELO VERDE!', raios: 'CAIU O SISTEMA!', anel: 'TODO MUNDO LIGANDO!', grade: 'CERCA DE LASER!', carimbos: 'INDEFERIDO!', cc: 'COM CÓPIA PRA TODOS!', desaba: 'CAIU O TETO!', abraco: 'VEM CÁ, VIVENTE!', reabre: 'REABERTO!' },
    asas: 'TOURO ALADO: VOE!',
    fechado: 'TICKET INFINITO FECHADO',
    entrada: [
      ['gaucho', 'TU NÃO DESLIGA NA MINHA CARA, GURI! EU LIGUEI DE NOVO!'],
      ['exigente', 'E EU REABRI. TINHA UMA VÍRGULA ERRADA NA SOLUÇÃO.'],
      ['gaucho', 'BAH! TU TAMBÉM TÁ RECLAMANDO DESSE GURI?'],
      ['exigente', 'HÁ HORAS. VAMOS ABRIR UM CHAMADO SÓ?'],
    ],
    fusao: [
      ['supremo', 'ATENDE! REFAZ! ATENDE! REFAZ! TCHÊÊÊ!'],
      ['duda', 'TÉO... ELES UNIFICARAM O CHAMADO. LITERALMENTE.'],
      ['teo', 'MIRA NOS MONITORES. ENTENDI.'],
    ],
    derrota: [
      ['supremo', 'ESPERA... FUNCIONOU? ASSIM, DE PRIMEIRA?'],
      ['teo', 'ERA SÓ TER ABERTO UM CHAMADO.'],
      ['supremo', 'BAH. FICOU... FICOU BOM.'],
      ['duda', 'TÉO, ELA DISSE "FICOU BOM". ALGUÉM GRAVOU?'],
    ],
  },
} satisfies Record<string, Supremo>;
