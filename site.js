// Tells the server that the download button was pressed.
for (const a of document.querySelectorAll('a.get')) a.addEventListener('click', () => {
  fetch('https://qbssgjdkqwqpoogcgnpc.supabase.co/functions/v1/site', {
    method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json'}, body: '{"do":"press"}'
  }).catch(() => {});
});
