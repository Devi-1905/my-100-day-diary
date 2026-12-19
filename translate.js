/* Tanglish for the older parts of the page that are plain English in the HTML.
   Exact-match dictionary; switches both ways with the language selector. */
(() => {
  const D = {
    'little moments · little chapters': 'chinna nimidangal · chinna chapters',
    'Your gentle little Instagram content planner ♡': 'Unga alagaana chinna Instagram content planner ♡',
    'All 100 days': 'Ellaa 100 naatkal',
    'Phase 1 · Getting started': 'Phase 1 · Aarambam',
    'Phase 2 · Everyday moments': 'Phase 2 · Daily nimidangal',
    'Phase 3 · Little routines': 'Phase 3 · Chinna routines',
    'Phase 4 · Personal chapters': 'Phase 4 · Personal chapters',
    'Phase 5 · Slow living': 'Phase 5 · Slow living',
    'Phase 6 · Looking back': 'Phase 6 · Thirumbi paarkkalaam',
    'Tap to view your daily plan': 'Daily plan paarka tap pannunga',
    'Browser notifications can be checked while this planner is open. Reliable alerts while the browser is closed require a push-notification service; these saved times do not guarantee background alarms.':
      'Indha planner open-la irukkum bodhu browser notification check aagum. Browser close aana pinnaadi reliable alert-ku push-notification service venum; indha save panna neram background alarm-a guarantee pannaadhu.',
    'Manual tracking': 'Kaiyaal track pannurathu',
    "Add the numbers from each Reel's Instagram Insights. This planner does not fetch stats automatically.":
      'Ovvoru Reel-oda Instagram Insights-la irundhu numbers add pannunga. Indha planner stats-a auto-va edukkaadhu.',
    'Date posted': 'Post pannina date',
    'Reel / post name': 'Reel / post peyar',
    'Followers at check-in': 'Check-in appo followers',
    'Save Reel results': 'Reel results save pannunga',
    'Total views recorded': 'Mothama views',
    'Follower change': 'Followers maatram',
    'Your progress & next steps': 'Unga progress & adutha steps',
    'No results saved yet.': 'Innum results save aagala.',
    'No data yet.': 'Innum data illa.',
    'Views per Reel (last 12)': 'Reel-ku views (kadaisi 12)',
    'Search ideas…': 'Ideas thedunga…',
    'Set name, e.g. Morning': 'Set peyar, e.g. Morning',
    'Save set': 'Set save pannunga',
    'your daily diary page': 'unga daily diary page',
    'Choose a start date to assign dates.': 'Date assign panna start date choose pannunga.',
    'Editing plan': 'Edit pannura vidham',
    'Day title': 'Naal title',
    '✏️ Make this day yours': '✏️ Indha naala ungalodadha aakkunga',
    'Your original idea stays until you save your edits. Put each shot or editing step on a separate line.':
      'Neenga save pannura varai original idea appadiye irukkum. Ovvoru shot / edit step-um thani line-la podunga.',
    "Edit this day's content": 'Indha naal content-a edit pannunga',
    'What to shoot — one shot per line': 'Enna shoot pannanum — oru line-ku oru shot',
    'Editing plan — one step per line': 'Edit plan — oru line-ku oru step',
    'Save changes': 'Maatrangalai save pannunga',
    'Restore original idea': 'Original idea-va thirumba vainga',
    'Mark day as completed': 'Indha naal mudinjadhaa mark pannunga',
    'Day completed ✓': 'Naal mudinjuduchu ✓',
    'Skipped': 'Skip pannadhu',
    'Your diary is private to your account.': 'Unga diary unga account-ku mattum private.'
  };
  const R = [[/^(\d+)\/3 done$/, '$1/3 mudinjadhu']];
  const ta = () => typeof state !== 'undefined' && state.language === 'ta';
  const tr = s => {
    const k = s.trim(); if (!k) return null;
    if (D[k]) return s.replace(k, D[k]);
    for (const [re, to] of R) if (re.test(k)) return s.replace(k, k.replace(re, to));
    return null;
  };

  function apply() {
    const on = ta();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      if (on) { const t = tr(n.nodeValue); if (t !== null && t !== n.nodeValue) { if (n.__en === undefined) n.__en = n.nodeValue; n.nodeValue = t; } }
      else if (n.__en !== undefined) { n.nodeValue = n.__en; delete n.__en; }
    });
    document.querySelectorAll('[placeholder]').forEach(e => {
      if (on) { const t = tr(e.placeholder); if (t !== null && t !== e.placeholder) { if (e.__enPh === undefined) e.__enPh = e.placeholder; e.placeholder = t; } }
      else if (e.__enPh !== undefined) { e.placeholder = e.__enPh; delete e.__enPh; }
    });
  }

  let queued = false;
  const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; apply(); }); };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.getElementById('languageSelect').addEventListener('change', schedule);
  apply();
})();
