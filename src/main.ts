import '@fontsource/fraunces/latin-300.css'; import '@fontsource/fraunces/latin-400.css'; import '@fontsource/figtree/latin-400.css'; import '@fontsource/figtree/latin-600.css';
import './style.css';
import { Beach, shore, type Light } from './beach';
import { at, length, PATTERNS, WORDS } from './breath';
import * as sound from './sound';
import { FEELINGS, HELP, PLACES, REST, SENSES, SMALL, type Place } from './words';
declare const __APP_VERSION__: string;

const store = { get<T>(k: string, or: T): T { try { const s = localStorage.getItem(`lt.${k}`); return s ? (JSON.parse(s) as T) : or; } catch { return or; } }, set(k: string, v: unknown): void { try { localStorage.setItem(`lt.${k}`, JSON.stringify(v)); } catch { /* private window */ } } };
const $ = <T extends HTMLElement = HTMLElement>(q: string, e: ParentNode = document) => e.querySelector<T>(q)!, html = <T extends HTMLElement = HTMLElement>(s: string): T => { const d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstElementChild as T; };
const svg = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { back: '<path d="m14 6-6 6 6 6"/>', day: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>', dusk: '<path d="M3 18h18M6 14a6 6 0 0 1 12 0M12 4v2M4.500 8.500 6 9.800M19.500 8.500 18 9.800"/>', night: '<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>', on: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', off: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', next: '<path d="m10 6 6 6-6 6"/>' };
const beach = new Beach($('#beach') as unknown as HTMLCanvasElement), app = $('#app'), bar = $('#bar'), LIGHTS: Light[] = ['day', 'dusk', 'night'];
const hour = new Date().getHours(); let light: Light = hour >= 7 && hour < 16 ? 'day' : hour >= 16 && hour < 21 ? 'dusk' : 'night';
function setLight(l: Light, now = false): void { light = l; beach.light(l, now); document.body.dataset.light = l; $('#sun').innerHTML = svg(I[l]); $('#sun').setAttribute('aria-label', `Light: ${l}. Change it`); $('meta[name=theme-color]').setAttribute('content', { day: '#cfb48e', dusk: '#6b4643', night: '#1d2436' }[l]); }
const HOME_MIX = { sea: 0.62 }; let mixing = false;

// ---- moving between screens
let leave: (() => void)[] = [], here = 'home', trail: (() => void)[] = [], lock: WakeLockSentinel | null = null;
/** Stops when you leave the screen, so nothing carries on behind your back. */
const onLeave = (f: () => void) => leave.push(f); const later = (f: () => void, ms: number) => { const t = setTimeout(f, ms); onLeave(() => clearTimeout(t)); return t; }; const frames = (f: (t: number, dt: number) => void) => { let on = true, last = performance.now(); const go = (t: number) => { if (!on) return; f(t, Math.min(0.25, (t - last) / 1000)); last = t; requestAnimationFrame(go); }; requestAnimationFrame(go); onLeave(() => { on = false; }); };
function screen(name: string, inner: string, back: (() => void) | null, cls = ''): HTMLElement {
  leave.forEach((f) => f()); leave = []; here = name; document.body.dataset.screen = name; void lock?.release().catch(() => undefined); lock = null; $('#dim').classList.remove('on'); sound.unfade(); if (!mixing) sound.setAll(HOME_MIX); beach.tide = 'swell'; beach.pull = 1.1;
  for (const old of app.querySelectorAll<HTMLElement>(':scope > .screen:not(.out)')) { old.classList.add('out'); old.inert = true; setTimeout(() => old.remove(), 420); } const e = html(`<section class="screen ${cls}">${inner}</section>`); app.append(e); app.scrollTop = 0; trail = back ? [back] : []; const b = $<HTMLButtonElement>('#back'); b.hidden = !back; const h = $('h1,h2,[data-focus]', e); if (h && back) { h.tabIndex = -1; h.focus({ preventScroll: true }); } return e;
}
const awake = () => { void navigator.wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => undefined); };
const tiles = (p: Place[]) => `<div class="tiles">${p.map((k) => `<button data-go="${k}"><span><b>${PLACES[k].name}</b><small>${PLACES[k].about}</small></span>${svg(I.next)}</button>`).join('')}</div>`;
const wire = (e: HTMLElement, back: () => void) => { for (const b of e.querySelectorAll<HTMLElement>('[data-go]')) b.onclick = () => GO[b.dataset.go as Place](back); };

function home(): void {
  const e = screen('home', `<div class="top"><h1>Low Tide</h1><p>Somewhere quiet to go for a few minutes.</p></div><div class="ask"><h2>How are you doing?</h2><div class="feel">${FEELINGS.map((f) => `<button data-f="${f.id}">${f.name}</button>`).join('')}</div><button class="link" data-all>Show me everything</button></div>`, null, 'home');
  for (const b of e.querySelectorAll<HTMLElement>('[data-f]')) b.onclick = () => feeling(b.dataset.f!); $('[data-all]', e).onclick = all;
}
function feeling(id: string): void {
  const f = FEELINGS.find((x) => x.id === id)!; if (id === 'awake') setLight('night'); const e = screen('feeling', `<h2 class="say">${f.say}</h2>${tiles(f.places)}${f.note ? '<p class="note">If it has been like this for a while, or you are thinking about hurting yourself, please <button class="link" data-p>talk to somebody now</button>. You don\'t need a good enough reason.</p>' : ''}`, home); wire(e, () => feeling(id)); const p = $('[data-p]', e); if (p) p.onclick = () => people(() => feeling(id));
}
function all(): void { const e = screen('all', `<h2 class="say">Everything</h2>${tiles(Object.keys(PLACES) as Place[])}<p class="note small">Low Tide ${__APP_VERSION__}. It is a quiet place, not a doctor or a therapist. Nothing you do here is saved or sent anywhere.</p>`, home, 'wide'); wire(e, all); }

// ---- breathe
let pattern = store.get('pattern', 'long'), minutes = store.get('minutes', 3);
function breathe(back: () => void): void {
  const e = screen('breathe', `<h2 class="say">Breathe with the sea</h2><div class="tiles pick" role="radiogroup" aria-label="Pattern">${PATTERNS.map((p) => `<button role="radio" data-p="${p.id}"><span><b>${p.name}</b><small>${p.about}</small></span></button>`).join('')}</div><div class="chips" role="radiogroup" aria-label="How long">${[1, 3, 5, 10].map((m) => `<button role="radio" data-m="${m}">${m} min</button>`).join('')}</div><button class="main" data-start>Start</button><p class="note small">Keep it gentle. If you feel dizzy, stop and breathe the way you normally do.</p>`, back);
  const paint = () => { for (const b of e.querySelectorAll<HTMLElement>('[data-p]')) b.setAttribute('aria-checked', String(b.dataset.p === pattern)); for (const b of e.querySelectorAll<HTMLElement>('[data-m]')) b.setAttribute('aria-checked', String(Number(b.dataset.m) === minutes)); }; paint();
  for (const b of e.querySelectorAll<HTMLElement>('[data-p]')) b.onclick = () => { pattern = b.dataset.p!; store.set('pattern', pattern); paint(); }; for (const b of e.querySelectorAll<HTMLElement>('[data-m]')) b.onclick = () => { minutes = Number(b.dataset.m); store.set('minutes', minutes); paint(); }; $('[data-start]', e).onclick = () => breathing(back);
}
function breathing(back: () => void): void {
  const p = PATTERNS.find((x) => x.id === pattern) ?? PATTERNS[0], rounds = Math.max(1, Math.round((minutes * 60) / length(p))), e = screen('breathing', `<div class="breath"><p class="word" data-focus aria-live="polite">Follow the water</p><p class="count" aria-hidden="true"></p></div><i class="line"><u></u></i>`, () => breathe(back), 'clear'), word = $('.word', e), count = $('.count', e), line = $('.line u', e); awake(); beach.tide = 0.06; let t = -3.4, was = '';
  frames((_, dt) => {
    t += dt; if (t < 0) return; const n = at(p, t); if (n.round >= rounds) { after(back); return; } beach.tide = 0.06 + n.full * 0.76; beach.pull = 5.5; const k = `${n.round}.${n.index}`; if (k !== was) { was = k; word.textContent = WORDS[n.part]; word.classList.remove('in'); void word.offsetWidth; word.classList.add('in'); if (n.part === 'in' && 'vibrate' in navigator && document.hasFocus()) try { navigator.vibrate(18); } catch { /* not allowed, fine */ } } count.textContent = String(n.left); line.style.width = `${(t / (rounds * length(p))) * 100}%`;
  });
}
function after(back: () => void): void { const e = screen('after', '<h2 class="say">There you go.</h2><p class="lead">Take a second before you move. Notice if anything feels a bit different. It is fine if it doesn\'t.</p><div class="row"><button class="main" data-a>Again</button><button data-l>Just listen for a bit</button><button data-h>I\'m good</button></div>', back); $('[data-a]', e).onclick = () => breathing(back); $('[data-l]', e).onclick = () => listen(back); $('[data-h]', e).onclick = home; }

// ---- come back to now
function now(back: () => void): void {
  let i = 0; const e = screen('now', '<div class="sense"></div>', back), box = $('.sense', e); const show = () => {
    if (i >= SENSES.length) { after(back); return; } const s = SENSES[i]; let got = 0; box.innerHTML = `<h2 class="say">${s.ask}</h2><p class="lead">${s.tip}</p><div class="shells">${Array.from({ length: s.n }, (_, k) => `<button aria-label="Found one, ${k + 1} of ${s.n}"></button>`).join('')}</div><p class="note small">Tap one each time you find something.</p><button class="link" data-skip>Skip this one</button>`; box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
    for (const b of box.querySelectorAll<HTMLButtonElement>('.shells button')) b.onclick = () => { if (b.classList.contains('on')) return; b.classList.add('on'); got++; sound.note((got + i) / 10, 0, 0.7); if (got === s.n) { i++; later(show, 900); } }; $('[data-skip]', box).onclick = () => { i++; show(); };
  }; show();
}

// ---- let something go
function letgo(back: () => void): void {
  const e = screen('letgo', '<h2 class="say">What do you want to put down?</h2><form><textarea maxlength="160" rows="2" aria-label="Write it here" placeholder="A worry, a name, a whole day..."></textarea><button class="main">Send it out</button></form><p class="note small">Nobody sees this. It isn\'t saved, and it goes when the tide does.</p>', back), f = $<HTMLFormElement>('form', e), ta = $<HTMLTextAreaElement>('textarea', e); beach.tide = 0.62; if (light === 'day') setLight('dusk');
  const launch = () => { const x = innerWidth * (0.36 + Math.random() * 0.28); return beach.float(x, innerHeight * (1 - shore(x / innerHeight, beach.level) - 0.085)); };
  const items: { l: ReturnType<Beach['float']>; t: HTMLElement }[] = []; ta.onkeydown = (v) => { if (v.key === 'Enter' && !v.shiftKey) { v.preventDefault(); f.requestSubmit(); } };
  f.onsubmit = (v) => { v.preventDefault(); const s = ta.value.trim(); if (!s) { ta.focus(); return; } ta.value = ''; ta.blur(); const l = launch(), t = html('<p class="afloat"></p>'); t.textContent = s; document.body.append(t); items.push({ l, t }); beach.ring(l.x * innerHeight, (1 - l.y) * innerHeight); sound.note(0.35, 0); later(() => sound.note(0.6, 0, 0.6), 420); e.classList.add('sent'); later(() => { e.classList.remove('sent'); $('.say', e).textContent = 'Anything else?'; ta.placeholder = 'Or just watch it go.'; }, 6500); };
  frames(() => { for (const { l, t } of items) { t.style.transform = `translate(-50%, 0) translate(${l.x * innerHeight}px, ${(1 - l.y) * innerHeight + 44}px)`; t.style.opacity = String(Math.max(0, Math.min(1, l.age * 1.5) * (1 - Math.max(0, l.age - 3.5) / 6))); } }); onLeave(() => { items.forEach((i) => i.t.remove()); beach.douse(); });
}

// ---- one small thing
let deck: string[] = [];
function small(back: () => void): void { const e = screen('small', '<p class="lead">One small thing</p><h2 class="say big"></h2><div class="row"><button class="main" data-d>I\'ll do that</button><button data-n>Something else</button></div>', back), h = $('.say', e), pick = () => { if (!deck.length) deck = [...SMALL].sort(() => Math.random() - 0.5); h.textContent = deck.pop()!; h.classList.remove('in'); void h.offsetWidth; h.classList.add('in'); }; pick(); $('[data-n]', e).onclick = () => { sound.note(0.5, 0, 0.5); pick(); }; $('[data-d]', e).onclick = () => { sound.note(0.7, 0); const d = screen('done', '<h2 class="say">Good. Off you go, then.</h2><p class="lead">We\'ll keep the sea running.</p><div class="row"><button class="main" data-n>I did it</button></div>', () => small(back)); $('[data-n]', d).onclick = () => { sound.note(0.4, -0.2); setTimeout(() => sound.note(0.65, 0), 160); setTimeout(() => sound.note(0.9, 0.2), 320); const w = screen('did', '<h2 class="say">Nice one.</h2><p class="lead">That counts. Another, or was that enough for now?</p><div class="row"><button data-a>Another</button><button class="main" data-h>That\'s enough</button></div>', back); $('[data-a]', w).onclick = () => small(back); $('[data-h]', w).onclick = home; }; }; }

// ---- listen
const NAMES: Record<sound.Sound, string> = { sea: 'The sea', rain: 'Rain', wind: 'Wind', night: 'Night', fire: 'Fire', birds: 'Birds', bowl: 'Singing bowl', music: 'Slow music' };
const MIXES: [string, Partial<Record<sound.Sound, number>>][] = [['Beach at night', { sea: 0.65, night: 0.5 }], ['Rain on the tent', { rain: 0.75, wind: 0.35, fire: 0.3 }], ['Slow music', { music: 0.8, sea: 0.35 }], ['Early morning', { birds: 0.6, wind: 0.3, sea: 0.3 }], ['Temple', { bowl: 0.8, rain: 0.35, birds: 0.25 }], ['By the fire', { fire: 0.85, night: 0.35, wind: 0.25 }]];
let sleepAt = 0;
function listen(back: () => void): void {
  mixing = true; const e = screen('listen', `<h2 class="say">Listen</h2><div class="chips mixes">${MIXES.map(([n], i) => `<button data-x="${i}">${n}</button>`).join('')}</div><div class="faders">${sound.SOUNDS.map((s) => `<label><span>${NAMES[s]}</span><input type="range" min="0" max="100" data-s="${s}"></label>`).join('')}</div><p class="sub">Fade out after</p><div class="chips times" role="radiogroup" aria-label="Fade out after">${[0, 15, 30, 60].map((m) => `<button role="radio" data-m="${m}">${m ? `${m} min` : 'Never'}</button>`).join('')}</div><button class="main" data-dark>Dim the screen</button><p class="note small">Keep this page open. Phones usually stop the sound if you lock them, so dimming works better.</p>`, () => { mixing = false; sleepAt = 0; back(); }); awake(); sleepAt = 0;
  const paint = () => { for (const i of e.querySelectorAll<HTMLInputElement>('input')) { const v = Math.round(sound.mix[i.dataset.s as sound.Sound] * 100); i.value = String(v); i.style.setProperty('--v', `${v}%`); } }, times = (m: number) => { for (const b of e.querySelectorAll<HTMLElement>('[data-m]')) b.setAttribute('aria-checked', String(Number(b.dataset.m) === m)); }; const saved = store.get<Partial<Record<sound.Sound, number>> | null>('mix', null); sound.setAll(saved ?? MIXES[0][1]); paint(); times(0);
  for (const b of e.querySelectorAll<HTMLElement>('[data-x]')) b.onclick = () => { sound.setAll(MIXES[Number(b.dataset.x)][1]); store.set('mix', sound.mix); paint(); }; for (const i of e.querySelectorAll<HTMLInputElement>('input')) i.oninput = () => { sound.set(i.dataset.s as sound.Sound, Number(i.value) / 100); i.style.setProperty('--v', `${i.value}%`); store.set('mix', sound.mix); };
  for (const b of e.querySelectorAll<HTMLElement>('[data-m]')) b.onclick = () => { const m = Number(b.dataset.m); sleepAt = m ? performance.now() + m * 60000 : 0; sound.unfade(); times(m); }; $('[data-dark]', e).onclick = () => $('#dim').classList.add('on'); const iv = setInterval(() => { if (sleepAt && performance.now() > sleepAt) { sleepAt = 0; sound.fade(45); $('#dim').classList.add('on'); void lock?.release().catch(() => undefined); } }, 1000); onLeave(() => { clearInterval(iv); mixing = false; });
}

// ---- lie back
function rest(back: () => void): void { setLight('night'); const e = screen('rest', '<p class="word" data-focus aria-live="polite"></p>', back, 'clear'), w = $('.word', e); mixing = false; sound.setAll({ sea: 0.7, music: 0.42 }); awake(); let i = 0; const step = () => { if (i >= REST.length) { after(back); return; } const [s, n] = REST[i++]; w.classList.remove('in'); w.classList.add('away'); later(() => { w.textContent = s; w.classList.remove('away'); void w.offsetWidth; w.classList.add('in'); }, 1100); later(step, n * 1000 + 1100); }; step(); }

// ---- the sand and the water
function touch(e: HTMLElement, f: (x: number, y: number, x0: number, y0: number, first: boolean) => void): void {
  const at2 = new Map<number, [number, number]>(), pad = $('.pad', e); pad.onpointerdown = (v) => { v.preventDefault(); pad.setPointerCapture(v.pointerId); at2.set(v.pointerId, [v.clientX, v.clientY]); f(v.clientX, v.clientY, v.clientX, v.clientY, true); e.classList.add('used'); }; pad.onpointermove = (v) => { const p = at2.get(v.pointerId); if (!p) return; for (const c of v.getCoalescedEvents?.().length ? v.getCoalescedEvents() : [v]) { f(c.clientX, c.clientY, p[0], p[1], false); p[0] = c.clientX; p[1] = c.clientY; } }; pad.onpointerup = pad.onpointercancel = (v) => { at2.delete(v.pointerId); };
}
function draw(back: () => void): void { const e = screen('draw', '<div class="pad"></div><p class="tip">Draw with your finger. Or write something you would like the sea to have.</p><div class="low"><button class="main" data-t>Let the tide in</button></div>', back, 'free'), b = $<HTMLButtonElement>('[data-t]', e); beach.tide = 0; beach.pull = 1.6; let in2 = false; touch(e, (x, y, x0, y0) => { if (!in2) beach.draw(x0, y0, x, y); }); b.onclick = () => { if (in2) return; in2 = true; b.disabled = true; beach.pull = 0.62; beach.tide = 1.62; later(() => { beach.tide = 0; beach.pull = 0.7; }, 7600); later(() => { in2 = false; b.disabled = false; beach.pull = 1.6; e.classList.remove('used'); $('.tip', e).textContent = 'Clean sand. Go again if you like.'; }, 11500); }; }
function water(back: () => void): void { const e = screen('water', '<div class="pad"></div><p class="tip">Touch the water. Anywhere is right.</p>', back, 'free'); beach.tide = 1.55; beach.pull = 0.8; sound.setAll({ sea: 0.35 }); let last = 0; touch(e, (x, y, _a, _b, first) => { const t = performance.now(); if (!first && t - last < 190) return; last = t; beach.ring(x, y); sound.note(1 - y / innerHeight, (x / innerWidth) * 2 - 1, first ? 1 : 0.55); }); pianoKeys(); }
const pianoKeys = () => { const k = (e: KeyboardEvent) => { const n = 'asdfghjkl'.indexOf(e.key.toLowerCase()); if (n < 0 || e.repeat) return; const x = innerWidth * ((n + 0.5) / 9), y = innerHeight * (0.75 - n * 0.06); beach.ring(x, y); sound.note(1 - y / innerHeight, (x / innerWidth) * 2 - 1); }; addEventListener('keydown', k); onLeave(() => removeEventListener('keydown', k)); };

function people(back: () => void): void { screen('people', `<h2 class="say">Talk to somebody</h2><p class="lead">You don't have to be in an emergency, and you don't have to know what to say.</p>${HELP.map((h) => `<h3>${h.where}</h3>${h.urgent ? `<p class="urgent">${h.urgent}</p>` : ''}<div class="lines">${h.lines.map((l) => `<a href="${l.href}" ${l.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span><b>${l.who}</b><small>${l.what}</small></span><em>${l.go}</em></a>`).join('')}</div>`).join('')}<p class="note">A friend counts too. "Are you about? I'm having a bit of a day" is plenty.</p>`, back); }
const GO: Record<Place, (back: () => void) => void> = { breathe, now, letgo, small, listen, rest, draw, water, people }, screens: Record<string, () => void> = { home, all };
const returnTo = () => { const f = trail[0]; return here === 'home' ? home : f ?? home; };

$('#back').innerHTML = `${svg(I.back)}<span>Back</span>`; $('#back').onclick = () => (trail[0] ?? home)(); $('#sun').onclick = () => { setLight(LIGHTS[(LIGHTS.indexOf(light) + 1) % 3]); store.set('light', light); };
const ear = () => { $('#ear').innerHTML = svg(sound.muted ? I.off : I.on); $('#ear').setAttribute('aria-label', sound.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'); }; $('#ear').onclick = () => { sound.mute(!sound.muted); store.set('muted', sound.muted); ear(); }; if (store.get('muted', false)) sound.mute(true); ear();
$('#person').onclick = () => { if (here !== 'people') people(returnTo()); }; $('#dim').onclick = () => { $('#dim').classList.remove('on'); }; addEventListener('pointerdown', sound.wake, { capture: true }); addEventListener('keydown', (e) => { sound.wake(); if ($('#dim').classList.contains('on')) { $('#dim').classList.remove('on'); return; } if (e.key === 'Escape' && trail[0]) trail[0](); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && ['breathing', 'listen', 'rest'].includes(here)) awake(); }); setInterval(() => sound.surf(beach.level, beach.speed), 120); void bar;
setLight(light, true); home(); if (!beach.ok) document.body.classList.add('plain');
if ('serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('sw.js').catch(() => undefined);
Object.assign(window, { lt: { beach, sound, setLight, go: GO, home, screens, get here() { return here; } } });
