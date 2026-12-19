import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('installed app reserves space for system UI at every breakpoint',()=>{
  const html=readFileSync(new URL('../src/app/index.html',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/themes/styles.css',import.meta.url),'utf8');
  assert.match(html,/viewport-fit=cover/);
  assert.match(html,/apple-mobile-web-app-status-bar-style" content="black"/);
  assert.doesNotMatch(html,/black-translucent/);
  for (const side of ['top','right','bottom','left']) assert.ok(css.includes('env(safe-area-inset-'+side));
  const safeRules=css.indexOf('/* Apply after the responsive rules');
  assert.ok(safeRules>css.indexOf('@media (max-width:700px)'));
  assert.match(css.slice(safeRules),/height:calc\(var\(--toolbar-height\) \+ var\(--safe-top\)\)/);
  assert.match(css.slice(safeRules),/padding-top:var\(--safe-top\)/);
});
