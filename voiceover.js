/* Voice-over script box on every day page: auto-suggested from the day's idea, fully editable, saved per day. */
(() => {
  const $ = id => document.getElementById(id);
  const ta = () => state.language === 'ta';
  const L = (en, t) => (ta() ? t : en);

  const block = document.createElement('div');
  block.className = 'detail-block'; block.id = 'scriptBlock';
  block.innerHTML = `<h3 id="scTitle"></h3><p class="reminder-note" id="scHint"></p>
    <textarea class="field" id="scText" rows="7" style="resize:vertical;line-height:1.5" spellcheck="true"></textarea>
    <div class="row" style="justify-content:space-between;align-items:center;margin-top:8px">
      <span class="muted" id="scCount"></span>
      <span class="row" style="gap:6px"><button type="button" class="btn small" id="scCopy"></button><button type="button" class="btn small" id="scReset"></button></span>
    </div>`;
  $('detailHook').closest('.detail-block').after(block);

  const suggest = n => { const i = ideaFor(n); return [i[2], L('Day ', 'Day ') + n + ': ' + i[0] + '.', i[1], i[3]].filter(Boolean).join('\n'); };
  const day = () => (state.days && state.days[openedDay]) || {};
  const edited = () => typeof day().script === 'string';

  function labels() {
    $('scTitle').textContent = L('Voice-over script', 'Voice-over script');
    $('scCopy').textContent = L('Copy', 'Copy');
    $('scReset').textContent = L('Reset to suggestion', 'Suggestion-ku reset');
  }
  function status() {
    const words = $('scText').value.trim().split(/\s+/).filter(Boolean).length, sec = Math.round(words / 2.5);
    $('scCount').textContent = words + L(' words · about ', ' words · approx ') + sec + L(' sec', ' sec');
    $('scHint').textContent = edited()
      ? L('Your own script ✓ (saved automatically)', 'Unga own script ✓ (auto-va save aagum)')
      : L('Suggested from today\'s hook, idea and caption. Edit it to make it yours.', 'Innaiku hook, idea, caption-la irundhu suggestion. Edit panni ungalodadha maathunga.');
    $('scReset').hidden = !edited();
  }
  function draw() {
    labels();
    $('scText').value = edited() ? day().script : suggest(openedDay);
    status();
  }

  $('scText').addEventListener('input', e => {
    state.days = state.days || {};
    state.days[openedDay] = state.days[openedDay] || {};
    state.days[openedDay].script = e.target.value;
    save(); status();
  });
  $('scReset').onclick = () => {
    if (!confirm(L('Replace your script with the suggested one?', 'Ungal script-a suggestion-oda maathava?'))) return;
    delete state.days[openedDay].script; save(); draw();
  };
  $('scCopy').onclick = async () => {
    const b = $('scCopy'), txt = $('scText').value;
    try { await navigator.clipboard.writeText(txt); }
    catch (_) { $('scText').select(); document.execCommand('copy'); }
    b.textContent = L('Copied ✓', 'Copy aachu ✓'); setTimeout(labels, 1500);
  };

  const _open = openDay;
  openDay = function () { _open.apply(this, arguments); draw(); };
  $('languageSelect').addEventListener('change', () => { if ($('detailBackdrop').classList.contains('show')) draw(); });
})();
