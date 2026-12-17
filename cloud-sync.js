(() => {
  const SUPABASE_URL = 'https://cgjmqzqfdfknontdwhcj.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_tua5qYLBxzo4IpeGmvRKCg_8mLUcrJp';

  const KEY = 'my100DayDiary_v2';
  const CUSTOM_KEY = 'my100DayDiary_customIdeas_v2';

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  let currentUser = null;
  let saveTimer = null;
  let loadingCloud = false;

  // Create login panel
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.id = 'accountPanel';
  panel.innerHTML = `
    <div class="panel-head">
      <strong>YOUR PRIVATE DIARY ACCOUNT</strong>
      <span id="accountStatus">Not signed in</span>
    </div>
    <input class="field" id="accountEmail"
      type="email" placeholder="Email address">
    <input class="field" id="accountPassword"
      type="password" placeholder="Password"
      style="margin-top:8px">
    <div class="row" style="margin-top:10px">
      <button class="btn primary" id="signupBtn">Sign up</button>
      <button class="btn" id="loginBtn">Log in</button>
    </div>
    <button class="btn" id="logoutBtn"
      style="display:none;margin-top:8px">Log out</button>
    <p class="reminder-note" id="accountMessage">
      Create an account to keep your diary private and synced.
    </p>
  `;

  document.querySelector('main').prepend(panel);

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

  // Account logout
  $('logoutBtn').onclick = async () => {
    if (!confirm('Log out of this diary account?')) return;

    await client.auth.signOut();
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

    $('accountStatus').textContent = user.email;
    $('logoutBtn').style.display = 'block';
    $('signupBtn').style.display = 'none';
    $('loginBtn').style.display = 'none';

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
})();
