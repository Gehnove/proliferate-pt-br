// O balão da carta na mesa (mouse em cima) e o painel de detalhes (botão direito), em português no próprio lugar. GPL-3.0-or-later.
// O texto do jogo pode ser diferente do impresso (habilidades ganhas ou perdidas): por isso a troca é linha a linha, e só
// vira a frase oficial a linha que é igual à da carta. As outras vão para o tradutor do navegador ou ficam em inglês.
import { cardOf, todas, autoText } from './ptbr.js';

let rich = null, tipos = null;
import('../table/util.js').then(m => { rich = m.richText; all(); }).catch(() => {});
fetch(new URL('tipos.json', import.meta.url)).then(r => r.json()).then(j => { tipos = j; all(); }).catch(() => {});
const css = document.createElement('style');
css.textContent = `.ptb-en { font-size: 12px; opacity: .62; } .ptb-nota { margin-top: 6px; font-size: 11.5px; color: #e6c36a; } .tw-ins-text .ptb-x { opacity: .75; font-style: italic; }`;
document.head.append(css);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const only = t => t.replace(/\{[^}]*\}/g, '').replace(/[^a-z0-9]/g, '');
/** A mesma conta de gerar-cartas.py: a linha sem símbolos, pontuação e texto de lembrete. */
function H(line, name) {
  for (const x of [name, name.split(', ')[0]]) if (x.length > 2) line = line.split(x).join('this card');
  const t = line.toLowerCase().replace(/\bthis (spell|creature|land|artifact|enchantment|permanent|card|vehicle|aura|equipment|saga|planeswalker|token)\b/g, 'qq'), k = only(t.replace(/\([^)]*\)/g, '')) || only(t);
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619) >>> 0;
  return h.toString(16).padStart(8, '0');
}

/** Uma regra solta ("Hedron Crab: Whenever…", os modos de uma mágica) na tradução da própria carta, ou null. */
let gerais = null;
const nbsp = s => s.replace(/\s+/g, ' ').trim();
export function regra(name, en) {
  const c = cardOf(name);
  if (!c?.[5]) return null;
  const keys = c[5].split(' '), pt = c[3].split('\n').filter(Boolean);
  if (keys.length !== pt.length) return null;
  const p = pt[keys.indexOf(H(en, name))];
  return p && p[0] !== '\u0001' ? p.replace(/^• /, '') : null;
}
/** A mesma frase em qualquer carta (só frases sem o nome da carta). O índice é montado na primeira vez que precisa. */
export function frase(en) {
  const all = todas();
  if (!all) return null;
  if (!gerais) {
    gerais = new Map();
    for (const n in all) {
      const c = all[n], pt = c[3].split('\n').filter(Boolean), keys = c[5].split(' '), eu = c[0] || n;
      if (keys.length === pt.length) keys.forEach((k, i) => { if (pt[i][0] !== '\u0001' && !gerais.has(k) && !pt[i].includes(eu) && !pt[i].includes(eu.split(',')[0])) gerais.set(k, pt[i].replace(/^• /, '')); });
    }
  }
  return gerais.get(H(nbsp(en), '\u0000\u0000\u0000')) || null;
}

function typePt(en) {
  if (!tipos) return null;
  const flat = en.replace(/\s*[\u2014\u2013-]\s+/g, ' ').replace(/\s+/g, ' ').trim();
  if (tipos.linhas[flat]) return tipos.linhas[flat];
  const ws = flat.split(' '), main = ws.filter(w => tipos.tipos[w]), sup = { Legendary: 'Lendári', Basic: 'Básic', Snow: 'da Neve', World: 'Global' };
  if (!main.length) return null;
  const a = main.includes('Creature') ? ['Criatura', ...main.filter(w => w !== 'Creature').map(w => tipos.tipos[w])] : main.map(w => tipos.tipos[w]);
  const fem = /^(Criatura|Mágica|Batalha|Afinidade)/.test(a[0]);
  for (const w of ws) if (sup[w]) a.push(/i$|ic$/.test(sup[w]) ? sup[w] + (fem ? 'a' : 'o') : sup[w]);
  const sub = ws.filter(w => !tipos.tipos[w] && !sup[w]).map(w => tipos.sub[w] || w);
  return a.join(' ') + (sub.length ? ' — ' + sub.join(' ') : '');
}

/** As linhas em inglês como o app as escreveu; {..} no lugar dos símbolos, quando dá para saber qual é. */
function linesOf(e) {
  const out = [''];
  for (const n of e.childNodes) {
    if (n.nodeName === 'BR') out.push('');
    else if (n.nodeType === 3) out[out.length - 1] += n.data;
    else out[out.length - 1] += '\u0002' + n.outerHTML + '\u0002';
  }
  return out;
}
const plain = l => l.replace(/\u0002[^\u0002]*\u0002/g, '');
const html = t => rich ? rich(t) : esc(t);

const FIXED = { 'No rules text.': 'Sem texto de regras.', 'Rules text loading…': 'Carregando o texto…', 'Lost its printed abilities.': 'Perdeu as habilidades impressas.', 'No abilities: it lost its printed ones.': 'Sem habilidades: perdeu as impressas.' };

function text(e, name) {
  // o inglês original fica guardado no elemento: a tradução automática chega depois e refaz as linhas
  const raw = e._ptb ||= { lines: linesOf(e) };
  const one = plain(raw.lines.join(' ')).trim();
  if (FIXED[one]) { if (e.textContent !== FIXED[one]) e.textContent = FIXED[one]; return {}; }
  const c = cardOf(name), en = raw.lines.filter(l => l.trim());
  const keys = c?.[5] ? c[5].split(' ') : [], pt = c ? c[3].split('\n').filter(Boolean) : [], mine = en.map(l => H(plain(l), name));
  let auto = 0, left = 0, body;
  if (pt.length && pt.length !== keys.length && keys.join() === mine.join()) body = pt.map(html);
  else body = en.map((l, i) => {
    const at = pt.length === keys.length ? keys.indexOf(mine[i]) : -1, p = at < 0 ? null : pt[at];
    if (p && p[0] !== '\u0001') return html(p);
    const k = p ? null : keywords(l); if (k) return html(k);
    const src = p ? p.slice(1) : withSyms(l), t = src && autoText(src, name);
    if (t) { auto++; return html(t); }
    left++;
    return `<span class="ptb-x">${l.replace(/\u0002/g, '')}</span>`;
  });
  const next = body.join('<br>');
  if (raw.now !== next) { raw.now = next; e.innerHTML = next; }
  return { auto, left };
}
/** "Flying, vigilance": cada habilidade pela lista, ou null. */
function keywords(l) {
  if (!tipos || l.includes('\u0002')) return null;
  const v = l.trim().split(/[,;] /).map(x => tipos.hab[x.toLowerCase()]);
  return v.every(Boolean) ? v.map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x).join(', ') : null;
}
/** A linha com {T}, {2}… escritos; null se algum símbolo não tiver nome (aí não dá para traduzir com segurança). */
function withSyms(l) {
  let ok = true;
  const s = l.replace(/\u0002([^\u0002]*)\u0002/g, (_, h) => {
    const d = document.createElement('template'); d.innerHTML = h;
    const e = d.content.firstElementChild, m = SYM(e);
    if (!m) ok = false;
    return m || '';
  });
  return ok ? s : null;
}
const known = new Map();
function SYM(e) {
  if (!rich) return null;
  if (!known.size) for (const s of ['T', 'Q', 'E', 'S', 'X', 'Y', 'Z', 'W', 'U', 'B', 'R', 'G', 'C', 'P', 'TK', ...Array.from({ length: 21 }, (_, i) => String(i)),
    ...['W', 'U', 'B', 'R', 'G', 'C'].flatMap(a => [...['W', 'U', 'B', 'R', 'G', 'P'].filter(b => b !== a).map(b => `${a}/${b}`), `2/${a}`])]) {
    const d = document.createElement('template'); d.innerHTML = rich(`{${s}}`);
    if (d.content.firstElementChild && !known.has(d.content.firstElementChild.outerHTML)) known.set(d.content.firstElementChild.outerHTML, `{${s}}`);
  }
  return known.get(e?.outerHTML) || null;
}

function balloon(box) {
  if (box.hidden) return;
  const head = box.querySelector('.tw-ins-head b');
  if (!head) return;
  const name = head._ptb ||= head.textContent, c = cardOf(name), type = box.querySelector('.tw-ins-type');
  if (c?.[0] && c[0] !== head.textContent) head.textContent = c[0];
  if (type) {
    const en = type._ptb ||= type.textContent, t = typePt(en), want = (t || en) + (c?.[0] ? ` · ${name}` : '');
    if (type.textContent !== want) type.innerHTML = `${esc(t || en)}${c?.[0] ? ` <span class="ptb-en">· ${esc(name)}</span>` : ''}`;
  }
  let auto = 0, left = 0;
  for (const e of box.querySelectorAll('.tw-ins-text')) {
    const other = e.closest('.tw-ins-other')?.querySelector('b');
    const r = text(e, other ? (other._ptb ||= other.textContent) : name);
    auto += r.auto || 0; left += r.left || 0;
    if (other) { const o = cardOf(other._ptb); if (o?.[0] && other.textContent !== o[0]) other.textContent = o[0]; }
  }
  let note = box.querySelector('.ptb-nota');
  const say = auto ? 'Tradução automática: na dúvida, vale o inglês.' : '';
  if (say && !note) { note = Object.assign(document.createElement('div'), { className: 'ptb-nota' }); [...box.querySelectorAll('.tw-ins-text')].find(e => !e.closest('.tw-ins-other'))?.after(note); }
  if (note && note.textContent !== say) { if (say) note.textContent = say; else note.remove(); }
}
function all() { document.querySelectorAll('.tw-preview, .tw-pin').forEach(balloon); }

// logo depois que o app escreve o balão e antes de ele aparecer na tela
const seer = new MutationObserver(ms => {
  const boxes = new Set();
  for (const m of ms) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement, b = e?.closest('.tw-preview, .tw-pin'); if (b) boxes.add(b); }
  boxes.forEach(b => { try { balloon(b); } catch (e) { console.warn('ptbr:', e); } });
  seer.takeRecords();      // o que nós mesmos escrevemos não chama esta função de novo (senão a página pode travar)
});
seer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('ptbr-auto', all);
