// Controllo da lanciare prima di ogni pubblicazione:  node test-dati.mjs
import assert from 'node:assert/strict';
import { parseLocal, planImport } from './dati.js';

const old = JSON.stringify({ tx: [{ id: 'a', amount: 10, futuro: 1 }], rec: [], settings: { budgets: { Casa: 500 } }, altro: true });
const r = parseLocal(old);
assert.ok(r.ok);
assert.equal(r.data.tx[0].futuro, 1);
assert.equal(r.data.altro, true);
assert.equal(r.data.settings.budgets.Casa, 500);
assert.deepEqual(r.data.debt, []);
assert.equal(parseLocal('{rotto').ok, false);
assert.equal(parseLocal('{"tx":{}}').ok, false);

const p = planImport(r.data, { tx: [{ id: 'a', amount: 99 }, { id: 'b', amount: 5 }], settings: { budgets: { Casa: 1, Svago: 50 } } });
assert.equal(p.skipped, 1);
assert.deepEqual(p.add.map(x => x.id), ['b']);
assert.deepEqual(p.settings.budgets, { Casa: 500, Svago: 50 });
assert.throws(() => planImport(r.data, { ciao: 1 }));
console.log('Dati: tutto a posto');
