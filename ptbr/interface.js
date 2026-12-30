// Interface em português: troca o texto só na tela, depois que o app o escreve. GPL-3.0-or-later.
import { autoText, cardOf } from './ptbr.js';
import { regra, frase } from './balao.js';

const SKIP = '#ptbr, #fixtures, script, style, textarea, [contenteditable], .tw-ins-text, .tw-ins-head, .tw-ins-type, .tw-ins-credit, .tw-frame, .dtile-name, .card-name, [data-card], .pr-dlg .pr-c, [class*="chat"], [class*="says"]';
const ATTRS = ['title', 'placeholder', 'aria-label', 'data-tip', 'data-why'];
// textos que o app escreve pelo CSS
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.tw-opp.tw-defender::before, .tw-opp.tw-defender:not(:has(> .tw-aim-b))::before { content: "Atacando aqui" !important; }
.tw-stack.tw-empty h4::after { content: "— vazia" !important; }
.tw-table.tw-paused .tw-actions .tw-prompt:not(.tw-idle) .tw-why::before { content: "Pausado \\00b7  " !important; }
.tw-vshared .tw-life::after { content: "dividida" !important; }
.tw-opp-cmd.tw-cmd-two::before, .tw-me-cmd.tw-cmd-two::before { content: "Comandantes" !important; }
.tw-opp-cmd:not(.tw-cmd-two):not(.tw-cmd-zone)::before, .tw-me-cmd:not(.tw-cmd-two):not(.tw-cmd-zone)::before { content: "Comandante" !important; }
.tw-opp-cmd.tw-cmd-zone::before, .tw-me-cmd.tw-cmd-zone::before { content: "Zona de comando" !important; }
.col.drop::after { content: "Solte aqui" !important; }` }));
const exact = new Map(), rules = [], cache = new Map();
const flat = s => s.replace(/\s+/g, ' ').trim();
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function learn(text) {
  for (const l of text.split(/\r?\n/)) {
    const i = l.indexOf('|');
    if (i < 1) continue;
    const en = l.slice(0, i), pt = l.slice(i + 1);
    if (!/[#*]/.test(en)) { exact.set(en, pt); continue; }
    const kinds = en.match(/[#*]/g);
    rules.push({ re: new RegExp('^' + en.split(/([#*])/).map(p => p === '#' ? '(\\d[\\d,.]*)' : p === '*' ? '(.+?)' : reEsc(p)).join('') + '$'), pt, kinds, head: /^[#*]/.test(en) ? '' : en.split(/[#*]/)[0], w: en.replace(/[#*]/g, '').length });
  }
  rules.sort((a, b) => b.w - a.w);                       // a regra mais específica primeiro
}
/** Uma regra com o nome da carta no meio ("When Temple of Malady enters, scry 1."): usa a linha da própria carta. */
function solta(t) {
  const fim = / ?(\[Attacker: (.+)\]|\(targeting (.+)\))$/.exec(t);
  if (fim) { const v = solta(t.slice(0, fim.index)) || frase(t.slice(0, fim.index)); return v && v + (fim[2] ? ` [Atacante: ${fim[2]}]` : ` (alvo: ${fim[3]})`); }
  const w = t.split(' ');
  for (let i = 0; i < w.length; i++) {
    if (!/^[A-Z]/.test(w[i])) continue;
    for (let j = Math.min(w.length, i + 8); j > i; j--) {
      const nome = w.slice(i, j).join(' ').replace(/('s)?[.,:;]?$/, '');
      if (nome.length > 2 && cardOf(nome)) { const v = regra(nome, t); if (v) return v; }
    }
  }
  return null;
}
function find(t, depth = 0) {
  const x = exact.get(t);
  if (x != null) return x;
  if (depth > 4 || t.length > 400) return null;
  for (const r of rules) {
    if (r.head && !t.startsWith(r.head)) continue;
    const m = r.re.exec(t);
    if (!m || r.kinds[0] === '*' && !r.head && !/^[\p{Lu}\d{+@("]/u.test(m[1])) continue;
    const v = m.slice(1).map((s, i) => r.kinds[i] === '#' ? s : find(s, depth + 1) ?? s);
    let n = 0;
    return r.pt.replace(/\$(\d)|[#*]/g, (_, d) => v[d ? d - 1 : n++] ?? '');
  }
  // texto de regra dentro de uma pergunta ou dica: "Hedron Crab: Whenever…", "Lightning Bolt - Select…"
  if (!depth && t.length > 12) {
    const m = /^(.{3,60}?)(: | - )(.+)$/.exec(t);
    if (m && cardOf(m[1])) { const v = regra(m[1], m[3]) || find(m[3], 3) || frase(m[3]); if (v) return m[1] + m[2] + v; }
    if (/[a-z]/.test(t) && t.includes(' ')) { const v = frase(t) || solta(t); if (v) return v; }
  }
  // várias frases conhecidas juntas
  const parts = depth ? [t] : t.split(/(?<=[.?!…]) (?=[A-Z0-9])/);
  if (parts.length > 1) { const l = parts.map(p => find(p, 4) ?? find(p.replace(/\.$/, ''), 4)); if (l.every(x => x != null)) return l.map((x, i) => /[.?!…]$/.test(x) ? x : x + '.').join(' '); }
  return null;
}
/** Texto em português, ou null. */
function tr(raw) {
  const t = flat(raw);
  if (!/[A-Za-z]{2}/.test(t)) return null;
  if (cache.has(t)) return cache.get(t);
  const v = find(t);
  if (v != null || cardOf('Island')) { if (cache.size > 6000) cache.clear(); cache.set(t, v); }   // sem a lista de cartas ainda, tenta de novo depois
  return v;
}
const keepSpace = (raw, pt) => raw.match(/^\s*/)[0] + pt + raw.match(/\s*$/)[0];

const mine = new WeakMap();        // nó -> o que nós escrevemos nele
// o app lê de volta estes textos da mesa: ficam em inglês
const READ = /^(Not now|Starting|Could not join|Nothing to play: turn passed)/;
// a barra das etapas é estreita: nomes curtos (o nome inteiro fica na dica do mouse)
const RAIL = { Untap: 'Desv.', Upkeep: 'Man.', Draw: 'Comp.', 'Main 1': 'Pr. 1', Combat: 'Comb.', Attackers: 'Ataq.', Attack: 'Ataq.', Blockers: 'Bloq.', Block: 'Bloq.', Damage: 'Dano', 'End combat': 'Fim c.', 'End cmb': 'Fim c.', 'Main 2': 'Pr. 2', 'End step': 'Final', End: 'Final', Cleanup: 'Limp.' };
const waiting = new Set();
const PT = /[ãõçáéíóúâêô]|\b(que|uma?|seus?|suas?|para|carta|cartas|turno|jogador)\b/i;   // já está em português
function node(n) {
  const p = n.parentElement, raw = n.data;
  if (!p || mine.get(n) === raw || !/[A-Za-z]{2}/.test(raw) || p.closest(SKIP) || p.localName !== 'text' && p.closest('svg')) return;
  if (READ.test(raw.trim()) && p.closest('.tw-table')) return;
  // "Play or draw?": aqui Play é começar jogando, e Draw é comprar (não a etapa de compra)
  if (/^(Play|Draw)$/.test(raw.trim()) && /play or draw|iniciar ou comprar|começar ou comprar/i.test(p.closest('.tw-modal, .tw-actions')?.textContent || '')) {
    const v = keepSpace(raw, raw.trim() === 'Play' ? 'Começar' : 'Comprar'); mine.set(n, v); n.data = v; return;
  }
  let pt = p.closest('.tw-rail li') && RAIL[raw.trim()] || p.closest('.nav-item') && raw.trim() === 'Deck Lab' && 'Laboratório' || tr(raw);
  // frase sem tradução pronta: o tradutor do navegador, se houver (a resposta chega depois)
  if (pt == null && raw.trim().split(/\s+/).length >= 4 && !p.closest('option') && !PT.test(raw)) { pt = autoText(flat(raw)); if (pt == null) waiting.add(n); }
  if (pt == null || pt === raw) return;
  const v = keepSpace(raw, pt);
  mine.set(n, v); n.data = v;
}
function attrs(e) {
  if (e.closest('#ptbr')) return;
  for (const a of ATTRS) {
    const v = e.getAttribute(a);
    if (!v || !/[A-Za-z]{2}/.test(v)) continue;
    const m = mine.get(e) || {};
    if (m[a] === v) continue;
    const pt = tr(v);
    if (pt != null && pt !== v) { m[a] = pt; mine.set(e, m); e.setAttribute(a, pt); }
  }
}
function walk(root) {
  if (root.nodeType === 3) { node(root); return; }
  if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) node(w.currentNode);
  attrs(root);
  root.querySelectorAll('[title],[placeholder],[aria-label],[data-tip],[data-why]').forEach(attrs);
}
// Na mesa: logo que o app termina de escrever, no mesmo quadro, para o inglês nunca chegar a ser pintado.
// Nas outras telas: no próximo quadro, porque o app ainda lê de volta alguns textos (o botão "Start game").
const dirty = new Set(), later = new Set(); let raf = 0;
const run = set => { const l = [...set]; set.clear(); for (const n of l) if (n.isConnected) { if (n._ptAttr) { n._ptAttr = false; attrs(n); } else walk(n); } };
const depois = () => { raf = 0; run(later); };
const queue = n => {
  const e = n.nodeType === 1 ? n : n.parentElement;
  if (e?.closest('.tw-table')) { dirty.add(n); return; }
  later.add(n); if (!raf) raf = document.hidden ? setTimeout(depois, 300) : requestAnimationFrame(depois);
};
document.addEventListener('ptbr-auto', () => { for (const n of [...waiting]) { waiting.delete(n); if (n.isConnected) node(n); } });

fetch(new URL('interface.txt', import.meta.url)).then(r => r.text()).then(t => {
  learn(t);
  walk(document.body);
  const ob = new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v && mine.get(m.target)?.[m.attributeName] !== v) { if (!dirty.has(m.target) && !later.has(m.target)) m.target._ptAttr = true; queue(m.target); } }
      else if (m.type === 'characterData') { if (mine.get(m.target) !== m.target.data) queue(m.target); }
      else for (const n of m.addedNodes) { n._ptAttr = false; queue(n); }
    }
    try { run(dirty); } catch (e) { console.warn('ptbr:', e); }
    ob.takeRecords();                                    // o que nós mesmos escrevemos não volta para a fila: nunca entra em círculo
  });
  ob.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}).catch(e => console.warn('ptbr:', e));
