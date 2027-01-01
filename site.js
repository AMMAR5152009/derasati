// Links to sections that moved from the first page to the app's own page.
if (/^#(trip|see|film|ask)$/.test(location.hash) && !document.querySelector(location.hash)) location.replace('derasati.html' + location.hash);

// Tells the server that the download button was pressed.
for (const a of document.querySelectorAll('a[data-count]')) a.addEventListener('click', () => {
  fetch('https://qbssgjdkqwqpoogcgnpc.supabase.co/functions/v1/site', {
    method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json'}, body: '{"do":"press"}'
  }).catch(() => {});
});

// The menu closes after a choice, a press outside it, or Escape.
const menu = document.querySelector('.menu');
document.addEventListener('click', e => {
  if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
});
