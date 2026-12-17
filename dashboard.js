/* Instagram dashboard: profile, followers/posts/reels, monthly progress, content ideas, goals */
(() => {
  const $ = id => document.getElementById(id);
  const lang = () => (state.language === 'ta' ? 'ta' : 'en');
  const T = {
    en: { followers:'Followers', posts:'Posts', reels:'Reels', visit:'Visit profile ↗', setup:'Set up profile ↗', add:'Add',
      addId:'Add your Instagram ID', edit:'Edit', personal:'Personal', creator:'Creator', business:'Business',
      month:'POSTING IN', monthNote:'Counted from days you marked as uploaded.', noStart:'Choose a Day 1 date to track monthly posts automatically.',
      ideas:'Content ideas', goals:'Instagram goals', goalPh:'e.g. Reach 1,000 followers', noGoals:'No goals yet. Add your first one.',
      allDone:'All caught up! 🎉', day:'Day', del:'Remove goal',
      eyebrow:'your instagram', title:'Set up your profile', photo:'Change photo', remove:'Remove', user:'Instagram username',
      userHint:'Enter your username without the @ symbol.', type:'Account type', goal:'Posts per month goal',
      auto:'Leave Followers, Posts or Reels empty to fill them automatically from your diary and analytics.', save:'Save profile' },
    ta: { followers:'Followers', posts:'Posts', reels:'Reels', visit:'Profile paarunga ↗', setup:'Profile set pannunga ↗', add:'Add',
      addId:'Instagram ID add pannunga', edit:'Edit pannunga', personal:'Personal', creator:'Creator', business:'Business',
      month:'POSTING —', monthNote:'Upload mudichadhaa mark pannina naatkal-la irundhu count aagum.', noStart:'Monthly posts auto-va track panna Day 1 date choose pannunga.',
      ideas:'Content ideas', goals:'Instagram goals', goalPh:'e.g. 1,000 followers reach pannanum', noGoals:'Goals innum illa. Modhal goal add pannunga.',
      allDone:'Ellam mudinjuduchu! 🎉', day:'Day', del:'Goal remove pannunga',
      eyebrow:'unga instagram', title:'Profile set pannunga', photo:'Photo maathunga', remove:'Remove', user:'Instagram username',
      userHint:'@ illama username type pannunga.', type:'Account type', goal:'Maadhathukku post goal',
      auto:'Followers, Posts, Reels-a khaali-a vittaa diary & analytics-la irundhu auto-va fill aagum.', save:'Profile save pannunga' }
  };
  const t = k => T[lang()][k];
  const ig = () => (state.ig = state.ig || {});
  const hasNum = v => v !== undefined && v !== null && v !== '';
  const fmtN = n => (n === null || n === undefined) ? '—' : Number(n).toLocaleString();
  const isUp = n => !!(state.days && state.days[n] && state.days[n].upload);
  const isDone = n => { const d = state.days && state.days[n]; return !!(d && d.shoot && d.edit && d.upload); };

  const css = document.createElement('style');
  css.textContent = `
  main>section#igDash{grid-column:1/-1}
  main>section.panel:nth-of-type(4){grid-column:1/-1}
  @media(min-width:900px){main>section#igDash{max-width:980px;width:100%;justify-self:center}}
  .ig-profile{display:flex;align-items:center;gap:12px}
  .ig-avatar{width:64px;height:64px;flex:none;border-radius:50%;background:var(--soft) center/cover no-repeat;display:grid;place-items:center;font-size:26px;box-shadow:0 0 0 3px var(--accent)}
  .ig-who{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;align-items:flex-start}
  .ig-who strong{font-size:17px;overflow-wrap:anywhere}
  .ig-visit{display:block;text-align:center;text-decoration:none;margin-top:12px}
  .ig-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
  .ig-stat{background:var(--soft);border-radius:16px;padding:12px 6px;text-align:center}
  .ig-stat b{display:block;font:800 22px Arial,sans-serif;color:var(--accent)}
  .ig-stat small{font:11px Arial,sans-serif;letter-spacing:.8px;text-transform:uppercase;color:var(--muted)}
  .ig-month{margin-top:14px}
  .ig-cols{display:grid;grid-template-columns:1fr;gap:16px;margin-top:14px}
  @media(min-width:760px){.ig-cols{grid-template-columns:1fr 1fr}}
  .ig-cols h3{font:800 11px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:var(--muted);margin:0 0 8px}
  .ig-idea{display:flex;gap:8px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:12px;padding:9px 10px;margin-bottom:6px;font:13px Arial,sans-serif}
  .ig-idea .dn{flex:none;font-weight:800;color:var(--accent);font-size:11px;letter-spacing:.5px;text-transform:uppercase}
  .ig-goal{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--line);font:13px Arial,sans-serif}
  .ig-goal:first-child{border-top:0}
  .ig-goal input{accent-color:var(--accent);width:18px;height:18px;flex:none}
  .ig-goal span{flex:1;min-width:0;overflow-wrap:anywhere}
  .ig-goal.done span{text-decoration:line-through;color:var(--muted)}
  .ig-goal button{border:0;background:transparent;color:var(--muted);font-size:18px;padding:0 4px}
  .pm-photo{display:flex;align-items:center;gap:14px;margin:12px 0}`;
  document.head.appendChild(css);

  function setAvatar(el, url) { el.style.backgroundImage = url ? `url("${url}")` : ''; el.textContent = url ? '' : '✿'; }

  function drawDash() {
    if (!$('igDash')) return;
    const g = ig(), h = (state.handle || '').replace(/^@/, '');
    const an = state.analytics || [];
    $('handleText').textContent = h ? '@' + h : t('addId');
    const type = ['personal', 'creator', 'business'].includes(g.type) ? g.type : 'creator';
    $('igType').textContent = t(type);
    $('editProfile').textContent = t('edit');
    const a = $('profileLink');
    a.textContent = h ? t('visit') : t('setup');
    a.href = h ? 'https://www.instagram.com/' + encodeURIComponent(h) + '/' : '#';
    a.onclick = h ? null : e => { e.preventDefault(); showProfile(); };
    setAvatar($('igAvatar'), g.avatar);

    const sorted = [...an].sort((x, y) => String(x.date).localeCompare(String(y.date)));
    const autoF = sorted.length ? sorted[sorted.length - 1].followers : null;
    let uploaded = 0; for (let n = 1; n <= 100; n++) if (isUp(n)) uploaded++;
    $('igFollowers').textContent = fmtN(hasNum(g.followers) ? g.followers : autoF);
    $('igPosts').textContent = fmtN(hasNum(g.posts) ? g.posts : (uploaded || (state.startDate ? 0 : null)));
    $('igReels').textContent = fmtN(hasNum(g.reels) ? g.reels : (an.length || null));
    $('igFollowersL').textContent = t('followers'); $('igPostsL').textContent = t('posts'); $('igReelsL').textContent = t('reels');

    /* monthly progress */
    const goal = Math.max(1, Number(g.monthlyGoal) || 12), now = new Date();
    let count = 0;
    if (state.startDate) for (let n = 1; n <= 100; n++) {
      if (!isUp(n)) continue;
      const d = dateFor(n);
      if (d && d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) count++;
    }
    const mName = now.toLocaleDateString(lang() === 'ta' ? 'en-IN' : undefined, { month: 'long' }).toUpperCase();
    $('igMonthTitle').textContent = lang() === 'ta' ? mName + ' POSTING' : t('month') + ' ' + mName;
    $('igMonthCount').textContent = count + ' / ' + goal;
    $('igMonthBar').style.width = Math.min(100, Math.round(count / goal * 100)) + '%';
    $('igMonthNote').textContent = state.startDate ? t('monthNote') : t('noStart');

    /* content ideas: next 3 unfinished days */
    $('igIdeasT').textContent = t('ideas');
    const todayN = state.startDate ? Math.round((new Date().setHours(0, 0, 0, 0) - new Date(state.startDate + 'T00:00:00').getTime()) / 86400000) + 1 : 1;
    const from = Math.min(100, Math.max(1, todayN));
    const box = $('igIdeas'); box.innerHTML = '';
    let shown = 0;
    for (let n = from; n <= 100 && shown < 3; n++) {
      if (isDone(n)) continue;
      shown++;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ig-idea';
      const dn = document.createElement('span'); dn.className = 'dn'; dn.textContent = t('day') + ' ' + n;
      const tx = document.createElement('span'); tx.textContent = ideaFor(n)[0];
      b.append(dn, tx);
      b.onclick = () => openDay(n);
      box.appendChild(b);
    }
    if (!shown) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = t('allDone'); box.appendChild(p); }

    /* goals */
    $('igGoalsT').textContent = t('goals');
    $('igGoalInput').placeholder = t('goalPh'); $('igGoalAdd').textContent = t('add');
    const gb = $('igGoals'); gb.innerHTML = '';
    const goals = g.goals || [];
    if (!goals.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = t('noGoals'); gb.appendChild(p); }
    goals.forEach((o, i) => {
      const row = document.createElement('div'); row.className = 'ig-goal' + (o.done ? ' done' : '');
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!o.done;
      cb.onchange = () => { ig().goals[i].done = cb.checked; save(); };
      const sp = document.createElement('span'); sp.textContent = o.t;
      const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.title = x.ariaLabel = t('del');
      x.onclick = () => { ig().goals.splice(i, 1); save(); };
      row.append(cb, sp, x); gb.appendChild(row);
    });

    /* profile modal labels */
    const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
    set('pmEyebrow', t('eyebrow')); set('pmTitle', t('title')); set('pmPhotoBtn', t('photo')); set('pmPhotoDel', t('remove'));
    set('pmUserL', t('user')); set('pmUserHint', t('userHint')); set('pmTypeL', t('type'));
    set('pmFollowersL', t('followers')); set('pmPostsL', t('posts')); set('pmReelsL', t('reels')); set('pmGoalL', t('goal'));
    set('pmAutoHint', t('auto')); set('saveProfile', t('save'));
    const sel = $('accountType'); if (sel) ['personal', 'creator', 'business'].forEach((v, i) => sel.options[i].textContent = t(v));
  }

  /* goals add */
  const addGoal = () => {
    const v = $('igGoalInput').value.trim(); if (!v) return;
    (ig().goals = ig().goals || []).push({ t: v, done: false });
    $('igGoalInput').value = ''; save();
  };
  $('igGoalAdd').onclick = addGoal;
  $('igGoalInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addGoal(); } });

  /* profile modal */
  let pending;  // undefined = unchanged, '' = removed, string = new photo
  showProfile = function () {
    const g = ig(); pending = undefined;
    $('handleInput').value = state.handle || '';
    $('accountType').value = ['personal', 'creator', 'business'].includes(g.type) ? g.type : 'creator';
    $('pmFollowers').value = hasNum(g.followers) ? g.followers : '';
    $('pmPosts').value = hasNum(g.posts) ? g.posts : '';
    $('pmReels').value = hasNum(g.reels) ? g.reels : '';
    $('pmGoal').value = g.monthlyGoal || 12;
    setAvatar($('pmAvatar'), g.avatar);
    $('profileBackdrop').classList.add('show');
  };
  $('editProfile').onclick = () => showProfile();
  $('pmPhotoBtn').onclick = () => $('pmPhotoFile').click();
  $('pmPhotoDel').onclick = () => { pending = ''; setAvatar($('pmAvatar'), ''); };
  $('pmPhotoFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const S = 192, c = document.createElement('canvas'); c.width = c.height = S;
      const m = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
      pending = c.toDataURL('image/jpeg', 0.82); setAvatar($('pmAvatar'), pending); URL.revokeObjectURL(url);
    };
    img.src = url; e.target.value = '';
  };
  const numOrNull = id => { const v = $(id).value.trim(); return v === '' ? null : Math.max(0, Math.round(Number(v) || 0)); };
  $('saveProfile').onclick = () => {
    const g = ig();
    state.handle = $('handleInput').value.trim().replace(/^@/, '');
    g.type = $('accountType').value;
    g.followers = numOrNull('pmFollowers'); g.posts = numOrNull('pmPosts'); g.reels = numOrNull('pmReels');
    g.monthlyGoal = Math.max(1, numOrNull('pmGoal') || 12);
    if (pending !== undefined) g.avatar = pending;
    save(); closeModal('profileBackdrop');
  };

  /* keep in sync */
  const _save = save; save = function () { _save.apply(this, arguments); drawDash(); };
  const _lang = applyLanguage; applyLanguage = function () { _lang.apply(this, arguments); drawDash(); if (window.diaryMenuLang) window.diaryMenuLang(); };
  const _dp = drawProfile; drawProfile = function () { _dp.apply(this, arguments); drawDash(); };
  $('languageSelect').addEventListener('change', () => { drawDash(); if (window.diaryMenuLang) window.diaryMenuLang(); });
  drawDash();
  if (window.diaryMenuLang) window.diaryMenuLang();
})();
