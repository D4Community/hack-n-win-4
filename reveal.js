const $ = selector => document.querySelector(selector);
const teaser = $('.teaser');
const intro = $('#intro');
const loop = $('#loop');
const music = $('audio');
const sound = $('#sound');
const replay = $('#replay');
const skip = $('#skip');
const motion = $('#motion');
const fullscreen = $('#fullscreen');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(max-aspect-ratio: 3/5)');
const square = matchMedia('(max-aspect-ratio: 11/10)');

// Seconds into the intro video at which each overlay appears.
const TITLE_AT = 10;
const CUES = [[0.4, 'logo'], [2.5, 'line'], [4.9, '']];

let run = 0;
let paused = false;
let soundOn = false;

const shape = () => portrait.matches ? 'tall' : square.matches ? 'square' : 'wide';
function load(video, name) {
  const src = `assets/${name}-${shape()}.mp4`;
  if (video.getAttribute('src') !== src) video.src = src;
}

function followIntro(id) {
  if (id !== run) return;
  const time = intro.currentTime;
  const cue = CUES.findLast(([at]) => time >= at)?.[1] ?? '';
  if (teaser.dataset.cue !== cue) teaser.dataset.cue = cue;
  if (time >= TITLE_AT && !teaser.classList.contains('titled')) teaser.classList.add('titled', 'landing');
  requestAnimationFrame(() => followIntro(id));
}

async function playIntro() {
  const id = ++run;
  load(intro, 'intro');
  load(loop, 'loop');
  teaser.classList.remove('titled', 'landing');
  teaser.classList.add('playing');
  teaser.dataset.cue = '';
  intro.currentTime = 0;
  intro.muted = !soundOn;
  intro.classList.add('live');
  updateMusic();
  // Never leave visitors on a blank screen if the video cannot start.
  const giveUp = setTimeout(() => id === run && finish(), 6000);
  try {
    await intro.play();
    if (id !== run) return;
    loop.preload = 'auto';
    followIntro(id);
  } catch {
    if (id === run) finish();
  } finally {
    clearTimeout(giveUp);
  }
}

// The loop's first frame continues from the intro's last, so the swap is invisible.
async function finish() {
  const id = ++run;
  teaser.classList.add('titled');
  teaser.classList.remove('playing');
  teaser.dataset.cue = '';
  paused = false;
  updateMotion();
  updateMusic();
  try {
    load(loop, 'loop');
    loop.currentTime = 0;
    await loop.play();
    if (id === run) loop.classList.add('live');
  } catch {
    if (id !== run) return;
    loop.classList.remove('live');
    paused = true;
    updateMotion();
  }
  if (id !== run) return;
  intro.pause();
  intro.classList.remove('live');
}

function updateMotion() {
  motion.classList.toggle('paused', paused);
  motion.setAttribute('aria-label', paused ? 'Play background' : 'Pause background');
}
motion.addEventListener('click', async () => {
  paused = !paused;
  if (paused) loop.pause();
  else await loop.play().then(() => loop.classList.add('live'), () => { paused = true; });
  updateMotion();
});

function updateMusic() {
  music.volume = teaser.classList.contains('playing') ? 0.25 : 0.55;
}
function setSound(on) {
  soundOn = on;
  intro.muted = !on;
  sound.setAttribute('aria-pressed', String(on));
  sound.querySelector('.state').textContent = on ? 'on' : 'off';
}
sound.addEventListener('click', () => {
  setSound(!soundOn);
  if (!soundOn) return music.pause();
  // Pausing before playback begins also rejects, so only undo a genuine failure.
  music.play().catch(error => error.name !== 'AbortError' && setSound(false));
});

if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    change.catch(() => { fullscreen.hidden = true; });
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
  });
}

function start() {
  const still = reducedMotion.matches;
  replay.hidden = skip.hidden = motion.hidden = still;
  if (!still) return playIntro();
  run++;
  intro.pause();
  loop.pause();
  intro.classList.remove('live');
  loop.classList.remove('live');
  teaser.classList.remove('playing', 'landing');
  teaser.classList.add('titled');
}

// Rotating a phone needs a different crop; go straight to the title rather than restart.
function reshape() {
  if (!reducedMotion.matches) finish();
}

sound.hidden = false;
intro.addEventListener('ended', finish);
intro.addEventListener('error', () => teaser.classList.contains('playing') && finish());
replay.addEventListener('click', playIntro);
skip.addEventListener('click', finish);
reducedMotion.addEventListener('change', start);
portrait.addEventListener('change', reshape);
square.addEventListener('change', reshape);
start();
