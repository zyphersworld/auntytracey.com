// Aunty Tracey: menu, era themes, show countdown, players that load on press.
const $ = (s, r = document) => r.querySelector(s);
const header = $('header'), nav = $('#nav'), menu = $('.menu');
menu.hidden = false;
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });

// Eras: the page dresses for the decade.
const quips = {
  '1940s': 'The 1940s: wireless on the sideboard, Nan shushing everyone for the news.',
  '1950s': 'The 1950s: Brylcreem, milk bars and a jukebox that only took threepence.',
  '1960s': 'The 1960s: everyone at the beach, the Holden packed to the roof.',
  '1970s': 'The 1970s: colour telly, a brown couch and Countdown on Sunday.',
  '1980s': 'The 1980s: big hair, bigger shoulder pads, the Walkman on repeat.',
  '1990s': 'The 1990s: mixtapes off the radio, DJ talking over the intro every time.',
  '2000s': 'The 2000s: burnt CDs in the Commodore, Rage on a Saturday morning.',
  '': 'Every era gets a spin on Aussie As. Pick one and the page dresses for it.'
};
const btns = document.querySelectorAll('.eras button');
const setEra = era => {
  if (era) document.documentElement.dataset.era = era; else delete document.documentElement.dataset.era;
  btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.era === era));
  $('#quip').textContent = quips[era];
  try { localStorage.setItem('aunty-era', era); } catch {}
};
btns.forEach(b => b.addEventListener('click', () => setEra(b.dataset.era)));
try { const saved = localStorage.getItem('aunty-era'); if (saved && quips[saved]) setEra(saved); } catch {}

// Countdown to Wednesday 10am in Melbourne.
const count = $('#count');
function melbNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { day, mins: +p.hour * 60 + +p.minute };
}
function tick() {
  const { day, mins } = melbNow();
  const start = 600, end = 740; // 10:00 to about 12:20
  if (day === 3 && mins >= start && mins < end) { count.innerHTML = '<span class="dot" style="background:var(--pink)"></span> Aunty is on air right now. <a href="https://3wayfm.org.au/programs/aussie-as/">Tune in</a>'; return; }
  let diff = ((3 - day + 7) % 7) * 1440 + start - mins;
  if (diff <= 0) diff += 7 * 1440;
  const d = Math.floor(diff / 1440), h = Math.floor(diff % 1440 / 60), m = diff % 60;
  count.innerHTML = `Next show in <b>${d}</b>days <b>${h}</b>hrs <b>${m}</b>mins`;
}
tick(); setInterval(tick, 30000);

// Players load only when asked, so nothing calls out to Omny or YouTube until then.
const player = $('#player');
const srcs = {
  radio: ['https://omny.fm/shows/aussie-as/playlists/podcast/embed?style=cover', 'Aussie As replays from 3WAY FM', 420],
  video: ['https://www.youtube-nocookie.com/embed/ZvlSg5TjhW4?autoplay=1&rel=0', 'Aunty Tracey’s Cookies music video by Joyride', null]
};
document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => {
  const [src, title, h] = srcs[b.dataset.play];
  const f = document.createElement('iframe');
  f.src = src; f.title = title; f.loading = 'lazy';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.style.height = h ? h + 'px' : ''; if (!h) f.style.aspectRatio = '16/9';
  const close = document.createElement('button');
  close.className = 'btn sm close'; close.type = 'button'; close.textContent = 'Close player';
  close.addEventListener('click', () => { player.replaceChildren(); player.hidden = true; b.focus(); });
  player.replaceChildren(f, close); player.hidden = false;
  player.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  f.focus();
}));
