// The owner signs in with Google, then gives the page's password. Both are
// checked on the server; this file only asks and shows.
const AUTH = 'https://qbssgjdkqwqpoogcgnpc.supabase.co/auth/v1/';
const KEY = 'sb_publishable_rBTWah_AJbol8qhckkyFxQ_Vp-rXdqP'; // public by design, the app carries it too
const $ = id => document.getElementById(id);
const form = document.querySelector('form'), send = form.querySelector('button'), note = $('note');
const here = location.origin + location.pathname;
let token = null;
const said = {
  not_allowed: 'هذا الحساب غير مسموح له بالدخول.',
  signed_out: 'انتهى وقت الدخول. ادخل بحساب Google من جديد.',
  wrong: 'كلمة السر غير صحيحة.',
  wait: 'محاولات كثيرة. انتظر 15 دقيقة ثم حاول من جديد.',
  not_ready: 'كلمة سر الصفحة لم تُضبط بعد في Supabase، أو أقصر من 12 حرفًا.',
};
const show = name => { $('enter').hidden = name !== 'enter'; form.hidden = name !== 'form'; $('out').hidden = name !== 'out'; };

async function ask(what) {
  try {
    const r = await fetch('https://qbssgjdkqwqpoogcgnpc.supabase.co/functions/v1/site', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...what, token}),
    });
    const d = await r.json();
    if (r.ok) return d;
    note.textContent = said[d.error] || 'الخادم لا يرد الآن. حاول بعد قليل.';
    if (d.error === 'not_allowed' || d.error === 'signed_out') { leave(); show('enter'); }
  } catch { note.textContent = 'لا يوجد اتصال. تأكد من الإنترنت ثم حاول من جديد.'; }
  return null;
}

// Ends this page's sign-in on the server. The app on the phone stays signed in.
function leave() {
  if (token) fetch(AUTH + 'logout?scope=local', {method: 'POST', keepalive: true, headers: {apikey: KEY, Authorization: 'Bearer ' + token}}).catch(() => {});
  token = null;
}

const url64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

$('google').addEventListener('click', async () => {
  const verifier = url64(crypto.getRandomValues(new Uint8Array(48)));
  sessionStorage.setItem('verifier', verifier);
  const challenge = url64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  location.assign(AUTH + 'authorize?' + new URLSearchParams({
    provider: 'google', prompt: 'select_account', redirect_to: here, code_challenge: challenge, code_challenge_method: 's256',
  }));
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  send.disabled = true;
  note.textContent = 'لحظة…';
  const d = await ask({do: 'admin', password: $('password').value});
  $('password').value = '';
  send.disabled = false;
  if (!d) return;
  for (const k of ['total', 'today', 'week', 'wrong']) $(k).textContent = Number(d[k]).toLocaleString('en');
  fetch('version.json', {cache: 'no-store'}).then(r => r.json()).then(v => { $('version').textContent = v.name; }).catch(() => {});
  note.textContent = '';
  leave();
  show('out');
});
$('out-button').addEventListener('click', () => { leave(); location.reload(); });
addEventListener('pagehide', leave);

(async () => {
  // Never show the page inside another site's frame.
  if (self !== top) return document.querySelector('main').remove();
  const back = new URLSearchParams(location.search), code = back.get('code'), verifier = sessionStorage.getItem('verifier');
  sessionStorage.removeItem('verifier');
  if (location.search || location.hash) history.replaceState(null, '', here);
  if (back.get('error')) note.textContent = 'لم يكتمل الدخول. حاول من جديد.';
  if (!code || !verifier) return;
  show('');
  note.textContent = 'لحظة…';
  try {
    const r = await fetch(AUTH + 'token?grant_type=pkce', {
      method: 'POST', headers: {apikey: KEY, 'Content-Type': 'application/json'},
      body: JSON.stringify({auth_code: code, code_verifier: verifier}),
    });
    token = r.ok ? (await r.json()).access_token : null;
  } catch {}
  if (!token) { note.textContent = 'لم يكتمل الدخول. حاول من جديد.'; return show('enter'); }
  if (await ask({do: 'owner'})) { note.textContent = ''; show('form'); $('password').focus(); }
  else if (token) { leave(); show('enter'); }
})();
