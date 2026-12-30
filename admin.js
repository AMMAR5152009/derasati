const form = document.querySelector('form'), box = document.getElementById('password');
const note = document.getElementById('note'), out = document.getElementById('out'), send = form.querySelector('button');
const said = {
  wrong: 'كلمة السر غير صحيحة.',
  wait: 'محاولات كثيرة. انتظر 15 دقيقة ثم حاول من جديد.',
  not_ready: 'كلمة سر الصفحة لم تُضبط بعد في Supabase، أو أقصر من 12 حرفًا.',
};
// Never show the page inside another site's frame.
if (self !== top) form.remove();
form.addEventListener('submit', async e => {
  e.preventDefault();
  send.disabled = true;
  note.textContent = 'لحظة…';
  try {
    const r = await fetch('https://qbssgjdkqwqpoogcgnpc.supabase.co/functions/v1/site', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({do: 'admin', password: box.value}),
    });
    const d = await r.json();
    if (r.ok) {
      for (const k of ['total', 'today', 'week', 'wrong']) document.getElementById(k).textContent = Number(d[k]).toLocaleString('en');
      note.textContent = '';
      form.hidden = true;
      out.hidden = false;
    } else note.textContent = said[d.error] || 'الخادم لا يرد الآن. حاول بعد قليل.';
  } catch { note.textContent = 'لا يوجد اتصال. تأكد من الإنترنت ثم حاول من جديد.'; }
  box.value = '';
  send.disabled = false;
});
document.getElementById('out-button').addEventListener('click', () => location.reload());
