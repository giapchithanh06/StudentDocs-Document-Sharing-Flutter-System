// Bản demo (GitHub Pages): thay thế firebase/app và firebase/auth.
// Không gọi Firebase thật. Mặc định đã đăng nhập sẵn tài khoản admin demo.
const KEY = 'studentdocs_demo_session';
const listeners = new Set();

function readSession() {
  const raw = sessionStorage.getItem(KEY);
  if (raw === 'signed_out') return null;
  if (!raw) return { email: 'admin@huit.edu.vn' };
  try { return JSON.parse(raw); } catch { return null; }
}

function makeUser(session) {
  if (!session) return null;
  return {
    uid: 'demo-' + session.email,
    email: session.email,
    emailVerified: true,
    getIdToken: async () => 'demo-token',
  };
}

const auth = { currentUser: makeUser(readSession()) };

function setSession(session) {
  sessionStorage.setItem(KEY, session ? JSON.stringify(session) : 'signed_out');
  auth.currentUser = makeUser(session);
  listeners.forEach((cb) => cb(auth.currentUser));
}

export function getDemoEmail() {
  return auth.currentUser?.email || null;
}

// ----- firebase/app -----
export function initializeApp() {
  return { name: 'demo' };
}

// ----- firebase/auth -----
export function getAuth() {
  return auth;
}

export function onAuthStateChanged(_auth, cb) {
  listeners.add(cb);
  setTimeout(() => cb(auth.currentUser), 0);
  return () => listeners.delete(cb);
}

export async function signInWithEmailAndPassword(_auth, email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) throw new Error('Vui lòng nhập email');
  setSession({ email: normalized });
  return { user: auth.currentUser };
}

export async function signOut() {
  setSession(null);
}
