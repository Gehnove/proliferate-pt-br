// Tradução pt-BR ao passar o mouse, complemento não oficial para o Proliferate. GPL-3.0-or-later.
// Só mostra um painel ao lado da carta: não muda nada no jogo nem no texto que o app lê.
// Textos: res/languages/cardnames-pt-BR.txt do Forge (GPL-3.0).
import './imagens.js';
import './interface.js';
import { frase } from './balao.js';
const base = new URL('.', import.meta.url);
let db = null, queued = false, overAt = 0;
function soon() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; refresh(); }); } }
fetch(new URL('cartas.json', base)).then(r => r.json()).then(j => { db = j; refresh(); document.dispatchEvent(new Event('ptbr-auto')); (self.requestIdleCallback || setTimeout)(() => frase('indice das frases')); }).catch(e => console.warn('ptbr:', e));

const css = document.createElement('style');
css.textContent = `
#ptbr { position: fixed; inset: auto; margin: 0; box-sizing: border-box; width: 290px; max-height: calc(100vh - 16px); overflow: hidden; pointer-events: none;
  padding: 12px 14px; border: 1px solid #4c8f63; border-radius: 12px; background: #10171b; color: #edf1ee; box-shadow: 0 14px 40px rgba(0,0,0,.6);
  font: 14px/1.45 system-ui, "Segoe UI", sans-serif; text-align: left; z-index: 2147483000; }
#ptbr .n { font-weight: 700; font-size: 15px; } #ptbr .t { color: #a9b8af; font-size: 12.5px; margin-bottom: 6px; }
#ptbr p { margin: 0 0 6px; } #ptbr p.en { color: #a9b8af; font-style: italic; } #ptbr .o { border-top: 1px solid #33443b; margin-top: 8px; padding-top: 8px; }
#ptbr .a { color: #e6c36a; font-size: 12px; }
#ptbr i.s { display: inline-block; min-width: 1.25em; height: 1.25em; padding: 0 .1em; box-sizing: border-box; border-radius: 1em; text-align: center; font: 700 .82em/1.25em system-ui, sans-serif; background: #cfc9c3; color: #14181a; vertical-align: .05em; margin: 0 1px; }
#ptbr i.W { background: #f6efc4; } #ptbr i.U { background: #a5d6ee; } #ptbr i.B { background: #a99fa3; } #ptbr i.R { background: #f0a184; } #ptbr i.G { background: #97cda6; }`;
document.head.append(css);
const box = document.createElement('div');
box.id = 'ptbr'; box.popover = 'manual'; box.lang = 'pt-BR'; box.setAttribute('aria-hidden', 'true');
document.body.append(box);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const syms = s => esc(s).replace(/\{([^}]{1,5})\}/g, (_, x) => `<i class="s ${/^[WUBRG]$/.test(x) ? x : ''}">${x === 'T' ? '⟳' : x === 'Q' ? '⟲' : x}</i>`);
// ---- tradução automática das linhas que faltam: o tradutor que vem no Edge/Chrome, roda no próprio PC
let tr = null, trState = 'Translator' in self ? 'espera' : 'sem';
const LANG = { sourceLanguage: 'en', targetLanguage: 'pt' }, auto = new Map(), going = new Set();
async function startTr(click) {
  if (trState !== 'espera') return;
  try {
    const a = await Translator.availability(LANG);
    if (a === 'unavailable') { trState = 'sem'; return; }
    if (a !== 'available' && !click) return;            // o primeiro download precisa de um clique seu
    trState = 'baixando'; soon();
    tr = await Translator.create(LANG); trState = 'ok';
  } catch (e) { console.warn('ptbr:', e); trState = e?.name === 'NotAllowedError' ? 'espera' : 'sem'; }
  soon();
}
startTr(false);
document.addEventListener('click', () => startTr(true), true);
const marks = t => (t.match(/\{[^}]+\}|[+\-\u2212]?\d+(?:\/[+\-\u2212]?\d+)?/g) || []).sort().join(' ').replace(/\u2212/g, '-');
/** Os termos do Magic em português que um tradutor comum erra. */
function terms(en, pt) {
  const e = en.toLowerCase();
  const sub = (from, to) => { pt = pt.replace(from, (m, ...g) => { const v = typeof to === 'function' ? to(...g) : to; return /^\p{Lu}/u.test(m) ? v[0].toUpperCase() + v.slice(1) : v; }); };
  // palavra feminina -> masculina (e o contrário) com o artigo ou a preposição da frente
  const M = { a: 'o', as: 'os', à: 'ao', às: 'aos', da: 'do', das: 'dos', na: 'no', nas: 'nos', uma: 'um', sua: 'seu', suas: 'seus', pela: 'pelo', outra: 'outro', esta: 'este', essa: 'esse', aquela: 'aquele', nenhuma: 'nenhum', cada: 'cada', duas: 'dois' };
  const F = { cada: 'cada' }; for (const k in M) F[M[k]] = k;
  const swap = (de, para, G) => { sub(new RegExp(`(?<!\\p{L})(${Object.keys(G).join('|')}) ${de}(?!\\p{L})`, 'giu'), x => G[x.toLowerCase()] + ' ' + para); sub(new RegExp(`(?<!\\p{L})${de}(?!\\p{L})`, 'giu'), para); };
  if (/\blibrar/.test(e)) { swap('biblioteca', 'grimório', M); swap('bibliotecas', 'grimórios', M); }
  if (/\bcounters?\b/.test(e)) { sub(/contadores/gi, 'marcadores'); sub(/contador/gi, 'marcador'); }
  if (/\bspells?\b/.test(e) && !/\bsorcer/.test(e)) { swap('feitiço', 'mágica', F); swap('feitiços', 'mágicas', F); swap('magia', 'mágica', { ...M, ...Object.fromEntries(Object.keys(M).map(k => [k, k])) }); }
  if (/\bsorcer/.test(e)) sub(/feitiçaria/gi, 'feitiço');
  if (/\bcards?\b/.test(e)) { swap('carta', 'card', M); swap('cartas', 'cards', M); swap('cartão', 'card', {}); swap('cartões', 'cards', {}); }
  if (/\blands?\b/.test(e)) { swap('terra', 'terreno', M); swap('terras', 'terrenos', M); }
  if (/\btokens?\b/.test(e)) { swap('token', 'ficha', F); swap('tokens', 'fichas', F); swap('símbolo', 'ficha', F); }
  if (/\buntap/.test(e)) sub(/(?<!\p{L})(desbloque|destoqu|desencax|desativ)(\p{L}+)/giu, () => 'desvire');
  if (/\btap\b/.test(e)) sub(/(?<!\p{L})(?:toque|bata|torneira)(?: em)?(?= (?:a|o|as|os|uma?|até|qualquer|criatura)(?!\p{L}))/giu, 'vire');
  if (/\btapped\b/.test(e)) { sub(/(?<!\p{L})(?:tocad|grampead|batid)([oa]s?)(?!\p{L})/giu, g => 'virad' + g); }
  if (/\bdraws?\b/.test(e)) { sub(/(?<!\p{L})desenhe(?!\p{L})/giu, 'compre'); sub(/(?<!\p{L})desenha(?!\p{L})/giu, 'compra'); sub(/(?<!\p{L})desenhar(?!\p{L})/giu, 'comprar'); }
  if (/\bcounter target/.test(e)) sub(/(?<!\p{L})(?:contra-ataque|contraponha|neutralize|conte|combata|contrarie)(?!\p{L})/giu, 'anule');
  if (/\bhaste\b/.test(e)) sub(/(?<!\p{L})(?:pressa|rapidez)(?!\p{L})/giu, 'ímpeto');
  if (/\bflying\b/.test(e)) sub(/(?<!\p{L})(?:voando|voo)(?!\p{L})/giu, 'voar');
  if (/\bfirst strike\b/.test(e)) sub(/(?<!\p{L})primeir[oa] (?:ataque|golpe)(?!\p{L})/giu, 'iniciativa');
  if (/\blifelink\b/.test(e)) sub(/(?<!\p{L})(?:lifelink|elo vital|ligação vital)(?!\p{L})/giu, 'vínculo com a vida');
  if (/\bdeathtouch\b/.test(e)) sub(/(?<!\p{L})(?:deathtouch|toque da morte|toque mortal)(?!\p{L})/giu, 'toque mortífero');
  if (/\btrample\b/.test(e)) sub(/(?<!\p{L})(?:pisotear|pisoteio|atropelo|pisar)(?!\p{L})/giu, 'atropelar');
  if (/\bmenace\b/.test(e)) sub(/(?<!\p{L})ameaça(?!\p{L})/giu, 'ameaçar');
  if (/\bhexproof\b/.test(e)) sub(/(?<!\p{L})(?:hexproof|à prova de (?:feitiços|hexágonos))(?!\p{L})/giu, 'resistência a magia');
  if (/\bflash\b/.test(e)) sub(/(?<!\p{L})flash(?!\p{L})/giu, 'lampejo');
  if (/\bsurveil\b/.test(e)) sub(/(?<!\p{L})(?:surveil|vigilância|vigie|vigilar)(?= \d)/giu, 'vigiar');
  if (/\bscry\b/.test(e)) sub(/(?<!\p{L})(?:scry|adivinhe|adivinhar|perscrutar)(?= [\dX])/giu, 'vidência');
  if (/\bmana value\b/.test(e)) sub(/(?<!\p{L})valor d[ao] mana(?!\p{L})/giu, 'valor de mana');
  return pt;
}
/** Só vale a frase automática em que cada termo de regra tem o seu correspondente; na dúvida, fica o inglês. */
let checks = null;
fetch(new URL('tipos.json', base)).then(r => r.json()).then(j => { checks = j.termos.map(([a, b]) => [new RegExp(a), new RegExp(b, 'i')]); }).catch(() => {});
const exata = (en, pt) => { const e = en.replace(/\s*\([^)]*\)/g, '').toLowerCase(); return !!checks && checks.every(([a, b]) => !a.test(e) || b.test(pt)); };
/** A linha em português ou null (chega depois). Se um símbolo ou número se perder, traduz só os pedaços entre eles. */
function autoLine(l) {
  if (auto.has(l)) return auto.get(l);
  if (tr && !going.has(l)) {
    going.add(l);
    (async () => {
      let t = await tr.translate(l);
      if (marks(t) !== marks(l)) {
        t = (await Promise.all(l.split(/((?:\{[^}]+\})+)/).map(x => !x || x[0] === '{' || !/[a-z]/i.test(x) ? x : tr.translate(x.trim()).then(y => x.match(/^\s*/)[0] + y + x.match(/\s*$/)[0])))).join('');
        if (marks(t) !== marks(l)) t = null;            // não confiável: fica em inglês
      }
      t = t && terms(l, t);
      auto.set(l, t && exata(l, t) ? t : null);
    })().catch(() => auto.set(l, null)).finally(() => { going.delete(l); soon(); document.dispatchEvent(new Event('ptbr-auto')); });
  }
  return null;
}
/** Uma frase da interface pelo tradutor do navegador. Nomes de cartas ficam protegidos, em inglês. null: ainda não. */
let heads = null;
function autoText(t, own = '') {
  if (!tr || !db) return null;
  if (!heads) { heads = new Map(); for (const n in db) if (n.length > 4) { const k = n.split(' ')[0]; heads.set(k, [...(heads.get(k) || []), n]); } for (const l of heads.values()) l.sort((a, b) => b.length - a.length); }
  const names = [];
  const masked = (own ? t.split(own).join(names.push(own) && '{901}') : t).replace(/(?<![\w'])([A-Z][\w'’,-]*)(?: [\w'’,/-]+)*/g, run => {
    let out = '', rest = run;
    while (rest) {
      const k = /^[^ ]+/.exec(rest)[0], n = (heads.get(k) || []).find(x => x.includes(' ') && rest.startsWith(x) && !/\w/.test(rest[x.length] || ''));
      if (n) { names.push(n); out += `{${900 + names.length}}`; rest = rest.slice(n.length); }
      else { out += k; rest = rest.slice(k.length); }
      const sp = /^ +/.exec(rest); if (sp) { out += sp[0]; rest = rest.slice(sp[0].length); }
    }
    return out;
  });
  if (db[t] || !/[a-z]{2}/i.test(masked.replace(/\{[^}]*\}/g, ''))) return null;      // só nomes de cartas
  const v = autoLine(masked);
  return v == null ? null : v.replace(/\{(9\d\d)\}/g, (m, k) => names[k - 901] ?? m);
}
const NOTE = { d: 'Tradução antiga: os números podem ter mudado. Vale o inglês.', p: 'O texto em itálico ainda não tem tradução.' };

/** O que o balão da mesa precisa (balao.js). */
export const cardOf = name => db?.[name];
export const todas = () => db;
/** Uma linha de regra: o nome da própria carta não é traduzido. */
export { autoLine, autoText };
function face(name) {
  const c = db[name];
  if (!c) return '';
  const [pt, type, kind, text] = c;
  let left = 0, mt = 0;
  const body = text.split('\n').filter(Boolean).map(l => {
    if (l[0] !== '\u0001') return `<p>${syms(l)}</p>`;
    const t = autoText(l.slice(1), name);
    if (t) { mt++; return `<p>${syms(t)}</p>`; }
    left++; return `<p class="en">${syms(l.slice(1))}</p>`;
  }).join('');
  const note = kind === 'd' ? NOTE.d : [mt ? 'Tradução automática: na dúvida, vale o inglês.' : '', !left ? '' : trState === 'baixando' ? 'Baixando o tradutor do navegador…' : trState === 'ok' && going.size ? 'Traduzindo…' : NOTE.p].filter(Boolean).join(' ');
  return `<div class="n">${esc(pt || name)}</div>${type ? `<div class="t">${esc(type)}</div>` : ''}${body}${note ? `<div class="a">${note}</div>` : ''}`;
}
function html(name) {
  if (!db || !name) return '';
  let names = db[name] ? [name] : name.split(/\s*\/\/\s*/);
  const other = names.length === 1 && db[names[0]]?.[4];
  if (other) names = [names[0], other];
  return names.map(face).filter(Boolean).join('<div class="o"></div>');
}

let mouse = { x: 0, y: 0 }, over = null, shown = '';
const visible = e => { if (!e || !e.isConnected || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40 && getComputedStyle(e).visibility !== 'hidden'; };

/** O que o app está mostrando agora: { el: a prévia dele, name: a carta em inglês }. */
function current() {
  if (visible(document.querySelector('.tw-preview:not([hidden])'))) return null;   // o balão da mesa já é traduzido no lugar (balao.js)
  const b = document.getElementById('dbprev');
  if (visible(b)) return { el: b, name: over?.closest('[data-c]')?.dataset.c };
  const p = document.querySelector('.preview.on');
  if (visible(p)) return { el: p, name: (over?.closest('[data-card]') || document.activeElement?.closest?.('[data-card]'))?.dataset.card };
  const d = over?.isConnected && over.closest('#cols [data-c], .pairs [data-c]');   // deck pronto: a foto grande fica fixa na lateral
  if (d && performance.now() - overAt > 350) return { el: d, name: d.dataset.c };
  return null;
}
function hide() { if (!shown) return; shown = ''; try { box.hidePopover(); } catch { /* já fechado */ } }
function refresh() {
  const c = current();
  // a carta já aparece em português na prévia: o painel só entra se a tradução for antiga
  const inPt = c && [...c.el.querySelectorAll('img')].some(i => i.dataset.ptbr != null) && db?.[c.name]?.[2] !== 'd';
  const h = c && !inPt && html(c.name);
  if (!h) { hide(); return; }
  if (shown !== h) { box.innerHTML = h; }
  if (!shown) box.showPopover();
  shown = h;
  // ao lado da prévia, sem ficar embaixo do mouse
  const r = c.el.getBoundingClientRect(), gap = 8, w = box.offsetWidth, k = box.offsetHeight;
  const y = Math.max(8, Math.min(innerHeight - k - 8, r.top));
  const under = x => mouse.x > x - 6 && mouse.x < x + w + 6 && mouse.y > y - 6 && mouse.y < y + k + 6;
  const right = r.right + gap, left = r.left - gap - w;
  const ok = [right, left].filter(x => x >= 4 && x + w <= innerWidth - 4);
  const x = ok.find(v => !under(v)) ?? ok[0] ?? (r.left + r.width / 2 > innerWidth / 2 ? 4 : innerWidth - w - 4);
  box.style.left = Math.round(x) + 'px'; box.style.top = Math.round(y) + 'px';
}

document.addEventListener('pointerover', e => {
  const key = e.target.closest?.('[data-c], [data-card]');
  if (key !== over?.closest?.('[data-c], [data-card]')) { overAt = performance.now(); setTimeout(soon, 380); }
  over = e.target.closest ? e.target : null; soon();
}, { capture: true, passive: true });
document.addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; if (shown) soon(); }, { capture: true, passive: true });
new MutationObserver(ms => { if (ms.some(m => !box.contains(m.target))) soon(); })
  .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'data-ptbr'] });
addEventListener('hashchange', soon);
