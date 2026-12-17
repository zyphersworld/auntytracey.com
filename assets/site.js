// Aunty Tracey TV: channels, eras, the dial, and the 3D room.
// Everything here is an enhancement: with no JavaScript the page shows
// all three channels stacked in a flat TV, and every link still works.

const root = document.documentElement;
const $ = id => document.getElementById(id);
const ERA_KEY = 'aunty-tracey-tv-era', VIEW_KEY = 'aunty-tracey-tv-view';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const channels = [...document.querySelectorAll('.show > .channel')];
const ids = channels.map(c => c.id);
const labels = { home: 'Tracey’s channel guide', radio: 'Radio replay', video: 'Music television' };
const names = { home: 'Home', radio: 'Radio', video: 'Video' };
const notes = {
  '40': 'Front room, 1940s. Australia won’t get television until 1956, but Aunty’s always been early.',
  '50': 'Lounge, 1956. The telly’s arrived and the whole street has come over. Somebody bring a plate.',
  '60': 'Lounge, 1960s. The rabbit ears need a quarter turn and someone has to stand there holding them.',
  '70': 'Lounge, 1970s. Colour arrived in March 1975 and Nan turned it straight up to orange.',
  '80': 'Rumpus room, 1980s. The video’s been flashing 12:00 since Christmas.',
  '90': 'Playroom, 1990s. Don’t sit so close, you’ll get square eyes.',
  '00': 'Lounge, 2000s. The plasma weighs more than the ute and runs nearly as hot.',
  '10': 'Living area, 2010s. Mounted by three blokes, one stud finder and a lot of opinions.',
  'now': 'Living room, today. The remote is down the side of the couch. It’s always down the side of the couch.',
  '30': 'Lounge, 2030s. The screen shimmers like a galah at sunset.',
  '2040': 'Lounge, 2040s. A hologram in the lounge and still nothing on.',
  '2050': 'Lounge, 2050s, low orbit. Reception’s ripper up here.',
};

const select = $('era'), back = $('era-back'), fwd = $('era-forward');
const dial = $('dial'), badge = $('channel-badge'), status = $('status');
const note = $('room-note'), viewBtn = $('view'), ident = $('ident');
const eras = [...select.options].map(o => o.value);
let current = ids.indexOf(location.hash.slice(1));
if (current < 0) current = 0;

function save(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }

/* ---------- channels ---------- */
function show(i, { announce = true, focus = false, burst = true } = {}) {
  current = (i + ids.length) % ids.length;
  const id = ids[current];
  channels.forEach((c, n) => {
    const off = n !== current;
    c.classList.toggle('off', off);
    c.inert = off;
    if (off) c.setAttribute('aria-hidden', 'true'); else c.removeAttribute('aria-hidden');
  });
  document.querySelectorAll('.channels a').forEach(a => {
    if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  $('screen-label').textContent = labels[id];
  badge.textContent = String(current + 1).padStart(2, '0');
  dial.style.setProperty('--turn', (current * 120 - 35) + 'deg');
  if (room) room.turnKnob(current);
  if (burst) snow();
  if (!reduce.matches) {
    root.classList.remove('tuning'); void root.offsetWidth; root.classList.add('tuning');
    setTimeout(() => root.classList.remove('tuning'), 700);
  }
  if (announce) status.textContent = `Channel ${current + 1}, ${names[id]}`;
  if (focus) channels[current].querySelector('h1,h2').focus({ preventScroll: true });
}
channels.forEach(c => c.querySelector('h1,h2').setAttribute('tabindex', '-1'));

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const i = ids.indexOf(a.hash.slice(1));
  if (i < 0) return;
  e.preventDefault();
  history.replaceState(null, '', a.hash);
  show(i, { focus: true });
});
addEventListener('hashchange', () => { const i = ids.indexOf(location.hash.slice(1)); if (i > -1) show(i); });
dial.hidden = false;
dial.addEventListener('click', () => {
  show(current + 1);
  history.replaceState(null, '', '#' + ids[current]);
});

/* ---------- a burst of static between channels ---------- */
const snowCanvas = $('snow'), sctx = snowCanvas.getContext('2d');
let snowImg = null;
function snow() {
  if (reduce.matches) return;
  const { width: w, height: h } = snowCanvas;
  snowImg = snowImg || sctx.createImageData(w, h);
  const d = snowImg.data, bw = ['40', '50', '60'].includes(root.dataset.era);
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() * 255;
    d[i] = v; d[i + 1] = bw ? v : v * (0.85 + Math.random() * 0.3); d[i + 2] = bw ? v : v * (0.85 + Math.random() * 0.3); d[i + 3] = 255;
  }
  sctx.putImageData(snowImg, 0, 0);
  snowCanvas.classList.remove('on'); void snowCanvas.offsetWidth; snowCanvas.classList.add('on');
}

/* ---------- eras ---------- */
function setEra(value, { announce = true } = {}) {
  if (!eras.includes(value)) value = '70';
  root.dataset.era = value;
  select.value = value;
  const i = eras.indexOf(value);
  back.setAttribute('aria-disabled', i === 0); fwd.setAttribute('aria-disabled', i === eras.length - 1);
  note.innerHTML = '';
  const b = document.createElement('b'); b.textContent = 'The room';
  note.append(b, notes[value]);
  save(ERA_KEY, value);
  if (!reduce.matches) {
    root.classList.remove('switching'); void root.offsetWidth; root.classList.add('switching');
    setTimeout(() => root.classList.remove('switching'), 500);
  }
  if (announce) status.textContent = `TV era: ${select.selectedOptions[0].text}`;
  syncRoom();
}
select.addEventListener('change', () => setEra(select.value));
back.addEventListener('click', () => { const i = eras.indexOf(select.value); if (i > 0) setEra(eras[i - 1]); });
fwd.addEventListener('click', () => { const i = eras.indexOf(select.value); if (i < eras.length - 1) setEra(eras[i + 1]); });
$('era-controls').hidden = false;
note.hidden = false;

/* ---------- YouTube, only when asked ---------- */
const stage = $('video-stage'), play = $('play');
stage.hidden = false;
play.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/ZvlSg5TjhW4?autoplay=1&rel=0';
  f.title = 'Joyride: Aunty Tracey’s Cookies (official video)';
  f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  stage.replaceChildren(f);
  f.focus();
});

/* ---------- Aussie As replays, only when asked ---------- */
// 3WAY FM publishes the show's replays through Omny Studio and uses this
// same player on its own program page. Nothing from Omny loads before the
// press, so the page stays light and makes no third-party requests.
const replays = $('replay-stage'), playReplays = $('play-replays');
replays.hidden = false;
playReplays.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = 'https://omny.fm/shows/aussie-as/playlists/podcast/embed?style=cover';
  f.title = 'Aussie As replays from 3WAY FM';
  f.allow = 'autoplay; clipboard-write';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  replays.replaceChildren(f);
  f.focus();
});

/* ---------- the 3D room ---------- */
let room = null, wanted = root.classList.contains('tv3d-pending'), booting = null, unavailable = false;
const capable = 'WebGL2RenderingContext' in window;

async function syncRoom() {
  if (!room || !wanted) { if (room) room.clear(); root.classList.remove('tv3d', 'tv3d-pending'); return; }
  const era = root.dataset.era;
  root.classList.add('tv3d-pending');
  const ok = await room.setEra(era);
  if (root.dataset.era !== era || !room) return;
  // an era without a 3D set shows the flat one
  root.classList.toggle('tv3d', ok);
  root.classList.toggle('tv3d-pending', ok);
  if (ok) room.turnKnob(current); else room.clear();
}

async function boot() {
  if (booting) return booting;
  booting = (async () => {
    ident.textContent = 'Warming up';
    try {
      const { start } = await import('./tv3d/engine.js');
      root.classList.add('tv3d-pending');
      room = start(engineArgs());
      if (!room) throw new Error('no WebGL2');
      const ok = await room.init(root.dataset.era);
      if (!ok) throw new Error('this device would struggle');
      room.turnKnob(current);
      await syncRoom();
      return true;
    } catch (err) {
      console.info('Showing the flat TV:', err.message);
      if (room) room.stop();
      room = null; wanted = false; unavailable = true;
      root.classList.remove('tv3d', 'tv3d-pending');
      viewBtn.setAttribute('aria-pressed', 'false');
      $('view-controls').hidden = true;
      return false;
    } finally {
      ident.textContent = 'On air';
    }
  })();
  return booting;
}
function engineArgs() {
  return { stage: $('stage'), canvas: $('room3d'), tv: $('tv'), face: $('face'), dial, reducedMotion: reduce.matches, force: +(new URLSearchParams(location.search).get('force') || 0) };
}

if (capable) {
  $('view-controls').hidden = false;
  viewBtn.setAttribute('aria-pressed', String(wanted));
  viewBtn.addEventListener('click', async () => {
    wanted = viewBtn.getAttribute('aria-pressed') !== 'true';
    viewBtn.setAttribute('aria-pressed', String(wanted));
    save(VIEW_KEY, wanted ? '3d' : 'flat');
    if (wanted && !room) { booting = null; const ok = await boot(); status.textContent = ok ? '3D room on' : 'The 3D room is not available on this device'; }
    else { syncRoom(); status.textContent = wanted ? '3D room on' : '3D room off'; }
  });
}

setEra(root.dataset.era, { announce: false });
show(current, { announce: false, burst: false });
if (wanted) {
  // let the page paint first, then build the room
  (window.requestIdleCallback || setTimeout)(() => boot(), { timeout: 600 });
}
