// Aunty Tracey: menu, show countdown, players that load on press.
const $ = (s, r = document) => r.querySelector(s);
const header = $('header'), nav = $('#nav'), menu = $('.menu');
menu.hidden = false;
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });

// Countdown to Wednesday 10am in Melbourne.
const count = $('#count');
function melbNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { day, mins: +p.hour * 60 + +p.minute };
}
// Summer break: no show on 23 or 30 December. Back Wednesday 6 January 2027, 10am Melbourne
// (that is 23:00 UTC on 5 January, during daylight saving). The notice hides itself from then on.
const BACK = Date.UTC(2027, 0, 5, 23, 0);
const notice = $('#break');
function tick() {
  const left = Math.ceil((BACK - Date.now()) / 60000);
  if (notice) notice.hidden = left <= 0;
  if (left > 0) {
    const d = Math.floor(left / 1440), h = Math.floor(left % 1440 / 60), m = left % 60;
    count.innerHTML = `Back on air in <b>${d}</b>days <b>${h}</b>hrs <b>${m}</b>mins`;
    return;
  }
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
