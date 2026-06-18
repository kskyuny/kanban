// Supabase 클라이언트 — config.js의 값을 사용
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentUser = null;

// ── OAuth ─────────────────────────────────────────────────────
function getRedirectUrl() {
  return window.location.origin + window.location.pathname.replace(/\/$/, '') + '/';
}

async function signInWithGoogle() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: getRedirectUrl() }
  });
  if (error) showAuthError(error.message);
}

async function signInWithGitHub() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo: getRedirectUrl() }
  });
  if (error) showAuthError(error.message);
}

// ── Email ─────────────────────────────────────────────────────
async function signInWithEmail(email, password) {
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) showAuthError(error.message);
}

async function signUpWithEmail(email, password) {
  const { error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: getRedirectUrl() }
  });
  if (error) {
    showAuthError(error.message);
  } else {
    showAuthMessage('✉️ 확인 이메일을 발송했습니다. 받은편지함을 확인해 주세요.');
  }
}

async function signOut() {
  await supabaseClient.auth.signOut();
}

// ── Session 감지 ──────────────────────────────────────────────
supabaseClient.auth.onAuthStateChange(async (event, session) => {
  if (session) {
    currentUser = session.user;
    showApp(session.user);
    if (typeof initBoard === 'function') await initBoard();
  } else {
    currentUser = null;
    if (typeof clearBoard === 'function') clearBoard();
    showAuthScreen();
  }
});

// ── UI 전환 ───────────────────────────────────────────────────
function showApp(user) {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  const emailEl = document.getElementById('user-email');
  if (emailEl) emailEl.textContent = user.email || user.user_metadata?.full_name || '사용자';
}

function showAuthScreen() {
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('app').style.display = 'none';
  clearAuthFeedback();
}

// ── 인증 UI 피드백 ────────────────────────────────────────────
function showAuthError(msg) {
  const el = document.getElementById('auth-feedback');
  el.textContent = msg;
  el.className = 'auth-feedback error';
}

function showAuthMessage(msg) {
  const el = document.getElementById('auth-feedback');
  el.textContent = msg;
  el.className = 'auth-feedback success';
}

function clearAuthFeedback() {
  const el = document.getElementById('auth-feedback');
  if (el) { el.textContent = ''; el.className = 'auth-feedback'; }
}

// ── 이메일 폼 탭 전환 ─────────────────────────────────────────
let authMode = 'login'; // 'login' | 'signup'

function setAuthMode(mode) {
  authMode = mode;
  const loginBtn  = document.getElementById('tab-login');
  const signupBtn = document.getElementById('tab-signup');
  const submitBtn = document.getElementById('email-submit');
  const switchTxt = document.getElementById('auth-switch');

  if (mode === 'login') {
    loginBtn.classList.add('active');
    signupBtn.classList.remove('active');
    submitBtn.textContent = '로그인';
    switchTxt.innerHTML = '계정이 없으신가요? <a href="#" id="switch-link">회원가입</a>';
  } else {
    loginBtn.classList.remove('active');
    signupBtn.classList.add('active');
    submitBtn.textContent = '회원가입';
    switchTxt.innerHTML = '이미 계정이 있으신가요? <a href="#" id="switch-link">로그인</a>';
  }

  document.getElementById('switch-link').addEventListener('click', (e) => {
    e.preventDefault();
    setAuthMode(mode === 'login' ? 'signup' : 'login');
  });

  clearAuthFeedback();
}

// ── 이벤트 바인딩 ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-google').addEventListener('click', signInWithGoogle);
  document.getElementById('btn-github').addEventListener('click', signInWithGitHub);

  document.getElementById('tab-login').addEventListener('click',  () => setAuthMode('login'));
  document.getElementById('tab-signup').addEventListener('click', () => setAuthMode('signup'));

  document.getElementById('email-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email    = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    if (!email || !password) return;
    const btn = document.getElementById('email-submit');
    btn.disabled = true;
    if (authMode === 'login') {
      await signInWithEmail(email, password);
    } else {
      await signUpWithEmail(email, password);
    }
    btn.disabled = false;
  });

  document.getElementById('btn-signout').addEventListener('click', signOut);

  setAuthMode('login');
});
