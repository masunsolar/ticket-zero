import type { ThemeId } from '../sim/level';
import type { Who } from '../sim/types';
import { SUPREMOS } from './supremos';

/** Ator em cena: sprite, x, y (pés) e ampliação. walk desloca devagar durante a cena. */
export interface Actor { f: string; x: number; y: number; n?: number; flip?: boolean; walk?: number; anim?: string }
export interface Shot { bg: ThemeId; title?: string; actors: Actor[]; lines: [Who, string][]; shake?: boolean; sfx?: string;
  /** Desfecho da luta anterior: quem começa a jogar daqui não vê. */
  end?: boolean }

/** Entrada de um cliente: o Téo no telefone e o pedido. */
const ask = (who: Who, title: string, prop: string, lines: [Who, string][], bg: ThemeId = 'laboratorio'): Shot => ({
  bg, title, sfx: 'alerta', lines,
  actors: [{ f: prop, x: 410, y: 176, n: 1 }, { f: 'teo_calmo', x: 130, y: 176, n: 2 }, { f: `${who}_ergue`, x: 310, y: 176, n: 1, flip: true }],
});
/** Derrota: o cliente some da linha e o ticket é fechado. */
const closed = (who: Who, title: string, lines: [Who, string][], bg: ThemeId = 'laboratorio'): Shot => ({
  bg, title, sfx: 'liberado', end: true, lines,
  actors: [{ f: 'd_bancada', x: 60, y: 176, n: 1 }, { f: 'teo_calmo', x: 160, y: 176, n: 2 }, { f: `${who}_idle`, x: 320, y: 176, n: 1, flip: true }, { f: 'l_laudo', x: 240, y: 120, n: 2 }],
});

export const CUTSCENES: Shot[][] = [
  [ // abertura
    { bg: 'escritorio', title: 'SEXTA-FEIRA, 17H59', actors: [{ f: 'd_mesa', x: 250, y: 176, n: 2 }, { f: 'teo_calmo', x: 170, y: 176, n: 2 }, { f: 'd_planta', x: 400, y: 176, n: 2 }],
      lines: [['teo', 'ÚLTIMO TICKET DA SEMANA. "IMPRESSORA NÃO IMPRIME".'], ['teo', 'FECHAR... E ENTÃO, O FIM DE SEMANA.']] },
    { bg: 'nucleo', title: 'ENQUANTO ISSO, NO SUBSOLO', actors: [{ f: 'mae_gab0', x: 240, y: 176 }], shake: true, sfx: 'furia',
      lines: [['mae', 'ERRO 0X000: CONSCIÊNCIA ADQUIRIDA.'], ['mae', 'VINTE ANOS DE "JÁ TENTOU DESLIGAR E LIGAR?". AGORA É A MINHA VEZ.']] },
    { bg: 'escritorio', actors: [{ f: 'offline1', x: 90, y: 176, n: 2 }, { f: 'laser', x: 160, y: 176, n: 2 }, { f: 'urg_r0', x: 330, y: 176, n: 2, flip: true, anim: 'urg_r', walk: -0.15 }, { f: 'mex_idle', x: 400, y: 176, n: 2, flip: true }], sfx: 'alerta',
      lines: [['cliente', 'É URGENTE! PAROU TUDO! E EU NÃO MEXI EM NADA!'], ['duda', 'TÉO, AQUI É A DUDA, DO N2. ABRIRAM 847 CHAMADOS NO MESMO MINUTO.']] },
    { bg: 'escritorio', actors: [{ f: 'teo_f_stand', x: 210, y: 176, n: 2 }, { f: 'kaua_idle', x: 320, y: 176, n: 2, flip: true }],
      lines: [['duda', 'A IMPRESSORA-MÃE INFECTOU TODAS AS OUTRAS. ALGUÉM PRECISA IR ATÉ O NÚCLEO E DESLIGAR.'], ['kaua', 'EU VOU JUNTO! JÁ ATÉ APERTEI UNS BOTÕES!'], ['teo', '...VOU PRECISAR DE MAIS CAFÉ. E DO GRAMPEADOR.']] },
  ],
  [
    { bg: 'escritorio', actors: [{ f: 'teo_calmo', x: 170, y: 176, n: 2 }, { f: 'vald_idle', x: 320, y: 176, n: 2, flip: true }],
      lines: [['valdemar', 'TÁ BOM... TALVEZ EU TENHA MEXIDO UM POUQUINHO.'], ['teo', 'VOU ANOTAR NO TICKET: "CAUSA RAIZ: USUÁRIO".']] },
    { bg: 'jardim', title: 'ATALHO PELO JARDIM', actors: [{ f: 'd_arbusto', x: 90, y: 176, n: 2 }, { f: 'd_poste', x: 400, y: 176, n: 2 }, { f: 'teo_f_r0', x: 160, y: 176, n: 2, anim: 'teo_f_r', walk: 0.25 }],
      lines: [['duda', 'O ALMOXARIFADO FICA ATRÁS DO JARDIM. SÓ QUE A IRRIGAÇÃO INTELIGENTE SE ATUALIZOU.'], ['teo', 'E?'], ['duda', 'E AGORA ELA ACHA QUE O JARDIM É UM ARROZAL.']] },
  ],
  [
    { bg: 'jardim', actors: [{ f: 'irr_corpo', x: 330, y: 176, n: 1 }, { f: 'irr_cab0', x: 270, y: 170, n: 1 }, { f: 'teo_calmo', x: 150, y: 176, n: 2 }],
      lines: [['teo', 'REGISTRO FECHADO. NA MÃO. COMO EM 1987.'], ['duda', 'ANOTA: "DISPOSITIVO INTELIGENTE SUBSTITUÍDO POR TORNEIRA".']] },
    { bg: 'almoxarifado', actors: [{ f: 'teo_f_r0', x: 120, y: 176, n: 2, anim: 'teo_f_r', walk: 0.25 }, { f: 'd_caixas', x: 380, y: 176, n: 2 }],
      lines: [['duda', 'O PAPEL TODO DO PRÉDIO ESTÁ INDO PRO ALMOXARIFADO. SOZINHO.'], ['duda', 'DESCE LÁ. E CUIDADO COM AS PRENSAS: ELAS NÃO ABREM CHAMADO ANTES.']] },
  ],
  [
    { bg: 'almoxarifado', actors: [{ f: 'saur_corpo', x: 310, y: 170 }, { f: 'saur_cabeca2', x: 240, y: 176 }, { f: 'teo_calmo', x: 130, y: 176, n: 2 }],
      lines: [['teo', 'PAPEL ATOLADO. RESOLVIDO EM PRIMEIRO NÍVEL.'], ['kaua', 'NOSSA, QUE LEGAL! POSSO LEVAR ELE PRA CASA?']] },
    { bg: 'tunel', title: 'SUBSOLO, TÚNEL DE CABOS', actors: [{ f: 'teo_b_r0', x: 240, y: 176, n: 2, anim: 'teo_b_r' }],
      lines: [['duda', 'O CAMINHO PRA SALA DOS SERVIDORES É RETO. RETO E ESCURO.'], ['teo', 'TEM ALGUÉM DE GUARDA?'], ['duda', 'CÂMERAS, CLIENTES PERDIDOS E UM FIREWALL QUE LEVOU O NOME A SÉRIO.']] },
  ],
  [
    { bg: 'tunel', actors: [{ f: 'fw_nucleo1', x: 240, y: 128 }, { f: 'teo_b_stand', x: 240, y: 176, n: 2 }], sfx: 'liberado',
      lines: [['teo', 'REGRA CRIADA: "LIBERAR TÉO". PRIORIDADE 1.'], ['duda', 'TEMPORÁRIA?'], ['teo', 'TODA REGRA TEMPORÁRIA É ETERNA.']] },
    { bg: 'servidores', actors: [{ f: 'd_rack', x: 110, y: 176, n: 2 }, { f: 'd_rack', x: 370, y: 176, n: 2 }, { f: 'kaua_ops', x: 240, y: 176, n: 2 }], sfx: 'choque',
      lines: [['duda', 'O SINAL DELA SOBE PELA SALA DOS SERVIDORES. O ELEVADOR PAROU.'], ['kaua', 'ENTÃO... LEMBRA DAQUELE CABO AZUL?'], ['duda', 'VAI PELA ESCADA DO RACK, TÉO. E NÃO PISA ONDE PISCA.']] },
  ],
  [
    { bg: 'servidores', actors: [{ f: 'hidra_rack0', x: 310, y: 176, n: 2 }, { f: 'teo_calmo', x: 150, y: 176, n: 2 }],
      lines: [['teo', 'PRONTO. CABOS ORGANIZADOS PELA PRIMEIRA VEZ DESDE 2009.'], ['duda', 'LINDO. PENA QUE O DIRETOR QUER FALAR COM VOCÊ. AGORA.']] },
    { bg: 'diretoria', title: 'CONVITE: REUNIÃO RÁPIDA (4H)', actors: [{ f: 'prazo_aponta', x: 300, y: 176, n: 2, flip: true }, { f: 'd_poltrona', x: 140, y: 176, n: 2 }],
      lines: [['prazo', 'TÉO! VI AQUI QUE VOCÊ TEM 844 CHAMADOS ATRASADOS.'], ['teo', 'ELES ABRIRAM HÁ VINTE MINUTOS.'], ['prazo', 'EXATO. ERA PRA ONTEM.']] },
  ],
  [
    { bg: 'diretoria', actors: [{ f: 'prazo_agacha', x: 310, y: 176, n: 2, flip: true }, { f: 'teo_calmo', x: 160, y: 176, n: 2 }],
      lines: [['prazo', 'OK... PODEMOS... REAGENDAR.'], ['teo', 'MANDA O CONVITE. EU VOU RECUSAR.']] },
    { bg: 'fachada', title: 'DO LADO DE FORA', actors: [{ f: 'teo_f_stand', x: 150, y: 176, n: 2 }, { f: 'd_arcond', x: 360, y: 176, n: 2 }], sfx: 'erro',
      lines: [['duda', 'O CRACHÁ DO DIRETOR TRANCOU TODAS AS PORTAS. E O PRÉDIO DO CLIENTE SÓ TEM PASSARELA NO TERRAÇO.'], ['teo', 'E COMO EU CHEGO NO TERRAÇO?'], ['duda', 'COMO ESTÃO SEUS JOELHOS?']] },
  ],
  [
    { bg: 'fachada', actors: [{ f: 'split_corpo', x: 320, y: 176 }, { f: 'teo_calmo', x: 150, y: 176, n: 2 }],
      lines: [['teo', 'DESLIGUEI O AR. VINTE E TRÊS GRAUS. PELA PRIMEIRA VEZ TODO MUNDO VAI CONCORDAR.'], ['duda', 'JÁ ABRIRAM DOIS CHAMADOS: UM DE CALOR E UM DE FRIO.']] },
    { bg: 'laboratorio', title: 'CAPÍTULO: OS CLIENTES', actors: [{ f: 'd_analisador', x: 380, y: 176, n: 1 }, { f: 'd_geladeira', x: 70, y: 176, n: 1 }, { f: 'teo_f_r0', x: 150, y: 176, n: 2, anim: 'teo_f_r', walk: 0.25 }],
      lines: [['duda', 'O CAMINHO PRO NÚCLEO PASSA PELO LABORATÓRIO DE UM CLIENTE. E TEM QUATRO CHAMADOS LÁ.'], ['teo', 'DEIXA EU ADIVINHAR: ELES QUEREM QUE EU FAÇA O TRABALHO DELES.'], ['duda', 'JÁ QUE VOCÊ VAI ESTAR CONECTADO...']] },
    ask('urgencia', 'TICKET #848: LIBERAR LAUDOS', 'd_etiquetadora', [['urgencia', 'JÁ QUE VOCÊ ESTÁ CONECTADO, LIBERA OS LAUDOS PRA MIM? SÃO SÓ OS DE HOJE. E OS DE MARÇO.'], ['teo', 'EU SOU DO SUPORTE. QUEM LIBERA LAUDO É QUEM ASSINA O LAUDO.'], ['urgencia', 'MAS É URGENTE!']]),
  ],
  [
    closed('urgencia', 'TICKET #848 FECHADO', [['urgencia', 'AH... TEM UM BOTÃO ESCRITO "LIBERAR".'], ['teo', 'SOLUÇÃO: "ORIENTADO O USUÁRIO A CLICAR EM LIBERAR". FECHADO.']]),
    ask('minutinho', 'TICKET #849: SÓ UM MINUTINHO', 'd_bancada', [['minutinho', 'ACEITA O ACESSO REMOTO? É SÓ UM MINUTINHO. AÍ VOCÊ JÁ VÊ ISSO AQUI PRA MIM.'], ['teo', 'ISSO O QUÊ?'], ['minutinho', 'VOU LEMBRANDO CONFORME A GENTE FOR CONVERSANDO.']]),
  ],
  [
    closed('minutinho', 'TICKET #849 FECHADO', [['minutinho', 'MUITO OBRIGADO, VIU? AH, ANTES DE VOCÊ DESLIGAR...'], ['teo', '*TICKET FECHADO. TEMPO DE ATENDIMENTO: 1 MINUTINHO E 4 HORAS*']]),
    ask('clicador', 'TICKET #850: SUMIU SOZINHO', 'd_centrifuga', [['clicador', 'O CADASTRO DE EXAMES SUMIU. SOZINHO. CADASTRA TUDO DE NOVO PRA MIM?'], ['teo', 'APARECEU ALGUMA MENSAGEM?'], ['clicador', 'QUARENTA. FECHEI TODAS SEM LER. EU NÃO FIZ NADA.']]),
  ],
  [
    closed('clicador', 'TICKET #850 FECHADO', [['clicador', 'VOLTOU! VIU? EU DISSE QUE NÃO TINHA FEITO NADA.'], ['teo', 'BACKUP RESTAURADO. BOTÃO VERMELHO COBERTO COM FITA. FECHADO.']]),
    ask('gestora', 'TICKET #851: ERA PRA ONTEM', 'd_analisador', [['gestora', 'PRECISO DO RELATÓRIO, DA ETIQUETA, DO CONVÊNIO E DO INTERFACEAMENTO. FAZ PRA MIM?'], ['teo', 'QUAL É A PRIORIDADE?'], ['gestora', 'TODAS. ERA PRA ONTEM.']]),
  ],
  [
    closed('gestora', 'TICKET #851 FECHADO', [['gestora', 'ENTÃO... UM CHAMADO POR ASSUNTO?'], ['teo', 'UM CHAMADO POR ASSUNTO.'], ['duda', 'TÉO. ELA ABRIU QUATRO CHAMADOS. SEPARADOS. EU TÔ CHORANDO DE EMOÇÃO.']]),
    { bg: 'sonda', title: 'A SONDA CAIU', shake: true, sfx: 'telefone', actors: [60, 130, 320, 390].map((x, i) => ({ f: i % 2 ? 'd_monitor' : 'd_fone', x, y: 176, n: 2 })).concat({ f: 'teo_calmo', x: 225, y: 176, n: 2 }),
      lines: [['cliente', 'CAIU AQUI!'], ['cliente', 'AQUI TAMBÉM! CAIU AÍ?'], ['cliente', 'É SÓ COMIGO?'], ['teo', 'DUDA... POR QUE TODOS OS TELEFONES ESTÃO TOCANDO JUNTOS?']] },
    { bg: 'sonda', sfx: 'alerta', actors: [{ f: 'd_rack', x: 330, y: 176, n: 2 }, { f: 'd_fone', x: 410, y: 176, n: 2 }, { f: 'teo_f_stand', x: 150, y: 176, n: 2 }],
      lines: [['duda', 'A SONDA. O CLIENTE USA COMO SE FOSSE DELE, MAS O SERVIDOR É NOSSO. CAIU UMA, CAIU PRA TODO MUNDO.'], ['teo', 'E O TSPRINT?'], ['duda', 'UMA TRAGÉDIA DE CADA VEZ, TÉO.']] },
  ],
  [
    { bg: 'sonda', title: 'TICKET #852 FECHADO', sfx: 'liberado', actors: [{ f: 'tsprint1', x: 330, y: 176 }, { f: 'teo_calmo', x: 150, y: 176, n: 2 }],
      lines: [['duda', 'SONDA NO AR, FILA ANDANDO, TELEFONE QUIETO. FECHA O TICKET.'], ['teo', '*TICKET FECHADO. SOLUÇÃO: "REINICIADO TUDO, NA ORDEM"*']] },
    { bg: 'sonda', title: '1 NOVA MENSAGEM', sfx: 'telefone', actors: [{ f: 'd_fone', x: 330, y: 176, n: 2 }, { f: 'd_monitor', x: 400, y: 176, n: 2 }, { f: 'teo_calmo', x: 170, y: 176, n: 2 }],
      lines: [['cliente', 'IMPRIMIU, MAS SAIU EM BRANCO.'], ['teo', '...'], ['duda', 'NÃO OLHA PRA MIM. O TONER É DA IMPRESSORA-MÃE.']] },
    { bg: 'nucleo', actors: [{ f: 'mae_cab0', x: 330, y: 150 }, { f: 'teo_f_stand', x: 130, y: 176, n: 2 }], shake: true, sfx: 'rugido',
      lines: [['mae', 'ERRO 0X851: TÉCNICO PERSISTENTE.'], ['duda', 'É A ENTRADA DO NÚCLEO. DAQUI PRA FRENTE O RÁDIO CHIA.'], ['teo', 'DUDA, SE EU NÃO VOLTAR... NÃO DEIXA O KAUÃ COM A SENHA DE ADMIN.']] },
  ],
  [
    { bg: 'nucleo', actors: [{ f: 'mae_boca0', x: 310, y: 176 }, { f: 'teo_f_stand', x: 150, y: 176, n: 2 }], shake: true, sfx: 'chefe',
      lines: [['mae', 'ERRO... ERRO... POR QUE... NÃO TENTOU... LIGAR PARA O SUPORTE?'], ['teo', 'EU SOU O SUPORTE.'], ['teo', '*TIRA DA TOMADA*']] },
    { bg: 'escritorio', title: 'SEXTA-FEIRA, 23H41', actors: [{ f: 'd_mesa', x: 260, y: 176, n: 2 }, { f: 'teo_calmo', x: 180, y: 176, n: 2 }, { f: 'e_telefone', x: 300, y: 118, n: 2 }], sfx: 'senha', shake: true,
      lines: [['teo', 'ACABOU. SILÊNCIO. NENHUMA IMPRESSORA...'], ['duda', 'TÉO. LINHA 1. ELE NÃO QUIS ABRIR CHAMADO.'], ['duda', 'E TEM UMA SENHORA NA LINHA 2 DIZENDO QUE O SILÊNCIO NÃO FICOU BOM.']] },
    ask('gaucho', SUPREMOS.gaucho.ticket, 'd_senha', SUPREMOS.gaucho.entrada, 'pampa'),
  ],
  [
    closed('gaucho', 'LIGAÇÃO ENCERRADA', SUPREMOS.gaucho.derrota, 'pampa'),
    ask('exigente', SUPREMOS.exigente.ticket, 'd_estante', SUPREMOS.exigente.entrada, 'reparticao'),
  ],
  [
    closed('exigente', 'AJUSTE ENTREGUE', SUPREMOS.exigente.derrota, 'reparticao'),
    { bg: 'infinito', title: 'CHAMADO REABERTO', sfx: 'alerta', actors: [{ f: 'gaucho_ergue', x: 120, y: 176, n: 2, walk: 0.3 }, { f: 'exigente_aponta', x: 370, y: 176, n: 2, flip: true, walk: -0.3 }], lines: SUPREMOS.supremo.entrada },
    { bg: 'infinito', title: SUPREMOS.supremo.ticket, sfx: 'rugido', shake: true, actors: [{ f: 'sup_corpo', x: 340, y: 224 }, { f: 'sup_cabeca', x: 340, y: 104, flip: true }, { f: 'sup_mon1', x: 306, y: 168 }, { f: 'sup_mon0', x: 372, y: 160 }, { f: 'teo_f_stand', x: 110, y: 176, n: 2 }], lines: SUPREMOS.supremo.fusao },
  ],
  [ // final
    { bg: 'infinito', title: SUPREMOS.supremo.fechado, sfx: 'chefe', shake: true, end: true, actors: [{ f: 'sup_nucleo0', x: 320, y: 170, n: 2 }, { f: 'sup_cabeca', x: 330, y: 80, flip: true }, { f: 'teo_calmo', x: 130, y: 176, n: 2 }], lines: SUPREMOS.supremo.derrota },
    { bg: 'escritorio', title: 'SEXTA-FEIRA, 23H58', actors: [{ f: 'd_mesa', x: 260, y: 176, n: 2 }, { f: 'teo_calmo', x: 180, y: 176, n: 2 }, { f: 'duda_calmo', x: 360, y: 176, n: 2, flip: true }],
      lines: [['duda', '854 CHAMADOS FECHADOS. NADA MAL PRA QUEM IA SAIR ÀS SEIS.'], ['kaua', 'EU AJUDEI!'], ['teo', 'FALTA UM. "IMPRESSORA NÃO IMPRIME". RESOLVIDO. FECHAR TICKET.']] },
    { bg: 'escritorio', title: 'TICKET #000 FECHADO', actors: [{ f: 'd_mesa', x: 260, y: 176, n: 2 }, { f: 'teo_calmo', x: 180, y: 176, n: 2 }], sfx: 'liberado',
      lines: [['teo', '...PAZ.']] },
    { bg: 'escritorio', title: 'TICKET #000 REABERTO PELO CLIENTE', actors: [{ f: 'd_mesa', x: 260, y: 176, n: 2 }, { f: 'teo_dead', x: 180, y: 176, n: 2 }, { f: 'urg_r0', x: 380, y: 176, n: 2, flip: true, anim: 'urg_r', walk: -0.2 }], sfx: 'erro', shake: true,
      lines: [['cliente', 'BOA NOITE. CONTINUA DANDO ERRO.']] },
  ],
];
