/**
 * Partida completa no navegador, do título aos créditos, com o robô no controle.
 * As telas são navegadas com teclas de verdade; dentro das fases o tempo corre acelerado.
 * Uso: npm run dev, e em outro terminal: node tests/e2e.mjs
 */
import { open } from './lib.mjs';

const { browser, page, errors } = await open();
const active = () => page.evaluate(() => window.__game.scene.getScenes(true).map(s => s.scene.key).join());
const until = async (key, ms = 5000) => { const t = Date.now(); while ((await active()) !== key) { if (Date.now() - t > ms) throw new Error(`esperava ${key}, está em ${await active()}`); await page.waitForTimeout(50); } };
const key = async k => { await page.keyboard.press(k, { delay: 40 }); await page.waitForTimeout(60); };

await page.evaluate(async () => {
  const { Bot } = await import('/tests/bot.ts');
  let bot, last;
  window.__GameScene.pilot = w => {
    if (w !== last) { last = w; bot = new Bot(); w.god = true; }
    if (bot.stuck) throw new Error('robô sem caminho');
    return bot.next(w);
  };
  const g = window.__game;
  g.events.on('step', () => {
    for (let i = 0; i < 12; i++) { const s = g.scene.getScene('jogo'); if (!s.scene.isActive() || s.world.clearT > 200) return; s.update(0, 100); }
  });
});

await until('titulo');
await key('Enter'); await key('Enter'); // ABRIR CHAMADO, ANALISTA
for (let n = 0; n < 11; n++) {
  await until('cena', 90_000);
  if (n % 2) await key('Escape'); // pula a cena
  else for (let i = 0; i < 60 && (await active()) === 'cena'; i++) await key('Enter'); // lê até o fim
  await until('jogo');
  console.log(`fase ${n + 1} iniciada`);
}
await until('cena', 90_000);
for (let i = 0; i < 60 && (await active()) === 'cena'; i++) await key('Enter');
await until('creditos');
await page.waitForTimeout(6000);
await page.screenshot({ path: 'shots/creditos.png' });
await key('Escape');
await until('titulo');
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ticket-zero')));
console.log('salvo:', JSON.stringify({ hiscore: saved.hiscore, reached: saved.reached, finished: saved.finished }));
console.log(errors.length ? errors : 'nenhum erro no console');
await browser.close();
process.exitCode = errors.length ? 1 : 0;
