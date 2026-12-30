/** Utilidades dos testes de navegador. */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

export const URL_DEV = process.env.URL ?? 'http://localhost:5173/';
export async function open(url = URL_DEV, opts = {}) {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, ...opts });
  const errors = [];
  page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !m.text().includes('GL Driver Message')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e.stack ?? e)));
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('canvas') !== null);
  await page.waitForTimeout(700);
  return { browser, page, errors };
}
/** O que o jogo guardou no cookie. */
export const saved = page => page.evaluate(() => JSON.parse(decodeURIComponent(document.cookie.match(/ticket-zero=([^;]*)/)?.[1] ?? '{}')));
/** Pula direto para uma fase (só em desenvolvimento). */
export const jump = (page, level, opts = {}, diff = 1) => page.evaluate(async ([level, opts, diff]) => {
  const { newRun, DIFFICULTIES } = await import('/src/data/difficulty.ts');
  const g = window.__game;
  for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
  g.scene.start('jogo', { level, run: newRun(DIFFICULTIES[diff]), opts });
}, [level, opts, diff]);
