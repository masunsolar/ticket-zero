import type { ThemeId } from '../sim/level';
import type { Who } from '../sim/types';

/** Ator em cena: sprite, x, y (pés) e ampliação. walk desloca devagar durante a cena. */
export interface Actor { f: string; x: number; y: number; n?: number; flip?: boolean; walk?: number; anim?: string }
export interface Shot { bg: ThemeId; title?: string; actors: Actor[]; lines: [Who, string][]; shake?: boolean; sfx?: string }

export const CUTSCENES: Shot[][] = [
  [ // abertura
    { bg: 'escritorio', title: 'SEXTA-FEIRA, 17H59', actors: [{ f: 'd_mesa', x: 250, y: 176, n: 2 }, { f: 'teo_calmo', x: 170, y: 176, n: 2 }, { f: 'd_planta', x: 400, y: 176, n: 2 }],
      lines: [['teo', 'ÚLTIMO TICKET DA SEMANA. "IMPRESSORA NÃO IMPRIME".'], ['teo', 'FECHAR... E ENTÃO, O FIM DE SEMANA.']] },
    { bg: 'nucleo', title: 'ENQUANTO ISSO, NO SUBSOLO', actors: [{ f: 'mae_gab0', x: 240, y: 176 }], shake: true, sfx: 'furia',
      lines: [['mae', 'ERRO 0x000: CONSCIÊNCIA ADQUIRIDA.'], ['mae', 'VINTE ANOS DE "JÁ TENTOU DESLIGAR E LIGAR?". AGORA É A MINHA VEZ.']] },
    { bg: 'escritorio', actors: [{ f: 'offline1', x: 90, y: 176, n: 2 }, { f: 'laser', x: 160, y: 176, n: 2 }, { f: 'urg_r0', x: 330, y: 176, n: 2, flip: true, anim: 'urg_r', walk: -0.15 }, { f: 'mex_idle', x: 400, y: 176, n: 2, flip: true }], sfx: 'alerta',
      lines: [['cliente', 'É URGENTE! PAROU TUDO! E EU NÃO MEXI EM NADA!'], ['duda', 'TÉO, AQUI É A DUDA, DO N2. ABRIRAM 847 CHAMADOS NO MESMO MINUTO.']] },
    { bg: 'escritorio', actors: [{ f: 'teo_f_stand', x: 210, y: 176, n: 2 }, { f: 'kaua_idle', x: 320, y: 176, n: 2, flip: true }],
      lines: [['duda', 'A IMPRESSORA-MÃE INFECTOU TODAS AS OUTRAS. ALGUÉM PRECISA IR ATÉ O NÚCLEO E DESLIGAR.'], ['kaua', 'EU VOU JUNTO! JÁ ATÉ APERTEI UNS BOTÕES!'], ['teo', '...VOU PRECISAR DE MAIS CAFÉ. E DO GRAMPEADOR.']] },
  ],
  [
    { bg: 'escritorio', actors: [{ f: 'teo_calmo', x: 170, y: 176, n: 2 }, { f: 'vald_idle', x: 320, y: 176, n: 2, flip: true }],
      lines: [['valdemar', 'TÁ BOM... TALVEZ EU TENHA MEXIDO UM POUQUINHO.'], ['teo', 'VOU ANOTAR NO TICKET: "CAUSA RAIZ: USUÁRIO".']] },
    { bg: 'almoxarifado', actors: [{ f: 'teo_f_r0', x: 120, y: 176, n: 2, anim: 'teo_f_r', walk: 0.25 }, { f: 'd_caixas', x: 380, y: 176, n: 2 }],
      lines: [['duda', 'O PAPEL TODO DO PRÉDIO ESTÁ INDO PRO ALMOXARIFADO. SOZINHO.'], ['duda', 'DESCE LÁ. E CUIDADO COM AS PRENSAS: ELAS NÃO ABREM CHAMADO ANTES.']] },
  ],
  [
    { bg: 'almoxarifado', actors: [{ f: 'saur_corpo', x: 310, y: 170 }, { f: 'saur_cabeca2', x: 240, y: 176 }, { f: 'teo_calmo', x: 130, y: 176, n: 2 }],
      lines: [['teo', 'PAPEL ATOLADO. RESOLVIDO EM PRIMEIRO NÍVEL.'], ['kaua', 'NOSSA, QUE LEGAL! POSSO LEVAR ELE PRA CASA?']] },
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
    { bg: 'nucleo', actors: [{ f: 'mae_cab0', x: 330, y: 150 }, { f: 'teo_f_stand', x: 130, y: 176, n: 2 }], shake: true, sfx: 'rugido',
      lines: [['mae', 'ERRO 0x846: TÉCNICO PERSISTENTE.'], ['duda', 'É A ENTRADA DO NÚCLEO. DAQUI PRA FRENTE O RÁDIO CHIA.'], ['teo', 'DUDA, SE EU NÃO VOLTAR... NÃO DEIXA O KAUÃ COM A SENHA DE ADMIN.']] },
  ],
  [ // final
    { bg: 'nucleo', actors: [{ f: 'mae_boca0', x: 310, y: 176 }, { f: 'teo_f_stand', x: 150, y: 176, n: 2 }], shake: true, sfx: 'chefe',
      lines: [['mae', 'ERRO... ERRO... POR QUE... NÃO TENTOU... LIGAR PARA O SUPORTE?'], ['teo', 'EU SOU O SUPORTE.'], ['teo', '*TIRA DA TOMADA*']] },
    { bg: 'escritorio', title: 'SEXTA-FEIRA, 23H58', actors: [{ f: 'd_mesa', x: 260, y: 176, n: 2 }, { f: 'teo_calmo', x: 180, y: 176, n: 2 }, { f: 'duda_calmo', x: 360, y: 176, n: 2, flip: true }],
      lines: [['duda', '847 CHAMADOS FECHADOS. NADA MAL PRA QUEM IA SAIR ÀS SEIS.'], ['kaua', 'EU AJUDEI!'], ['teo', 'FALTA UM. "IMPRESSORA NÃO IMPRIME". RESOLVIDO. FECHAR TICKET.']] },
    { bg: 'escritorio', title: 'TICKET #000 FECHADO', actors: [{ f: 'd_mesa', x: 260, y: 176, n: 2 }, { f: 'teo_calmo', x: 180, y: 176, n: 2 }], sfx: 'liberado',
      lines: [['teo', '...PAZ.']] },
    { bg: 'escritorio', title: 'TICKET #000 REABERTO PELO CLIENTE', actors: [{ f: 'd_mesa', x: 260, y: 176, n: 2 }, { f: 'teo_dead', x: 180, y: 176, n: 2 }, { f: 'urg_r0', x: 380, y: 176, n: 2, flip: true, anim: 'urg_r', walk: -0.2 }], sfx: 'erro', shake: true,
      lines: [['cliente', 'BOA NOITE. CONTINUA DANDO ERRO.']] },
  ],
];
