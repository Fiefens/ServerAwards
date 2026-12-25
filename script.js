'use strict';

/* ---------- The programme: edit text and running order here ---------- */
const AWARDS = [
  { img: '01', intro: 'The Most Beautiful Award', to: 'Maddy', why: 'For being beautiful!' },
  { img: '02', intro: 'The award for Most Time Spent In Timeout', to: 'Diamondaviation', why: 'For continuously not following the rules.' },
  { img: '03', intro: 'The award for Best Sports Page', to: 'Soonersvibes', why: 'For running that page like the navy and not letting fame get to your head!' },
  { img: '05', intro: 'The Underpaid Award', to: 'Fiefene', why: 'For doing tons of unpaid behind-the-scenes work that I could not handle! For example, presenting these awards!' },
  { img: '06', intro: 'The You Say The Most When You Say Nothing At All Award', to: 'My401k', why: 'For letting reactions take the lead!' },
  { img: '07', intro: 'The Here in Spirit Award', to: 'Deeksha and Akita', why: 'For joining this server! Thank you!' },
  { img: '08', intro: 'The award for Most Profound', to: 'Wyatt West', why: '' },
  { img: '09', intro: 'The award for Best Wordle', to: 'William', why: 'For aceing that wordle sometimes!' },
  { img: '10', intro: 'The award for Best Drama', to: 'Pearl', why: 'For clocking people' },
  { img: '11', intro: 'The Humbling Award', to: 'Reese', why: 'For humbling me.' },
  { img: '12', intro: 'The Gone but not Forgotten Award', to: 'Queenie', why: 'For his or her genuine kindness in all situations.' },
  { img: '13', intro: 'The Hmmmmm Award', to: 'Bruhboy2', why: 'For funny how he only pulls up when diamondaviations in timeout...' },
  { img: '14', intro: 'The Truth Bomb Award', to: 'ToyStory3', why: 'For how everything they say is true and awesome!' },
  { img: '00', intro: 'The Mod of the Year Award', to: 'Ben Cox', why: 'For demonstrating outstanding teamwork, collaboration, and results in completing assigned goals successfully.' },
];
const VOLUME = 0.8;      // the mp3 itself is already 5 dB quieter than the original
const SCREENS = 0.75;    // screen heights of scrolling per unit of scene length

/* ---------- Build the scenes ---------- */
const $ = (id) => document.getElementById(id);
const stage = $('stage'), track = $('track'), veil = $('veil'), music = $('music');
const [apeL, apeR] = document.querySelectorAll('.ape');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scenes = [];

// Text is split into letters so they can start apart and join together.
function joinText(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = 'join ' + cls;
  const sr = document.createElement('span');
  sr.setAttribute('aria-hidden', 'true');
  text.split(' ').forEach((word, i) => {
    if (i) sr.append(' ');
    const w = document.createElement('span');
    w.className = 'w';
    for (const ch of word) {
      const l = document.createElement('span');
      l.className = 'l';
      l.textContent = ch;
      w.append(l);
    }
    sr.append(w);
  });
  el.append(sr);
  el.setAttribute('aria-label', text);
  if (tag === 'p') el.setAttribute('role', 'text');
  return el;
}

function addScene(len, cls, ...children) {
  const el = document.createElement('section');
  el.className = 'scene ' + cls;
  el.append(...children);
  stage.append(el);
  const s = { el, len, award: cls === 'award', start: 0, img: el.querySelector('img'),
    joins: [...el.querySelectorAll('.join')].map((node) => ({ node, letters: [] })), shown: false };
  scenes.push(s);
  return s;
}

function button(text, fn) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'go'; b.textContent = text;
  b.addEventListener('click', fn);
  return b;
}

addScene(1, 'text', joinText('h1', 'big', 'The Server Awards'),
  joinText('p', 'mid', 'A place where dreams come true'),
  button('Begin the ceremony', () => { play(); goTo(1); }));
addScene(1.1, 'text', joinText('p', 'big', "It's time for a very serious ceremony"),
  joinText('p', 'small', 'scroll'));

const certs = [];
AWARDS.forEach((a, i) => {
  if (i === AWARDS.length - 1) addScene(1.1, 'text', joinText('p', 'big', 'One award remains'));
  addScene(1.2, 'text', joinText('h2', 'big', a.intro), joinText('p', 'mid', 'goes to...'));
  const img = new Image(1600, 1123);
  img.className = 'cert';
  img.alt = `${a.intro}, presented to ${a.to}. ${a.why}`;
  img.decoding = 'sync';
  img.dataset.src = `assets/awards/${a.img}.webp`;
  certs.push(img);
  addScene(1.6, 'award', img, joinText('p', 'mid', a.to));
});
addScene(1, 'text', joinText('p', 'big', 'congratulations all'));

let total = 0;
for (const s of scenes) { s.start = total; total += s.len; }
const FADE = 0.36;
// The last scene never leaves, so scrolling ends once it has fully arrived.
const end = scenes[scenes.length - 1].start + FADE + 0.1;
track.style.height = `calc(${end * SCREENS} * 100vh + 100vh)`;
if (CSS.supports('height', '1lvh')) track.style.height = `calc(${end * SCREENS} * 100lvh + 100lvh)`;

const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
function goTo(i) {
  const s = scenes[i];
  scrollTo({ top: (s.start + s.len / 2) / end * maxScroll(), behavior: calm ? 'auto' : 'smooth' });
}

/* ---------- Measure letters ---------- */
function measure() {
  const mid = stage.clientWidth / 2;
  for (const s of scenes) for (const j of s.joins) {
    j.letters = [...j.node.querySelectorAll('.l')].map((el) => {
      let x = el.offsetWidth / 2, n = el;
      while (n && n !== s.el) { x += n.offsetLeft; n = n.offsetParent; }
      return { el, dx: x - mid };
    });
  }
  for (const s of scenes) s.last = -1;
}

/* ---------- Helix ---------- */
const canvas = $('helix'), ctx = canvas.getContext('2d');
const diamond = new Image();
diamond.src = 'assets/diamond.png';
let W = 0, H = 0;
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  measure();
}

function drawHelix(rise) {
  ctx.clearRect(0, 0, W, H);
  if (!diamond.complete || !diamond.naturalWidth) return;
  const radius = Math.min(W * 0.36, H * 0.34);
  const size = Math.max(15, Math.min(W, H) * 0.036);
  const step = size * (W > H ? 0.56 : 0.8);
  const twist = (Math.PI * 2) / (Math.max(H * 0.92, radius * 2.2) / step);
  const first = Math.floor(rise / step) - 2;
  const rows = Math.ceil(H / step) + 5;
  const dots = [];
  for (let i = first; i < first + rows; i++) {
    const y = i * step - rise;
    const a = i * twist;
    const x = Math.cos(a), z = Math.sin(a);
    dots.push([x, y, z, 1], [-x, y, -z, 1]);
    if (((i % 5) + 5) % 5 === 0) {
      for (let k = 1; k < 10; k++) { const t = 1 - k / 5; dots.push([x * t, y, z * t, 0.42]); }
    }
  }
  dots.sort((p, q) => p[2] - q[2]);
  for (const [x, y, z, scale] of dots) {
    const depth = (z + 1) / 2;
    const persp = 0.78 + depth * 0.34;
    const s = size * scale * (0.55 + depth * 0.75);
    ctx.globalAlpha = 0.16 + depth * 0.8;
    ctx.drawImage(diamond, W / 2 + x * radius * persp - s / 2, y + z * radius * 0.16 - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}

/* ---------- Scene state ---------- */
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const smooth = (t) => t * t * (3 - 2 * t);

function render(p, sinceLoad) {
  let presence = 0, awardness = 0;
  scenes.forEach((s, i) => {
    const t = p - s.start;
    let inn = i === 0 ? clamp(sinceLoad / 3.2) : clamp(t / FADE);
    const out = i === scenes.length - 1 ? 0 : clamp((t - (s.len - FADE)) / FADE);

    const visible = inn > 0 && out < 1;
    if (visible !== s.shown) { s.el.style.visibility = visible ? 'visible' : 'hidden'; s.shown = visible; s.last = -1; }
    if (!visible) return;
    const alpha = smooth(inn) * (1 - smooth(out));
    presence = Math.max(presence, alpha);
    if (s.award) awardness = Math.max(awardness, alpha);
    const key = inn + out * 2;
    if (key === s.last) return;
    s.last = key;

    // Arrive from the centre, leave upwards.
    s.el.style.opacity = alpha;
    s.el.style.transform = `translateY(${-out * out * 34}vh) scale(${calm ? 1 : 0.86 + 0.14 * ease(inn)})`;
    s.joins.forEach((j, n) => {
      const local = clamp((inn - n * 0.12) / (1 - n * 0.12));
      const spread = calm ? 0 : 1.15 * (1 - ease(local));
      j.node.style.opacity = smooth(local);
      for (const l of j.letters) l.el.style.transform = spread ? `translateX(${l.dx * spread}px)` : 'none';
    });
  });
  veil.style.opacity = presence;
  const apeIn = clamp(sinceLoad / 5);
  const gap = calm ? 0 : (1 - presence) * 5;
  const lift = calm ? 0 : Math.sin(sinceLoad * 0.6) * 0.8;
  const op = apeIn * (0.3 + 0.35 * presence + 0.2 * awardness);
  apeL.style.opacity = apeR.style.opacity = op;
  apeL.style.transform = `translate(${-gap}vw, calc(-50% + ${lift}vh))`;
  apeR.style.transform = `translate(${gap}vw, calc(-50% + ${lift}vh)) scaleX(-1)`;
}

/* ---------- Certificates ---------- */
// GitHub's servers sometimes stall partway through a file. If a certificate has not
// arrived within STALL ms, the same file is also requested from jsDelivr (a public
// mirror of this repo), then from GitHub again. Whichever finishes first is used.
const STALL = 1500;
const MIRROR = 'https://cdn.jsdelivr.net/gh/Fiefens/ServerAwards@main/';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchCert(path) {
  for (let round = 0; round < 4; round++) {
    const stop = new AbortController();
    const get = async (url, delay) => {
      await wait(delay);
      const res = await fetch(url, { signal: stop.signal });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return res.blob();
    };
    const timer = setTimeout(() => stop.abort(), 20000);
    try {
      return await Promise.any([
        get(path, 0), get(MIRROR + path, STALL), get(`${path}?retry=${round}`, STALL * 4),
      ]);
    } catch { await wait(1000 * (round + 1)); } finally { clearTimeout(timer); stop.abort(); }
  }
  return null;
}

// Each certificate stays invisible until it is fully ready, then fades in,
// so a slow download never shows as an empty box.
async function loadCert(img) {
  const blob = await fetchCert(img.dataset.src);
  img.src = blob ? URL.createObjectURL(blob) : img.dataset.src;
  await img.decode().catch(() => {});
  img.classList.add('ready');
}
// The large music file waits its turn, unless someone presses play first.
Promise.all(certs.map((img) => loadCert(img))).then(() => {
  if (music.paused && music.preload === 'none') music.preload = 'auto';
});

/* ---------- Music ---------- */
// Browsers only allow sound after a click, tap or key press, so the music starts with
// the Begin button, or with the first of those if someone scrolls past it.
const GESTURES = ['pointerup', 'touchend', 'keydown'];
const SONG = ['assets/ceremony.mp3', MIRROR + 'assets/ceremony.mp3'];
let started = false;
function play() {
  if (started) return;
  started = true;
  music.volume = 0;
  music.play().catch((err) => { if (err.name === 'NotAllowedError') started = false; });
}
for (const type of GESTURES) addEventListener(type, play, { passive: true });

// Fades the song in once it is really playing. If it freezes, carries on from the same
// spot using the other source, then gives that one longer to respond.
let songAt = 0, stuck = 0, patience = 1500, source = 0;
setInterval(() => {
  if (!started || (music.paused && !music.error)) return;
  if (music.currentTime !== songAt) {
    songAt = music.currentTime;
    stuck = 0;
    music.volume = Math.min(VOLUME, music.volume + VOLUME / 30);
  } else if ((stuck += 100) >= patience) {
    stuck = 0;
    patience = 7000;
    source = 1 - source;
    music.src = SONG[source];
    music.currentTime = songAt;
    music.play().catch(() => {});
  }
}, 100);

/* ---------- Loop ---------- */
let shownP = 0, rise = 0, then = 0, began = 0;
function frame(now) {
  if (!began) { began = then = now; }
  const dt = Math.min(0.25, (now - then) / 1000);
  then = now;
  const target = scrollY / maxScroll() * end;
  const diff = target - shownP;
  const move = Math.abs(diff) < 0.0005 ? diff : diff * (1 - Math.exp(-dt * 6));
  shownP += move;
  // Always rising, faster while scrolling.
  rise += dt * H * (calm ? 0.01 : 0.055) + (calm ? 0 : Math.abs(move) * H * 0.35);
  drawHelix(rise);
  render(shownP, (now - began) / 1000);
  requestAnimationFrame(frame);
}

addEventListener('resize', resize);
const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve();
fontsReady.then(() => { resize(); requestAnimationFrame(frame); });
if (document.fonts) document.fonts.ready.then(measure);
