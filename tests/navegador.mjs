/**
 * Verificações que só fazem sentido no navegador: menus, Konami (teclado e gamepad), remapeamento,
 * continues, velocidade em vários Hz, custo por quadro e vazamentos.
 * Uso: npm run dev, e em outro terminal: node tests/navegador.mjs
 */
import { jump, open, saved } from './lib.mjs';

let bad = 0;
const check = (name, ok, extra = '') => { console.log(ok ? 'ok   ' : 'FALHA', name, extra); if (!ok) bad++; };
const active = p => p.evaluate(() => window.__game.scene.getScenes(true).map(s => s.scene.key).join());
const keys = async (p, ...ks) => { for (const k of ks) { await p.keyboard.press(k, { delay: 40 }); await p.waitForTimeout(50); } };
const world = (p, f) => p.evaluate(`(${f})(window.__game.scene.getScene('jogo').world, window.__game.scene.getScene('jogo'))`);

async function menus() {
  const { browser, page, errors } = await open();
  const shot = n => page.screenshot({ path: `shots/${n}.png` });
  await keys(page, 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA');
  await shot('m_konami');
  await keys(page, 'Enter'); await shot('m_dificuldade');
  await keys(page, 'ArrowDown', 'Enter'); await page.waitForTimeout(300); // SEXTA
  await keys(page, 'Escape'); await page.waitForTimeout(500);
  const r = await world(page, w => ({ l: w.run.players[0].lives, d: w.run.diff.id }));
  check('Konami dá 30 vidas; dificuldade Sexta', r.l === 30 && r.d === 'sexta', JSON.stringify(r));
  await keys(page, 'Escape'); await page.waitForTimeout(200); await shot('m_pausa');
  const t0 = await world(page, w => w.tick); await page.waitForTimeout(300);
  check('pausa congela a simulação', t0 === await world(page, w => w.tick));
  await keys(page, 'ArrowDown', 'ArrowLeft', 'ArrowLeft');
  check('volume salvo', (await saved(page)).music === 4);
  await keys(page, 'Escape'); await page.waitForTimeout(200);
  check('despausa', t0 !== await world(page, w => w.tick));
  // Perde tudo e usa os continues até acabar.
  for (let c = 1; c >= 0; c--) {
    await world(page, w => { w.checkpoint = 0; w.run.score = 999; w.players[0].s.lives = 1; w.players[0].kill(w); });
    await page.waitForTimeout(2300);
    if (c) await shot('m_continue');
    await keys(page, 'Enter'); await page.waitForTimeout(400);
    if (c) { const s = await world(page, w => ({ cp: w.checkpoint, l: w.run.players[0].lives, sc: w.run.score, st: w.state, c: w.run.continues })); check('continue volta do checkpoint', s.cp === 0 && s.l === 30 && s.sc === 0 && s.st === 'play' && s.c === 0, JSON.stringify(s)); }
  }
  check('sem continues, volta ao título', await active(page) === 'titulo');
  await keys(page, 'ArrowDown', 'ArrowDown', 'Enter'); await page.waitForTimeout(300); await shot('m_opcoes');
  await keys(page, 'Escape'); await page.waitForTimeout(200);
  await keys(page, 'ArrowUp', 'Enter'); await page.waitForTimeout(300);
  await keys(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter'); await shot('m_controles');
  await keys(page, 'KeyK'); await keys(page, 'Escape'); await page.waitForTimeout(200);
  await jump(page, 0); await page.waitForTimeout(400);
  await keys(page, 'KeyK');
  check('pulo remapeado para K', await world(page, w => w.players[0].vy < -1 || !w.players[0].grounded));
  await page.waitForTimeout(700);
  await keys(page, 'F2'); await page.waitForTimeout(100); await shot('m_debug');
  await keys(page, 'ArrowDown', 'Enter'); await page.waitForTimeout(500);
  check('debug: vai ao chefe', await world(page, w => w.checkpoint === w.level.checkpoints.length - 1));
  check('menus sem erro no console', !errors.length, errors.join('|')); await browser.close();
}

/** Modo Chefes: começa direto na antessala, só passa pelos clientes e termina nos créditos sem mexer no progresso. */
async function chefes() {
  const { browser, page, errors } = await open();
  const shot = n => page.screenshot({ path: `shots/${n}.png` });
  await keys(page, 'ArrowDown', 'Enter'); await shot('b_menu');
  await keys(page, 'ArrowRight', 'ArrowRight', 'ArrowRight', 'Enter', 'Enter'); await page.waitForTimeout(400);
  await shot('b_cena'); await keys(page, 'Escape'); await page.waitForTimeout(500);
  const r = await world(page, (w, s) => ({ n: s.data_.level, cp: w.checkpoint, ultimo: w.level.checkpoints.length - 1, b: w.run.bosses }));
  check('Chefes: abre na antessala do cliente escolhido', r.n === 10 && r.cp === r.ultimo && r.b, JSON.stringify(r));
  await world(page, w => { w.god = true; for (let k = 0; k < 900 && w.state !== 'boss'; k++) w.step([{ x: 1, y: 0, jump: false, jumpPressed: false, fire: false, firePressed: false, lock: false }]); });
  await page.waitForTimeout(3500);
  await world(page, w => { w.boss.hp = 0; });
  await page.waitForFunction(() => window.__game.scene.isActive('cena'), null, { timeout: 15000 });
  await page.waitForTimeout(2500); await shot('b_fim');
  await keys(page, 'Escape'); await page.waitForTimeout(500);
  check('Chefes: depois do último vêm os créditos', await active(page) === 'creditos', await active(page)); await shot('b_creditos');
  const sv = await saved(page);
  check('Chefes: não mexe no progresso da campanha', !sv.reached && !sv.finished, JSON.stringify({ r: sv.reached, f: sv.finished }));
  check('Chefes sem erro no console', !errors.length, errors.join('|')); await browser.close();
}

async function codigo() {
  const setas = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'];
  const tiros = { Z: p => keys(p, 'KeyZ', 'KeyZ'), J: p => keys(p, 'KeyJ', 'KeyJ'), mouse: async p => { for (let i = 0; i < 2; i++) { await p.mouse.click(400, 260, { delay: 40 }); await p.waitForTimeout(50); } } };
  const wasd = ['KeyW', 'KeyW', 'KeyS', 'KeyS', 'KeyA', 'KeyD', 'KeyA', 'KeyD'];
  for (const [nome, tiro] of Object.entries(tiros)) {
    const { browser, page, errors } = await open();
    await keys(page, ...(nome === 'J' ? wasd : setas)); await tiro(page); await page.screenshot({ path: `shots/cod_${nome}.png` });
    check(`código com 2 tiros (${nome}) não aciona o menu`, await active(page) === 'titulo', await active(page));
    await keys(page, 'Enter', 'Enter'); await page.waitForTimeout(300); await keys(page, 'Escape'); await page.waitForTimeout(500);
    const r = await world(page, (w, s) => ({ l: w.run.players[0].lives, n: s.data_.level }));
    check(`código com 2 tiros (${nome}): 30 vidas`, r.l === 30 && r.n === 0, JSON.stringify(r));
    check('código sem erro no console', !errors.length, errors.join('|')); await browser.close();
  }
}

async function progresso() {
  const { browser, page, errors } = await open();
  const recarrega = async () => { await page.reload(); await page.waitForTimeout(900); };
  const fase = async () => { await keys(page, 'Enter', 'Enter'); await page.waitForTimeout(300); await keys(page, 'Escape'); await page.waitForTimeout(500); return world(page, (w, s) => s.data_.level); };
  await page.screenshot({ path: 'shots/p_novo.png' });
  check('save: sem progresso, começa na fase 1', await fase() === 0);
  await jump(page, 3); await page.waitForTimeout(500); await recarrega(); await page.screenshot({ path: 'shots/p_continuar.png' });
  check('save: CONTINUAR volta à fase salva', await fase() === 3);
  await recarrega(); await keys(page, 'ArrowDown'); await page.screenshot({ path: 'shots/p_inicio.png' });
  check('save: ABRIR CHAMADO começa do início', await fase() === 0);
  check('save: recomeçar não apaga o progresso', (await saved(page)).reached === 3);
  await page.context().clearCookies(); await page.evaluate(() => localStorage.setItem('ticket-zero', '{"reached":2,"version":3}')); await recarrega();
  check('save: aproveita o progresso antigo do localStorage', await fase() === 4);
  await page.context().clearCookies(); await page.evaluate(() => { localStorage.clear(); document.cookie = 'ticket-zero=%E0%A4%A'; }); await recarrega();
  check('save: cookie corrompido não trava', await fase() === 0);
  check('save sem erro no console', !errors.length, errors.join('|')); await browser.close();
}

async function gamepad() {
  const { browser, page, errors } = await open();
  await page.evaluate(() => {
    const pad = { index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null];
  });
  const btn = async i => { await page.evaluate(i => { window.__pad.buttons[i].pressed = true; }, i); await page.waitForTimeout(50); await page.evaluate(i => { window.__pad.buttons[i].pressed = false; }, i); await page.waitForTimeout(50); };
  for (const b of [12, 12, 13, 13, 14, 15, 14, 15, 1, 0]) await btn(b);
  await btn(0); await btn(0); await page.waitForTimeout(300);
  check('gamepad: Konami e menu', await active(page) === 'cena', await active(page));
  await btn(9); await page.waitForTimeout(500);
  check('gamepad: Konami valeu', await world(page, w => w.run.players[0].lives) === 30);
  await page.evaluate(() => { window.__pad.axes[0] = 1; }); await page.waitForTimeout(600);
  check('gamepad: analógico anda', await world(page, w => w.players[0].vx) > 1);
  check('gamepad sem erro no console', !errors.length, errors.join('|')); await browser.close();
}

async function velocidade() {
  const { browser, page } = await open();
  const xs = [];
  for (const hz of [30, 60, 75, 120, 144]) {
    await jump(page, 0, { god: true }); await page.waitForTimeout(150);
    xs.push(await page.evaluate(hz => {
      const g = window.__game, s = g.scene.getScene('jogo');
      g.loop.sleep();
      window.__GameScene.pilot = () => ({ x: 1, y: 0, jump: false, jumpPressed: false, fire: false, firePressed: false, lock: false });
      s.world.players[0].place(s.world.level.start.x, s.world.level.start.y); s.acc = 0;
      const t = s.world.tick;
      for (let i = 0; i < hz * 1.5; i++) s.update(0, 1000 / hz);
      const r = [s.world.tick - t, Math.round(s.world.players[0].x)];
      window.__GameScene.pilot = null; g.loop.wake();
      return r;
    }, hz));
  }
  check('mesma velocidade em 30/60/75/120/144 Hz', xs.every(a => Math.abs(a[0] - 90) <= 1 && Math.abs(a[1] - xs[1][1]) <= 2), JSON.stringify(xs));
  await browser.close();
}

/** Lutas finais: cair em qualquer fase, ver até onde chegou e voltar em menos de 2 segundos, sem nada preso. */
async function final() {
  const { browser, page, errors } = await open();
  for (const [diff, form, volta] of [[1, 1, 1], [1, 2, 2], [1, 3, 3], [1, 5, 5], [2, 3, 1]]) {
    await jump(page, 15, { checkpoint: 0, retry: true, form }, diff);
    await page.waitForTimeout(1500);
    await world(page, w => { const p = w.players[0]; w.god = false; w.bossIntro = 0; w.boss.hp = (w.boss.top + w.boss.end) / 2; w.bugs.start(w, 'invertido'); p.s.cafe = false; p.s.lives = 1; p.invuln = 0; p.kill(w); });
    await page.waitForFunction(() => window.__game.scene.getScene('jogo').over, null, { timeout: 8000 });
    await page.waitForTimeout(700);
    if (diff === 1) await page.screenshot({ path: `shots/f_queda${form}.png` });
    const t0 = Date.now();
    await page.keyboard.press('Enter', { delay: 40 });
    await page.waitForFunction(() => { const s = window.__game.scene.getScene('jogo'); return !s.over && s.world.state === 'boss' && s.world.bossIntro === 0; }, null, { timeout: 8000 });
    const ms = Date.now() - t0;
    const r = await world(page, w => ({ form: w.boss.stage, tiros: w.foeShots.count(), bug: w.bugs.kind, lento: w.slowT, ceu: w.sky, asas: w.players[0].buff === 'asas', cont: w.run.continues }));
    check(`queda na fase ${form} (dificuldade ${diff}): volta na fase ${volta} em menos de 2 s`, ms < 2000 && r.form === volta && !r.tiros && !r.bug && !r.lento && r.ceu === (volta === 3) && r.asas === r.ceu && r.cont === (diff === 2 ? 1 : 3), `${ms} ms ${JSON.stringify(r)}`);
  }
  // Pausar, cair e voltar no meio da transformação do chão para o céu.
  await jump(page, 15, { checkpoint: 0, retry: true, form: 2 }); await page.waitForTimeout(1200);
  await world(page, w => { w.bossIntro = 0; w.players[0].invuln = 999; w.boss.hp = w.boss.end; });
  await page.waitForFunction(() => { const b = window.__game.scene.getScene('jogo').world.boss; return b.morph > 0 && b.morph < 110; }, null, { timeout: 5000 });
  await page.keyboard.press('Escape', { delay: 40 }); await page.waitForTimeout(200);
  const m0 = await world(page, w => w.boss.morph); await page.waitForTimeout(500);
  const m1 = await world(page, w => w.boss.morph); await page.screenshot({ path: 'shots/f_troca.png' });
  await page.keyboard.press('Escape', { delay: 40 }); await page.waitForTimeout(200);
  await world(page, w => { const p = w.players[0]; w.god = false; p.s.cafe = false; p.s.lives = 1; p.invuln = 0; p.kill(w); });
  await page.waitForFunction(() => window.__game.scene.getScene('jogo').over, null, { timeout: 8000 }); await page.waitForTimeout(700);
  await page.keyboard.press('Enter', { delay: 40 });
  await page.waitForFunction(() => { const s = window.__game.scene.getScene('jogo'); return !s.over && s.world.state === 'boss' && s.world.bossIntro === 0; }, null, { timeout: 8000 });
  const troca = await world(page, w => [w.boss.stage, w.boss.morph, w.sky]);
  check('pausar e cair na transformação: congela e volta na fase nova', m0 === m1 && m0 > 0 && troca.join() === '3,0,true', `${m0} ${m1} ${troca}`);
  // Golpe final em câmera lenta; depois a velocidade do som e do mundo volta ao normal.
  await jump(page, 15, { checkpoint: 0, retry: true, form: 5, god: true }); await page.waitForTimeout(1200);
  await world(page, w => { w.bossIntro = 0; w.boss.hp = 0; });
  await page.waitForTimeout(900);
  const lento = await world(page, w => w.slowT); await page.screenshot({ path: 'shots/f_golpe.png' });
  await page.waitForFunction(() => window.__game.scene.getScenes(true)[0].scene.key === 'cena', null, { timeout: 15000 });
  await page.waitForTimeout(600); await page.screenshot({ path: 'shots/f_cena.png' });
  check('golpe final em câmera lenta leva à cena final', lento > 0, `slowT=${lento}`);
  check('lutas finais sem erro', !errors.length, errors.join('|')); await browser.close();
}

/** Fase da Sonda: pausa congela a fila; continue zera fila, serviços e esteira e volta à fase em que o Téo caiu. */
async function sonda() {
  const { browser, page, errors } = await open();
  const cai = () => world(page, w => { const p = w.players[0]; w.god = false; p.s.cafe = false; p.s.lives = 1; p.invuln = 0; p.kill(w); });
  const reabre = async () => { await page.waitForFunction(() => window.__game.scene.getScene('jogo').over, null, { timeout: 8000 }); await page.waitForTimeout(700); await page.keyboard.press('Enter', { delay: 40 }); await page.waitForFunction(() => !window.__game.scene.getScene('jogo').over, null, { timeout: 5000 }); await page.waitForTimeout(300); };
  await jump(page, 11, { checkpoint: 3 }); await page.waitForTimeout(600);
  await world(page, w => { w.sonda.fila = 0.5; w.sonda.feitos = 2; w.belt = -0.5; });
  await page.keyboard.press('Escape', { delay: 40 }); await page.waitForTimeout(200);
  const a = await world(page, w => [w.tick, w.sonda.fila]); await page.waitForTimeout(500);
  const b = await world(page, w => [w.tick, w.sonda.fila]);
  check('sonda: pausa congela a fila', a.join() === b.join() && a[1] >= 0.5, `${a} -> ${b}`);
  await page.keyboard.press('Escape', { delay: 40 }); await page.waitForTimeout(200);
  await cai(); await reabre();
  const r = await world(page, w => ({ fila: w.sonda.fila < 0.05, feitos: w.sonda.feitos, esteira: w.belt > 0, cp: w.checkpoint }));
  check('sonda: continue zera fila, serviços e esteira', r.fila && r.feitos === 0 && r.esteira && r.cp === 3, JSON.stringify(r));
  await jump(page, 11, { checkpoint: 4, form: 2 }); await page.waitForTimeout(400);
  const entra = () => world(page, w => { const a = w.level.boss; w.cam.x = a.x; w.players[0].place(a.x + 100, a.y + 222); });
  await entra(); await page.waitForFunction(() => window.__game.scene.getScene('jogo').world.boss, null, { timeout: 5000 });
  await cai(); await reabre(); await entra();
  await page.waitForFunction(() => window.__game.scene.getScene('jogo').world.boss, null, { timeout: 5000 });
  check('sonda: continue volta na fase 2', await world(page, w => w.boss.stage) === 2);
  check('sonda sem erro', !errors.length, errors.join('|')); await browser.close();
}

/** Menu de debug: qualquer chefe em qualquer fase, com vida, dano por segundo e tempo de luta. */
async function fases() {
  const { browser, page, errors } = await open();
  for (const [n, fase] of [[0, 3], [4, 2], [13, 4], [15, 5]]) {
    await jump(page, 0); await page.waitForTimeout(500);
    await page.keyboard.press('F2', { delay: 40 }); await page.waitForTimeout(150);
    const tecla = async (k, v) => { for (let i = 0; i < v; i++) { await page.keyboard.press(k, { delay: 40 }); await page.waitForTimeout(60); } };
    await tecla('ArrowRight', n); await tecla('ArrowDown', 1); await tecla('ArrowRight', fase - 1);
    await page.keyboard.press('Enter', { delay: 40 }); await page.waitForTimeout(700);
    const boss = await page.evaluate(() => { const w = window.__game.scene.getScene('jogo').world, a = w.level.boss; if (!w.boss) { w.cam.x = a.x; w.players[0].place(a.x + (w.vertical ? 240 : 100), a.y + (w.vertical ? 14.9 : 13.9) * 16); } w.god = true; return true; });
    await page.waitForFunction(() => { const w = window.__game.scene.getScene('jogo').world; return w.boss && !w.bossIntro; }, null, { timeout: 8000 });
    await page.waitForTimeout(1500);
    const r = await world(page, w => [w.boss.stage, w.boss.time > 30]);
    check(`debug: chefe ${n} começa na fase ${fase}`, boss && r[0] === fase && r[1], String(r));
    await page.keyboard.press('F2', { delay: 40 }); await page.waitForTimeout(150); await page.screenshot({ path: `shots/d_chefe${n}.png` });
  }
  check('debug de chefes sem erro', !errors.length, errors.join('|')); await browser.close();
}

async function custo() {
  // Tempestade (3ª fase do Supremo), todos os ataques emendados, com o pool de tiros no limite: a cena mais cheia do jogo.
  await cheia('tempestade', 15, 0, w => {
    w.bossIntro = 0; w.boss.dyingStep = () => {};
    const step = w.step.bind(w);
    w.step = i => { w.boss.hp = (w.boss.top + w.boss.end) / 2; return step(i); };
  }, { retry: true, form: 3 });
  await cheia('fase final', 12, 2);
  // TSPrint em pé, com cópias, atolamentos e laudos na tela.
  await cheia('tsprint', 11, 4, w => { const a = w.level.boss, no = { x: 0, y: 0, jump: false, jumpPressed: false, fire: false, firePressed: false, lock: false }; w.cam.x = a.x; w.players[0].place(a.x + 100, a.y + 222); for (let k = 0; k < 300 && !w.boss; k++) w.step([no]); w.bossIntro = 0; w.boss.dyingStep = () => {}; const step = w.step.bind(w); w.step = i => { w.boss.hp = (w.boss.top + w.boss.end) / 2; return step(i); }; }, { retry: true, form: 3 });
  // Luta com a Gestora na última fase e o piso desmoronando e voltando o tempo todo.
  await cheia('clientes', 10, 1, w => {
    w.bossIntro = 0;
    for (let k = 0; k < 900 && w.state !== 'boss'; k++) w.step([{ x: 1, y: 0, jump: false, jumpPressed: false, fire: false, firePressed: false, lock: false }]);
    w.bossIntro = 0; w.boss.startAt(3, w); w.boss.dyingStep = () => {};
    const step = w.step.bind(w);
    w.step = i => { w.boss.hp = w.boss.top; if (!w.bugs.kind) w.bugs.start(w, 'planilha'); return step(i); };
  });
}
async function cheia(nome, fase, checkpoint, prep, opts) {
  const { browser, page, errors } = await open();
  await jump(page, fase, { god: true, checkpoint, ...opts });
  await page.waitForTimeout(800);
  if (prep) await world(page, prep);
  const r = await page.evaluate(async () => {
    const g = window.__game, s = g.scene.getScene('jogo'), w = s.world, ms = [], gaps = [];
    let a0 = 0;
    g.events.on('prestep', () => { a0 = performance.now(); });
    g.events.on('postrender', () => { ms.push(performance.now() - a0); }); // simulação + desenho
    let last = performance.now(), peak = 0;
    await new Promise(done => {
      const end = last + 8000;
      const f = () => {
        const n = performance.now(); gaps.push(n - last); last = n;
        if (w.enemies.count() < 25) w.spawn('urgente', w.cam.x + 40 + Math.random() * 400, 200);
        for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; w.foeShot('tinta', w.cam.x + 240, 90, Math.cos(a) * 1.5, Math.sin(a) * 1.5); w.playerShot(0, 'tecla', w.cam.x + 20, 60 + Math.random() * 100, 5, 0); }
        w.burst(w.cam.x + Math.random() * 480, 150, 'papel', 6, 4);
        peak = Math.max(peak, w.liveObjects());
        n < end ? requestAnimationFrame(f) : done();
      };
      requestAnimationFrame(f);
    });
    ms.sort((a, b) => a - b); gaps.sort((a, b) => a - b);
    const q = (a, p) => +a[Math.floor(a.length * p)].toFixed(2);
    return { peak, quadros: gaps.length, fps: +(gaps.length / 8).toFixed(1), cpuMed: q(ms, 0.5), cpuP99: q(ms, 0.99), gapP99: q(gaps, 0.99) };
  });
  await page.screenshot({ path: `shots/m_cheia${fase}.png` });
  check(`cena cheia (${nome}): CPU p99 por quadro abaixo de 8 ms`, r.cpuP99 < 8, JSON.stringify(r));
  check('cena cheia sem erro', !errors.length, errors.join('|')); await browser.close();
}

async function vazamento() {
  const { browser, page, errors } = await open();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const measure = async () => {
    for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    const own = await page.evaluate(() => { const g = window.__game, n = e => e.eventNames().reduce((s, k) => s + e.listenerCount(k), 0); return { ouvintes: n(g.events) + n(g.scale) + g.scene.scenes.reduce((s, c) => s + n(c.events), 0), texturas: Object.keys(g.textures.list).length }; });
    return { mb: +(m.JSHeapUsedSize / 1e6).toFixed(1), dom: m.JSEventListeners, ...own };
  };
  const cycle = async n => { for (let i = 0; i < n; i++) { await jump(page, i % 16); await page.waitForTimeout(90); if (i % 5 === 4) { await page.evaluate(() => { window.__game.scene.stop('jogo'); window.__game.scene.start('titulo'); }); await page.waitForTimeout(60); } } };
  await cycle(16); const a = await measure();
  await cycle(64); const b = await measure();
  check('60 reinícios não acumulam memória nem ouvintes', b.mb - a.mb < 4 && b.dom <= a.dom && b.ouvintes <= a.ouvintes && b.texturas === a.texturas, `${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  check('reinícios sem erro', !errors.length, errors.join('|')); await browser.close();
}

async function teclas() {
  const { browser, page, errors } = await open();
  await jump(page, 0, { god: true }); await page.waitForTimeout(400);
  const hold = async (k, ms = 350) => { await page.keyboard.down(k); await page.waitForTimeout(ms); const r = await world(page, w => ({ vx: w.players[0].vx, vy: w.players[0].vy, aim: w.players[0].aim, n: w.run.stats.shots, g: w.players[0].grounded })); await page.keyboard.up(k); await page.waitForTimeout(700); return r; };
  await page.screenshot({ path: 'shots/k_placas.png' });
  check('setas e WASD andam', (await hold('ArrowRight')).vx > 1 && (await hold('KeyD')).vx > 1 && (await hold('KeyA')).vx < -1 && (await hold('ArrowLeft')).vx < -1);
  check('W mira para cima, S deita', (await hold('KeyW')).aim === 'u' && (await hold('KeyS')).aim === 'p');
  check('Espaço e X pulam', !(await hold('Space', 100)).g && !(await hold('KeyX', 100)).g);
  const n0 = await world(page, w => w.run.stats.shots);
  const n1 = (await hold('KeyJ')).n, n2 = (await hold('KeyZ')).n;
  check('J e Z atiram', n1 > n0 && n2 > n1);
  check('V e K soltam o especial', await (async () => {
    for (const k of ['KeyV', 'KeyK']) { await world(page, w => { w.players[0].s.charge = 100; }); await hold(k, 100); if (await world(page, w => w.players[0].s.charge) > 50) return false; }
    return true;
  })());
  const m = await page.evaluate(async () => {
    const { input } = await import('/src/input/input.ts');
    input.bindKey(0, 'lock', 'Space');
    const r = [input.keys[0].lock, input.keys[1].jump];
    input.reset();
    return r.join();
  });
  check('tecla repetida troca de lugar entre as colunas', m === 'Space,KeyC', m);
  await page.evaluate(() => { const g = window.__game; g.scene.stop('jogo'); g.scene.start('controles'); }); await page.waitForTimeout(500);
  await page.screenshot({ path: 'shots/k_controles.png' });
  check('teclas sem erro', !errors.length, errors.join('|')); await browser.close();
}

async function mouse() {
  const { browser, page, errors } = await open();
  const at = (x, y) => page.mouse.move(x * 2, y * 2); // a tela de teste tem o dobro da base
  const click = async (x, y) => { await at(x, y); await page.waitForTimeout(60); await page.mouse.down(); await page.waitForTimeout(40); await page.mouse.up(); await page.waitForTimeout(120); };
  await click(240, 187); // CONTROLES
  await page.waitForTimeout(300);
  check('mouse: menu abre CONTROLES', await active(page) === 'controles', await active(page));
  await click(210, 157); await keys(page, 'KeyT');
  check('mouse: troca o tiro para T', (await saved(page)).keys[0].fire === 'KeyT');
  await page.screenshot({ path: 'shots/w_controles.png' });
  await click(240, 222); await click(240, 237); await page.waitForTimeout(300);
  check('mouse: volta ao título', await active(page) === 'titulo', await active(page));
  await click(240, 138); await click(240, 155); await page.waitForTimeout(400);
  for (let i = 0; i < 40 && await active(page) === 'cena'; i++) await click(240, 100);
  await page.waitForTimeout(500);
  check('mouse: começa a partida e avança a cena', await active(page) === 'jogo', await active(page));
  await world(page, w => { w.god = true; });
  const now = () => world(page, w => ({ dir: w.players[0].dir, aim: w.players[0].aim, n: w.run.stats.shots, c: w.players[0].s.charge, x: w.players[0].x, v: w.players[0].vx }));
  const a = await now();
  await page.keyboard.down('KeyD'); await page.waitForTimeout(700); await at(20, 60); await page.mouse.down(); await page.waitForTimeout(400);
  const b = await now();
  await page.screenshot({ path: 'shots/w_tras.png' });
  check('mouse: corre para um lado atirando para o outro', b.v > 1 && b.dir === -1 && b.aim === 'du' && b.n > a.n + 1, JSON.stringify([a, b]));
  await page.keyboard.up('KeyD'); await at(400, 100);
  await page.mouse.down({ button: 'right' }); await page.waitForTimeout(120); await page.screenshot({ path: 'shots/w_especial.png' });
  const c = await now();
  check('mouse: botão direito solta o especial com o esquerdo apertado', c.c < 50 && c.dir === 1, JSON.stringify(c));
  await page.mouse.up({ button: 'right' }); await page.mouse.up(); await page.waitForTimeout(500);
  const d = await now(); await page.waitForTimeout(300);
  check('mouse: soltar para de atirar', d.n === (await now()).n);
  await keys(page, 'KeyZ', 'ArrowLeft');
  check('teclado reassume a mira', (await now()).dir === -1);
  for (const [i, id] of ['G', 'M', 'S', 'L', 'F'].entries()) {
    await world(page, `(w => { w.shots.clear(); w.players[0].s.weapon = '${id}'; w.players[0].s.charge = 100; })`);
    await at(400, 110); await page.mouse.click(800, 220, { button: 'right' }); await page.waitForTimeout(330);
    await page.screenshot({ path: `shots/w_esp${i}.png` }); await page.waitForTimeout(700);
  }
  check('mouse sem erro', !errors.length, errors.join('|')); await browser.close();
}

async function toque() {
  const { browser, page, errors } = await open(undefined, { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const cdp = await page.context().newCDPSession(page);
  await page.touchscreen.tap(300, 100); await page.waitForTimeout(150);
  await page.screenshot({ path: 'shots/x_toque1.png' });
  const mid = async s => { const b = await page.locator(`#touch ${s}`).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width }; };
  const jumpB = await mid('.jump'), pad = await mid('.dir'), pauseB = await mid('.pause');
  for (let i = 0; i < 2; i++) { await page.touchscreen.tap(jumpB.x, jumpB.y); await page.waitForTimeout(150); }
  await page.waitForTimeout(300);
  await page.touchscreen.tap(pauseB.x, pauseB.y); await page.waitForTimeout(500);
  check('toque: menus e pular cena', await active(page) === 'jogo', await active(page));
  const x0 = await world(page, w => w.players[0].x);
  const A = { x: pad.x + pad.w * 0.35, y: pad.y, id: 1 }, B = { x: jumpB.x, y: jumpB.y, id: 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [A] }); await page.waitForTimeout(400);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [A, B] }); await page.waitForTimeout(120);
  const s = await world(page, w => ({ x: w.players[0].x, g: w.players[0].grounded }));
  await page.screenshot({ path: 'shots/x_toque2.png' });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500);
  check('toque: anda e pula ao mesmo tempo', s.x > x0 + 20 && !s.g, JSON.stringify([x0, s]));
  check('toque: soltar para o Téo', Math.abs(await world(page, w => w.players[0].vx)) < 0.01);
  check('toque sem erro', !errors.length, errors.join('|')); await browser.close();
}

const all = { teclas, mouse, toque, menus, chefes, codigo, progresso, gamepad, velocidade, fases, final, sonda, custo, vazamento };
const pick = process.argv.slice(2);
for (const k of pick.length ? pick : Object.keys(all)) await all[k]();
process.exitCode = bad ? 1 : 0;
