#!/usr/bin/env node
/* Build publications from Supabase (Route: DB -> static).
 *
 * Reads published rows from `publications`, renders, injects between markers in
 * index.html (#publications .pubs) and cv.html (CV publications).
 *
 * SAFE DEFAULTS:
 *   - If no Supabase config/env, or fetch fails, or zero rows -> NO-OP (keep
 *     existing static content). Nothing is invented.
 *   - Secrets are read from env SUPABASE_URL / SUPABASE_ANON_KEY or local
 *     gitignored assets/js/supabase-config.js; NEVER printed.
 *   - Anon + RLS public-read; no service_role here.
 *
 * Usage:
 *   node backend/build-publications.cjs                 # from Supabase
 *   node backend/build-publications.cjs --from-json backend/supabase/publications.seed.json
 *   node backend/build-publications.cjs --check         # render, print, DON'T write
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const INDEX = path.join(ROOT, 'index.html');
const CV = path.join(ROOT, 'cv.html');
const START = '<!-- PUBS:START -->';
const END = '<!-- PUBS:END -->';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escAttr(s) { return esc(s); }
function markMine(escapedAuthors) {
  return escapedAuthors.replace(/N\.\s*M\.\s*Shahriar/g, '<strong>N. M. Shahriar</strong>');
}
function typeLabel(t) {
  return { journal: 'Journal', conference: 'Conference', preprint: 'Preprint', thesis: 'Thesis', book: 'Book', chapter: 'Chapter', other: 'Other' }[t] || 'Other';
}
function accentClass(a) { return a === 'indigo' ? 'tag--indigo' : a === 'violet' ? 'tag--violet' : 'tag'; }
function linkFor(p) { return p.url || (p.doi ? 'https://doi.org/' + p.doi : null); }
function venueBits(p) {
  const name = p.venue_name || p.venue_full || '';
  const tail = [p.venue_detail, p.publisher].filter(Boolean).join(' · ');
  const full = (p.venue_full || p.venue_name || "");
  return { name, tail, full };
}

/* ---- render index (.pubs) ---- */
function renderIndex(rows) {
  return rows.map(p => {
    const v = venueBits(p);
    const href = linkFor(p);
    const venue = [v.full, p.venue_detail].filter(Boolean).join(', ') + (p.publisher ? ' · ' + p.publisher : '');
    const tag2 = v.name ? `\n            <span class="tag">${esc(v.name)}</span>` : '';
    const inner =
      `\n          <div class="pub__top">\n            <span class="tag ${accentClass(p.accent)}">${esc(typeLabel(p.type))} · ${esc(p.year)}</span>${tag2}\n          </div>` +
      `\n          <h3>${esc(p.title)}</h3>` +
      `\n          <p class="pub__venue">${esc(venue)}</p>` +
      `\n          <p class="pub__authors">${markMine(esc(p.authors))}</p>` +
      (p.doi ? `\n          <span class="pub__doi"><svg><use href="#i-external"/></svg> doi:${esc(p.doi)}</span>` : '');
    if (href) return `        <a class="pub" href="${escAttr(href)}" target="_blank" rel="noopener">${inner}\n        </a>`;
    return `        <div class="pub">${inner}\n        </div>`;
  }).join('\n\n');
}

/* ---- render CV (citation style) ---- */
function renderCv(rows) {
  return rows.map(p => {
    const v = venueBits(p);
    const authors = markMine(esc(p.authors));
    let cite;
    if (p.type === 'journal') {
      cite = `${authors}, “${esc(p.title)},” <em>${esc(v.name)}</em>${p.venue_detail ? ', ' + esc(p.venue_detail) : ''}, ${esc(p.year)}.`;
    } else {
      cite = `${authors}, “${esc(p.title)},” in <em>${esc(v.full || v.name)}</em>, ${esc(p.year)}${p.venue_detail ? ', ' + esc(p.venue_detail) : ''}.`;
    }
    const doi = p.doi ? `\n      doi: ${esc(p.doi)}` : '';
    return `  <div class="item">\n    <p>\n      ${cite}${doi}\n    </p>\n  </div>`;
  }).join('\n');
}

function renderCount(rows) {
  const j = rows.filter(r => r.type === 'journal').length;
  const c = rows.filter(r => r.type === 'conference').length;
  const rest = rows.length - j - c;
  const parts = [];
  if (j) parts.push(j + ' journal' + (j > 1 ? 's' : ''));
  if (c) parts.push(c + ' conference' + (c > 1 ? 's' : ''));
  if (rest) parts.push(rest + ' other');
  return parts.join(' · ') || String(rows.length);
}

function injectCount(file, body) {
  const S = '<!-- PUBS:COUNT:START -->', E = '<!-- PUBS:COUNT:END -->';
  const raw = fs.readFileSync(file, 'utf8');
  const i = raw.indexOf(S), j = raw.indexOf(E);
  if (i < 0 || j < 0 || j < i) return false;
  fs.writeFileSync(file, raw.slice(0, i + S.length) + body + raw.slice(j));
  return true;
}

function inject(file, body) {
  const raw = fs.readFileSync(file, 'utf8');
  const i = raw.indexOf(START), j = raw.indexOf(END);
  if (i < 0 || j < 0 || j < i) { console.warn('markers missing in ' + path.basename(file) + '; skipped'); return false; }
  const next = raw.slice(0, i + START.length) + '\n' + body + '\n      ' + raw.slice(j);
  fs.writeFileSync(file, next);
  return true;
}

function readLocalConfig() {
  try {
    const t = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'supabase-config.js'), 'utf8');
    const w = new Function('window', t + '; return window;')({});
    return w.SUPABASE_CONFIG || {};
  } catch { return {}; }
}

async function fetchPublished(url, anonKey) {
  const base = url.replace(/\/$/, '');
  const api = base + '/rest/v1/publications?status=eq.published&order=sort.asc,year.desc';
  const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 6000);
  try {
    const r = await fetch(api, { headers: { apikey: anonKey, Authorization: 'Bearer ' + anonKey }, signal: ac.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const rows = await r.json();
    return Array.isArray(rows) ? rows : [];
  } finally { clearTimeout(to); }
}

(async () => {
  const args = process.argv.slice(2);
  const checkOnly = args.includes('--check');
  const jsonArg = args.indexOf('--from-json');
  let rows = null;

  if (jsonArg >= 0) {
    rows = JSON.parse(fs.readFileSync(args[jsonArg + 1], 'utf8'));
  } else {
    const cfg = readLocalConfig();
    const url = process.env.SUPABASE_URL || cfg.url;
    const anonKey = process.env.SUPABASE_ANON_KEY || cfg.anonKey;
    if (!url || !anonKey) { console.log('no Supabase config -> NO-OP (keep static)'); return; }
    try { rows = await fetchPublished(url, anonKey); }
    catch (e) { console.log('fetch failed (' + String(e.message).slice(0, 80) + ') -> NO-OP (keep static)'); return; }
  }

  if (!rows || rows.length === 0) { console.log('no published publications -> NO-OP (keep static)'); return; }
  rows.sort((a, b) => (a.sort || 100) - (b.sort || 100) || b.year - a.year);

  const idx = renderIndex(rows), cv = renderCv(rows);
  console.log('publications:', rows.length, '| rendered index', idx.length, 'chars | cv', cv.length, 'chars');
  if (checkOnly) { console.log('\n--- INDEX ---\n' + idx + '\n\n--- CV ---\n' + cv); return; }

  inject(INDEX, idx);
  inject(CV, cv);
  injectCount(INDEX, renderCount(rows));
  console.log('injected into index.html + cv.html (nothing secret printed)');
})().catch(e => { console.error('build-publications failed safely:', String(e.message).slice(0, 120)); process.exit(0); });

