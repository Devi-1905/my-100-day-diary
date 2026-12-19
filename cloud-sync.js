(() => {
  const SUPABASE_URL = 'https://cgjmqzqfdfknontdwhcj.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_tua5qYLBxzo4IpeGmvRKCg_8mLUcrJp';

  const KEY = 'my100DayDiary_v2';
  const CUSTOM_KEY = 'my100DayDiary_customIdeas_v2';

  // If the login library could not load (for example offline), the diary still works locally.
  if (!window.supabase) { console.warn('Login service unavailable; running without cloud sync.'); return; }

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  let currentUser = null;
  let saveTimer = null;
  let loadingCloud = false;

  // Create login panel
  const overlay = document.createElement('div');
overlay.id = 'accountOverlay';

overlay.style.cssText = `
  position:fixed;
  inset:0;
  z-index:99999;
  background:rgba(0,0,0,.65);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:20px;
`;

const panel = document.createElement('section');
panel.className = 'panel';
panel.style.cssText = `
  width:100%;
  max-width:380px;
  margin:0;
  box-sizing:border-box;
`;

panel.innerHTML = `
  <div class="panel-head">
    <strong>YOUR PRIVATE DIARY</strong>
    <span>Account</span>
  </div>

  <p>Create an account or log in to access your diary.</p>

  <input class="field" id="accountEmail"
    type="email" placeholder="Email address">

  <input class="field" id="accountPassword"
    type="password" placeholder="Password"
    style="margin-top:10px">

  <div class="row" style="margin-top:14px">
    <button class="btn primary" id="signupBtn">Sign up</button>
    <button class="btn" id="loginBtn">Log in</button>
  </div>

  <p class="reminder-note" id="accountMessage">
    Your diary is private to your account.
  </p>
  <button class="btn" id="skipLoginBtn" style="width:100%;margin-top:6px">Continue without account</button>
`;

overlay.appendChild(panel);
document.body.appendChild(overlay);

const accountBadge = { style: {} };

  const $ = id => document.getElementById(id);
  const message = text => $('accountMessage').textContent = text;

  // Account signup
  $('signupBtn').onclick = async () => {
    const email = $('accountEmail').value.trim();
    const password = $('accountPassword').value;

    if (!email || password.length < 6) {
      message('Enter a valid email and a password of at least 6 characters.');
      return;
    }

    message('Creating your account...');

    const { error } = await client.auth.signUp({
      email,
      password
    });

    message(error ? error.message :
      'Signup successful! Check your email if confirmation is required.');
  };

  // Account login
  $('loginBtn').onclick = async () => {
    const email = $('accountEmail').value.trim();
    const password = $('accountPassword').value;

    message('Logging in...');

    const { error } = await client.auth.signInWithPassword({
      email,
      password
    });

    if (error) message(error.message);
  };

  $('skipLoginBtn').onclick = () => { overlay.style.display = 'none'; };

  // Account logout
  const doLogout = async () => {
  if (!confirm('Log out of your diary account?')) return;

  const { error } = await client.auth.signOut();

  if (error) {
    message('Logout issue: ' + error.message);
    return;
  }

  localStorage.removeItem(KEY);
  localStorage.removeItem(CUSTOM_KEY);
  location.reload();
};

  function scheduleCloudSave() {
    if (!currentUser || loadingCloud) return;

    clearTimeout(saveTimer);
    saveTimer = setTimeout(uploadDiary, 1000);
  }

  async function uploadDiary() {
    if (!currentUser || loadingCloud) return;

    const data = {
      appState: state,
      customIdeas: localStorage.getItem(CUSTOM_KEY)
    };

    const { error } = await client
      .from('diary_data')
      .upsert({
        user_id: currentUser.id,
        data,
        updated_at: new Date().toISOString()
      });

    if (error) {
      message('Cloud save issue: ' + error.message);
    } else {
      message('Your diary is synced to your account.');
    }
  }

  async function loadDiary(user) {
    currentUser = user;
    loadingCloud = true;

        $('accountOverlay').style.display = 'none';
accountBadge.style.display = 'flex';

    message('Loading your private diary...');

    const { data, error } = await client
      .from('diary_data')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      loadingCloud = false;
      message('Could not load diary: ' + error.message);
      return;
    }

    if (data && data.data) {
      state = data.data.appState || {};
      localStorage.setItem(KEY, JSON.stringify(state));

      if (data.data.customIdeas) {
        localStorage.setItem(CUSTOM_KEY, data.data.customIdeas);
      } else {
        localStorage.removeItem(CUSTOM_KEY);
      }

      render();
      renderAnalytics();
      drawProfile();
      applyLanguage();
    } else {
      // First login: upload this device's existing diary
      await uploadFirstDiary(user);
    }

    loadingCloud = false;
    message('Your private diary is ready.');
  }

  async function uploadFirstDiary(user) {
    const data = {
      appState: state,
      customIdeas: localStorage.getItem(CUSTOM_KEY)
    };

    const { error } = await client
      .from('diary_data')
      .insert({
        user_id: user.id,
        data
      });

    if (error) {
      message('Initial sync issue: ' + error.message);
    }
  }

  // Keep the existing diary save function
  const originalSave = save;

  save = function () {
    originalSave();
    scheduleCloudSave();
  };

  // Also sync custom day edits
  const originalSetItem = Storage.prototype.setItem;

  Storage.prototype.setItem = function (key, value) {
    originalSetItem.call(this, key, value);

    if (key === CUSTOM_KEY) {
      scheduleCloudSave();
    }
  };

  // Restore account session
  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      message(error.message);
      return;
    }

    if (data.session) {
      loadDiary(data.session.user);
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session && !currentUser) {
      loadDiary(session.user);
    }
  });

  window.diaryCloud = {
    getUser: () => currentUser,
    getToken: async () => { const { data } = await client.auth.getSession(); return data.session ? data.session.access_token : null; },
    showLogin: () => { overlay.style.display = 'flex'; },
    logout: doLogout,
    changePassword: async pw => (await client.auth.updateUser({ password: pw })).error
  };
  document.dispatchEvent(new Event('diaryCloudReady'));
  client.auth.onAuthStateChange(() => document.dispatchEvent(new Event('diaryAuthChanged')));
})();
