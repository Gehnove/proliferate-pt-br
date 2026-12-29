// Troca a imagem em inglês pela impressão em português, quando ela existe no Scryfall. GPL-3.0-or-later.
// Só muda o que aparece na tela; o jogo continua usando os endereços e textos em inglês.
// As perguntas passam pela fila do próprio app (common/scryqueue.js), que respeita os limites do Scryfall.
import { ask } from '../common/scryqueue.js';

const KEY = 'ptbr.img.v1', DAYS = 30, day = () => Math.floor(Date.now() / 864e5);
const known = new Map();      // id da imagem em inglês -> [endereço da frente, do verso] | dia em que não havia
const ready = new Set(), broken = new Set();
try { for (const [k, v] of JSON.parse(localStorage.getItem(KEY) || '[]')) if (Array.isArray(v) || day() - v < DAYS) known.set(k, v); } catch { /* vazio */ }
let saving = 0;
const save = () => { clearTimeout(saving); saving = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify([...known].slice(-6000))); } catch { /* cheio */ } }, 1500); };

const RE = /^https:\/\/cards\.scryfall\.io\/(small|normal|large)\/(front|back)\/.\/.\/([0-9a-f-]{36})\.jpg/;
const HAS = new Set(['lowres', 'highres_scan']);       // "missing" e "placeholder" não são a carta de verdade
const picsOf = j => j.image_uris ? [j.image_uris.normal] : (j.card_faces || []).map(f => f.image_uris?.normal).filter(Boolean);

const want = new Set(), asked = new Set();
let timer = 0, busy = false;
async function run() {
  timer = 0;
  if (busy || !want.size) return;
  busy = true;
  const ids = [...want].slice(-75); ids.forEach(i => want.delete(i));
  try {
    const r = await ask({ path: '/cards/collection', body: { identifiers: ids.map(id => ({ id })) }, prio: () => 0 });
    const cards = r.json?.data;
    if (!cards) throw 0;
    const groups = new Map();    // oracle_id -> impressões pedidas
    for (const c of cards) {
      const o = c.oracle_id || c.card_faces?.[0]?.oracle_id;
      if (!o || c.lang === 'pt' || /token|emblem|art_series/.test(c.layout)) { known.set(c.id, day()); continue; }
      groups.set(o, [...(groups.get(o) || []), c]);
    }
    const all = [...groups.keys()];
    const search = async list => (await ask({ path: `/cards/search?unique=prints&order=released&dir=desc&q=${encodeURIComponent(`lang:pt (${list.map(o => 'oracleid:' + o).join(' or ')})`)}`, prio: () => 0 }));
    const settle = (o, prints) => {
      const ok = prints.filter(p => HAS.has(p.image_status) && picsOf(p).length);
      for (const c of groups.get(o)) {
        const art = c.illustration_id || c.card_faces?.[0]?.illustration_id, artOf = p => p.illustration_id || p.card_faces?.[0]?.illustration_id;
        const score = p => (p.set === c.set && p.collector_number === c.collector_number ? 8 : 0) + (art && artOf(p) === art ? 4 : 0) + (p.image_status === 'highres_scan' ? 2 : 0);
        const best = ok.reduce((a, b) => !a || score(b) > score(a) ? b : a, null);
        known.set(c.id, best ? picsOf(best) : day());
      }
    };
    for (let i = 0; i < all.length; i += 15) {
      const part = all.slice(i, i + 15), s = await search(part);
      if (s.transient) { part.forEach(o => groups.get(o).forEach(c => asked.delete(c.id))); continue; }
      const by = new Map();
      for (const p of s.json?.data || []) { const o = p.oracle_id || p.card_faces?.[0]?.oracle_id; by.set(o, [...(by.get(o) || []), p]); }
      for (const o of part) {
        if (!by.has(o) && s.json?.has_more) { const one = await search([o]); if (one.transient) { groups.get(o).forEach(c => asked.delete(c.id)); continue; } settle(o, one.json?.data || []); }
        else settle(o, by.get(o) || []);
      }
      scan();
    }
  } catch { ids.forEach(i => asked.delete(i)); }
  busy = false; save(); scan();
  if (want.size) timer = setTimeout(run, 50);
}

function load(url) {
  if (ready.has(url) || broken.has(url)) return Promise.resolve(ready.has(url));
  return new Promise(done => { const i = new Image(); i.onload = () => { ready.add(url); done(true); }; i.onerror = () => { broken.add(url); done(false); }; i.src = url; });
}
/** O endereço em português desta imagem, ou null. */
function ptOf(src) {
  const m = RE.exec(src), v = m && known.get(m[3]);
  if (!Array.isArray(v)) return null;
  const u = v[m[2] === 'back' ? 1 : 0];
  return u ? u.replace('/normal/', `/${m[1]}/`) : null;
}
const ours = new Set();
function look(img) {
  const src = img.getAttribute('src') || '';
  if (ours.has(src)) { if (img.dataset.ptbr == null) img.dataset.ptbr = ''; return; }
  if (img.dataset.ptbr != null) delete img.dataset.ptbr;
  const m = RE.exec(src);
  if (!m || img.closest('.pr-dlg')) return;            // na janela de escolher a arte, cada versão fica como é
  const u = ptOf(src);
  if (!u) { if (!known.has(m[3]) && !asked.has(m[3])) { asked.add(m[3]); want.add(m[3]); if (!timer && !busy) timer = setTimeout(run, 150); } return; }
  if (u === src || broken.has(u)) return;
  const put = () => { ours.add(u); img.dataset.ptbr = ''; img.src = u; };
  if (ready.has(u)) put(); else load(u).then(ok => { if (ok && img.getAttribute('src') === src) put(); });
}
const scan = () => document.querySelectorAll('img').forEach(look);
new MutationObserver(ms => {
  for (const m of ms) {
    if (m.type === 'attributes') { if (m.target.tagName === 'IMG') look(m.target); continue; }
    for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.tagName === 'IMG') look(n); else n.querySelectorAll('img').forEach(look); }
  }
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
scan();
