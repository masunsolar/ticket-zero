import { bossDoor, LEVELS } from '../data/levels';
import { compile } from '../sim/level';
import type { BossId } from '../sim/bosses';
import type { ItemId } from '../sim/types';
import type { ScreenPainter } from '../ui/painter';
import { Menu } from './base';
import type { GameScene } from './game';

const GUNS: ItemId[] = ['G', 'M', 'S', 'L', 'F', 'R', 'V', 'C', 'E', 'A', 'F5'];

/** Fases de luta de quem não tem três. */
const PHASES: Partial<Record<BossId, number>> = { gaucho: 4, exigente: 4, supremo: 5 };
const NAMES: Partial<Record<ItemId, string>> = { R: 'REINICIAR', V: 'CRACHÁ', C: 'CAFÉ', E: 'MONSTRÃO 220V', A: 'TOURO ALADO' };

/** Menu F2. Só é criado em desenvolvimento; no build de produção o Vite remove o código. */
export class DebugMenu {
  open = false;
  readonly menu: Menu;
  private stage: number;
  private gun = 0;
  private form = 1;
  constructor(private readonly g: GameScene) {
    this.stage = g.data_.level;
    const go = (boss: boolean): void => {
      const run = g.data_.run;
      g.scene.restart({ level: this.stage, run, opts: { god: g.world.god, checkpoint: boss ? bossDoor(this.stage) : -1, retry: boss, form: boss ? this.form : 1 } });
    };
    this.menu = new Menu([
      { label: () => `IR PARA: ${LEVELS[this.stage].tag} (← → TROCA)`, side: d => { this.stage = (this.stage + d + LEVELS.length) % LEVELS.length; this.form = 1; }, ok: () => go(false) },
      { label: () => `IR AO CHEFE: ${compile(LEVELS[this.stage]).boss.id.toUpperCase()}, FASE ${this.form}/${this.forms} (← →)`, side: d => { this.form = ((this.form - 1 + d + this.forms) % this.forms) + 1; }, ok: () => go(true) },
      { label: () => `INVENCÍVEL: ${g.world.god ? 'SIM' : 'NÃO'}`, side: () => { g.world.god = !g.world.god; } },
      { label: () => `ITEM: ${NAMES[GUNS[this.gun]] ?? `ARMA ${GUNS[this.gun]}`}`, side: d => { this.gun = (this.gun + d + GUNS.length) % GUNS.length; }, ok: () => { g.world.pickup(g.world.players[0], GUNS[this.gun]); } },
      { label: () => 'CHEFE NO FIM DA FASE', ok: () => { const b = g.world.boss; if (b) b.hp = b.end + 1; } },
      { label: () => 'FECHAR', ok: () => { this.open = false; } },
    ]);
  }
  private get forms(): number { return PHASES[LEVELS[this.stage].sections.find(s => s.boss)!.boss!] ?? 3; }
  toggle(): void { this.open = !this.open; }
  draw(p: ScreenPainter): void {
    if (!this.open) return;
    p.panel(120, 50, 240, 130, 0x20304a);
    p.text('DEBUG (SÓ EM DESENVOLVIMENTO)', 240, 62, 0xfff27a);
    this.menu.draw(p, 240, 82, 16);
    this.g.drawFight(p, 165, 184);
  }
}
