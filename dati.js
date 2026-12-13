/* ========== protezione dei dati ==========
   Tutto ciò che legge, converte o unisce i dati degli utenti passa da qui.
   Regole per ogni aggiornamento futuro: vedi DATI.md. */

export const SCHEMA = 1;
export const LOCAL_KEY = 'cassa:data';
export const BACKUP_KEY = 'cassa:data:backup';
const COLS = ['tx', 'rec', 'debt'];

const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

/* Conversioni di formato, una per versione. Si possono solo AGGIUNGERE campi,
   mai togliere o rinominare. Esempio futuro:  2: d => ({ ...d, goals: d.goals || [] }) */
const MIGRATIONS = {};

export const emptyData = () => ({ schema: SCHEMA, tx: [], rec: [], debt: [], settings: { budgets: {} } });

/* Legge i dati salvati sul dispositivo. Se qualcosa non torna, ok:false:
   in quel caso l'app NON deve scrivere, così l'originale resta intatto. */
export function parseLocal(raw) {
  if (raw == null || raw === '') return { ok: true, data: emptyData(), from: SCHEMA };
  let d;
  try { d = JSON.parse(raw); } catch { return { ok: false }; }
  if (!isObj(d) || COLS.some(c => d[c] != null && !Array.isArray(d[c]))) return { ok: false };
  const from = +d.schema || 1;
  for (let v = from + 1; v <= SCHEMA; v++) if (MIGRATIONS[v]) d = MIGRATIONS[v](d);
  // i campi sconosciuti (scritti da una versione più nuova) vengono conservati
  const data = { ...d, schema: Math.max(from, SCHEMA), tx: d.tx || [], rec: d.rec || [], debt: d.debt || [] };
  data.settings = { ...(d.settings || {}), budgets: { ...(d.settings?.budgets || {}) } };
  return { ok: true, data, from };
}

/* Ripristino da backup: aggiunge solo ciò che manca, non sovrascrive mai. */
export function planImport(current, file) {
  if (!isObj(file) || !COLS.some(c => Array.isArray(file[c]))) throw new Error('File di backup non valido');
  const add = [];
  let skipped = 0;
  for (const col of COLS) {
    const seen = new Set((current[col] || []).map(x => x.id));
    for (const it of (Array.isArray(file[col]) ? file[col] : [])) {
      if (!isObj(it)) continue;
      const { id, ...obj } = it;
      if (id && seen.has(id)) { skipped++; continue; }
      if (id) seen.add(id);
      add.push({ col, id: id || undefined, obj });
    }
  }
  // impostazioni: quelle già presenti hanno la precedenza
  let settings = null;
  if (isObj(file.settings)) {
    const cur = current.settings || {}, patch = {};
    for (const [k, v] of Object.entries(file.settings)) if (k !== 'budgets' && !(k in cur)) patch[k] = v;
    const budgets = { ...(file.settings.budgets || {}), ...(cur.budgets || {}) };
    if (Object.keys(budgets).length > Object.keys(cur.budgets || {}).length) patch.budgets = budgets;
    if (Object.keys(patch).length) settings = patch;
  }
  return { add, skipped, settings };
}
