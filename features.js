/* Extra features: today card, streak, skip/shift, search, copy, hashtags,
   dark mode, install, analytics edit/delete/chart, Tanglish text. */
(() => {
const ta = () => state.language === 'ta';
const L = (en, t) => ta() ? t : en;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const custom = () => { try { return JSON.parse(localStorage.getItem('my100DayDiary_customIdeas_v2') || '{}'); } catch (_) { return {}; } };
ideas.push(...window.DIARY_EN);
ideaFor = n => { const i = [...(ta() ? window.DIARY_TA : ideas)[n - 1]]; const c = custom()[n]; if (c) i[0] = c.title; return i; };
const todayNum = () => state.startDate ? Math.round((new Date().setHours(0,0,0,0) - new Date(state.startDate + 'T00:00:00').getTime()) / 86400000) + 1 : null;
const isDone = n => { const d = state.days?.[n]; return !!(d && d.shoot && d.edit && d.upload); };
function streak() {
  let n = Math.min(todayNum() || 0, 100), count = 0;
  if (n && !isDone(n)) n--;
  for (; n > 0; n--) { if (isDone(n)) count++; else if (!state.days?.[n]?.skip) break; }
  return count;
}
async function copy(text, button) {
  const old = button.textContent;
  try { await navigator.clipboard.writeText(text); button.textContent = L('Copied ✓', 'Copy aachu ✓'); }
  catch (_) { prompt('Copy:', text); }
  setTimeout(() => button.textContent = old, 1500);
}
const button = (text, onclick, cls = 'btn small') => el('button', { type: 'button', className: cls, textContent: text, onclick });
const wide = (id) => { const d = el('div', { className: 'panel', id }); d.style.gridColumn = '1/-1'; return d; };

/* Today card */
const today = wide('todayPanel');
document.getElementById('memeRibbon').after(today);
function drawToday() {
  const n = todayNum();
  today.replaceChildren(el('div', { className: 'panel-head' }, el('span', { textContent: L("TODAY", 'INNAIKU') }), el('strong', { textContent: '🔥 ' + streak() + L(' day streak', ' naal streak') })));
  if (!n || n < 1 || n > 100) { today.append(el('p', { className: 'muted', textContent: L("Choose your Day 1 date below to see today's idea.", 'Innaiku idea paakka keezha Day 1 date select pannunga.') })); return; }
  const i = ideaFor(n), c = custom()[n];
  today.append(el('h2', { textContent: L('Day ', 'Day ') + n + ' · ' + i[0] }), el('p', { textContent: c ? c.idea : i[1] }));
  [['shoot', 'Shoot completed', 'Shoot mudinjiducha?'], ['edit', 'Edit completed', 'Edit mudinjiducha?'], ['upload', 'Upload completed', 'Upload pannitingala?']].forEach(([k, a, b]) => {
    const box = el('input', { type: 'checkbox', checked: !!state.days?.[n]?.[k] });
    box.onchange = () => { openedDay = n; updateTask(k, box.checked); };
    today.append(el('label', { className: 'checkline' }, box, L(a, b)));
  });
  const row = el('div', { className: 'row' }, button(L('Open full plan', 'Full plan open pannunga'), () => openDay(n), 'btn primary'));
  if (n > 1) row.append(button(L('Missed a day? Move plan back 1 day', 'Oru naal miss-a? Plan-a 1 naal thallunga'), () => {
    if (!confirm(L('Move every date forward by one, so yesterday\'s plan becomes today?', 'Netru plan innaiku varra maadhiri ella date-um oru naal thallava?'))) return;
    const d = new Date(state.startDate + 'T12:00:00'); d.setDate(d.getDate() + 1);
    state.startDate = d.toISOString().slice(0, 10); document.getElementById('startDate').value = state.startDate; save(); render();
  }, 'btn'));
  today.append(row);
}

/* Search and skipped status */
const search = el('input', { className: 'field', type: 'search', id: 'searchDays', placeholder: 'Search ideas…' });
document.querySelector('.toolbar').prepend(search);
function decorate() {
  const q = search.value.trim().toLowerCase();
  document.querySelectorAll('#days .day-card').forEach(card => {
    const n = +card.querySelector('.day-num').textContent;
    card.style.display = !q || (ideaFor(n).join(' ') + ' day ' + n).toLowerCase().includes(q) ? '' : 'none';
    if (state.days?.[n]?.skip && !isDone(n)) card.querySelector('.status').textContent = 'Skipped';
  });
  document.querySelectorAll('#days .section-title').forEach(h => h.style.display = q ? 'none' : '');
  drawToday();
}
search.oninput = decorate;
new MutationObserver(decorate).observe(document.getElementById('days'), { childList: true });

/* Day page: copy buttons, skip, Tanglish lists */
const copyButtons = ['detailHook', 'detailCaption'].map(id => {
  const b = button('Copy', () => copy(document.getElementById(id).textContent.replace(/^“|”$/g, ''), b));
  document.getElementById(id).after(b); return b;
});
const skip = button('', () => {
  state.days = state.days || {}; const d = state.days[openedDay] = state.days[openedDay] || {};
  d.skip = !d.skip; save(); render(); drawSkip();
}, 'btn');
skip.id = 'skipDay'; skip.style.cssText = 'width:100%;margin-top:10px';
document.getElementById('markDay').after(skip);
const drawSkip = () => skip.textContent = state.days?.[openedDay]?.skip ? L('Undo skip', 'Skip-a cancel pannunga') : L('Skip this day', 'Indha naala skip pannunga');
const baseOpen = openDay;
openDay = n => {
  baseOpen(n); drawSkip(); copyButtons.forEach(b => b.textContent = 'Copy');
  if (ta()) [['shootList', ['4-6 chinna vertical clips edunga (2-4 seconds).', 'Wide shot and close-up mix pannunga; phone steady-a pidinga.', 'Private info, address, permission illama mathavangala kaatadheenga.']],
    ['editList', ['Clips-a start-to-end order-la adukkunga.', 'Gentle cuts, padikka easy-aana text, Instagram library music use pannunga.', 'Clear cover select panni text safe area-kulla irukka paarunga.']]]
    .forEach(([id, lines]) => document.getElementById(id).replaceChildren(...lines.map(t => el('li', { textContent: t }))));
};

/* Translate progress text */
const baseProgress = updateProgress;
updateProgress = () => {
  baseProgress();
  if (!ta()) return;
  const t = translations.ta, n = todayNum(), count = document.getElementById('count'), left = document.getElementById('left'), info = document.getElementById('todayInfo');
  count.textContent = count.textContent.replace('days completed', t.completed);
  left.textContent = left.textContent.replace('to go', t.toGo);
  info.textContent = n === null ? t.chooseStart : n < 1 ? t.future + fmt(new Date(state.startDate + 'T12:00:00')) : n > 100 ? t.completeJourney : t.todayPrefix + n + t.journeyOf;
};

/* Analytics: edit, delete, chart, labels */
let editing = null;
const chart = el('div', { className: 'detail-block', id: 'viewsChart' });
document.getElementById('metricHistory').closest('.detail-block').before(chart);
const fields = { metricDate: 'date', metricTitle: 'title', metricViews: 'views', metricLikes: 'likes', metricComments: 'comments', metricShares: 'shares', metricSaves: 'saves', metricFollowers: 'followers' };
const saveMetric = document.getElementById('addMetric');
let before = 0;
saveMetric.addEventListener('click', () => before = (state.analytics || []).length, true);
saveMetric.addEventListener('click', () => {
  if (editing && state.analytics.length > before) { state.analytics = state.analytics.filter(x => x !== editing); editing = null; save(); renderAnalytics(); }
});
const labels = { metricDate: ['Date posted', 'Post panna date'], metricTitle: ['Reel / post name', 'Reel peru'], metricFollowers: ['Followers at check-in', 'Ippo followers'] };
const baseAnalytics = renderAnalytics;
renderAnalytics = () => {
  baseAnalytics();
  const a = state.analytics || [];
  [...a].sort((x, y) => y.date.localeCompare(x.date)).forEach((x, i) => {
    document.getElementById('metricHistory').children[i].append(el('div', { className: 'row' },
      button(L('Edit', 'Maathunga'), () => { editing = x; Object.entries(fields).forEach(([id, k]) => document.getElementById(id).value = x[k]); document.getElementById('metricTitle').scrollIntoView({ block: 'center' }); }),
      button(L('Delete', 'Delete pannunga'), () => { if (confirm(L('Delete this result?', 'Indha result-a delete pannava?'))) { state.analytics = state.analytics.filter(y => y !== x); editing = null; save(); renderAnalytics(); } })));
  });
  const recent = [...a].sort((x, y) => x.date.localeCompare(y.date)).slice(-12), max = Math.max(1, ...recent.map(x => x.views));
  chart.replaceChildren(el('h3', { textContent: L('Views per Reel (last 12)', 'Reel views (last 12)') }));
  if (!recent.length) chart.append(el('p', { textContent: L('No data yet.', 'Innum data illa.') }));
  recent.forEach(x => {
    const bar = el('div'); bar.style.cssText = `height:8px;border-radius:8px;background:var(--accent);width:${x.views / max * 100}%`;
    chart.append(el('p', { textContent: `${x.title || 'Reel'} · ${x.views.toLocaleString()}` }), bar);
  });
  Object.entries(labels).forEach(([id, [en, t]]) => document.getElementById(id).previousElementSibling.textContent = L(en, t));
  saveMetric.textContent = L('Save Reel results', 'Reel results save pannunga');
};

/* Hashtag sets */
const tags = wide('tagPanel');
document.getElementById('backupPanel').before(tags);
function drawTags() {
  const name = el('input', { className: 'field', id: 'tagName', placeholder: L('Set name, e.g. Morning', 'Set peru, e.g. Morning') });
  const text = el('input', { className: 'field', id: 'tagText', placeholder: '#dailyvlog #studentlife' });
  tags.replaceChildren(el('div', { className: 'panel-head' }, el('span', { textContent: 'HASHTAGS' })), name, text,
    button(L('Save set', 'Set save pannunga'), () => { if (!text.value.trim()) return; (state.hashtags = state.hashtags || []).push({ name: name.value.trim() || 'My set', text: text.value.trim() }); save(); drawTags(); }, 'btn primary'));
  (state.hashtags || []).forEach((s, i) => {
    const c = button('Copy', () => copy(s.text, c));
    tags.append(el('p', { textContent: s.name + ': ' + s.text }), el('div', { className: 'row' }, c, button('Delete', () => { state.hashtags.splice(i, 1); save(); drawTags(); })));
  });
}

/* Dark mode and install */
const setDark = on => { document.documentElement.classList.toggle('dark', on); try { localStorage.setItem('my100DayDiary_dark', on ? '1' : ''); } catch (_) {} };
let dark = ''; try { dark = localStorage.getItem('my100DayDiary_dark'); } catch (_) {}
setDark(!!dark);
let prompter = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompter = e; });
const bar = el('div', { className: 'row' },
  button('🌙 Dark mode', () => setDark(!document.documentElement.classList.contains('dark'))),
  button('📲 Install app', async () => { if (prompter) { prompter.prompt(); prompter = null; } else alert(L('Open your browser menu and choose "Add to Home screen" or "Install app".', 'Browser menu-la "Add to Home screen" illa "Install app" select pannunga.')); }));
bar.style.cssText = 'margin-top:12px;justify-content:center';
document.querySelector('.hero').append(bar);

document.getElementById('languageSelect').addEventListener('change', () => { renderAnalytics(); drawTags(); drawSkip(); });
drawTags(); renderAnalytics(); applyLanguage();
})();
