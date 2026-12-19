/* Top-right menu: Log in / Log out, Account settings, Theme, Export, Import */
(() => {
  const css = document.createElement('style');
  css.textContent = `
  #menuSlot{position:absolute;top:10px;right:10px;z-index:5}
  @media(max-width:699px){.hero{padding-top:60px!important}}
  #menuBtn{width:44px;height:44px;border-radius:50%;padding:0;display:grid;place-items:center}
  #menuBtn svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}
  #menuList{display:none;position:absolute;right:0;top:52px;min-width:220px;padding:8px;text-align:left;
    background:var(--paper);border:2px solid var(--line);border-radius:18px;box-shadow:0 12px 30px #0003}
  #menuList.show{display:block}
  #menuList .who{font:12px Arial,sans-serif;color:var(--muted);padding:6px 10px 8px;overflow-wrap:anywhere;border-bottom:1px solid var(--line);margin-bottom:4px}
  #menuList button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;color:var(--ink);
    font:14px Arial,sans-serif;padding:11px 10px;border-radius:11px;text-align:left}
  #menuList button:hover{background:var(--soft)}
  #menuList button[hidden]{display:none}
  #menuList hr{border:0;border-top:1px solid var(--line);margin:4px 0}
  html.dark #menuList{background:#221a38;border-color:#58428a}
  html.dark #menuList button:hover{background:#33264f}`;
  document.head.appendChild(css);

  const slot = document.getElementById('menuSlot');
  if (!slot) return;
  slot.innerHTML = `
    <button class="btn" id="menuBtn" type="button" aria-label="Menu" aria-haspopup="true" aria-expanded="false">
      <svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
    <div id="menuList" role="menu">
      <div class="who" id="menuWho"></div>
      <button type="button" id="miAuth" role="menuitem"></button>
      <button type="button" id="miAccount" role="menuitem">⚙️ <span>Account settings</span></button>
      <hr>
      <button type="button" id="miTheme" role="menuitem"></button>
      <button type="button" id="miInstall" role="menuitem"></button>
      <hr>
      <button type="button" id="miExport" role="menuitem">⬇️ <span>Export backup</span></button>
      <button type="button" id="miImport" role="menuitem">⬆️ <span>Import backup</span></button>
    </div>`;

  const $ = id => document.getElementById(id);
  const lang = () => (typeof state !== 'undefined' && state.language === 'ta') ? 'ta' : 'en';
  const M = {
    en: { menu:'Menu', notIn:'Not logged in', login:'Log in', logout:'Log out', account:'Account settings',
      dark:'Dark theme', light:'Light theme', install:'Install app', exp:'Export backup', imp:'Import backup',
      eyebrow:'account settings', title:'Your account', signed:'Signed in as', cpw:'Change password',
      ph:'New password (min 6 characters)', upd:'Update password', short:'Use at least 6 characters.',
      updating:'Updating…', done:'Password updated.', unavailable:'Account service is not available right now.',
      oTitle:'YOUR PRIVATE DIARY', oText:'Create an account or log in to access your diary.', oEmail:'Email address',
      oPw:'Password', oSign:'Sign up', oLogin:'Log in', oSkip:'Continue without account' },
    ta: { menu:'Menu', notIn:'Login pannala', login:'Login pannunga', logout:'Logout pannunga', account:'Account settings',
      dark:'Dark theme-ku maathunga', light:'Light theme-ku maathunga', install:'App install pannunga', exp:'Backup export pannunga', imp:'Backup import pannunga',
      eyebrow:'account settings', title:'Unga account', signed:'Login pannirukkadhu', cpw:'Password maathunga',
      ph:'Pudhu password (kuraindhadhu 6 ezhuthu)', upd:'Password update pannunga', short:'Kuraindhadhu 6 ezhuthu use pannunga.',
      updating:'Update aagudhu…', done:'Password update aachu.', unavailable:'Account service ippo available illa.',
      oTitle:'UNGA PRIVATE DIARY', oText:'Account create pannunga illa login pannunga.', oEmail:'Email address',
      oPw:'Password', oSign:'Sign up pannunga', oLogin:'Login pannunga', oSkip:'Account illama continue pannunga' }
  };
  const tt = k => M[lang()][k];
  const list = $('menuList'), btn = $('menuBtn');
  const cloud = () => window.diaryCloud;
  const user = () => (cloud() && cloud().getUser()) || null;
  const isDark = () => document.documentElement.classList.contains('dark');

  function refresh() {
    const u = user();
    $('menuWho').textContent = u ? u.email : tt('notIn');
    $('miAuth').innerHTML = u ? '🚪 <span>' + tt('logout') + '</span>' : '🔑 <span>' + tt('login') + '</span>';
    $('miTheme').innerHTML = isDark() ? '☀️ <span>' + tt('light') + '</span>' : '🌙 <span>' + tt('dark') + '</span>';
    $('miInstall').innerHTML = '📲 <span>' + tt('install') + '</span>';
    $('miInstall').hidden = !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    $('miAccount').innerHTML = '⚙️ <span>' + tt('account') + '</span>';
    $('miExport').innerHTML = '⬇️ <span>' + tt('exp') + '</span>';
    $('miImport').innerHTML = '⬆️ <span>' + tt('imp') + '</span>';
    btn.setAttribute('aria-label', tt('menu'));
    const set = (sel, fn) => { const e = document.querySelector(sel); if (e) fn(e); };
    set('#accountSettingsBackdrop .eyebrow', e => e.textContent = tt('eyebrow'));
    set('#accountSettingsBackdrop h2', e => e.textContent = tt('title'));
    set('#asSigned', e => e.textContent = tt('signed'));
    set('#asPwBlock h3', e => e.textContent = tt('cpw'));
    set('#asPw', e => e.placeholder = tt('ph'));
    set('#asSave', e => e.textContent = tt('upd'));
    set('#asLogout', e => e.textContent = tt('logout'));
    set('#accountOverlay strong', e => e.textContent = tt('oTitle'));
    set('#accountOverlay p', e => e.textContent = tt('oText'));
    set('#accountEmail', e => e.placeholder = tt('oEmail'));
    set('#accountPassword', e => e.placeholder = tt('oPw'));
    set('#signupBtn', e => e.textContent = tt('oSign'));
    set('#loginBtn', e => e.textContent = tt('oLogin'));
    set('#skipLoginBtn', e => e.textContent = tt('oSkip'));
  }
  window.diaryMenuLang = refresh;
  const close = () => { list.classList.remove('show'); btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = e => {
    e.stopPropagation(); refresh();
    const open = list.classList.toggle('show');
    btn.setAttribute('aria-expanded', open);
  };
  document.addEventListener('click', e => { if (!slot.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('diaryAuthChanged', refresh);
  document.addEventListener('diaryCloudReady', refresh);

  $('miAuth').onclick = () => {
    close();
    if (!cloud()) return alert(tt('unavailable'));
    user() ? cloud().logout() : cloud().showLogin();
  };

  $('miTheme').onclick = () => {
    const on = !isDark();
    if (window.setDiaryDark) window.setDiaryDark(on);
    else { document.documentElement.classList.toggle('dark', on); try { localStorage.setItem('my100DayDiary_dark', on ? '1' : ''); } catch (_) {} }
    refresh(); close();
  };

  $('miInstall').onclick = () => { close(); if (window.diaryInstall) window.diaryInstall(); };
  addEventListener('appinstalled', refresh);

  $('miExport').onclick = () => { close(); $('exportData').click(); };
  $('miImport').onclick = () => { close(); $('importData').click(); };

  /* Account settings modal */
  const back = document.createElement('div');
  back.className = 'modal-backdrop'; back.id = 'accountSettingsBackdrop';
  back.innerHTML = `
    <article class="modal">
      <div class="modal-top"><span class="eyebrow">account settings</span><button class="close" id="asClose" aria-label="Close">×</button></div>
      <h2>Your account</h2>
      <div class="detail-block">
        <div class="muted" id="asSigned">Signed in as</div>
        <strong id="asEmail" style="overflow-wrap:anywhere"></strong>
      </div>
      <div class="detail-block" id="asPwBlock">
        <h3>Change password</h3>
        <input class="field" id="asPw" type="password" placeholder="New password (min 6 characters)" autocomplete="new-password">
        <button class="btn primary" id="asSave" style="width:100%;margin-top:10px">Update password</button>
        <p class="reminder-note" id="asMsg"></p>
      </div>
      <button class="btn" id="asLogout" style="width:100%">Log out</button>
    </article>`;
  document.body.appendChild(back);
  const closeSettings = () => back.classList.remove('show');
  $('asClose').onclick = closeSettings;
  back.addEventListener('click', e => { if (e.target === back) closeSettings(); });

  $('miAccount').onclick = () => {
    close();
    const u = user();
    if (!u) { cloud() && cloud().showLogin(); return; }
    $('asEmail').textContent = u.email; $('asPw').value = ''; $('asMsg').textContent = '';
    back.classList.add('show');
  };
  $('asSave').onclick = async () => {
    const pw = $('asPw').value;
    if (pw.length < 6) { $('asMsg').textContent = tt('short'); return; }
    $('asMsg').textContent = tt('updating');
    const err = await cloud().changePassword(pw);
    $('asMsg').textContent = err ? err.message : tt('done');
    if (!err) $('asPw').value = '';
  };
  $('asLogout').onclick = () => { closeSettings(); cloud().logout(); };

  refresh();
  setTimeout(refresh, 0);
})();
