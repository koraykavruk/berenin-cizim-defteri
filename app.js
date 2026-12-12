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
  lesson: null, step: -1, tool: 'pen', color: COLORS[0], size: 6,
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
  return `<svg viewBox="0 0 400 400"><g fill="none" stroke="#2B2340" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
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
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function stopSpeech() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  $('.mascot')?.classList.remove('talk');
}
function speak(text) {
  stopSpeech();
  if (!S.sound || !('speechSynthesis' in window) || !text) return;
  setTimeout(() => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'tr-TR'; if (trVoice) u.voice = trVoice;
    u.rate = 0.9; u.pitch = 1.1;
    u.onstart = () => $('.mascot')?.classList.add('talk');
    u.onend = u.onerror = () => $('.mascot')?.classList.remove('talk');
    speechSynthesis.speak(u);
  }, 80);
}
function updateSoundBtn() { $('#btnSound').textContent = S.sound ? '🔊' : '🔇'; $('#btnSound').classList.toggle('off', !S.sound); }
$('#btnSound').onclick = () => {
  S.sound = !S.sound; store.set('sound', S.sound); updateSoundBtn();
  if (S.sound) speak(currentText()); else stopSpeech();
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
  preview: { stroke: '#4a4366', w: 4.5, fill: '#4a4366' },
  past:    { stroke: '#B9B3C9', w: 4, fill: '#B9B3C9' },
  cur:     { stroke: ACCENT, w: 6, fill: ACCENT },
  final:   { stroke: '#57506e', w: 4, fill: '#57506e' },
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
  const add = (p, kind) => { const el = mkPath(p, kind); styled(el, kind, p); guide.appendChild(el); return el; };

  if (S.step < 0) { pathsOf(L).forEach((p) => add(p, 'preview')); return; }
  if (S.step >= n) { pathsOf(L).forEach((p) => add(p, 'final')); return; }

  pathsOf(L, S.step - 1).forEach((p) => add(p, 'past'));
  // Mevcut adım: çok parçalı yolları (M ... M ...) tek tek canlandırmak için böl
  const cur = [];
  L.steps[S.step].p.forEach((raw) => {
    const p = typeof raw === 'string' ? { d: raw } : raw;
    if (p.fill) cur.push(add(p, 'cur'));
    else p.d.split(/(?=M)/).filter((s) => s.trim()).forEach((d) => cur.push(add({ d }, 'cur')));
  });
  if (animate) animatePaths(cur);
}
function animatePaths(els) {
  const token = ++animToken;
  const items = els.map((el) => {
    const len = el.getTotalLength();
    el.style.strokeDasharray = `${len} ${len}`;
    el.style.strokeDashoffset = len;
    const hasFill = el.getAttribute('fill') !== 'none';
    if (hasFill) el.style.fillOpacity = 0;
    return { el, len, hasFill };
  });
  const pen = document.createElementNS(SVGNS, 'g');
  pen.innerHTML = `<circle r="11" fill="${ACCENT}" opacity=".25"/><circle r="6" fill="${ACCENT}" stroke="#fff" stroke-width="2.5"/>`;
  guide.appendChild(pen);
  let i = 0;
  const next = () => {
    if (token !== animToken) return;
    if (i >= items.length) { pen.remove(); return; }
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
  if (S.step < 0) return L.intro + ' İşte bugün çizeceğimiz resim. Hazır olunca İleri düğmesine bas!';
  if (S.step >= L.steps.length) return 'Harika! Resmin bitti! Şimdi istediğin renkleri seç. Kova ile bir yere dokunursan orayı boyar, kalemle de istediğin gibi boyayabilirsin.';
  return L.steps[S.step].say;
}
function openLesson(L) {
  S.lesson = L; S.paper = false; S.guideOn = true;
  board.classList.remove('paper'); $('#btnPaper').classList.remove('on');
  $('#tools').style.display = '';
  $('#lessonTitle').textContent = L ? L.name : '🎨 Serbest Çizim';
  $('#guideBox').style.display = L ? '' : 'none';
  $('#btnPaper').style.visibility = L ? '' : 'hidden';
  $('#btnGuideToggle').style.display = L ? '' : 'none';
  show('lesson');
  layout();
  clearAll(false);
  selectTool('pen');
  if (L) goStep(-1); else { guide.innerHTML = ''; stopSpeech(); }
}
function goStep(s) {
  const L = S.lesson; const n = L.steps.length;
  S.step = Math.max(-1, Math.min(n, s));
  // ilerleme noktaları
  let dots = '';
  for (let i = 0; i < n; i++) dots += `<i class="${i < S.step ? 'done' : i === S.step ? 'cur' : ''}"></i>`;
  $('#progress').innerHTML = dots;
  const txt = currentText();
  const label = S.step < 0 ? '' : S.step >= n ? '🎨 ' : `Adım ${S.step + 1}/${n}: `;
  $('#sayText').innerHTML = (label ? `<b>${label}</b>` : '') + txt;
  $('#btnPrev').disabled = S.step < 0;
  const nb = $('#btnNext');
  nb.textContent = S.step < 0 ? 'Başla ▶' : S.step === n - 1 ? 'Bitti ▶' : S.step >= n ? '🎉 Bitir' : 'İleri ▶';
  nb.classList.toggle('pulse', S.step < 0 || S.step >= n);
  if (S.step >= n && !S.paper) selectTool('bucket');
  renderGuide(true);
  speak(txt);
}
$('#btnNext').onclick = () => {
  const n = S.lesson.steps.length;
  if (S.step >= n) return celebrate();
  goStep(S.step + 1);
};
$('#btnPrev').onclick = () => goStep(S.step - 1);
$('#btnReplay').onclick = () => { renderGuide(true); speak(currentText()); };
$('#btnHome').onclick = () => { renderHome(); show('home'); };

$('#btnPaper').onclick = () => {
  S.paper = !S.paper;
  board.classList.toggle('paper', S.paper);
  $('#btnPaper').classList.toggle('on', S.paper);
  $('#tools').style.display = S.paper ? 'none' : '';
  toast(S.paper ? '📄 Kağıt modu: kendi kağıdına çiz!' : '✏️ Ekranda çizim modu');
  requestAnimationFrame(layout);
};
$('#btnGuideToggle').onclick = () => {
  S.guideOn = !S.guideOn; guide.style.opacity = S.guideOn ? 1 : 0; guideCache = null;
  $('#btnGuideToggle').textContent = S.guideOn ? '👁️ Rehber' : '🙈 Rehber';
};

/* ---------------- Araçlar ---------------- */
$('#colors').innerHTML = COLORS.map((c) => `<button class="color" data-c="${c}" style="background:${c}" aria-label="renk"></button>`).join('');
function selectColor(c) {
  S.color = c; $$('.color').forEach((b) => b.classList.toggle('active', b.dataset.c === c));
  if (S.tool === 'eraser') selectTool('pen');
}
$('#colors').addEventListener('click', (e) => { const b = e.target.closest('.color'); if (b) selectColor(b.dataset.c); });
function selectTool(t) { S.tool = t; $$('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === t)); }
$$('[data-tool]').forEach((b) => (b.onclick = () => selectTool(b.dataset.tool)));
$$('[data-size]').forEach((b) => (b.onclick = () => {
  S.size = +b.dataset.size; $$('[data-size]').forEach((x) => x.classList.toggle('active', x === b));
  if (S.tool === 'bucket') selectTool('pen');
}));
selectColor(COLORS[0]);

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
function strokeSeg(ctx, a, ctrl, b, erase) {
  ctx.save();
  ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
  ctx.strokeStyle = S.color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = (erase ? S.size * 2.2 : S.size) * unit();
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
  ink.setPointerCapture(e.pointerId);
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
function guideSVGString(paths, color, w, px) {
  const inner = paths.map((p) => `<path d="${p.d}" ${p.fill ? `fill="${color}"` : ''}/>`).join('');
  return `<svg xmlns="${SVGNS}" viewBox="0 0 400 400" width="${px}" height="${px}"><g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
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
  if (paths.length) cx.drawImage(await svgToImage(guideSVGString(paths, '#57506e', 4, px)), 0, 0, px, px);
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
  speak('Aferin sana! Harika bir resim yaptın! İstersen galerine kaydedebilirsin.');
  confetti();
}
$('#btnCeleSave').onclick = async () => { $('#celebrate').classList.remove('show'); await saveDrawing(); };
$('#btnCeleColor').onclick = () => $('#celebrate').classList.remove('show');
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
}
})();
