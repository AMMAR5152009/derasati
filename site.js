// Tells the server that the download button was pressed.
for (const a of document.querySelectorAll('a.get')) a.addEventListener('click', () => {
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
