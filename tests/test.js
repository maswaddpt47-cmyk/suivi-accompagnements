// Tests ciblés, sans dépendance : `node tests/test.js`
// Les fonctions pures sont extraites de index.html (INDEX=chemin pour tester une copie).
// Le parcours réel (restauration JSON, import CSV) tourne si `playwright` est installé.
const fs = require('fs'), path = require('path'), assert = require('assert');
const file = process.env.INDEX || path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(file, 'utf8');
function grab(re, what) { const m = re.exec(html); if (!m) throw new Error('introuvable dans index.html : ' + what); return m[0]; }
const code = [
  grab(/function esc\(s\)\{[^\n]*\}/, 'esc'),
  grab(/\/\/ <csvlib>[\s\S]*?\/\/ <\/csvlib>/, 'csvlib'),
  grab(/function cleanRec\(x\)\{[\s\S]*?\n  \}\n/, 'cleanRec'),
].join('\n');
const lib = new Function(code + '\nreturn {esc,nz,parseCSV,fixDate,keyOf,cleanRec};')();
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok   ' + name); }

t('esc neutralise & < > " \'', () => {
  assert.strictEqual(lib.esc('<img src="x" onerror=\'a\'>&'), '&lt;img src=&quot;x&quot; onerror=&#39;a&#39;&gt;&amp;');
  assert.strictEqual(lib.esc(null), '');
});
t('fixDate : JJ/MM/AAAA, ISO, invalide', () => {
  assert.strictEqual(lib.fixDate('5/3/2026'), '2026-03-05');
  assert.strictEqual(lib.fixDate('2026-12-01'), '2026-12-01');
  assert.strictEqual(lib.fixDate('<img src=x>'), '');
  assert.strictEqual(lib.fixDate(''), '');
});
t('parseCSV : séparateur ; guillemets, "" , retour ligne interne, BOM, CRLF', () => {
  const r = lib.parseCSV('﻿"Date";"Commentaire"\r\n"01/12/2026";"a;b ""cité""\nligne 2"\r\n');
  assert.deepStrictEqual(r, [['Date', 'Commentaire'], ['01/12/2026', 'a;b "cité"\nligne 2']]);
});
t('parseCSV : séparateur virgule détecté', () => {
  assert.deepStrictEqual(lib.parseCSV('a,b\n1,2\n'), [['a', 'b'], ['1', '2']]);
});
t('keyOf : doublon insensible à la casse, distinct si la durée diffère', () => {
  const a = { date: '2026-12-01', worker: 'X', colleague: 'DU TEST Alice', tool: 'Teams', kind: 'k', duration: 15, status: 'Oui', follow: '', comment: 'C' };
  assert.strictEqual(lib.keyOf(a), lib.keyOf(Object.assign({}, a, { colleague: 'du test ALICE' })));
  assert.notStrictEqual(lib.keyOf(a), lib.keyOf(Object.assign({}, a, { duration: 20 })));
});
t('cleanRec : rejette entrées invalides', () => {
  const ok = { id: 1, date: '2026-12-01', colleague: 'DU TEST Bob' };
  assert.strictEqual(lib.cleanRec(null), null);
  assert.strictEqual(lib.cleanRec('x'), null);
  assert.strictEqual(lib.cleanRec(Object.assign({}, ok, { id: 'a"b' })), null);
  assert.strictEqual(lib.cleanRec(Object.assign({}, ok, { id: 0 })), null);
  assert.strictEqual(lib.cleanRec(Object.assign({}, ok, { date: '<img src=x onerror=1>' })), null);
  assert.strictEqual(lib.cleanRec(Object.assign({}, ok, { colleague: '  ' })), null);
});
t('cleanRec : normalise statut/durée, ignore les champs inconnus', () => {
  const r = lib.cleanRec({ id: '7', date: '2026-12-01', colleague: 'DU TEST Bob', status: '" onmouseover="x', duration: '<b>', extra: 'x', tool: 5 });
  assert.strictEqual(r.id, 7);
  assert.strictEqual(r.status, 'En cours');
  assert.strictEqual(r.duration, 0);
  assert.strictEqual(r.tool, '5');
  assert.ok(!('extra' in r));
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B', status: 'OUI', duration: -5 }).duration, 0);
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B', status: 'OUI' }).status, 'Oui');
});

// Parcours réel : fichier fictif, vraie entrée utilisateur (règle 53)
let pw = null; try { pw = require('playwright'); } catch (e) {}
(async () => {
  if (!pw) { console.log('skip parcours navigateur (playwright absent)'); return done(); }
  const b = await pw.chromium.launch(); const p = await b.newPage();
  let msg = ''; p.on('dialog', async d => { msg = d.message(); await d.accept(); });
  await p.goto('file://' + path.resolve(file));
  const bad = JSON.stringify([
    { id: 1, date: '<img src=x onerror="window.PWNED=1">', colleague: 'DU TEST Alice', duration: '<img src=x onerror=window.PWNED=2>', status: '" onmouseover="window.PWNED=3', tool: 'Outlook' },
    { id: 2, date: '2026-12-01', colleague: 'DU TEST Bob', duration: 20, status: 'Oui', tool: 'Teams' },
  ]);
  await p.setInputFiles('#file', { name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(bad) });
  await p.waitForFunction(() => document.querySelectorAll('#rows tr').length > 0);
  let r = await p.evaluate(() => ({ pwned: window.PWNED || null, rows: document.querySelectorAll('#rows tr').length, imgs: document.querySelectorAll('#rows img').length }));
  assert.deepStrictEqual(r, { pwned: null, rows: 1, imgs: 0 }); assert.ok(/1 enregistrement\(s\) invalide/.test(msg), msg);
  n++; console.log('ok   navigateur : restauration JSON piégée bloquée, valide conservé');
  const csv = 'Date;Collègue;Commentaire\n02/12/2026;DU TEST Cyril;"<img src=x onerror=window.PWNED=4>"\n02/12/2026;DU TEST Cyril;"<img src=x onerror=window.PWNED=4>"\n';
  await p.setInputFiles('#csvFile', { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await p.waitForFunction(() => document.querySelectorAll('#rows tr').length === 2);
  r = await p.evaluate(() => ({ pwned: window.PWNED || null, imgs: document.querySelectorAll('#rows img').length, txt: document.querySelector('#rows').textContent.includes('<img src=x') }));
  assert.deepStrictEqual(r, { pwned: null, imgs: 0, txt: true }); assert.ok(/1 accompagnement\(s\) ajouté\(s\), 1 doublon/.test(msg), msg);
  n++; console.log('ok   navigateur : import CSV, HTML affiché comme texte, doublon ignoré');
  await b.close(); done();
})().catch(e => { console.error('ECHEC', e.message); process.exit(1); });
function done() { console.log(n + ' tests passés (' + path.basename(file) + ')'); }
