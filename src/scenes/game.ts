import Phaser from 'phaser';
import { ensureTheme } from '../art/atlas';
import { TILES } from '../art/scenery';
import { audio } from '../audio/audio';
import { LEVELS } from '../data/levels';
import { SUPREMOS } from '../data/supremos';
import { input } from '../input/input';
import { persist, save } from '../save';
import type { Boss } from '../sim/bosses';
import { Cliente, TASKS } from '../sim/bosses/cliente';
import { BUG_WARN, BUGS } from '../sim/bugs';
import { STEP_MS, TILE } from '../sim/const';
import { BUFF_WARN, ENERGY, HANGOVER } from '../sim/energy';
import { DOOR } from '../sim/frente';
import { compile } from '../sim/level';
import { isSolid, T } from '../sim/physics';
import type { Player } from '../sim/player';
import type { Input, Run } from '../sim/types';
import { WEAPONS } from '../sim/weapons';
import { World, type WorldOpts } from '../sim/world';
import { ScreenPainter, wrap } from '../ui/painter';
import { Menu } from './base';
import { DebugMenu } from './debug';
import { optionItems } from './menus';
import { NAMES } from './story';

export interface GameData { level: number; run: Run; opts?: WorldOpts }

export class GameScene extends Phaser.Scene {
  world!: World;
  data_!: GameData;
  /** Robô ou teste automatizado pode assumir os comandos. */
  static pilot: ((w: World, player: number) => Input) | null = null;
  private wp!: ScreenPainter;
  private hud!: ScreenPainter;
  private far!: Phaser.GameObjects.TileSprite;
  private near!: Phaser.GameObjects.TileSprite;
  private acc = 0;
  private startScore = 0;
  private intro = 0;
  private pauseMenu: Menu | null = null;
  private over: { menu: Menu; t: number } | null = null;
  private signs: { x: number; y: number; w: number; lines: string[] }[] = [];
  /** Rótulo de controle em uso: se mudar, as placas da fase são refeitas. */
  private shown = '';
  private showDebug = false;
  private debug: DebugMenu | null = null;
  private map!: Phaser.Tilemaps.Tilemap;
  private layer!: Phaser.Tilemaps.TilemapLayer;
  /** O que já está pintado no tilemap e a versão da grade de quando foi pintado. */
  private painted = new Int8Array();
  private version = -1;
  private wasDoor = false;
  /** [passo, vida] do chefe a cada segundo, para o dano por segundo do debug. */
  private hpLog: [number, number][] = [];

  constructor() { super('jogo'); }

  create(d: GameData): void {
    this.data_ = d;
    const data = LEVELS[d.level], level = compile(data);
    this.world = new World(level, d.run, d.opts);
    ensureTheme(this.textures, data.theme);
    this.far = this.add.tileSprite(0, 0, 480, 270, `far_${data.theme}`).setOrigin(0).setScrollFactor(0);
    this.near = this.add.tileSprite(0, 0, 480, 270, `near_${data.theme}`).setOrigin(0).setScrollFactor(0);
    this.buildTiles(data.theme);
    this.wp = new ScreenPainter(this, 900, 90);
    this.hud = new ScreenPainter(this, 160, 120, true);
    this.acc = 0; this.intro = 130; this.pauseMenu = null; this.over = null; this.hpLog = [];
    this.makeSigns();
    this.debug = import.meta.env.DEV ? new DebugMenu(this) : null;
    if (!d.run.bosses && d.level > save.reached) { save.reached = d.level; persist(); }
    audio.warm(data.song, data.bossSong);
    audio.play(d.opts?.retry ? data.bossSong : data.song);
    this.startScore = d.run.score;
    this.cameras.main.fadeIn(250);
    input.flush();
    input.usingMouse = false; // o clique que passou a cena não deve prender a mira no cursor
    // Aba escondida: pausa sozinho. O ouvinte é global, então precisa sair junto com a cena.
    const hide = (): void => this.pause();
    this.game.events.on(Phaser.Core.Events.HIDDEN, hide);
    this.events.once('shutdown', () => { this.game.events.off(Phaser.Core.Events.HIDDEN, hide); audio.tempo(1); });
  }

  private buildTiles(theme: string): void {
    const g = this.world.grid;
    this.map = this.make.tilemap({ tileWidth: TILE, tileHeight: TILE, width: g.cols, height: g.rows });
    const set = this.map.addTilesetImage('t', `tiles_${theme}`, TILE, TILE)!;
    this.layer = this.map.createBlankLayer('chao', set) as Phaser.Tilemaps.TilemapLayer;
    this.painted = new Int8Array(g.cols * g.rows).fill(-1);
    this.paintTiles();
  }
  /** Escolhe o desenho de cada bloco pelos vizinhos. */
  private paintTiles(): void {
    const g = this.world.grid;
    this.version = g.version;
    const front = this.world.front;
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const t = g.at(c, r);
      let i = -1;
      if (t === T.ONEWAY) i = g.at(c - 1, r) !== t ? TILES.platL : g.at(c + 1, r) !== t ? TILES.platR : TILES.plat;
      else if ((t === T.BELT_L || t === T.BELT_R) && !isSolid(g.at(c, r - 1))) i = TILES.belt;
      else if (t === T.SPIKE) i = TILES.spike;
      else if (t === T.FAKE) i = TILES.fake;
      else if (isSolid(t)) {
        const open = r > 0 && !isSolid(g.at(c, r - 1)) && g.at(c, r - 1) !== T.FAKE;
        i = !open ? ((c * 7 + r * 13) % 5 === 0 ? TILES.body2 : TILES.body) : !isSolid(g.at(c - 1, r)) ? TILES.topL : !isSolid(g.at(c + 1, r)) ? TILES.topR : TILES.top;
      }
      if (front && t !== T.FAKE) i = -1; // o chão já está no fundo em perspectiva
      if (this.painted[r * g.cols + c] === i) continue; // repintar no meio da luta sai barato
      this.painted[r * g.cols + c] = i;
      if (i >= 0) this.layer.putTileAt(i, c, r); else this.layer.removeTileAt(c, r);
    }
  }
  private makeSigns(): void {
    this.shown = input.label('jump');
    this.signs = this.world.level.signs.map(s => {
      const lines = input.fill(s.text).split('\n');
      return { x: s.x, y: s.y, lines, w: Math.max(...lines.map(l => l.length)) * 6 + 12 };
    });
  }

  override update(_t: number, delta: number): void {
    input.poll();
    if (input.hit('F3')) this.showDebug = !this.showDebug;
    if (this.debug && input.hit('F2')) this.debug.toggle();
    if (this.shown !== input.label('jump')) this.makeSigns();

    if (this.debug?.open) this.debug.menu.step(input.menu());
    else if (this.pauseMenu) this.stepPause();
    else if (this.over) this.stepOver(delta);
    else this.advance(delta);
    if (!this.scene.isActive()) return; // o passo acima pode ter trocado de cena
    this.render_();
  }

  /**
   * Passo fixo com acumulador: o tempo real que passou é gasto em fatias de 1/60 s. O resto vira
   * `alpha`, e o desenho mistura a posição anterior com a atual. Assim a velocidade é a mesma em
   * qualquer monitor e o movimento continua liso em 120/144 Hz.
   */
  private advance(delta: number): void {
    // Depois de uma travada longa, perde tempo em vez de simular dezenas de passos de uma vez.
    this.acc += Math.min(delta, 100) * (this.world.slowT > 0 ? 0.3 : 1); // golpe final em câmera lenta
    if (input.pausePressed()) { this.pause(); return; }
    while (this.acc >= STEP_MS) {
      this.acc -= STEP_MS;
      this.wp.t++;
      if (this.intro > 0) this.intro--;
      const pilot = GameScene.pilot;
      const moved = this.world.step(this.world.players.map((_, i) => (pilot ? pilot(this.world, i) : input.read())));
      if (moved) input.endStep(); // na micropausa de impacto o comando espera, não se perde
      if (this.afterStep()) return;
    }
  }
  /** true = a cena vai mudar; pare de simular. */
  private afterStep(): boolean {
    const w = this.world;
    for (const s of w.sounds) audio.sfx(s);
    w.sounds.length = 0;
    audio.tempo(w.bugs.on('travado') || w.slowT > 0 ? 0.5 : w.players[0].buff === 'monstro' ? 1.25 : 1);
    if (w.state === 'boss') audio.play(LEVELS[this.data_.level].bossSong);
    else if (w.state === 'clear' && w.clearT > 170) audio.play(null);
    if (w.grid.version !== this.version) this.paintTiles();
    if (w.state === 'clear' && w.clearT > 230) {
      // Cair junto com o chefe conta como vitória: segue com uma vida.
      for (const p of w.run.players) if (p.lives <= 0) p.lives = 1;
      this.scene.start('cena', { n: this.data_.level + 1, run: this.data_.run });
      return true;
    }
    if (w.state === 'over') { this.openOver(); return true; }
    return false;
  }

  private pause(): void {
    if (this.pauseMenu || this.over || this.world.state === 'clear') return;
    audio.sfx('ok');
    audio.duck(true);
    this.pauseMenu = new Menu([
      { label: () => 'CONTINUAR', ok: () => this.unpause() },
      ...optionItems(),
      { label: () => 'SAIR PARA O TÍTULO', ok: () => { this.record(); audio.duck(false); this.scene.start('titulo'); } },
    ]);
    input.flush();
  }
  private unpause(): void { this.pauseMenu = null; audio.duck(false); input.flush(); this.acc = 0; }
  private stepPause(): void {
    const m = input.menu();
    if (m.back) { this.unpause(); return; }
    this.pauseMenu!.step(m);
  }

  private record(): void { if (this.data_.run.score > save.hiscore) { save.hiscore = this.data_.run.score; persist(); } }
  private openOver(): void {
    const r = this.data_.run;
    this.record();
    audio.play('fim');
    const again = LEVELS[this.data_.level].final && this.world.boss;
    const quit = { label: (): string => 'IR PARA CASA', ok: (): void => { this.scene.start('titulo'); } };
    this.over = { t: 0, menu: new Menu(again ? [{ label: () => 'TENTAR DE NOVO', ok: () => this.retry() }, quit] : r.continues > 0 ? [{ label: () => `REABRIR CHAMADO (${r.continues})`, ok: () => this.useContinue() }, quit] : [quit]) };
    input.flush();
  }
  private useContinue(): void {
    const r = this.data_.run;
    r.continues--;
    r.stats.continues++;
    r.score = 0;
    for (const p of r.players) { p.lives = r.konami ? 30 : r.diff.lives; p.weapon = 'G'; p.charge = 100; }
    this.scene.restart({ level: this.data_.level, run: r, opts: { checkpoint: this.world.checkpoint, god: this.world.god, form: this.retryForm } } satisfies GameData);
  }
  /** Todo chefe volta na fase em que você caiu, mesmo se a queda seguinte for antes da porta. Na Sexta às 17h59, sempre do começo. */
  private get retryForm(): number { return this.data_.run.diff.id === 'sexta' ? 1 : this.world.boss?.stage ?? this.data_.opts?.form ?? 1; }
  /** Lutas finais: volta em menos de 2 segundos, sem cena, sem gastar continue. */
  private retry(): void {
    const r = this.data_.run;
    r.score = this.startScore;
    for (const p of r.players) { p.lives = r.konami ? 30 : r.diff.lives; p.weapon = this.world.armed; p.charge = 100; }
    this.scene.restart({ level: this.data_.level, run: r, opts: { checkpoint: this.world.checkpoint, god: this.world.god, retry: true, form: this.retryForm } } satisfies GameData);
  }
  private stepOver(delta: number): void {
    const o = this.over!;
    o.t += delta;
    const m = input.menu();
    if (o.t > 600) o.menu.step(m); // evita confirmar sem querer com o botão de tiro
    else return;
    if (o.t > 15_000) this.scene.start('titulo');
  }

  // ------------------------------------------------------------------ desenho

  private render_(): void {
    const w = this.world, p = this.wp, frozen = this.pauseMenu || this.over || this.debug?.open;
    p.alpha = frozen ? 1 : this.acc / STEP_MS;
    const k = p.alpha, c = w.cam;
    let cx = Math.round(c.px + (c.x - c.px) * k), cy = Math.round(c.py + (c.y - c.py) * k);
    if (w.front) this.drawRoom();
    else this.far.setTilePosition(Math.round(cx * 0.15), 0);
    this.near.setTilePosition(Math.round(cx * 0.45), w.vertical ? Math.round(cy * 0.45) : 0);
    if (w.vertical) this.far.tilePositionY = Math.round(cy * 0.15);
    if (save.shake && w.shakeAmt > 0 && !frozen) {
      cx += Math.round((Math.random() - 0.5) * w.shakeAmt);
      cy += Math.round((Math.random() - 0.5) * w.shakeAmt);
    }
    this.cameras.main.setScroll(cx, cy);
    p.begin();
    this.drawBelts(cx, cy);
    for (const s of this.signs) {
      if (Math.abs(s.x - cx - 240) > 330 || Math.abs(s.y - cy - 135) > 200) continue;
      p.panel(s.x - s.w / 2, s.y - 9, s.w, s.lines.length * 12 + 6, 0x24403a);
      s.lines.forEach((l, i) => p.text(l, s.x, s.y + i * 12, 0xc8f0d0));
    }
    w.draw(p);
    if (this.showDebug) this.drawBoxes();
    p.end();
    this.drawHud();
  }
  /** Sala de frente: cada uma com um tom, e o zoom de quem anda para a porta do fundo. */
  private drawRoom(): void {
    const w = this.world, z = 1 + 1.5 * (w.door / DOOR) ** 2;
    this.far.setTint([0xffffff, 0xffd8c0, 0xc8ffd8, 0xffc0c0, 0xd0d0ff, 0xffe8a0, 0xffb0a0][Math.floor(w.cam.x / 480) % 7]).setScale(z).setPosition(240 - 240 * z, 110 - 110 * z);
    if (this.wasDoor && !w.door) this.cameras.main.fadeIn(220);
    this.wasDoor = w.door > 0;
  }
  private drawBelts(cx: number, cy: number): void {
    const g = this.world.grid, dir = Math.sign(this.world.belt);
    const c0 = Math.floor(cx / TILE), r0 = Math.floor(cy / TILE);
    for (let r = r0; r <= r0 + 17; r++) for (let c = c0; c <= c0 + 30; c++) {
      const t = g.at(c, r);
      if ((t !== T.BELT_L && t !== T.BELT_R) || isSolid(g.at(c, r - 1))) continue;
      const right = (t === T.BELT_R ? 1 : -1) * dir > 0;
      this.wp.sprite(Math.floor(this.wp.t / 5) % 2 ? 'belt1' : 'belt0', c * TILE + 8, r * TILE + 5, !right);
    }
  }
  private drawBoxes(): void {
    const w = this.world, p = this.wp;
    const b = (o: { x: number; y: number; w: number; h: number }, c: number): void => p.rect(o.x - o.w / 2, o.y - o.h, o.w, o.h, c, 0.4);
    for (const pl of w.players) { b(pl, 0x3a7bd5); b(pl.hurt, 0x50ff70); }
    for (const e of w.enemies.items) if (e.active) b(e, e.touch ? 0xff4040 : 0xf0d020);
    for (const s of w.shots.items) if (s.active) p.rect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 0x50ff70, 0.6);
    for (const s of w.foeShots.items) if (s.active) p.rect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 0xff4040, 0.6);
    for (const h of w.boss?.boxes ?? []) if (h.on) b(h, h.weak ? 0xffb030 : 0x9aa0ae);
  }

  private drawHud(): void {
    const p = this.hud, w = this.world, r = this.data_.run;
    p.t = this.wp.t;
    p.begin();
    p.rect(0, 0, 480, 17, 0x181420, 0.75);
    const s = r.players[0], full = s.charge >= 100;
    p.sprite('ui_vida', 10, 8);
    p.left(`X${s.lives}`, 18, 2, s.lives > 1 ? 0xf4f4f0 : 0xff7070);
    p.left(WEAPONS[s.weapon].name, 40, 2, 0xfff27a);
    p.rect(0, 17, 92, 11, 0x181420, 0.75);
    p.left('ESPECIAL', 4, 16, full && p.t % 40 < 25 ? 0xfff27a : 0x9aa0ae);
    p.rect(56, 20, 32, 5, 0x4a4460);
    p.rect(56, 20, 32 * (s.charge / 100), 5, full ? 0xfff27a : 0x3aa0d8);
    this.drawEnergy(p, w.players[0]);
    p.text(String(r.score).padStart(7, '0'), 240, 7);
    p.left(`REC ${Math.max(save.hiscore, r.score)}`, 400, 2, 0x9aa0ae);
    if (w.time >= 0 && w.state === 'play') {
      const s = Math.ceil(w.time / 60), hot = s <= 20;
      p.sprite('p_relogio', 300, 9);
      p.left(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 312, 2, hot && p.t % 30 < 15 ? 0xff5050 : 0xf4f4f0);
    }
    if (w.sonda && w.state === 'play') {
      // Fila de chamados: cinza quando está parada, piscando quando vai estourar.
      const k = w.sonda.fila, hot = k > 0.75;
      p.left('CHAMADOS', 268, 2, hot && p.t % 20 < 10 ? 0xff5050 : 0xf4f4f0);
      p.rect(319, 5, 74, 7, 0x4a4460);
      p.rect(320, 6, 72 * k, 5, !w.sonda.corre(w) ? 0x9aa0ae : hot ? 0xff5050 : k > 0.5 ? 0xf08a30 : 0x50c070);
    }
    if (w.arena && !this.pauseMenu && !this.over) {
      const e = w.enemies.items.find(q => q.active && q.def.mini), ts = w.enemies.items.some(q => q.active && q.arena && q.param === 'ts'), keys = w.enemies.items.some(q => q.active && q.arena && q.kind === 'chave');
      p.panel(150, 24, 180, 26, 0x181420);
      p.text(e?.def.mini ?? (keys ? 'RELIGUE OS SERVIÇOS' : 'ATENDA A FILA'), 240, 32, 0xff7070);
      if (e) { p.rect(160, 41, 160, 5, 0x4a4460); p.rect(160, 41, 160 * Math.max(0, e.hp / Math.round(e.def.hp * r.diff.bossHp)), 5, 0xf08a30); }
      else p.text(ts ? 'TSPRINT PARADO' : keys ? `NO AR: ${w.sonda!.feitos}` : `SENHAS: ${w.arena.left}`, 240, 43, 0xfff27a);
    }
    if (w.auto && !this.pauseMenu && !this.over && p.t % 30 < 20) for (let i = 0; i < 4; i++) p.sprite('ui_seta', 8, 70 + i * 40);
    // Textos ficam numa camada acima dos painéis: com um menu aberto, o resto sai da tela.
    const menu = this.pauseMenu || this.over || this.debug?.open;
    if (w.radio && !menu && !w.players[0].flipped) this.drawRadio(p);
    if (!menu) { this.drawBossBar(p); this.drawBug(p); }
    if (this.intro > 0 && w.checkpoint < 0 && !menu) {
      const a = Math.min(1, this.intro / 25), d = w.level.data;
      p.rect(0, 96, 480, 58, 0x181420, 0.85 * a);
      p.text(LEVELS[this.data_.level].tag, 240, 106, 0xf0a050);
      p.title(d.name, 240, 112, 2, 0xf4f4f0);
      p.text(d.subtitle, 240, 144, 0x9aa0ae);
    }
    if (w.state === 'clear' && w.clearT > 90) { p.rect(0, 104, 480, 40, 0x181420, 0.8); p.title(w.boss?.finale ? SUPREMOS.supremo.fechado : 'CHAMADO ENCERRADO', 240, 112, 2, 0x70e070); }
    if (this.pauseMenu) this.drawPanelMenu(p, 'EM ESPERA', this.pauseMenu, 'SUA LIGAÇÃO É MUITO IMPORTANTE PARA NÓS');
    if (this.over) {
      const volta = this.retryForm > 1 ? `: VOLTA NA FASE ${this.retryForm}` : '';
      this.drawPanelMenu(p, 'CHAMADO ESCALADO', this.over.menu, LEVELS[this.data_.level].final && w.boss ? `NÃO GASTA CONTINUE${volta}` : r.continues ? `VOLTA ${volta ? 'AO CHEFE' + volta.replace(': VOLTA', '') : 'DO ÚLTIMO CHAMADO SALVO'}` : 'ACABARAM OS CONTINUES');
      this.drawProgress(p, 174);
      p.text(String(Math.max(0, 15 - Math.floor(this.over.t / 1000))), 240, 205, 0xfff27a);
    }
    if (this.showDebug) {
      const n = w.shots.count() + w.foeShots.count();
      p.rect(2, 40, 150, 62, 0x000000, 0.7);
      p.left(`FPS ${this.game.loop.actualFps.toFixed(0)}  PASSO ${w.tick}`, 5, 42, 0x70e070);
      p.left(`OBJETOS ${w.liveObjects()}  TIROS ${n}`, 5, 54, 0x70e070);
      p.left(`INIMIGOS ${w.enemies.count()}  IMGS ${this.wp.used}`, 5, 66, 0x70e070);
      p.left(`PARTÍCULAS ${w.particles.count()}`, 5, 78, 0x70e070);
      p.left(`X ${(w.players[0].x / TILE).toFixed(1)} Y ${(w.players[0].y / TILE).toFixed(1)}`, 5, 90, 0x70e070);
      this.drawFight(p, 2, 104);
    }
    this.debug?.draw(p);
    p.end();
  }
  private drawEnergy(p: ScreenPainter, pl: Player): void {
    const e = pl.buff ? ENERGY[pl.buff] : null;
    if (!e && !pl.hang) return;
    const ending = pl.buffT <= BUFF_WARN, k = e ? pl.buffT / e.steps : pl.hang / HANGOVER.steps, color = e?.color ?? 0xa070d0;
    p.rect(0, 28, 92, 11, 0x181420, 0.75);
    if (e && ending && p.t % 16 < 8) return;
    p.left(e?.hud ?? 'RESSACA', 4, 27, color);
    p.rect(56, 31, 32, 5, 0x4a4460);
    p.rect(56, 31, 32 * k, 5, color);
  }
  private drawPanelMenu(p: ScreenPainter, title: string, menu: Menu, sub: string): void {
    p.rect(0, 0, 480, 270, 0x181420, 0.6);
    p.panel(100, 56, 280, 160);
    p.title(title, 240, 64, 2, 0xf4f4f0);
    p.text(sub, 240, 96, 0x9aa0ae);
    menu.draw(p, 240, 116, 18);
  }
  private drawRadio(p: ScreenPainter): void {
    const r = this.world.radio!, total = 90 + r.text.length * 3, shown = Math.floor((total - r.t) * 0.8);
    // Sempre no topo: no rodapé, a caixa escondia os buracos. Fora do chefe, deixa ver o que vem de cima.
    const play = this.world.state === 'play', y = this.world.arena ? 52 : 20;
    if (play) p.rect(90, y, 330, 48, 0x181420, 0.7); else p.panel(90, y, 330, 48, 0x181420);
    p.sprite(`ret_${r.who}`, 115, y + 24);
    p.left(NAMES[r.who], 146, y + 2, 0xf0a050);
    wrap(r.text, 44).reduce((left, l, i) => { if (left > 0) p.left(l.slice(0, left), 146, y + 13 + i * 11); return left - l.length - 1; }, shown);
  }
  /** Aviso do bug impossível: o que vai acontecer, o que fazer e quanto falta. */
  private drawBug(p: ScreenPainter): void {
    const { kind, t } = this.world.bugs;
    if (!kind) return;
    const b = BUGS[kind], warn = t < 0;
    p.rect(120, 72, 240, warn ? 34 : 16, warn && p.t % 16 < 8 ? 0x982838 : 0x181420, 0.88);
    p.text(b.title, 240, 80, warn ? 0xffffff : 0xfff27a);
    if (warn) p.text(b.hint, 240, 93, 0xfff27a);
    p.rect(120, warn ? 103 : 86, 240 * (warn ? -t / BUG_WARN : 1 - t / b.steps), 2, warn ? 0xffffff : 0xf08a30);
  }
  /** Só no debug: vida, dano por segundo e tempo de luta. */
  drawFight(p: ScreenPainter, x: number, y: number): void {
    const b = this.world.boss;
    if (!b) return;
    // Dano dos últimos 5 s, com uma amostra por segundo de luta.
    const log = this.hpLog;
    if (!log.length || b.time - log[log.length - 1][0] >= 60) log.push([b.time, b.hp]);
    while (b.time - log[0][0] > 330) log.shift();
    const dps = Math.max(0, (log[0][1] - b.hp) / Math.max(1, (b.time - log[0][0]) / 60));
    p.rect(x, y, 150, 50, 0x000000, 0.7);
    p.left(`VIDA ${b.hp.toFixed(0)}/${b.maxHp}  FASE ${b.stage}/${b.stages}`, x + 3, y + 2, 0xfff27a);
    p.left(`DANO/S ${dps.toFixed(1)}`, x + 3, y + 14, 0xfff27a);
    p.left(`LUTA ${(b.time / 60).toFixed(1)} S`, x + 3, y + 26, 0xfff27a);
    p.left(`${b.state.toUpperCase()} ${b.t}`, x + 3, y + 38, 0xfff27a);
  }
  private drawTask(p: ScreenPainter, b: Boss): void {
    if (!(b instanceof Cliente) || !b.task) return;
    // Com o chão desmoronando, a tarefa sobe para não cobrir as células.
    const k = b.task, y = this.world.bugs.kind === 'planilha' ? 110 : 224;
    p.rect(110, y + 2, 260, 17, 0x181420, 0.88);
    p.text(`${b.ask} ${TASKS[k.id]}`, 240, y + 9, 0xfff27a);
    p.rect(110, y + 17, 260 * (1 - k.t / k.max), 2, k.t > k.max * 0.7 ? 0xff5050 : 0x50c070);
    p.rect(110, y, 260 * (k.done / k.goal), 2, 0xffffff);
  }
  /** Até onde a luta foi: aparece a cada queda e no fim da tentativa. */
  private drawProgress(p: ScreenPainter, y: number): void {
    const b = this.world.boss;
    if (!b) return;
    const k = Math.min(1, b.progress), x = 150, w = 180;
    p.rect(x - 1, y + 9, w + 2, 8, 0x181420);
    p.rect(x, y + 10, w, 6, 0x4a4460);
    p.rect(x, y + 10, w * k, 6, 0xf08a30);
    for (let i = 1; i < b.parts; i++) p.rect(x + (w * i) / b.parts, y + 9, 1, 8, 0x181420);
    p.sprite('ui_vida', x + w * k, y + 13);
    p.sprite('ui_seta', x + w + 10, y + 13);
    p.text(`VOCÊ CHEGOU A ${Math.floor(k * 100)}%`, 240, y, 0xfff27a);
  }
  private drawBossBar(p: ScreenPainter): void {
    const w = this.world, b = w.boss;
    if (!b) return;
    if (w.bossIntro > 0) {
      const t = 150 - w.bossIntro;
      if (t < 60) { if (t % 20 < 12) { p.rect(0, 100, 480, 36, 0x982838, 0.85); p.title('ALERTA', 240, 106, 2, 0xffffff); } return; }
      p.rect(0, 92, 480, 50, 0x181420, 0.88);
      p.title(b.name, 240, 98, 2, 0xff7070);
      p.text(b.quote, 240, 132);
      return;
    }
    if (w.state !== 'boss') return;
    if (w.players[0].dead) { p.rect(140, 96, 200, 32, 0x181420, 0.85); this.drawProgress(p, 104); }
    this.drawTask(p, b);
    p.rect(120, 244, 240, 13, 0x181420, 0.7);
    p.text(b.name, 240, 250);
    p.rect(119, 257, 242, 8, 0x181420);
    p.rect(120, 258, 240, 6, 0x4a4460);
    p.rect(120, 258, 240 * Math.max(0, b.hp / b.maxHp), 6, b.stage > 1 ? 0xff5050 : 0xf08a30);
    for (let i = 1; i < b.stages; i++) p.rect(120 + (240 * i) / b.stages, 258, 1, 6, 0x181420);
  }
}
