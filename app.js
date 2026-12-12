/* Beren'in Çizim Defteri — uygulama */
(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';

const COLORS = ['#2B2340', '#FF4D4D', '#FF8A3D', '#FFD23F', '#7ED957', '#2EC4B6', '#3A86FF',
                '#8338EC', '#FF5FA2', '#8B5A2B', '#FFB6C1', '#A0E7E5', '#B8B8B8', '#FFFFFF'];
const ACCENT = '#FF7A45';

const store = {
  get(k, d) { try { const v = localStorage.getItem('mr_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mr_' + k, JSON.stringify(v)); } catch {} },
};

const S = {
  lesson: null, step: -1, tool: 'pencil', color: COLORS[0], size: 6,
  sound: store.get('sound', true), paper: false, guideOn: true,
};

/* ---------------- Ekranlar ---------------- */
function show(id) {
  $$('.screen').forEach((el) => el.classList.toggle('active', el.id === id));
  if (id !== 'lesson') stopSpeech();
  if (id === 'lesson') requestAnimationFrame(layout);
}

/* ---------------- Ana sayfa ---------------- */
function pathsOf(lesson, upto = Infinity) {
  const out = [];
  lesson.steps.forEach((st, i) => { if (i <= upto) st.p.forEach((p) => out.push(typeof p === 'string' ? { d: p } : p)); });
  return out;
}
function thumbSVG(lesson) {
  const inner = pathsOf(lesson).map((p) =>
    `<path d="${p.d}" ${p.fill ? `fill="${p.fill}"` : ''}/>`).join('');
  return `<svg viewBox="0 0 400 400"><g fill="none" stroke="#3F3E45" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" filter="url(#pencilSoft)">${inner}</g></svg>`;
}
function renderHome() {
  const done = store.get('done', {});
  $('#cards').innerHTML = LESSONS.map((l) => `
    <button class="card" data-id="${l.id}">
      ${done[l.id] ? '<span class="done">⭐</span>' : ''}
      <div class="thumb" style="background:${l.bg}">${thumbSVG(l)}</div>
      <div class="name">${l.name}</div>
      <div class="lvl">${['', 'Kolay', 'Orta', 'Biraz zor'][l.level]} · ${l.steps.length} adım</div>
    </button>`).join('');
}
$('#cards').addEventListener('click', (e) => {
  const c = e.target.closest('.card'); if (!c) return;
  openLesson(LESSONS.find((l) => l.id === c.dataset.id));
});
$('#btnFree').onclick = () => openLesson(null);
$('#btnGallery').onclick = openGallery;

/* ---------------- Ses (Türkçe anlatım) ---------------- */
let trVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('tr'));
  trVoice = vs.find((v) => /enhanced|premium|natural|yelda|neural/i.test(v.name)) || vs[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = () => { pickVoice(); checkVoice(); }; }
// Tablette Türkçe ses yoksa yazılı yönergelere güvenmesi için uyar
let voiceChecked = false;
function showVoiceNote() {
  if (audioReady) return;
  if (sessionStorage.getItem('mr_voiceNote') === 'x') return;
  $('#voiceNote').hidden = false;
}
function checkVoice() {
  if (!('speechSynthesis' in window)) { voiceChecked = true; showVoiceNote(); return; }
  if (!speechSynthesis.getVoices().length) return;
  voiceChecked = true;
  if (!trVoice) showVoiceNote();
}
setTimeout(() => { if (!voiceChecked) { pickVoice(); voiceChecked = true; if (!trVoice) showVoiceNote(); } }, 2500);
checkVoice();
let speechToken = 0;
// Önceden kaydedilmiş ses dosyaları (Yelda sesi); yoksa tarayıcının sesine düşülür
let AUDIO = new Set(), audioReady = false;
fetch('audio/index.json').then((r) => (r.ok ? r.json() : [])).then((a) => {
  AUDIO = new Set(a); audioReady = AUDIO.size > 0;
  if (audioReady) $('#voiceNote').hidden = true;
}).catch(() => {});
const player = new Audio();
player.preload = 'auto';
function highlightSentence(i) {
  $$('#sayText .sent').forEach((el) => el.classList.toggle('now', +el.dataset.i === i));
}
function stopSpeech() {
  speechToken++;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  player.onended = player.onerror = null;
  player.pause();
  $('.mascot')?.classList.remove('talk');
  highlightSentence(-1);
}
// Metni cümle cümle, aralarda kısa duraklarla okur ve okunan cümleyi vurgular.
// Önce kayıtlı ses dosyasını çalar; bulunamazsa tarayıcının Türkçe sesini kullanır.
function speak(text, { highlight = false } = {}) {
  stopSpeech();
  if (!S.sound || !text) return;
  const tok = speechToken;
  const parts = splitSentences(text);
  let i = 0;
  const talk = (on) => $('.mascot')?.classList.toggle('talk', on);
  const done = () => { if (tok !== speechToken) return; talk(false); i++; setTimeout(next, S.paper ? 650 : 400); };
  const tts = (t) => {
    if (!('speechSynthesis' in window)) { showVoiceNote(); done(); return; }
    setTimeout(() => {
      if (tok !== speechToken) return;
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'tr-TR'; if (trVoice) u.voice = trVoice;
      u.rate = S.paper ? 0.82 : 0.88; u.pitch = 1.1;
      u.onstart = () => talk(true);
      u.onend = done;
      u.onerror = (ev) => { if (!['interrupted', 'canceled'].includes(ev.error)) showVoiceNote(); done(); };
      speechSynthesis.speak(u);
    }, 60);
  };
  const next = () => {
    if (tok !== speechToken) return;
    if (i >= parts.length) { talk(false); if (highlight) highlightSentence(-1); return; }
    if (highlight) highlightSentence(i);
    if (highlight && S.onSentence) S.onSentence(i);
    const t = parts[i], key = audioKey(t);
    if (!audioReady || !AUDIO.has(key)) { tts(t); return; }
    let failed = false;
    const fail = () => { if (failed || tok !== speechToken) return; failed = true; tts(t); };
    player.onended = done;
    player.onerror = fail;
    player.src = `audio/${key}.m4a`;
    player.defaultPlaybackRate = player.playbackRate = S.paper ? 0.92 : 1;
    player.play().then(() => talk(true)).catch(fail);
  };
  next(); // dokunuşla aynı anda başlasın (iPad ses kilidi için)
}
function updateSoundBtn() { $('#btnSound').textContent = S.sound ? '🔊' : '🔇'; $('#btnSound').classList.toggle('off', !S.sound); }
$('#btnSound').onclick = () => {
  S.sound = !S.sound; store.set('sound', S.sound); updateSoundBtn();
  if (S.sound) speakStep(); else stopSpeech();
};

/* ---------------- Tahta yerleşimi ---------------- */
const board = $('#board'), ink = $('#inkCanvas'), fill = $('#fillCanvas'), guide = $('#guide');
const inkCtx = ink.getContext('2d', { willReadFrequently: true });
const fillCtx = fill.getContext('2d', { willReadFrequently: true });

function resizeCanvas(c, ctx, px) {
  if (c.width === px) return;
  let tmp = null;
  if (c.width > 0) { tmp = document.createElement('canvas'); tmp.width = c.width; tmp.height = c.height; tmp.getContext('2d').drawImage(c, 0, 0); }
  c.width = c.height = px;
  if (tmp) { ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, px, px); }
}
function layout() {
  if (!$('#lesson').classList.contains('active')) return;
  const r = $('#stage').getBoundingClientRect();
  const side = Math.max(200, Math.floor(Math.min(r.width, r.height)));
  board.style.width = board.style.height = side + 'px';
  const px = Math.min(1400, Math.round(side * Math.min(2, window.devicePixelRatio || 1)));
  if (ink.width !== px) { resizeCanvas(ink, inkCtx, px); resizeCanvas(fill, fillCtx, px); undoStack.length = 0; guideCache = null; }
}
window.addEventListener('resize', () => requestAnimationFrame(layout));
const unit = () => ink.width / 400;

/* ---------------- Rehber çizimi ve animasyon ---------------- */
let animToken = 0;
function mkPath(p, cls) {
  const el = document.createElementNS(SVGNS, 'path');
  el.setAttribute('d', p.d); el.setAttribute('class', cls);
  return el;
}
const STYLE = {
  preview: { stroke: '#46454C', w: 4.5, fill: '#46454C' },
  past:    { stroke: '#A9A7B0', w: 4, fill: '#A9A7B0' },
  cur:     { stroke: ACCENT, w: 6, fill: ACCENT },
  final:   { stroke: '#55545B', w: 4, fill: '#55545B' },
};
function styled(el, kind, p) {
  const st = STYLE[kind];
  el.setAttribute('stroke', st.stroke); el.setAttribute('stroke-width', st.w);
  el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round');
  el.setAttribute('fill', p.fill ? st.fill : 'none');
}
function renderGuide(animate = true) {
  animToken++;
  guide.innerHTML = '';
  guide.style.opacity = S.guideOn ? 1 : 0;
  const L = S.lesson; if (!L) return;
  const n = L.steps.length;
  const groups = {};
  const groupOf = (kind) => groups[kind] || (groups[kind] = (() => {
    const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('filter', kind === 'cur' ? 'url(#pencilSoft)' : 'url(#pencil)'); guide.appendChild(g); return g;
  })());
  const add = (p, kind) => { const el = mkPath(p, kind); styled(el, kind, p); groupOf(kind).appendChild(el); return el; };

  $('#tips').innerHTML = '';
  if (S.step < 0) { pathsOf(L).forEach((p) => add(p, 'preview')); return; }
  if (S.step >= n) { pathsOf(L).forEach((p) => add(p, 'final')); return; }

  pathsOf(L, S.step - 1).forEach((p) => add(p, 'past'));
  const dotsDef = L.steps[S.step].dots;
  if (inDots()) { renderDotsPhase(dotsDef); return; }
  // Mevcut adım: çok parçalı yolları (M ... M ...) tek tek canlandırmak için böl
  const cur = [];
  L.steps[S.step].p.forEach((raw) => {
    const p = typeof raw === 'string' ? { d: raw } : raw;
    if (p.fill) cur.push(add(p, 'cur'));
    else p.d.split(/(?=M)/).filter((s) => s.trim()).forEach((d) => cur.push(add({ d }, 'cur')));
  });
  const info = cur.map(strokeInfo);
  // konumları sayfaya göre değil, şu ana kadarki çizime göre söyle
  let box = null;
  guide.querySelectorAll('path').forEach((el) => {
    const b = el.getBBox();
    box = box ? { x1: Math.min(box.x1, b.x), y1: Math.min(box.y1, b.y), x2: Math.max(box.x2, b.x + b.width), y2: Math.max(box.y2, b.y + b.height) }
              : { x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height };
  });
  info.box = box;
  if (dotsDef) guide.appendChild(dotMarks(dotsDef.pts, false).g); // noktalar yerinde kalsın
  const marks = document.createElementNS(SVGNS, 'g');
  guide.appendChild(marks);
  const numbered = info.filter((s) => !s.hasFill && !s.tiny).length <= 4;
  drawStartMarks(info, marks, numbered);
  renderTips(info, numbered);
  if (animate) animatePaths(info, marks);
  else info.forEach((s) => s.arrows && (s.arrows.style.opacity = 1));
}

/* "Önce noktaları koy" aşaması: noktalar baykuş anlattıkça tek tek belirir */
function dotMarks(pts, hidden) {
  const g = document.createElementNS(SVGNS, 'g');
  const els = pts.map((d) => {
    const [x, y] = d.p;
    const off = { up: [0, -20], down: [0, 28], left: [-14, 5], right: [14, 5] }[d.lp || 'down'];
    const anchor = d.lp === 'left' ? 'end' : d.lp === 'right' ? 'start' : 'middle';
    const m = document.createElementNS(SVGNS, 'g');
    m.setAttribute('transform', `translate(${x} ${y})`);
    m.innerHTML =
      (hidden ? `<circle r="9" fill="${ACCENT}" opacity=".4"><animate attributeName="r" values="8;17;8" dur="1.4s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values=".5;0;.5" dur="1.4s" repeatCount="indefinite"/></circle>` : '') +
      `<circle r="${hidden ? 7.5 : 6}" fill="#2F2E35" stroke="#fff" stroke-width="2"/>` +
      (d.n ? `<text x="${off[0]}" y="${off[1]}" text-anchor="${anchor}" font-size="15" font-weight="800" fill="${hidden ? '#C2410C' : '#8A8890'}"
        stroke="#fff" stroke-width="4" paint-order="stroke" font-family="system-ui,sans-serif">${d.n}</text>` : '');
    if (hidden) { m.style.opacity = 0; m.style.transition = 'opacity .35s'; }
    g.appendChild(m);
    return m;
  });
  return { g, els };
}
function renderDotsPhase(def) {
  $('#tips').innerHTML = def.pts.map((d, i) => `<li><b class="num">${i + 1}</b><span>${d.n ? d.n[0].toUpperCase() + d.n.slice(1) + ' noktası' : 'Nokta'}</span></li>`).join('');
  const { g, els } = dotMarks(def.pts, true);
  guide.appendChild(g);
  const token = animToken;
  const show = (k) => els.slice(0, k).forEach((el) => (el.style.opacity = 1));
  // anlatımdaki hangi cümlede hangi nokta belirsin
  const offset = S.praise ? 1 : 0;
  S.onSentence = (i) => {
    if (token !== animToken) return;
    const si = i - offset;
    show(def.pts.filter((d) => (d.at ?? 0) <= si).length);
  };
  // ses kapalıysa noktaları sırayla göster
  if (!S.sound) els.forEach((el, k) => setTimeout(() => { if (token === animToken) el.style.opacity = 1; }, 400 + k * 700));
}

/* Bir çizginin başlangıcı, yönü ve şekli */
function strokeInfo(el, idx) {
  const len = el.getTotalLength();
  const hasFill = el.getAttribute('fill') !== 'none';
  const a = el.getPointAtLength(0);
  const b = el.getPointAtLength(Math.min(14, len * 0.2));
  const end = el.getPointAtLength(len);
  const chord = Math.hypot(end.x - a.x, end.y - a.y);
  return {
    el, idx, len, hasFill, start: a,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
    closed: len > 40 && chord < 8,
    tiny: !hasFill && len < 18, // kirpik gibi çok kısa çizgiler: işaret gösterme
    straight: len > 0 && chord / len > 0.97,
  };
}
const START_GREEN = '#16A34A';
function drawStartMarks(info, g, numbered) {
  const placed = [];
  let num = 0;
  info.forEach((s) => {
    if (s.hasFill || s.tiny) return;
    num++;
    // aynı noktadan başlayan çizgiler üst üste binmesin
    let p = s.start;
    if (placed.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 16)) p = s.el.getPointAtLength(Math.min(22, s.len * 0.5));
    placed.push(p);
    const m = document.createElementNS(SVGNS, 'g');
    m.setAttribute('transform', `translate(${p.x} ${p.y})`);
    m.innerHTML =
      `<circle r="9" fill="${START_GREEN}" opacity=".35"><animate attributeName="r" values="8;15;8" dur="1.4s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values=".45;0;.45" dur="1.4s" repeatCount="indefinite"/></circle>` +
      `<circle r="${numbered ? 8.5 : 6}" fill="${START_GREEN}" stroke="#fff" stroke-width="2.2"/>` +
      (numbered ? `<text y="3.9" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">${num}</text>` : '');
    g.appendChild(m);
    s.mark = m;
    // yön okları (çizgi çizildikten sonra belirir)
    const ag = document.createElementNS(SVGNS, 'g');
    ag.style.opacity = 0; ag.style.transition = 'opacity .35s';
    let fr = s.len < 70 ? [0.62] : s.len < 260 ? [0.5] : s.closed ? [0.25, 0.5, 0.75] : [0.36, 0.7];
    // noktalı adımlarda oklar noktaların üstüne değil, arasına gelsin
    if (S.lesson?.steps[S.step]?.dots) fr = fr.map((f) => Math.min(0.92, f + 0.12));
    fr.forEach((f) => {
      const L1 = s.len * f;
      const p1 = s.el.getPointAtLength(Math.max(0, L1 - 3)), p2 = s.el.getPointAtLength(Math.min(s.len, L1 + 3));
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI;
      const pt = s.el.getPointAtLength(L1);
      const ar = document.createElementNS(SVGNS, 'path');
      ar.setAttribute('d', 'M -7 -7 L 2 0 L -7 7');
      ar.setAttribute('fill', 'none'); ar.setAttribute('stroke', '#7C2D12');
      ar.setAttribute('stroke-width', '3.4'); ar.setAttribute('stroke-linecap', 'round'); ar.setAttribute('stroke-linejoin', 'round');
      ar.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang})`);
      ag.appendChild(ar);
    });
    g.insertBefore(ag, g.firstChild);
    s.arrows = ag;
  });
}
function whereWord(p, box) {
  box = box || { x1: 0, y1: 0, x2: 400, y2: 400 };
  const w = Math.max(60, box.x2 - box.x1), hh = Math.max(60, box.y2 - box.y1);
  const cx = (box.x1 + box.x2) / 2, cy = (box.y1 + box.y2) / 2;
  const rx = (p.x - cx) / w, ry = (p.y - cy) / hh;
  const h = rx < -0.17 ? 0 : rx > 0.17 ? 2 : 1, v = ry < -0.17 ? 0 : ry > 0.17 ? 2 : 1;
  return [['sol üstten', 'yukarıdan', 'sağ üstten'], ['soldan', 'ortadan', 'sağdan'], ['sol alttan', 'aşağıdan', 'sağ alttan']][v][h];
}
function dirWord(rad) {
  const k = ((Math.round(rad / (Math.PI / 4)) % 8) + 8) % 8;
  return ['sağa', 'sağa ve aşağıya', 'aşağıya', 'sola ve aşağıya', 'sola', 'sola ve yukarıya', 'yukarıya', 'sağa ve yukarıya'][k];
}
function tipFor(s, box) {
  let t = `${whereWord(s.start, box)} başla, ${dirWord(s.angle)} doğru ${s.straight ? 'düz bir çizgi çek' : 'çiz'}`;
  if (s.closed) t += ', dönüp başladığın yere gel';
  return t.charAt(0).toLocaleUpperCase('tr') + t.slice(1) + '.';
}
function renderTips(info, numbered) {
  const lines = info.filter((s) => !s.hasFill && !s.tiny);
  const tinyN = info.filter((s) => s.tiny).length;
  const dots = info.filter((s) => s.hasFill).length;
  let html = '';
  if (numbered) {
    // aynı tarifi olan ardışık çizgileri birleştir: "1–2"
    const groups = [];
    lines.forEach((s, i) => {
      const t = tipFor(s, info.box), g = groups[groups.length - 1];
      if (g && g.t === t) g.to = i + 1; else groups.push({ t, from: i + 1, to: i + 1 });
    });
    groups.slice(0, 4).forEach((g) => {
      const lbl = g.from === g.to ? g.from : `${g.from}–${g.to}`;
      html += `<li><b class="num${g.from === g.to ? '' : ' wide'}">${lbl}</b><span>${g.t}</span></li>`;
    });
    if (groups.length > 4) html += `<li><b class="num">…</b><span>Diğer çizgileri de sırayla, yeşil noktalardan başlayarak çiz.</span></li>`;
  } else if (lines.length) {
    html += `<li><b class="num">✓</b><span>Her çizgiye yeşil noktadan başla, okların gösterdiği yöne doğru çiz.</span></li>`;
  }
  if (tinyN) html += `<li><b class="num dot">✎</b><span>Kısa çizgileri tek tek ekle.</span></li>`;
  if (dots) html += `<li><b class="num dot">●</b><span>${dots > 1 ? 'Noktaları koy ve içlerini doldur.' : 'Noktayı koy ve içini doldur.'}</span></li>`;
  $('#tips').innerHTML = html;
}

function animatePaths(info, marks) {
  const token = ++animToken;
  const items = info.map((s) => {
    const { el, len, hasFill } = s;
    el.style.strokeDasharray = `${len} ${len}`;
    el.style.strokeDashoffset = len;
    if (hasFill) el.style.fillOpacity = 0;
    if (s.arrows) s.arrows.style.opacity = 0;
    return s;
  });
  const pen = document.createElementNS(SVGNS, 'g');
  pen.innerHTML = `<circle r="9" fill="${ACCENT}" opacity=".3"/><text x="-2" y="2" font-size="26" style="user-select:none">✏️</text>`;
  guide.appendChild(pen);
  pen.setAttribute('transform', `translate(${items[0]?.start.x || 0} ${items[0]?.start.y || 0})`);
  let i = 0;
  const next = () => {
    if (token !== animToken) return;
    if (i >= items.length) {
      pen.remove();
      // Kağıt modunda animasyon kendini tekrarlar; çocuk deftere bakıp dönünce yine görsün
      if (S.paper) setTimeout(() => { if (token === animToken && S.paper) renderGuide(true); }, 3000);
      return;
    }
    const it = items[i];
    const dur = Math.max(500, Math.min(3200, (it.len / 170) * 1000));
    const t0 = performance.now();
    const frame = (now) => {
      if (token !== animToken) return;
      const k = Math.min(1, (now - t0) / dur);
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      it.el.style.strokeDashoffset = it.len * (1 - e);
      const pt = it.el.getPointAtLength(it.len * e);
      pen.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      if (k < 1) requestAnimationFrame(frame);
      else {
        it.el.style.strokeDasharray = 'none';
        if (it.arrows) it.arrows.style.opacity = 1;
        if (it.hasFill) { it.el.style.transition = 'fill-opacity .4s'; it.el.style.fillOpacity = 1; }
        i++; setTimeout(next, 280);
      }
    };
    requestAnimationFrame(frame);
  };
  setTimeout(next, 350);
}

/* ---------------- Ders akışı ---------------- */
function currentText() {
  const L = S.lesson; if (!L) return '';
  if (S.step < 0) return L.intro + ' ' + PHRASES.introEnd;
  if (S.step >= L.steps.length) return (S.paper ? PHRASES.finalPaper : PHRASES.finalScreen) + (L.extra ? ' ' + L.extra : '');
  const st = L.steps[S.step];
  return inDots() ? st.dots.say : st.say;
}
// Bu adımın "önce noktaları koy" aşamasında mıyız?
function inDots() {
  const L = S.lesson;
  return !!(L && S.step >= 0 && S.step < L.steps.length && L.steps[S.step].dots && S.phase === 'dots');
}
function stepSentences() {
  const L = S.lesson;
  const parts = S.praise ? [S.praise] : [];
  parts.push(...splitSentences(currentText()));
  if (L && S.step >= 0 && S.step < L.steps.length) {
    if (inDots()) { if (S.paper && S.step === 0) parts.push(PHRASES.paperStart); return parts; }
    if (S.paper && S.step === 0 && !L.steps[0].dots) parts.push(PHRASES.paperStart, PHRASES.paperSize);
    // yeşil nokta ipucu sadece ilk adımlarda (sonra çocuk zaten biliyor)
    if (S.paper ? S.step <= 1 : S.step === 0) parts.push(S.paper ? PHRASES.hintPaper : PHRASES.hintScreen);
  }
  return parts;
}
function renderSayText() {
  const L = S.lesson, n = L.steps.length;
  let small, big;
  if (S.step < 0) { small = 'Bugün çiziyoruz'; big = L.name; }
  else if (S.step >= n) { small = 'Resmin bitti!'; big = S.paper ? 'İstersen boya kalemleriyle boya.' : 'Şimdi boyama zamanı!'; }
  else if (inDots()) { small = `Adım ${S.step + 1} / ${n} · Önce noktalar`; big = L.steps[S.step].dots.t; }
  else { small = `Adım ${S.step + 1} / ${n}`; big = L.steps[S.step].t; }
  $('#headline').innerHTML = `<small>${small}</small><span>${big}</span>`;
  let hint = '';
  if (S.paper && S.step === 0) hint = inDots() ? '✋ Noktaları birbirinden uzak koy, kalemle hafif bastır.'
    : L.steps[0].dots ? '✋ Kalemle hafif bastır, noktaların üstünden geç.' : '✋ Kocaman çiz, avucun kadar! Kalemle hafif bastır.';
  else if (S.step >= n && L.extra) hint = '✨ ' + L.extra;
  $('#hintLine').hidden = !hint; $('#hintLine').textContent = hint;
  applyDetails();
  $('#sayText').innerHTML = stepSentences().map((t, i) => `<span class="sent" data-i="${i}">${t}</span>`).join(' ');
}
S.details = store.get('details', false);
function applyDetails() {
  $('#details').hidden = !S.details;
  $('#btnDetails').textContent = S.details ? '👪 Ayrıntıları gizle ▴' : '👪 Büyükler için ayrıntılar ▾';
}
$('#btnDetails').onclick = () => { S.details = !S.details; store.set('details', S.details); applyDetails(); };
function speakStep() { speak(stepSentences().join(' '), { highlight: true }); }
function setPaper(v) {
  S.paper = v;
  board.classList.toggle('paper', v);
  $('#lesson').classList.toggle('paper-mode', v);
  $('#btnPaper').classList.toggle('on', v);
  $('#btnPaper').textContent = v ? '📄' : '✏️';
  $('#btnPaper').title = v ? 'Deftere çiziyorum' : 'Ekranda çiziyorum';
  requestAnimationFrame(layout);
}
function openLesson(L) {
  S.lesson = L; S.guideOn = true;
  setPaper(false);
  $('#lessonTitle').textContent = L ? L.name : '🎨 Serbest Çizim';
  $('#guideBox').style.display = L ? '' : 'none';
  $('#btnPaper').style.visibility = L ? '' : 'hidden';
  $('#btnGuideToggle').style.display = L ? '' : 'none';
  show('lesson');
  layout();
  clearAll(false);
  selectTool('pencil');
  $('#lesson').classList.remove('at-intro');
  if (L) goStep(-1); else { guide.innerHTML = ''; stopSpeech(); $('#btnPaper').style.visibility = 'hidden'; }
}
function goStep(s, { praise = null, phase = null } = {}) {
  const L = S.lesson; const n = L.steps.length;
  S.step = Math.max(-1, Math.min(n, s));
  S.phase = phase || (L.steps[S.step]?.dots ? 'dots' : 'draw');
  S.onSentence = null;
  S.praise = praise;
  if (praise) toast('⭐ ' + praise);
  // ilerleme noktaları
  let dots = '';
  for (let i = 0; i < n; i++) dots += `<i class="${i < S.step ? 'done' : i === S.step ? 'cur' : ''}"></i>`;
  $('#progress').innerHTML = dots;
  renderSayText();
  $('#btnPrev').disabled = S.step < 0;
  $('#modePick').hidden = S.step >= 0;
  $('#lesson').classList.toggle('at-intro', S.step < 0);
  $('.nav').hidden = S.step < 0;
  $('#btnPaper').style.visibility = S.step < 0 ? 'hidden' : '';
  const nb = $('#btnNext');
  nb.textContent = S.step < 0 ? 'Başla ▶' : inDots() ? (S.paper ? 'Koydum ▶' : 'Tamam ▶') : S.step === n - 1 ? 'Bitti ▶' : S.step >= n ? '🎉 Bitir' : 'İleri ▶';
  nb.classList.toggle('pulse', S.step < 0 || S.step >= n);
  if (S.step >= n && !S.paper) selectTool('bucket');
  renderGuide(true);
  speakStep();
}
$('#btnNext').onclick = () => {
  const n = S.lesson.steps.length;
  if (S.step >= n) return celebrate();
  if (inDots()) return goStep(S.step, { phase: 'draw' });
  const s = S.step + 1;
  // her 3 adımda bir çabayı öven kısa bir cümle
  const praise = s > 0 && s < n && s % 3 === 0 ? PHRASES.praise[(s / 3 - 1) % PHRASES.praise.length] : null;
  goStep(s, { praise });
};
$('#btnPrev').onclick = () => {
  const L = S.lesson;
  if (S.step >= 0 && S.step < L.steps.length && L.steps[S.step].dots && S.phase === 'draw') return goStep(S.step, { phase: 'dots' });
  goStep(S.step - 1, { phase: 'draw' });
};
$('#btnReplay').onclick = () => { S.praise = null; S.onSentence = null; renderSayText(); renderGuide(true); speakStep(); };
$('#btnHome').onclick = () => { renderHome(); show('home'); };

$('#btnPaper').onclick = () => {
  setPaper(!S.paper);
  toast(S.paper ? '📄 Deftere çizim: ekrandaki çizgiyi defterine çiz!' : '✏️ Ekranda çizim');
  if (S.lesson) goStep(S.step, { phase: S.phase });
};
$('#btnModeScreen').onclick = () => { setPaper(false); goStep(0); };
$('#btnModePaper').onclick = () => { setPaper(true); goStep(0); };
$('#btnVoiceNoteClose').onclick = () => { $('#voiceNote').hidden = true; sessionStorage.setItem('mr_voiceNote', 'x'); };
$('#btnGuideToggle').onclick = () => {
  S.guideOn = !S.guideOn; guide.style.opacity = S.guideOn ? 1 : 0; guideCache = null;
  $('#btnGuideToggle').textContent = S.guideOn ? '👁️ Rehber' : '🙈 Rehber';
};

/* ---------------- Araçlar ---------------- */
$('#colors').innerHTML = COLORS.map((c) => `<button class="color" data-c="${c}" style="background:${c}" aria-label="renk"></button>`).join('');
function selectColor(c) {
  S.color = c; $$('.color').forEach((b) => b.classList.toggle('active', b.dataset.c === c));
  if (S.tool === 'eraser' || S.tool === 'pencil') selectTool('pen');
}
$('#colors').addEventListener('click', (e) => { const b = e.target.closest('.color'); if (b) selectColor(b.dataset.c); });
function selectTool(t) { S.tool = t; $$('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === t)); }
$$('[data-tool]').forEach((b) => (b.onclick = () => selectTool(b.dataset.tool)));
$$('[data-size]').forEach((b) => (b.onclick = () => {
  S.size = +b.dataset.size; $$('[data-size]').forEach((x) => x.classList.toggle('active', x === b));
  if (S.tool === 'bucket') selectTool('pencil');
}));
selectColor(COLORS[0]); selectTool('pencil');

/* ---------------- Geri al ---------------- */
const undoStack = [];
function pushUndo(layers) {
  const w = ink.width;
  const e = {};
  if (layers.includes('ink')) e.ink = inkCtx.getImageData(0, 0, w, w);
  if (layers.includes('fill')) e.fill = fillCtx.getImageData(0, 0, w, w);
  undoStack.push(e);
  if (undoStack.length > 12) undoStack.shift();
}
$('#btnUndo').onclick = () => {
  const e = undoStack.pop(); if (!e) return toast('Geri alınacak bir şey yok');
  if (e.ink && e.ink.width === ink.width) inkCtx.putImageData(e.ink, 0, 0);
  if (e.fill && e.fill.width === fill.width) fillCtx.putImageData(e.fill, 0, 0);
};
function clearAll(withUndo = true) {
  if (withUndo) pushUndo(['ink', 'fill']);
  inkCtx.clearRect(0, 0, ink.width, ink.height);
  fillCtx.clearRect(0, 0, fill.width, fill.height);
}
$('#btnClear').onclick = () => ask('Resmi temizleyelim mi?', () => clearAll(true));

/* ---------------- Çizim ---------------- */
let active = null, penSeen = false;
function toCanvas(e) {
  const r = ink.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (ink.width / r.width), y: (e.clientY - r.top) * (ink.height / r.height) };
}
// Kurşun kalem: kâğıda sabit, grenli grafit deseni. Pikseller ya tam ya boş olduğu için
// üst üste çizince koyulaşıp düzleşmez, doku kalır.
let graphite = null;
function graphitePattern(ctx) {
  if (graphite) return graphite;
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const x = c.getContext('2d'); const im = x.createImageData(96, 96);
  for (let i = 0; i < 96 * 96; i++) {
    const j = i * 4, v = 52 + Math.random() * 46;
    im.data[j] = v; im.data[j + 1] = v; im.data[j + 2] = v + 6;
    im.data[j + 3] = Math.random() < 0.2 ? 0 : 255;
  }
  x.putImageData(im, 0, 0);
  graphite = ctx.createPattern(c, 'repeat');
  return graphite;
}
function strokeSeg(ctx, a, ctrl, b, erase) {
  ctx.save();
  ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
  const pencil = !erase && S.tool === 'pencil';
  ctx.strokeStyle = pencil ? graphitePattern(ctx) : S.color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = (erase ? S.size * 2.2 : pencil ? Math.max(2.5, S.size * 0.7) : S.size) * unit();
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y); ctx.stroke();
  ctx.restore();
}
function drawTo(p) {
  const a = active;
  const mid = { x: (a.last.x + p.x) / 2, y: (a.last.y + p.y) / 2 };
  const erase = S.tool === 'eraser';
  strokeSeg(inkCtx, a.mid, a.last, mid, erase);
  if (erase) strokeSeg(fillCtx, a.mid, a.last, mid, true);
  a.mid = mid; a.last = p;
}
ink.addEventListener('pointerdown', (e) => {
  if (S.paper) return;
  if (e.pointerType === 'pen') penSeen = true;
  else if (penSeen && e.pointerType === 'touch') return; // kalem kullanılıyorsa avuç içini yok say
  if (active) return;
  e.preventDefault();
  const p = toCanvas(e);
  if (S.tool === 'bucket') { bucketFill(p); return; }
  pushUndo(S.tool === 'eraser' ? ['ink', 'fill'] : ['ink']);
  try { ink.setPointerCapture(e.pointerId); } catch {}
  active = { id: e.pointerId, last: p, mid: p };
  drawTo({ x: p.x + 0.01, y: p.y + 0.01 }); // tek dokunuşta nokta
});
ink.addEventListener('pointermove', (e) => {
  if (!active || e.pointerId !== active.id) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  (evs.length ? evs : [e]).forEach((ev) => drawTo(toCanvas(ev)));
});
const endStroke = (e) => {
  if (!active || e.pointerId !== active.id) return;
  const erase = S.tool === 'eraser';
  strokeSeg(inkCtx, active.mid, active.last, active.last, erase);
  active = null;
};
ink.addEventListener('pointerup', endStroke);
ink.addEventListener('pointercancel', endStroke);

/* ---------------- Boya kovası ---------------- */
let guideCache = null;
function visibleGuidePaths() {
  const L = S.lesson; if (!L || !S.guideOn || S.paper) return [];
  return pathsOf(L, S.step < 0 ? Infinity : S.step);
}
function guideSVGString(paths, color, w, px, pencil = false) {
  const inner = paths.map((p) => `<path d="${p.d}" ${p.fill ? `fill="${color}"` : ''}/>`).join('');
  const defs = pencil ? `<defs>${document.getElementById('pencil').outerHTML}</defs>` : '';
  return `<svg xmlns="${SVGNS}" viewBox="0 0 400 400" width="${px}" height="${px}">${defs}<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${pencil ? ' filter="url(#pencil)"' : ''}>${inner}</g></svg>`;
}
function svgToImage(str) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img); img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
  });
}
async function guideAlpha(px) {
  const paths = visibleGuidePaths();
  const key = `${S.lesson?.id}|${S.step}|${px}|${paths.length}`;
  if (guideCache && guideCache.key === key) return guideCache.data;
  let data = null;
  if (paths.length) {
    const img = await svgToImage(guideSVGString(paths, '#000', 4.5, px));
    const c = document.createElement('canvas'); c.width = c.height = px;
    const cx = c.getContext('2d'); cx.drawImage(img, 0, 0, px, px);
    data = cx.getImageData(0, 0, px, px).data;
  }
  guideCache = { key, data };
  return data;
}
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
async function bucketFill(p) {
  const w = ink.width, h = ink.height, N = w * h;
  const x0 = Math.floor(p.x), y0 = Math.floor(p.y);
  if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return;
  const inkD = inkCtx.getImageData(0, 0, w, h).data;
  const gd = await guideAlpha(w);
  const wall = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (inkD[i * 4 + 3] > 90 || (gd && gd[i * 4 + 3] > 90)) wall[i] = 1;
  // kurşun kalemin grenli boşluklarından boya sızmasın: duvarları 1 piksel kalınlaştır
  for (let k = 0; k < 2; k++) {
    const grow = [];
    for (let i = w; i < N - w; i++) if (!wall[i] && (wall[i - 1] + wall[i + 1] + wall[i - w] + wall[i + w]) >= 2) grow.push(i);
    for (const i of grow) wall[i] = 1;
  }
  let start = y0 * w + x0;
  if (wall[start]) return;
  // tarama çizgisi dolgu
  const reg = new Uint8Array(N);
  const stack = [start];
  while (stack.length) {
    let i = stack.pop();
    const y = (i / w) | 0;
    let x = i - y * w;
    while (x > 0 && !wall[i - 1] && !reg[i - 1]) { x--; i--; }
    let upOpen = false, downOpen = false;
    for (; x < w && !wall[i] && !reg[i]; x++, i++) {
      reg[i] = 1;
      if (y > 0) { const u = i - w; if (!wall[u] && !reg[u]) { if (!upOpen) { stack.push(u); upOpen = true; } } else upOpen = false; }
      if (y < h - 1) { const d = i + w; if (!wall[d] && !reg[d]) { if (!downOpen) { stack.push(d); downOpen = true; } } else downOpen = false; }
    }
  }
  // çizgilerin altına biraz taşır (beyaz kenar kalmasın)
  const passes = Math.max(2, Math.round(unit() * 2.2));
  for (let k = 0; k < passes; k++) {
    const add = [];
    for (let i = w; i < N - w; i++) {
      if (reg[i] || !wall[i]) continue;
      if (reg[i - 1] || reg[i + 1] || reg[i - w] || reg[i + w]) add.push(i);
    }
    for (const i of add) reg[i] = 1;
  }
  pushUndo(['fill']);
  const img = fillCtx.getImageData(0, 0, w, h);
  const d = img.data; const [r, g, b] = hexToRgb(S.color);
  for (let i = 0; i < N; i++) if (reg[i]) { const j = i * 4; d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255; }
  fillCtx.putImageData(img, 0, 0);
}

/* ---------------- Kaydet / Galeri (IndexedDB) ---------------- */
let dbP = null;
function db() {
  if (dbP) return dbP;
  dbP = new Promise((res, rej) => {
    const r = indexedDB.open('minik-ressam', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('art', { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbP;
}
async function dbDo(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction('art', mode); const st = tx.objectStore('art');
    const req = fn(st); tx.oncomplete = () => res(req && req.result); tx.onerror = () => rej(tx.error);
  });
}
async function saveDrawing() {
  const px = 900;
  const c = document.createElement('canvas'); c.width = c.height = px;
  const cx = c.getContext('2d');
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, px, px);
  cx.drawImage(fill, 0, 0, px, px);
  const paths = visibleGuidePaths();
  if (paths.length) cx.drawImage(await svgToImage(guideSVGString(paths, '#55545B', 4, px, true)), 0, 0, px, px);
  cx.drawImage(ink, 0, 0, px, px);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
  await dbDo('readwrite', (st) => st.add({ blob, name: S.lesson ? S.lesson.name : 'Serbest', date: Date.now() }));
  toast('💾 Galerine kaydedildi!');
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
}
$('#btnSave').onclick = () => saveDrawing().catch(() => toast('Kaydedilemedi 😕'));

let urls = [];
async function openGallery() {
  show('gallery');
  urls.forEach(URL.revokeObjectURL); urls = [];
  const items = (await dbDo('readonly', (st) => st.getAll())) || [];
  items.sort((a, b) => b.date - a.date);
  $('#galleryEmpty').style.display = items.length ? 'none' : 'block';
  $('#galleryGrid').innerHTML = items.map((it) => {
    const u = URL.createObjectURL(it.blob); urls.push(u);
    return `<img src="${u}" data-id="${it.id}" data-name="${it.name}" alt="${it.name}">`;
  }).join('');
}
let viewing = null;
$('#galleryGrid').addEventListener('click', (e) => {
  const img = e.target.closest('img'); if (!img) return;
  viewing = +img.dataset.id;
  $('#viewerImg').src = img.src;
  $('#btnViewerDownload').href = img.src;
  $('#btnViewerDownload').download = `beren-cizim-${img.dataset.name}.jpg`;
  $('#viewer').classList.add('show');
});
$('#btnViewerClose').onclick = () => $('#viewer').classList.remove('show');
$('#btnViewerDelete').onclick = () => ask('Bu resmi silelim mi?', async () => {
  await dbDo('readwrite', (st) => st.delete(viewing));
  $('#viewer').classList.remove('show'); openGallery();
});
$('#btnGalleryHome').onclick = () => { renderHome(); show('home'); };

/* ---------------- Tebrik ---------------- */
function celebrate() {
  const done = store.get('done', {}); done[S.lesson.id] = (done[S.lesson.id] || 0) + 1; store.set('done', done);
  $('#celebrate').classList.add('show');
  $('#btnCeleSave').hidden = S.paper; $('#btnCeleColor').hidden = S.paper; $('#btnCelePhoto').hidden = !S.paper;
  $('#celeText').textContent = S.paper ? 'Sonuna kadar dikkatle çizdin! Şimdi defterindeki resminin fotoğrafını çekebilirsin.' : 'Sonuna kadar dikkatle çizdin! Resmin tam senin gibi, çok özel.';
  speak(S.paper ? PHRASES.celePaper : PHRASES.celeScreen);
  confetti();
}
$('#btnCeleSave').onclick = async () => { $('#celebrate').classList.remove('show'); await saveDrawing(); };
$('#btnCeleColor').onclick = () => $('#celebrate').classList.remove('show');
$('#btnCelePhoto').onclick = () => $('#photoInput').click();
$('#photoInput').onchange = async (e) => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const url = URL.createObjectURL(f);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    // ortadan kare kırp, 900 piksele küçült
    const side = Math.min(img.naturalWidth, img.naturalHeight), px = Math.min(900, side);
    const c = document.createElement('canvas'); c.width = c.height = px;
    c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, px, px);
    URL.revokeObjectURL(url);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
    await dbDo('readwrite', (st) => st.add({ blob, name: (S.lesson ? S.lesson.name : 'Defter') + ' (defter)', date: Date.now(), paper: true }));
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    $('#celebrate').classList.remove('show');
    toast('📷 Defterindeki resim galerine eklendi!');
  } catch { toast('Fotoğraf eklenemedi 😕'); }
};
$('#btnCeleHome').onclick = () => { $('#celebrate').classList.remove('show'); renderHome(); show('home'); };

function confetti() {
  const c = $('#confetti'), x = c.getContext('2d');
  c.width = innerWidth; c.height = innerHeight;
  const cols = COLORS.slice(1, 10);
  const ps = Array.from({ length: 160 }, () => ({
    x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5,
    vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, r: 5 + Math.random() * 7,
    a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[(Math.random() * cols.length) | 0],
  }));
  const t0 = performance.now();
  const f = (now) => {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += .04; p.a += p.va;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore();
    });
    if (now - t0 < 4000) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height);
  };
  requestAnimationFrame(f);
}

/* ---------------- Küçük yardımcılar ---------------- */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800);
}
let confirmFn = null;
function ask(text, fn) { $('#confirmText').textContent = text; confirmFn = fn; $('#confirm').classList.add('show'); }
$('#btnConfirmNo').onclick = () => $('#confirm').classList.remove('show');
$('#btnConfirmYes').onclick = () => { $('#confirm').classList.remove('show'); confirmFn && confirmFn(); };

// iOS: yakınlaştırma hareketlerini engelle
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

updateSoundBtn();
renderHome();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Sesleri arka planda önbelleğe aldır (uygulamanın açılmasını bekletmez)
  navigator.serviceWorker.ready.then((r) => setTimeout(() => r.active && r.active.postMessage('cache-audio'), 1500)).catch(() => {});
}
})();
