/* Instagram dashboard: profile, followers/posts/reels, monthly progress, content ideas, goals */
(() => {
  const $ = id => document.getElementById(id);
  const lang = () => (state.language === 'ta' ? 'ta' : 'en');
  const T = {
    en: { followers:'Followers', posts:'Posts', reels:'Reels', visit:'Visit profile ↗', setup:'Set up profile ↗', add:'Add',
      addId:'Add your Instagram ID', edit:'Edit', personal:'Personal', creator:'Creator', business:'Business',
      month:'POSTING IN', growth:'Followers growth', growthNone:'No data yet. Type your followers in Edit, or add a check-in below.', growthOne:'Add one more day to see your growth.', change:'Change', monthLabel:'Posts this month', monthManual:'Typed by you in Edit.', cropHint:'Drag the photo to move it. Use the slider to zoom.', fitL:'Fit', fillL:'Fill', useL:'Use photo', cancelL:'Cancel', footer:'Your progress, dates, notes and analytics are saved on this device, and synced to your account when you are logged in.', syncOn:'Auto-synced from Instagram · ', connect:'Connect Instagram', refreshL:'Refresh', monthNote:'Counted from days you marked as uploaded.', noStart:'Choose a Day 1 date to track monthly posts automatically.',
      ideas:'Content ideas', goals:'Instagram goals', goalPh:'e.g. Reach 1,000 followers', noGoals:'No goals yet. Add your first one.',
      allDone:'All caught up! 🎉', day:'Day', del:'Remove goal',
      eyebrow:'your instagram', title:'Set up your profile', photo:'Change photo', remove:'Remove', user:'Instagram username',
      userHint:'Enter your username without the @ symbol.', type:'Account type', goal:'Posts per month goal',
      auto:'Leave Followers, Posts, Reels or Posts this month empty to fill them automatically from your diary and analytics.', save:'Save profile' },
    ta: { followers:'Followers', posts:'Posts', reels:'Reels', visit:'Profile paarunga ↗', setup:'Profile set pannunga ↗', add:'Add',
      addId:'Instagram ID add pannunga', edit:'Edit pannunga', personal:'Personal', creator:'Creator', business:'Business',
      month:'POSTING —', growth:'Followers growth', growthNone:'Innum data illa. Edit-la followers type pannunga illa check-in add pannunga.', growthOne:'Growth paarka innoru naal data add pannunga.', change:'Maatram', monthLabel:'Indha maadham posts', monthManual:'Neengal Edit-la type pannadhu.', cropHint:'Photo-va drag pannunga. Zoom-ku slider use pannunga.', fitL:'Fit', fillL:'Fill', useL:'Photo use pannunga', cancelL:'Cancel', footer:'Unga progress, dates, notes, analytics ellaam indha device-la save aagum. Login pannirundha unga account-layum sync aagum.', syncOn:'Instagram-la irundhu auto sync · ', connect:'Instagram connect pannunga', refreshL:'Refresh', monthNote:'Upload mudichadhaa mark pannina naatkal-la irundhu count aagum.', noStart:'Monthly posts auto-va track panna Day 1 date choose pannunga.',
      ideas:'Content ideas', goals:'Instagram goals', goalPh:'e.g. 1,000 followers reach pannanum', noGoals:'Goals innum illa. Modhal goal add pannunga.',
      allDone:'Ellam mudinjuduchu! 🎉', day:'Day', del:'Goal remove pannunga',
      eyebrow:'unga instagram', title:'Profile set pannunga', photo:'Photo maathunga', remove:'Remove', user:'Instagram username',
      userHint:'@ illama username type pannunga.', type:'Account type', goal:'Maadhathukku post goal',
      auto:'Followers, Posts, Reels, Indha maadham posts-a khaali-a vittaa diary & analytics-la irundhu auto-va fill aagum.', save:'Profile save pannunga' }
  };
  const t = k => T[lang()][k];
  const ig = () => (state.ig = state.ig || {});
  const hasNum = v => v !== undefined && v !== null && v !== '';
  const fmtN = n => (n === null || n === undefined) ? '—' : Number(n).toLocaleString();
  const todayKey = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const monthKey = () => todayKey().slice(0, 7);
  function followerPoints() {
    const m = new Map();
    (state.analytics || []).forEach(x => { if (Number(x.followers) > 0) m.set(x.date, Number(x.followers)); });
    (state.igHistory || []).forEach(x => { if (Number(x.followers) > 0) m.set(x.date, Number(x.followers)); });
    return [...m].sort((a, b) => a[0].localeCompare(b[0])).slice(-12);
  }
  function followerNow() {
    const p = followerPoints(); if (p.length) return p[p.length - 1][1];
    const g = ig(); return hasNum(g.followers) ? g.followers : null;
  }
  const isUp = n => !!(state.days && state.days[n] && state.days[n].upload);
  const isDone = n => { const d = state.days && state.days[n]; return !!(d && d.shoot && d.edit && d.upload); };

  const css = document.createElement('style');
  css.textContent = `
  main>section#igDash{grid-column:1/-1}
  main>section.panel:nth-of-type(4){grid-column:1/-1}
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
  .pm-photo{display:flex;align-items:center;gap:14px;margin:20px 0 14px}`;
  document.head.appendChild(css);

  function setAvatar(el, url) { el.style.backgroundImage = url ? `url("${url}")` : ''; el.textContent = url ? '' : '✿'; }

  function drawDash() {
    if (!$('igDash')) return;
    const g = ig(), h = (state.handle || '').replace(/^@/, '');
    const an = state.analytics || [];
    $('handleText').textContent = h ? '@' + h : t('addId');
    const liveType = state.igLive && ({ BUSINESS: 'business', MEDIA_CREATOR: 'creator' })[state.igLive.type];
    const type = liveType || (['personal', 'creator', 'business'].includes(g.type) ? g.type : 'creator');
    $('igType').textContent = t(type);
    $('editProfile').textContent = t('edit');
    const a = $('profileLink');
    a.textContent = h ? t('visit') : t('setup');
    a.href = h ? 'https://www.instagram.com/' + encodeURIComponent(h) + '/' : '#';
    a.onclick = h ? null : e => { e.preventDefault(); showProfile(); };
    setAvatar($('igAvatar'), g.avatar || (state.igLive && state.igLive.picture) || '');

    const sorted = [...an].sort((x, y) => String(x.date).localeCompare(String(y.date)));
    const withF = sorted.filter(x => Number(x.followers) > 0);
    const autoF = withF.length ? withF[withF.length - 1].followers : null;
    let uploaded = 0; for (let n = 1; n <= 100; n++) if (isUp(n)) uploaded++;
    const live = state.igLive || null;
    $('igFollowers').textContent = fmtN(live && hasNum(live.followers) ? live.followers : followerNow());
    $('igPosts').textContent = fmtN(live && hasNum(live.posts) ? live.posts : hasNum(g.posts) ? g.posts : (uploaded || (state.startDate ? 0 : null)));
    $('igReels').textContent = fmtN(live && hasNum(live.reels) ? live.reels : hasNum(g.reels) ? g.reels : (an.length || null));
    $('igFollowersL').textContent = t('followers'); $('igPostsL').textContent = t('posts'); $('igReelsL').textContent = t('reels');

    /* sync status */
    let sy = $('igSync');
    if (!sy) { sy = document.createElement('div'); sy.id = 'igSync'; sy.className = 'muted'; sy.style.cssText = 'margin-top:8px;text-align:center'; document.querySelector('.ig-stats').after(sy); }
    const cb = $('igConnect'), canConnect = cb && cb.closest('.row') && !cb.closest('.row').hidden;
    sy.innerHTML = '';
    if (live && live.updated) {
      sy.append(t('syncOn') + new Date(live.updated).toLocaleString() + ' ');
      const r = document.createElement('button'); r.type = 'button'; r.className = 'btn small'; r.textContent = '↻ ' + t('refreshL');
      r.onclick = () => cb && cb.click(); sy.append(r);
    } else if (canConnect) {
      const c = document.createElement('button'); c.type = 'button'; c.className = 'btn small'; c.textContent = '🔗 ' + t('connect');
      c.onclick = () => cb.click(); sy.append(c);
    }

    /* monthly progress */
    const goal = Math.max(1, Number(g.monthlyGoal) || 12), now = new Date();
    let count = 0;
    if (state.startDate) for (let n = 1; n <= 100; n++) {
      if (!isUp(n)) continue;
      const d = dateFor(n);
      if (d && d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) count++;
    }
    const manualM = g.monthPosts && g.monthPosts.m === monthKey() ? Number(g.monthPosts.n) : null;
    if (manualM !== null) count = manualM;
    const mName = now.toLocaleDateString(lang() === 'ta' ? 'en-IN' : undefined, { month: 'long' }).toUpperCase();
    $('igMonthTitle').textContent = lang() === 'ta' ? mName + ' POSTING' : t('month') + ' ' + mName;
    $('igMonthCount').textContent = count + ' / ' + goal;
    $('igMonthBar').style.width = Math.min(100, Math.round(count / goal * 100)) + '%';
    $('igMonthNote').textContent = manualM !== null ? t('monthManual') : (state.startDate ? t('monthNote') : t('noStart'));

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
    set('pmFollowersL', t('followers')); set('pmPostsL', t('posts')); set('pmReelsL', t('reels')); set('pmGoalL', t('goal')); set('pmMonthL', t('monthLabel'));
    set('pmAutoHint', t('auto')); set('pmCropHint', t('cropHint')); set('pmFit', t('fitL')); set('pmFill', t('fillL')); set('pmCropOk', t('useL')); set('pmCropCancel', t('cancelL')); set('saveProfile', t('save'));
    const sel = $('accountType'); if (sel) ['personal', 'creator', 'business'].forEach((v, i) => sel.options[i].textContent = t(v));
    const ft = document.querySelector('footer'); if (ft) ft.textContent = t('footer');
    drawFollowers();
  }

  /* followers growth chart (from typed numbers and check-ins) */
  function syncFollowerTiles() {
    const pts = followerPoints(), a = $('latestFollowers'), c = $('followerChange');
    if (!a || !c || !pts.length) return;
    a.textContent = pts[pts.length - 1][1].toLocaleString();
    const diff = pts[pts.length - 1][1] - pts[0][1];
    c.textContent = (diff > 0 ? '+' : '') + diff.toLocaleString();
  }
  function drawFollowers() {
    syncFollowerTiles();
    let box = $('followersChart');
    if (!box) {
      box = document.createElement('div'); box.className = 'detail-block'; box.id = 'followersChart';
      const anchor = $('viewsChart'); if (anchor) anchor.before(box); else $('analyticsPanel').append(box);
    }
    const pts = followerPoints(), h3 = document.createElement('h3'); h3.textContent = t('growth');
    box.replaceChildren(h3);
    if (pts.length < 2) {
      const p = document.createElement('p'); p.className = 'muted';
      p.textContent = pts.length ? fmtN(pts[0][1]) + ' · ' + t('growthOne') : t('growthNone');
      box.append(p); return;
    }
    const W = 600, H = 140, P = 14, vals = pts.map(x => x[1]), min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
    const xy = pts.map((x, i) => [P + i * (W - 2 * P) / (pts.length - 1), H - P - (x[1] - min) / span * (H - 2 * P)]);
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.cssText = 'width:100%;max-height:150px;display:block';
    const line = document.createElementNS(NS, 'polyline');
    line.setAttribute('points', xy.map(q => q.join(',')).join(' '));
    line.setAttribute('fill', 'none'); line.setAttribute('stroke', 'currentColor'); line.setAttribute('stroke-width', '4');
    line.setAttribute('stroke-linejoin', 'round'); line.setAttribute('stroke-linecap', 'round'); line.style.color = 'var(--accent)';
    svg.append(line);
    xy.forEach(q => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', q[0]); c.setAttribute('cy', q[1]); c.setAttribute('r', 5.5); c.style.fill = 'var(--accent)'; svg.append(c); });
    const diff = vals[vals.length - 1] - vals[0];
    const cap = document.createElement('p'); cap.className = 'muted'; cap.style.cssText = 'display:flex;justify-content:space-between;gap:8px;margin:6px 0 0';
    const a1 = document.createElement('span'); a1.textContent = pts[0][0] + ' · ' + fmtN(vals[0]);
    const a2 = document.createElement('span'); a2.textContent = pts[pts.length - 1][0] + ' · ' + fmtN(vals[vals.length - 1]);
    cap.append(a1, a2);
    const ch = document.createElement('p'); ch.style.cssText = 'margin:6px 0 0;font-weight:800;color:var(--accent)';
    ch.textContent = t('change') + ': ' + (diff > 0 ? '+' : '') + diff.toLocaleString();
    const wrap = document.createElement('div'); wrap.style.cssText = 'max-width:600px;margin:0 auto';
    wrap.append(svg, cap, ch); box.append(wrap);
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
    $('pmMonth').value = g.monthPosts && g.monthPosts.m === monthKey() ? g.monthPosts.n : '';
    setAvatar($('pmAvatar'), g.avatar);
    $('profileBackdrop').classList.add('show');
  };
  $('editProfile').onclick = () => showProfile();
  $('pmPhotoBtn').onclick = () => $('pmPhotoFile').click();
  $('pmPhotoDel').onclick = () => { pending = ''; setAvatar($('pmAvatar'), ''); };
  /* photo cropper: drag to move, slider to zoom, Fit / Fill */
  const S = 240, OUT = 256;
  const crop = document.createElement('div');
  crop.id = 'pmCrop'; crop.hidden = true; crop.style.cssText = 'margin:0 0 14px;text-align:center';
  crop.innerHTML = `<canvas id="pmCanvas" width="${S}" height="${S}" style="width:${S}px;height:${S}px;max-width:100%;border-radius:50%;touch-action:none;cursor:grab;background:#fff;box-shadow:0 0 0 3px var(--accent)"></canvas>
    <p class="reminder-note" id="pmCropHint"></p>
    <input type="range" id="pmZoom" style="width:80%;accent-color:var(--accent)" step="0.001">
    <div class="row" style="justify-content:center;margin-top:8px"><button type="button" class="btn small" id="pmFit"></button><button type="button" class="btn small" id="pmFill"></button><button type="button" class="btn primary small" id="pmCropOk"></button><button type="button" class="btn small" id="pmCropCancel"></button></div>`;
  document.querySelector('.pm-photo').after(crop);
  const cv = $('pmCanvas'), cx = cv.getContext('2d'), zoom = $('pmZoom');
  let img = null, sc = 1, ox = 0, oy = 0, fitSc = 1, fillSc = 1, drag = null;
  const clampPos = () => {
    const w = img.width * sc, h = img.height * sc;
    ox = w <= S ? (S - w) / 2 : Math.min(0, Math.max(S - w, ox));
    oy = h <= S ? (S - h) / 2 : Math.min(0, Math.max(S - h, oy));
  };
  const paint = (ctx, k) => {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, S * k, S * k);
    ctx.drawImage(img, ox * k, oy * k, img.width * sc * k, img.height * sc * k);
  };
  const redraw = () => { clampPos(); paint(cx, 1); zoom.value = sc; };
  const setScale = ns => {
    const cxm = S / 2, cym = S / 2, r = ns / sc;
    ox = cxm - (cxm - ox) * r; oy = cym - (cym - oy) * r; sc = ns; redraw();
  };
  zoom.oninput = () => setScale(Number(zoom.value));
  $('pmFit').onclick = () => setScale(fitSc);
  $('pmFill').onclick = () => setScale(fillSc);
  cv.addEventListener('pointerdown', e => { if (!img) return; drag = { x: e.clientX, y: e.clientY, ox, oy }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', e => { if (!drag) return; const k = S / cv.getBoundingClientRect().width; ox = drag.ox + (e.clientX - drag.x) * k; oy = drag.oy + (e.clientY - drag.y) * k; redraw(); });
  const endDrag = () => { drag = null; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  cv.addEventListener('wheel', e => { if (!img) return; e.preventDefault(); setScale(Math.min(Number(zoom.max), Math.max(Number(zoom.min), sc * (e.deltaY < 0 ? 1.08 : 0.92)))); }, { passive: false });
  $('pmCropCancel').onclick = () => { crop.hidden = true; img = null; };
  $('pmCropOk').onclick = () => {
    if (!img) return;
    const out = document.createElement('canvas'); out.width = out.height = OUT;
    paint(out.getContext('2d'), OUT / S);
    pending = out.toDataURL('image/jpeg', 0.88); setAvatar($('pmAvatar'), pending);
    crop.hidden = true; img = null;
  };
  $('pmPhotoFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const im = new Image(), url = URL.createObjectURL(f);
    im.onload = () => {
      img = im; fitSc = Math.min(S / im.width, S / im.height); fillSc = Math.max(S / im.width, S / im.height);
      zoom.min = fitSc; zoom.max = fillSc * 3; sc = fillSc; ox = (S - im.width * sc) / 2; oy = (S - im.height * sc) / 2;
      crop.hidden = false; redraw(); crop.scrollIntoView({ block: 'nearest' }); URL.revokeObjectURL(url);
    };
    im.src = url; e.target.value = '';
  };
  const numOrNull = id => { const v = $(id).value.trim(); return v === '' ? null : Math.max(0, Math.round(Number(v) || 0)); };
  $('saveProfile').onclick = () => {
    const g = ig();
    state.handle = $('handleInput').value.trim().replace(/^@/, '');
    g.type = $('accountType').value;
    g.followers = numOrNull('pmFollowers'); g.posts = numOrNull('pmPosts'); g.reels = numOrNull('pmReels');
    g.monthlyGoal = Math.max(1, numOrNull('pmGoal') || 12);
    const mp = numOrNull('pmMonth'); g.monthPosts = mp === null ? null : { m: monthKey(), n: mp };
    if (g.followers > 0) state.igHistory = [...(state.igHistory || []).filter(x => x.date !== todayKey()), { date: todayKey(), followers: g.followers }].slice(-400);
    if (pending !== undefined) g.avatar = pending;
    save(); closeModal('profileBackdrop');
  };

  /* keep in sync */
  const _save = save; save = function () { _save.apply(this, arguments); drawDash(); };
  const _lang = applyLanguage; applyLanguage = function () { _lang.apply(this, arguments); drawDash(); if (window.diaryMenuLang) window.diaryMenuLang(); };
  const _dp = drawProfile; drawProfile = function () { _dp.apply(this, arguments); drawDash(); };
  const _ra = renderAnalytics; renderAnalytics = function () { _ra.apply(this, arguments); drawFollowers(); };
  $('languageSelect').addEventListener('change', () => { drawDash(); if (window.diaryMenuLang) window.diaryMenuLang(); });
  document.querySelectorAll('.ig-stat').forEach(el => { el.style.cursor = 'pointer'; el.onclick = () => showProfile(); });
  drawDash();
  if (window.diaryMenuLang) window.diaryMenuLang();
})();
