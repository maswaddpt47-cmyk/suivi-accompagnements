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
const lib = new Function(code + '\nreturn {esc,nz,parseCSV,fixDate,keyOf,keyNoDur,dur,toolsOf,normTools,cleanRec,fileTag,hhmm,hmn};')();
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
t('fixDate : dates impossibles refusées, bissextile et fins de mois acceptés', () => {
  ['31/02/2026', '2026-02-31', '29/02/2026', '2026-13-01', '2026-00-10', '32/01/2026', '00/01/2026', '31/04/2026', '0/0/0000', '01/01/0050'].forEach(v => assert.strictEqual(lib.fixDate(v), '', v));
  assert.strictEqual(lib.fixDate('29/02/2028'), '2028-02-29');
  assert.strictEqual(lib.fixDate('2028-02-29'), '2028-02-29');
  assert.strictEqual(lib.fixDate('31/12/2026'), '2026-12-31');
  assert.strictEqual(lib.fixDate(' 1/1/2026 '), '2026-01-01');
});
t('cleanRec : date impossible rejetée', () => {
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-02-31', colleague: 'B' }), null);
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
  assert.strictEqual(r.duration, null);
  assert.strictEqual(r.tool, '5');
  assert.ok(!('extra' in r));
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B', status: 'OUI', duration: -5 }).duration, 0);
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B', status: 'OUI' }).status, 'Oui');
});

t('dur : vide ou illisible = null, 0 conservé, négatif ramené à 0', () => {
  assert.strictEqual(lib.dur(''), null); assert.strictEqual(lib.dur('  '), null);
  assert.strictEqual(lib.dur(null), null); assert.strictEqual(lib.dur(undefined), null);
  assert.strictEqual(lib.dur('abc'), null);
  assert.strictEqual(lib.dur('0'), 0); assert.strictEqual(lib.dur(0), 0);
  assert.strictEqual(lib.dur('15'), 15); assert.strictEqual(lib.dur(-5), 0);
});
t('keyOf distingue null et 0 ; keyNoDur les rapproche', () => {
  const a = { date: '2026-12-01', worker: 'X', colleague: 'DU TEST Alice', tool: 'Teams', kind: 'k', duration: 0, status: 'Oui', follow: '', comment: 'C' };
  const b = Object.assign({}, a, { duration: null });
  assert.notStrictEqual(lib.keyOf(a), lib.keyOf(b));
  assert.strictEqual(lib.keyNoDur(a), lib.keyNoDur(b));
});
t('outils : toolsOf et normTools (ordre de la liste, doublons, « C++ » intact)', () => {
  assert.deepStrictEqual(lib.toolsOf('Mail pro + Teams / visio'), ['Mail pro', 'Teams / visio']);
  assert.deepStrictEqual(lib.toolsOf(''), []); assert.deepStrictEqual(lib.toolsOf(null), []);
  assert.deepStrictEqual(lib.toolsOf('C++'), ['C++']);
  assert.strictEqual(lib.normTools('Teams / visio + Mail pro'), 'Mail pro + Teams / visio');
  assert.strictEqual(lib.normTools('Zeta + Mail pro + zeta + Mail pro'), 'Mail pro + Zeta');
  assert.strictEqual(lib.normTools('Outlook'), 'Outlook');
  assert.strictEqual(lib.normTools('Intranet + Autre1 + Extranet'), 'Extranet + Intranet + Autre1');
});
t('outils : libellés connus insensibles à la casse, outils libres ordonnés', () => {
  assert.strictEqual(lib.normTools('teams / visio + MAIL PRO'), 'Mail pro + Teams / visio');
  assert.strictEqual(lib.normTools('Outil Y + Outil X'), lib.normTools('Outil X + Outil Y'));
  assert.strictEqual(lib.normTools('Outil Y + Outil X'), 'Outil X + Outil Y');
  assert.strictEqual(lib.normTools('zeta + Zeta'), 'zeta');
});
t('keyOf : même clé quel que soit l\'ordre ou la casse des outils (fiche déjà stockée comprise)', () => {
  const base = { date: '2026-12-01', worker: 'W', colleague: 'DU TEST A', kind: 'k', duration: 15, status: 'Oui', follow: '', comment: '' };
  const k = tool => lib.keyOf(Object.assign({}, base, { tool }));
  assert.strictEqual(k('Outil X + Outil Y'), k('Outil Y + Outil X'));
  assert.strictEqual(k('teams / visio + mail pro'), k('Mail pro + Teams / visio'));
  assert.notStrictEqual(k('Mail pro'), k('Mail pro + Teams / visio'));
});
t('cleanRec : outils normalisés', () => {
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B', tool: 'Teams / visio + Mail pro' }).tool, 'Mail pro + Teams / visio');
});
t('fileTag : nom du CoNum unique, « equipe » si plusieurs, rien si aucun', () => {
  assert.strictEqual(lib.fileTag(['DU TEST Alice-Martin', 'DU TEST Alice-Martin', '']), 'DU-TEST-Alice-Martin');
  assert.strictEqual(lib.fileTag(['A', 'B']), 'equipe');
  assert.strictEqual(lib.fileTag(['', null, undefined]), '');
  assert.strictEqual(lib.fileTag([]), '');
  assert.strictEqual(lib.fileTag(['Jean/Paul: "X"?']), 'JeanPaul-X');
});
t('hhmm : minutes en hh:mm, heures au-delà de 24, zéro', () => {
  assert.strictEqual(lib.hhmm(0), '00:00'); assert.strictEqual(lib.hhmm(5), '00:05');
  assert.strictEqual(lib.hhmm(59), '00:59'); assert.strictEqual(lib.hhmm(60), '01:00');
  assert.strictEqual(lib.hmn(1665), '27 h 45 mn'); assert.strictEqual(lib.hmn(5), '0 h 05 mn');
  assert.strictEqual(lib.hhmm(135), '02:15'); assert.strictEqual(lib.hhmm(600), '10:00');
  assert.strictEqual(lib.hhmm(7530), '125:30'); assert.strictEqual(lib.hhmm(null), '00:00'); assert.strictEqual(lib.hhmm(-5), '00:00');
});
t('cleanRec : null et 0 préservés', () => {
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B', duration: null }).duration, null);
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B', duration: 0 }).duration, 0);
  assert.strictEqual(lib.cleanRec({ id: 1, date: '2026-12-01', colleague: 'B' }).duration, null);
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
  await p.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length > 0);
  let r = await p.evaluate(() => ({ pwned: window.PWNED || null, rows: document.querySelectorAll('#rows tr.rec').length, imgs: document.querySelectorAll('#rows img').length }));
  assert.deepStrictEqual(r, { pwned: null, rows: 1, imgs: 0 }); assert.ok(/1 enregistrement\(s\) invalide/.test(msg), msg);
  n++; console.log('ok   navigateur : restauration JSON piégée bloquée, valide conservé');
  const csv = 'Date;Collègue;Commentaire\n02/12/2026;DU TEST Cyril;"<img src=x onerror=window.PWNED=4>"\n02/12/2026;DU TEST Cyril;"<img src=x onerror=window.PWNED=4>"\n';
  await p.setInputFiles('#csvFile', { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await p.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 2);
  r = await p.evaluate(() => ({ pwned: window.PWNED || null, imgs: document.querySelectorAll('#rows img').length, txt: document.querySelector('#rows').textContent.includes('<img src=x') }));
  assert.deepStrictEqual(r, { pwned: null, imgs: 0, txt: true }); assert.ok(/1 accompagnement\(s\) ajouté\(s\), 1 doublon/.test(msg), msg);
  n++; console.log('ok   navigateur : import CSV, HTML affiché comme texte, doublon ignoré');
  // Option B (AG-001) : null/0, rapprochement ambigu, stats, aller-retour
  const p2 = await b.newPage(); const dialogs = []; let answer = true; const answers = [];
  p2.on('dialog', async d => { dialogs.push([d.type(), d.message()]); if (d.type() === 'confirm' && !(answers.length ? answers.shift() : answer)) await d.dismiss(); else await d.accept(); });
  await p2.goto('file://' + path.resolve(file));
  const rec = (id, dur) => ({ id, date: '2026-12-01', colleague: 'DU TEST Dora', tool: 'Teams', kind: 'Prise en main', status: 'Oui', duration: dur });
  await p2.setInputFiles('#file', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([rec(1, 0), rec(2, null)])) });
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 2);
  let st = await p2.evaluate(() => ({ stats: document.querySelector('#stats').textContent, cells: [...document.querySelectorAll('#rows tr.rec')].map(tr => tr.children[7].textContent) }));
  assert.ok(/aucune durée renseignée/.test(st.stats) === false, st.stats); // une durée 0 est connue
  assert.deepStrictEqual(st.cells.sort(), ['00:00', '—']);
  assert.ok(/sans durée/.test(st.stats) && /1 sans durée/.test(st.stats), st.stats);
  n++; console.log('ok   navigateur : 0 et inconnue distingués (tableau « — », stats « 1 sans durée »)');
  // Export CSV puis réimport à l'identique : aucune fiche ajoutée, aucune question
  const dl = p2.waitForEvent('download'); await p2.click('#btnCsv'); const csvPath = await (await dl).path();
  const exported = fs.readFileSync(csvPath);
  dialogs.length = 0;
  await p2.setInputFiles('#csvFile', { name: 'e.csv', mimeType: 'text/csv', buffer: exported });
  await p2.waitForFunction(() => true); await p2.waitForTimeout(500);
  assert.strictEqual(await p2.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 2);
  assert.ok(!dialogs.some(d => d[0] === 'confirm'), JSON.stringify(dialogs)); assert.ok(/0 accompagnement\(s\) ajouté/.test(dialogs[dialogs.length - 1][1]), JSON.stringify(dialogs));
  n++; console.log('ok   navigateur : aller-retour CSV, réimport identique = 0 ajout, 0 question');
  // Rapprochement ambigu : 2e CSV dont la seule différence est vide/0 sur une fiche absente
  const mk = dur => 'Date;Collègue;Outil;Nature;Durée (min);Résolu\n01/12/2026;DU TEST Eric;Teams;Prise en main;' + dur + ';Oui\n';
  await p2.setInputFiles('#csvFile', { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from(mk('0')) });
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 3);
  dialogs.length = 0; answer = false; // Annuler = ignorer
  await p2.setInputFiles('#csvFile', { name: 'b.csv', mimeType: 'text/csv', buffer: Buffer.from(mk('')) });
  await p2.waitForTimeout(500);
  assert.strictEqual(await p2.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 3);
  assert.ok(dialogs.some(d => d[0] === 'confirm' && /durée/.test(d[1])), JSON.stringify(dialogs));
  assert.ok(/1 rapprochement\(s\) ambigu\(s\) : 0 ajouté\(s\), 1 ignoré/.test(dialogs[dialogs.length - 1][1]), JSON.stringify(dialogs));
  dialogs.length = 0; answer = true; // OK = ajouter
  await p2.setInputFiles('#csvFile', { name: 'b.csv', mimeType: 'text/csv', buffer: Buffer.from(mk('')) });
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 4);
  assert.ok(/1 rapprochement\(s\) ambigu\(s\) : 1 ajouté/.test(dialogs[dialogs.length - 1][1]), JSON.stringify(dialogs));
  n++; console.log('ok   navigateur : rapprochement vide/0 signalé, Annuler = ignoré, OK = ajouté');
  // Saisie réelle : durée laissée vide -> inconnue (« — »), pas 0
  await p2.fill('#colleague', 'DU TEST Fanny'); await p2.selectOption('#worker', { index: 1 }); await p2.check('#tools input[value="Teams / visio"]'); await p2.fill('#duration', ''); await p2.click('#btnSave');
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 5);
  assert.strictEqual(await p2.evaluate(() => [...document.querySelectorAll('#rows tr.rec')].find(tr => tr.textContent.includes('DU TEST Fanny')).children[7].textContent), '—');
  n++; console.log('ok   navigateur : saisie avec durée vide = inconnue');
  // Deux rapprochements dans un même CSV : une question par ligne, repère de ligne, choix indépendants
  const mk2 = dur => 'Date;Collègue;Outil;Nature;Durée (min);Résolu\n01/12/2026;DU TEST Gina;Teams;Prise en main;' + dur + ';Oui\n01/12/2026;DU TEST Hugo;Teams;Prise en main;' + dur + ';Oui\n';
  await p2.setInputFiles('#csvFile', { name: 'c.csv', mimeType: 'text/csv', buffer: Buffer.from(mk2('0')) });
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 7);
  dialogs.length = 0; answers.push(true, false);
  await p2.setInputFiles('#csvFile', { name: 'd.csv', mimeType: 'text/csv', buffer: Buffer.from(mk2('')) });
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 8);
  const conf = dialogs.filter(d => d[0] === 'confirm');
  assert.strictEqual(conf.length, 2, JSON.stringify(dialogs));
  assert.ok(/DU TEST Gina/.test(conf[0][1]) && /DU TEST Hugo/.test(conf[1][1]), JSON.stringify(conf));
  assert.ok(/2 rapprochement\(s\) ambigu\(s\) : 1 ajouté\(s\), 1 ignoré/.test(dialogs[dialogs.length - 1][1]), JSON.stringify(dialogs));
  assert.deepStrictEqual(await p2.evaluate(() => ['Gina', 'Hugo'].map(n => [...document.querySelectorAll('#rows tr.rec')].filter(tr => tr.textContent.includes('DU TEST ' + n)).length)), [2, 1]);
  n++; console.log('ok   navigateur : deux rapprochements = deux questions avec repère, un seul accepté');
  // La même ligne ambiguë deux fois dans un CSV : une seule question, un seul ajout
  const mk3 = dur => 'Date;Collègue;Outil;Nature;Durée (min);Résolu\n01/12/2026;DU TEST Ines;Teams;Prise en main;' + dur + ';Oui\n' + (dur === '' ? '01/12/2026;DU TEST Ines;Teams;Prise en main;;Oui\n' : '');
  await p2.setInputFiles('#csvFile', { name: 'e1.csv', mimeType: 'text/csv', buffer: Buffer.from(mk3('0')) });
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 9);
  dialogs.length = 0;
  await p2.setInputFiles('#csvFile', { name: 'e2.csv', mimeType: 'text/csv', buffer: Buffer.from(mk3('')) });
  await p2.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 10);
  assert.strictEqual(dialogs.filter(d => d[0] === 'confirm').length, 1, JSON.stringify(dialogs));
  assert.ok(/2 rapprochement\(s\) ambigu\(s\) : 1 ajouté\(s\), 1 ignoré/.test(dialogs[dialogs.length - 1][1]), JSON.stringify(dialogs));
  n++; console.log('ok   navigateur : ligne ambiguë répétée dans le CSV = une question, un ajout');
  // Import CSV : date impossible = ligne invalide, rien d'ajouté
  dialogs.length = 0;
  await p2.setInputFiles('#csvFile', { name: 'f.csv', mimeType: 'text/csv', buffer: Buffer.from('Date;Collègue\n31/02/2026;DU TEST Jade\n') });
  await p2.waitForTimeout(500);
  assert.strictEqual(await p2.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 10);
  assert.ok(/0 accompagnement\(s\) ajouté\(s\), 0 doublon\(s\) ignoré\(s\), 1 ligne\(s\) invalide/.test(dialogs[dialogs.length - 1][1]), JSON.stringify(dialogs));
  n++; console.log('ok   navigateur : import CSV, 31/02/2026 compté invalide');
  // Cartes de statistiques et barres (jeu fictif aux valeurs connues)
  const p4 = await b.newPage(); p4.on('dialog', d => d.accept()); await p4.goto('file://' + path.resolve(file));
  const f = (id, who, tool, status, dur) => ({ id, date: '2026-12-01', colleague: 'DU TEST ' + who, tool, kind: 'k', status, duration: dur });
  const jeu = [f(1, 'Alice', 'Outlook', 'Oui', 60), f(2, 'Bob', 'Outlook', 'Non', 30), f(3, 'Alice', 'Teams', 'En cours', null), f(4, 'Cora', 'Teams', 'Oui', 30), f(5, 'Dan', 'Teams', 'Oui', 15)];
  await p4.setInputFiles('#file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(jeu)) });
  await p4.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 5);
  const cards = await p4.evaluate(() => [...document.querySelectorAll('#stats .stat')].map(e => [e.querySelector('b').textContent, e.querySelector('span').textContent]));
  assert.deepStrictEqual(cards, [['5', 'accompagnements'], ['2 h 15 mn', 'temps passé (1 sans durée)'], ['60 %', 'résolus'], ['2', 'à suivre']]);
  const bars = await p4.evaluate(() => [...document.querySelectorAll('#bars .bar')].map(e => [e.querySelector('.n').textContent, e.querySelector('.b').style.width, e.lastElementChild.textContent]));
  assert.deepStrictEqual(bars, [['Teams', '300px', '3'], ['Outlook', '200px', '2']]);
  assert.deepStrictEqual(await p4.evaluate(() => [...document.querySelectorAll('#rows tr.rec')].map(tr => tr.children[7].textContent).sort()), ['00:15', '00:30', '00:30', '01:00', '—']);
  // détail repliable : fermé par défaut, un clic sur la ligne l'ouvre, la case ouvre tout
  const vis = () => p4.evaluate(() => [...document.querySelectorAll('#rows tr.det')].map(d => getComputedStyle(d).display !== 'none'));
  assert.deepStrictEqual(await vis(), [false, false, false, false, false]);
  await p4.click('#rows tr.rec:first-child td:nth-child(2)');
  assert.deepStrictEqual(await vis(), [true, false, false, false, false]);
  await p4.click('#tbl thead th:nth-child(5)'); assert.deepStrictEqual(await vis(), [true, true, true, true, true]);
  const dl4 = p4.waitForEvent('download'); await p4.click('#btnCsv');
  const csv4 = fs.readFileSync(await (await dl4).path(), 'utf8');
  assert.ok(/;"60";"Oui"/.test(csv4) && /;"15";"Oui"/.test(csv4) && !/01:00/.test(csv4), csv4.slice(0, 400));
  n++; console.log('ok   navigateur : cartes (5 / 2 h 15 mn / 60 % / 2) et barres (Teams 3, Outlook 2) recomptées');
  // Plusieurs outils (AG-003, option A) : vraie saisie, modification, filtre, barres, import
  const p5 = await b.newPage(); const d5 = []; p5.on('dialog', async d => { d5.push(d.message()); await d.accept(); });
  await p5.goto('file://' + path.resolve(file));
  await p5.fill('#colleague', 'DU TEST Kevin'); await p5.selectOption('#worker', { index: 1 });
  await p5.click('#btnSave');
  assert.ok(d5.some(m => /au moins un outil/.test(m)), JSON.stringify(d5));
  assert.strictEqual(await p5.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 0);
  await p5.check('#tools input[value="Teams / visio"]'); await p5.check('#tools input[value="Mail pro"]');
  await p5.check('#toolAutre'); await p5.fill('#toolOther', 'Logiciel métier');
  await p5.click('#btnSave');
  await p5.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 1);
  const toolCell = () => p5.evaluate(() => [...document.querySelectorAll('#rows tr.rec')][0].children[5].textContent);
  assert.strictEqual(await toolCell(), 'Mail pro + Teams / visio + Logiciel métier');
  n++; console.log('ok   navigateur : aucune case = refus ; trois outils enregistrés dans l\'ordre de la liste');
  await p5.click('#rows button.edit');
  const st5 = await p5.evaluate(() => ({ checked: [...document.querySelectorAll('#tools input:checked')].map(c => c.value), other: document.querySelector('#toolOther').value, otherShown: document.querySelector('#toolOtherBox').style.display }));
  assert.deepStrictEqual(st5, { checked: ['Mail pro', 'Teams / visio', 'Autre'], other: 'Logiciel métier', otherShown: '' });
  await p5.click('#btnSave'); await p5.waitForFunction(() => document.querySelector('#btnSave').textContent === 'Enregistrer');
  assert.strictEqual(await toolCell(), 'Mail pro + Teams / visio + Logiciel métier');
  assert.strictEqual(await p5.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 1);
  n++; console.log('ok   navigateur : modification restitue les cases, enregistrement inchangé');
  const opts = await p5.evaluate(() => [...document.querySelectorAll('#fTool option')].map(o => o.textContent));
  assert.deepStrictEqual(opts, ['Tous les outils', 'Logiciel métier', 'Mail pro', 'Teams / visio']);
  await p5.selectOption('#fTool', 'Teams / visio');
  assert.strictEqual(await p5.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 1);
  await p5.selectOption('#fTool', 'Logiciel métier');
  assert.strictEqual(await p5.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 1);
  await p5.selectOption('#fTool', 'Mail pro');
  await p5.selectOption('#fTool', '');
  const bars5 = await p5.evaluate(() => ({ b: [...document.querySelectorAll('#bars .bar')].map(e => [e.querySelector('.n').textContent, e.lastElementChild.textContent]), note: document.querySelector('#bars p') && document.querySelector('#bars p').textContent, cards: document.querySelector('#stats .stat b').textContent }));
  assert.strictEqual(bars5.cards, '1'); assert.strictEqual(bars5.b.length, 3); assert.ok(bars5.b.every(x => x[1] === '1'), JSON.stringify(bars5)); assert.ok(/plusieurs outils/.test(bars5.note), JSON.stringify(bars5));
  n++; console.log('ok   navigateur : filtre par outil individuel, 1 fiche = 3 barres de 1 avec la note');
  const csvm = 'Date;Intervenant;Collègue;Outil;Nature;Durée (min);Résolu\n' + (await p5.evaluate(() => { const r = JSON.parse(localStorage.getItem('accompagnements_v1'))[0]; return [r.date.split('-').reverse().join('/'), r.worker, r.colleague, 'Teams / visio + Mail pro + Logiciel métier', r.kind, r.duration, r.status].join(';'); })) + '\n';
  d5.length = 0;
  await p5.setInputFiles('#csvFile', { name: 'm.csv', mimeType: 'text/csv', buffer: Buffer.from(csvm) });
  await p5.waitForTimeout(500);
  assert.strictEqual(await p5.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 1);
  assert.ok(/0 accompagnement\(s\) ajouté\(s\), 1 doublon/.test(d5[d5.length - 1]), JSON.stringify(d5));
  n++; console.log('ok   navigateur : import CSV d\'un autre ordre d\'outils = doublon reconnu');
  const csvm2 = csvm.replace('Teams / visio + Mail pro + Logiciel métier', 'LOGICIEL MÉTIER + teams / visio + mail pro');
  d5.length = 0;
  await p5.setInputFiles('#csvFile', { name: 'm2.csv', mimeType: 'text/csv', buffer: Buffer.from(csvm2) });
  await p5.waitForTimeout(500);
  assert.strictEqual(await p5.evaluate(() => document.querySelectorAll('#rows tr.rec').length), 1);
  assert.ok(/0 accompagnement\(s\) ajouté\(s\), 1 doublon/.test(d5[d5.length - 1]), JSON.stringify(d5));
  n++; console.log('ok   navigateur : import CSV avec casse et ordre différents = doublon reconnu');
  // Saisie : « Autre » reprenant un outil connu est normalisé ; passer d'une modification à l'autre ne garde pas les anciennes cases
  const p6 = await b.newPage(); p6.on('dialog', d => d.accept()); await p6.goto('file://' + path.resolve(file));
  const saisir = async (who, boxes, autre) => {
    await p6.fill('#colleague', 'DU TEST ' + who); await p6.selectOption('#worker', { index: 1 });
    for (const x of boxes) await p6.check('#tools input[value="' + x + '"]');
    if (autre) { await p6.check('#toolAutre'); await p6.fill('#toolOther', autre); }
    await p6.click('#btnSave'); await p6.waitForTimeout(150);
  };
  await saisir('Lola', ['Teams / visio'], 'Zeta + Mail pro + Zeta');
  await p6.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 1);
  assert.strictEqual(await p6.evaluate(() => document.querySelectorAll('#rows tr.rec')[0].children[5].textContent), 'Mail pro + Teams / visio + Zeta');
  await p6.evaluate(() => document.querySelector('#colleague').value = '');
  await saisir('Marc', ['Mail pro'], '');
  await p6.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 2);
  const edit = async who => p6.evaluate(w => [...document.querySelectorAll('#rows tr.rec')].find(tr => tr.textContent.includes(w)).querySelector('button.edit').click(), 'DU TEST ' + who);
  await edit('Marc');
  await edit('Lola');
  assert.deepStrictEqual(await p6.evaluate(() => [...document.querySelectorAll('#tools input:checked')].map(c => c.value)), ['Mail pro', 'Teams / visio', 'Autre']);
  await edit('Marc');
  assert.deepStrictEqual(await p6.evaluate(() => ({ c: [...document.querySelectorAll('#tools input:checked')].map(c => c.value), box: document.querySelector('#toolOtherBox').style.display })), { c: ['Mail pro'], box: 'none' });
  n++; console.log('ok   navigateur : « Autre » normalisé ; cases remises à zéro d\'une modification à l\'autre');
  // Case « Poste de travail / mots de passe » retirée ; une ancienne fiche garde sa valeur (via « Autre »)
  const p7 = await b.newPage(); p7.on('dialog', d => d.accept()); await p7.goto('file://' + path.resolve(file));
  assert.deepStrictEqual(await p7.evaluate(() => [...document.querySelectorAll('#tools input')].map(c => c.value)), ['Mail pro', 'Extranet', 'Vote électronique', 'Intranet', 'Teams / visio', 'Agenda / calendrier', 'Entretiens professionnels', 'Session Windows', 'Autre']);
  await p7.setInputFiles('#file', { name: 'o.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([rec(9, 15)].map(r => Object.assign(r, { tool: 'Poste de travail / mots de passe' })))) });
  await p7.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 1);
  await p7.click('#rows button.edit');
  assert.deepStrictEqual(await p7.evaluate(() => ({ c: [...document.querySelectorAll('#tools input:checked')].map(c => c.value), o: document.querySelector('#toolOther').value })), { c: ['Autre'], o: 'Poste de travail / mots de passe' });
  await p7.selectOption('#worker', { index: 1 });
  await p7.click('#btnSave'); await p7.waitForFunction(() => document.querySelector('#btnSave').textContent === 'Enregistrer');
  assert.strictEqual(await p7.evaluate(() => document.querySelectorAll('#rows tr.rec')[0].children[5].textContent), 'Poste de travail / mots de passe');
  n++; console.log('ok   navigateur : case retirée ; ancienne fiche conservée et réenregistrée à l\'identique');
  // Après enregistrement : tout se vide sauf la date et l'intervenant
  const p8 = await b.newPage(); p8.on('dialog', d => d.accept()); await p8.goto('file://' + path.resolve(file));
  await p8.fill('#date', '2026-11-15'); await p8.selectOption('#worker', { index: 2 });
  for (const [id, v] of [['colleague', 'DU TEST Nina'], ['role', 'ATTEE'], ['service', 'S'], ['site', 'Site'], ['phone', '0000'], ['email', 'a@b.c'], ['follow', 'x'], ['comment', 'y']]) await p8.fill('#' + id, v);
  await p8.check('#tools input[value="Intranet"]'); await p8.fill('#duration', '30');
  await p8.click('#btnSave'); await p8.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 1);
  const vide = await p8.evaluate(() => ({ date: document.querySelector('#date').value, worker: document.querySelector('#worker').selectedIndex, rest: ['colleague', 'role', 'service', 'site', 'phone', 'email', 'follow', 'comment'].map(i => document.querySelector('#' + i).value), tools: document.querySelectorAll('#tools input:checked').length }));
  assert.deepStrictEqual(vide, { date: '2026-11-15', worker: 2, rest: ['', '', '', '', '', '', '', ''], tools: 0 });
  n++; console.log('ok   navigateur : après enregistrement, formulaire vidé sauf date et intervenant');
  const nomCoNum = await p8.evaluate(() => document.querySelector('#worker').selectedOptions[0].textContent.trim());
  const dl8 = p8.waitForEvent('download'); await p8.click('#btnCsv');
  assert.strictEqual((await dl8).suggestedFilename(), 'accompagnements_' + nomCoNum.replace(/\s+/g, '-') + '_' + (await p8.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })) + '.csv');
  const dj8 = p8.waitForEvent('download'); await p8.click('#btnJson');
  assert.strictEqual((await dj8).suggestedFilename(), 'sauvegarde_accompagnements_' + nomCoNum.replace(/\s+/g, '-') + '_' + (await p8.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })) + '.json');
  n++; console.log('ok   navigateur : le nom des fichiers CSV et JSON contient le nom du CoNum');
  // Statut « En partie » : conservé à la restauration et à l'import, compté « à suivre », pas « résolu »
  const p9 = await b.newPage(); p9.on('dialog', d => d.accept()); await p9.goto('file://' + path.resolve(file));
  assert.deepStrictEqual(await p9.evaluate(() => [...document.querySelectorAll('#status option')].map(o => o.textContent)), ['Oui', 'En partie', 'En cours', 'Non']);
  await p9.setInputFiles('#file', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([rec(1, 10), Object.assign(rec(2, 10), { colleague: 'DU TEST Eva', status: 'En partie' })])) });
  await p9.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 2);
  await p9.setInputFiles('#csvFile', { name: 'p.csv', mimeType: 'text/csv', buffer: Buffer.from('Date;Collègue;Résolu\n02/12/2026;DU TEST Fab;en partie\n') });
  await p9.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 3);
  const sp = await p9.evaluate(() => ({ tags: [...document.querySelectorAll('#rows .tag')].map(e => [e.textContent, e.className]).sort(), cards: [...document.querySelectorAll('#stats .stat b')].map(e => e.textContent) }));
  assert.deepStrictEqual(sp.tags, [['En partie', 'tag Enpartie'], ['En partie', 'tag Enpartie'], ['Oui', 'tag Oui']]);
  assert.deepStrictEqual([sp.cards[2], sp.cards[3]], ['33 %', '2']);
  n++; console.log('ok   navigateur : « En partie » conservé (restauration, import), 1 résolu sur 3, 2 à suivre');
  // Toutes les durées inconnues
  const p3 = await b.newPage(); p3.on('dialog', d => d.accept()); await p3.goto('file://' + path.resolve(file));
  await p3.setInputFiles('#file', { name: 'u.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([rec(5, null)])) });
  await p3.waitForFunction(() => document.querySelectorAll('#rows tr.rec').length === 1);
  const st3 = await p3.evaluate(() => document.querySelector('#stats').textContent);
  assert.ok(/aucune durée renseignée \(1/.test(st3) && !/0 h/.test(st3), st3);
  n++; console.log('ok   navigateur : aucune durée connue -> « aucune durée renseignée », pas « 0 h »');
  // tri et statistiques par site (données fictives)
  const p10 = await b.newPage(); await p10.goto('file://' + path.resolve(file));
  const g = (id, site, d, m) => ({ id, date: d, worker: 'DU TEST Alice', colleague: 'DU TEST Agent ' + id, tool: 'Mail pro', kind: 'x', duration: m, status: 'Oui', follow: '', comment: '', site, service: '', role: '', phone: '', email: '' });
  await p10.evaluate(j => localStorage.setItem('accompagnements_v1', j), JSON.stringify([g(1, 'Collège Zeta', '2026-12-01', 30), g(2, 'Collège Alpha', '2026-12-02', 60), g(3, 'Collège Zeta', '2026-12-03', 30), g(4, '', '2026-12-04', null)]));
  await p10.reload();
  const sites = () => p10.evaluate(() => [...document.querySelectorAll('#rows tr.rec')].map(tr => tr.children[4].textContent));
  assert.deepStrictEqual(await p10.evaluate(() => [...document.querySelectorAll('#barsSite .bar')].map(e => e.textContent)), ['Collège Zeta2 · 1 h 00 mn', 'Collège Alpha1 · 1 h 00 mn', '(non renseigné)1 · 0 h 00 mn']);
  await p10.selectOption('#sortBy', 'site');
  assert.deepStrictEqual(await sites(), ['Collège Alpha', 'Collège Zeta', 'Collège Zeta', '']);
  await p10.selectOption('#fSite', 'Collège Zeta');
  assert.deepStrictEqual(await sites(), ['Collège Zeta', 'Collège Zeta']);
  assert.deepStrictEqual(await p10.evaluate(() => [document.querySelector('#stats .stat b').textContent, document.querySelector('#bars .bar:last-child').textContent, document.querySelectorAll('#barsSite .bar').length]), ['2', 'Mail pro2', 3]);
  n++; console.log('ok   navigateur : tri par site, filtre par site, statistiques par site');
  await b.close(); done();
})().catch(e => { console.error('ECHEC', e.message); process.exit(1); });
function done() { console.log(n + ' tests passés (' + path.basename(file) + ')'); }
