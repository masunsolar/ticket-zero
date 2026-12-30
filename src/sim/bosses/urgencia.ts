import type { Painter } from '../types';
import type { World } from '../world';
import { Cliente, type TaskId } from './cliente';

/** Cliente 1. Dona Urgência: carimba tudo de urgente e enche a arena de pacientes. */
export class Urgencia extends Cliente {
  readonly name = 'DONA URGÊNCIA';
  readonly quote = 'JÁ QUE VOCÊ ESTÁ CONECTADO, LIBERA OS LAUDOS PRA MIM?';
  readonly who = 'urgencia';
  protected readonly lines = ['É URGENTE! TUDO É URGENTE! O URGENTE É MAIS URGENTE!', 'EU ABRI OITO CHAMADOS. É O MESMO ASSUNTO, MAS É URGENTE.', 'O PACIENTE ESTÁ AQUI NA MINHA FRENTE! OS QUARENTA!', 'VOCÊ NÃO VAI LIBERAR? ENTÃO ME PASSA A SUA SENHA!'];
  protected readonly order = [
    ['carimbo', 'fila', 'laudos', 'faz', 'corre'],
    ['senha', 'carimbo', 'corre', 'erros', 'bug'],
    ['emergencia', 'senha', 'fila', 'faz', 'carimbo'],
  ];
  protected readonly plats = [[7, 4], [19, 4]] as const;
  protected readonly tasks: readonly TaskId[] = ['laudos'];
  protected readonly cries = { carimbo: 'URGENTE!', fila: 'PRÓXIMO! PRÓXIMO!', senha: 'OLHA A SENHA NO PAINEL!', emergencia: 'ABRE CAMINHO! É EMERGÊNCIA!', laudos: 'OLHA OS LAUDOS!', faz: 'LIBERA PRA MIM?', corre: 'SAI DA FRENTE!', bug: 'NÃO FUI EU!', erros: 'APARECEU ISSO AQUI', pilhas: 'TUDO PRA HOJE!' };

  constructor(w: World, bx: number, by: number) { super(w, 310, bx, by, 24, 54); }
  protected override onStage(w: World): void { w.say(this.who, this.stage === 2 ? 'VOU CHAMAR PELA SENHA! TODAS AS SENHAS!' : 'AGORA PASSOU DE URGENTE. É EMERGÊNCIA! TRAZ AS MACAS!'); }

  protected attack(w: World): void {
    const s2 = this.stage > 1, k = this.t - 40;
    switch (this.state) {
      case 'carimbo':
        if (k >= 0 && k % 24 === 0 && k < 24 * (s2 ? 4 : 3)) {
          for (const off of s2 && k % 48 === 0 ? [-0.22, 0.22] : [0]) w.aimShot('carimbo', this.x - this.side * 20, this.y - 40, 2.7, off);
          w.sfx('carimbo');
        }
        if (k > 24 * 5) this.go('espera');
        break;
      case 'fila': {
        const n = s2 ? 6 : 4, from = this.bx + 240 - this.side * 254;
        if (k >= 0 && k % 24 === 0 && k / 24 < n) w.spawn('paciente', from, this.floor).a = from + this.side * (50 + (n - 1 - k / 24) * 48);
        if (k === 0) w.sfx('senha');
        if (k > 24 * n + 30) this.go('espera');
        break;
      }
      case 'senha': // o painel chama as cinco faixas em ordem sorteada: corra para uma que já foi
        if (this.t === 1) {
          const faixas = [0, 1, 2, 3, 4];
          for (let i = 0; i < 5; i++) this.cols([faixas.splice(Math.floor(w.rng.next() * faixas.length), 1)[0] * 96 + 48], 90, { warn: 60 + i * 32, hold: 12, color: 0xf0c030, tip: `SENHA ${i + 1}`, sfx: 'senha' });
        }
        if (this.t > 215) this.go('espera');
        break;
      case 'emergencia': // macas dos dois lados, com carimbo por cima
        if (this.t % 74 === 1 && this.t < 200) {
          const d = this.t % 148 === 1 ? this.side : -this.side;
          this.zone({ x: this.bx + (d < 0 ? 450 : -10), y: this.floor - 18, w: 40, h: 18, vx: d * 3.4, warn: 48, hold: 150, frame: 'l_maca', tip: 'PULE', sfx: 'grito' });
        }
        if (this.t === 100 || this.t === 200) { w.aimShot('carimbo', this.x - this.side * 20, this.y - 40, 2.5); w.sfx('carimbo'); }
        if (this.t > 290) this.go('espera');
        break;
      case 'corre': this.dash(w, 5.5); break;
    }
  }
  protected body(p: Painter, _w: World, f: boolean): void {
    const run = this.state === 'corre' && this.t >= 40;
    p.foot(run ? `urgencia_r${Math.floor(p.t / 3) % 8}` : this.state === 'espera' ? 'urgencia_idle' : this.state === 'carimbo' ? 'urgencia_aponta' : 'urgencia_ergue', this.x, this.y, this.side > 0, f);
  }
  protected override fx(p: Painter): void {
    if (this.state === 'fila' && this.t < 60) { const x = this.bx + 240 - this.side * 215; this.warn(p, x, this.floor - 34); p.sprite('ui_seta', x, this.floor - 18, this.side < 0); }
    if (this.state === 'corre' && this.t < 40 && p.t % 8 < 4) p.rect(this.bx, this.floor - 3, 480, 2, 0xff5050, 0.7);
  }
}
