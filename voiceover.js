/* Voice-over script box on every day page.
   Suggested script = HOOK + one spoken line per CLIP (matched to what you film) + CLOSE.
   Fully editable, saved per day, with a "Voice only" copy for recording. */
(() => {
  const $ = id => document.getElementById(id);
  const ta = () => state.language === 'ta';
  const L = (en, t) => (ta() ? t : en);

  const block = document.createElement('div');
  block.className = 'detail-block'; block.id = 'scriptBlock';
  block.innerHTML = `<h3 id="scTitle"></h3><p class="reminder-note" id="scHint"></p>
    <textarea class="field" id="scText" rows="12" style="resize:vertical;line-height:1.55" spellcheck="true"></textarea>
    <p class="muted" id="scCount" style="margin:8px 0 6px"></p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn small" id="scCopy"></button><button type="button" class="btn small" id="scVoice"></button><button type="button" class="btn small" id="scReset"></button></div>`;
  $('detailHook').closest('.detail-block').after(block);

  const HEAD = /^(HOOK|CLOSE|CLIP \d+ ·.*)$/;
  const voiceOnly = txt => txt.split('\n').map(s => s.trim()).filter(s => s && !HEAD.test(s)).join('\n');

  function suggest(n) {
    const i = ideaFor(n), beats = (window.DIARY_VO && window.DIARY_VO[ta() ? 'ta' : 'en'] || [])[n - 1];
    if (!beats) return [i[2], 'Day ' + n + ': ' + i[0] + '.', i[1], i[3]].filter(Boolean).join('\n');
    const out = ['HOOK', i[2], ''];
    beats.forEach(([cue, line], k) => out.push('CLIP ' + (k + 1) + ' · ' + cue, line, ''));
    out.push('CLOSE', i[3]);
    return out.join('\n');
  }
  const day = () => (state.days && state.days[openedDay]) || {};
  const edited = () => typeof day().script === 'string';

  function labels() {
    $('scTitle').textContent = L('Voice-over script', 'Voice-over script');
    $('scCopy').textContent = L('Copy script', 'Script copy');
    $('scVoice').textContent = L('Copy voice only', 'Voice mattum copy');
    $('scReset').textContent = L('Reset to suggestion', 'Suggestion-ku reset');
  }
  function status() {
    const txt = $('scText').value, words = voiceOnly(txt).split(/\s+/).filter(Boolean).length, sec = Math.round(words / 2.5);
    $('scCount').textContent = words + L(' spoken words · about ', ' spoken words · approx ') + sec + L(' sec', ' sec');
    let h = edited()
      ? L('Your own script ✓ (saved automatically)', 'Unga own script ✓ (auto-va save aagum)')
      : L('Written for today\'s clips: a hook, one line per clip, then a closing line. Edit anything to make it yours.', 'Innaiku clips-ku match aagura script: hook, ovvoru clip-ku oru line, kadaisila closing. Edhaiyum edit pannalaam.');
    if (/\[[^\]]+\]/.test(txt)) h += L(' Fill in the [brackets] with your own words.', ' [brackets]-la ungal vaarthaigalai podunga.');
    $('scHint').textContent = h;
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
  async function copy(btn, txt) {
    try { await navigator.clipboard.writeText(txt); }
    catch (_) { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    btn.textContent = L('Copied ✓', 'Copy aachu ✓'); setTimeout(labels, 1500);
  }
  $('scCopy').onclick = () => copy($('scCopy'), $('scText').value);
  $('scVoice').onclick = () => copy($('scVoice'), voiceOnly($('scText').value));

  const _open = openDay;
  openDay = function () { _open.apply(this, arguments); draw(); };
  $('languageSelect').addEventListener('change', () => { if ($('detailBackdrop').classList.contains('show')) draw(); });
})();
