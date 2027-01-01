// The review form for friends. Answers go to the "reviews" table, which visitors can add to but never read.
const $ = id => document.getElementById(id), form = $('review');
const QUESTIONS = { stars: 'Overall, out of 5', outfits: 'Outfits matched the style', face: 'Face and colours felt right', again: 'Would use again', loved: 'Liked most', fix: 'Confusing, wrong or missing', name: 'Name' };
for (const box of form.querySelectorAll('[data-options]')) {
  const { name, options } = box.dataset;
  box.innerHTML = options.split(',').map((o, i) => `<label><input type="radio" name="${name}" id="${name}-${i}" value="${o}" required>${o}</label>`).join('');
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  const button = form.querySelector('[type=submit]'), answer = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  button.disabled = true; $('byChat').hidden = true;
  $('reviewNote').textContent = 'Sending…';
  try {
    const { accounts } = await fetch('api/config').then(r => r.json());
    const res = await fetch(accounts.url + '/rest/v1/reviews', { method: 'POST', headers: { apikey: accounts.key, 'content-type': 'application/json', prefer: 'return=minimal' }, body: JSON.stringify({ ...answer, stars: +answer.stars }) });
    if (!res.ok) throw new Error(`reviews answered ${res.status}`);
    form.hidden = true; $('thanks').hidden = false; $('thanks').focus();
  } catch (err) {
    console.error(err.message);
    $('reviewNote').textContent = 'That did not send, but your answers are still here. Try again, or send them on WhatsApp to the friend who shared this.';
    $('byChat').href = 'https://wa.me/?text=' + encodeURIComponent('My Facet review\n' + Object.entries(QUESTIONS).filter(([k]) => answer[k]).map(([k, q]) => `${q}: ${answer[k]}`).join('\n'));
    $('byChat').hidden = false;
  }
  button.disabled = false;
});
