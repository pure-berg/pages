// «Невыкуп»: вскрываешь невыкупленные посылки, продаёшь находки, качаешь свой ПВЗ. Данные — data.js, связка с VK — vk.js.
(() => {
const {RAR, ITEMS, BOXES, UPS, PAY, WHEEL, ART = []} = NV;
const P = window.plat || {};
const $ = s => document.querySelector(s);
const IMG = n => `assets/items/${n}.png`;
const IPIC = i => ART.includes(ITEMS[i][4]) ? `assets/art/${ITEMS[i][4]}.webp` : IMG(ITEMS[i][1]);  // своя картинка товара или запасная
const now = () => Date.now();
const today = (t = now()) => new Date(t).toISOString().slice(0, 10);
const rc = c => `--rc:${c};--rca:${c}66`;  // цвет редкости и он же полупрозрачный (для свечения)
const bc = c => `--bc:${c};--bca:${c}55;--bcb:${c}66`;  // цвет посылки
const rnd = a => a[Math.floor(Math.random() * a.length)];

// ---------- сохранение ----------
const fresh = () => ({m: 200, k: 1, inv: ITEMS.map(() => 0), up: UPS.map(() => 0), t: now(), free: 0, adm: 0, op: 0, best: -1,
  d: '', streak: 0, wh: '', wh2: '', tut: 0, noads: 0, once: {}, last: []});
let S;
try { S = Object.assign(fresh(), JSON.parse((P.get && P.get('nv')) || localStorage.nv || 'null') || {}); } catch { S = fresh(); }
while (S.inv.length < ITEMS.length) S.inv.push(0);
while (S.up.length < UPS.length) S.up.push(0);
let saveT = 0;
function save() {
  S.t = now();
  const j = JSON.stringify({...S, m: Math.floor(S.m)});
  try { localStorage.nv = j; } catch {}
  if (P.set) P.set('nv', j);
}

// ---------- экономика ----------
const setDone = r => ITEMS.every((it, i) => it[2] !== r || S.inv[i] > 0);
const mult = () => 1 + RAR.reduce((a, R, r) => a + (setDone(r) ? R.set : 0), 0);
const income = () => (1 + UPS.reduce((a, u, i) => a + u.add * S.up[i], 0)) * mult();
const upCost = i => Math.round(UPS[i].cost * UPS[i].k ** S.up[i]);
function fmt(n) {
  n = Math.floor(n);
  if (n < 1e5) return n.toLocaleString('ru-RU');
  const [d, s] = n < 1e6 ? [1e3, ' тыс'] : n < 1e9 ? [1e6, ' млн'] : [1e9, ' млрд'];
  return (n / d).toFixed(n / d < 100 ? 1 : 0).replace('.', ',') + s;
}

// ---------- звук ----------
const AC = window.AudioContext || window.webkitAudioContext;
const ac = AC ? new AC() : null, buf = {};
for (const n of ['check1', 'check2', 'pick1', 'pick2', 'pop1', 'pop2', 'kach1', 'riser', 'stingA', 'scan1', 'tape1', 'tape2', 'msg1'])
  fetch(`assets/sfx/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ac && ac.decodeAudioData(b, d => buf[n] = d)).catch(() => {});
function snd(n, vol = 1, rate = 1) {
  if (!ac || !buf[n] || S.mute) return;
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol;
  s.connect(g).connect(ac.destination); s.start();
}
// музыка: своя петля (tools/music/compose.py … nevykup), тихо; молчит на рекламе и в свёрнутой игре
let mus = null, musBuf = null, hush = false;
const musGain = ac ? ac.createGain() : null;
if (ac) { musGain.gain.value = .32; musGain.connect(ac.destination);
  fetch('assets/music/main.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b, d => { musBuf = d; music(); })).catch(() => {}); }
function music() {
  if (!musBuf || mus || S.nomus || ac.state !== 'running') return;
  mus = ac.createBufferSource(); mus.buffer = musBuf; mus.loop = true; mus.connect(musGain); mus.start();
}
function musicOff() { if (mus) { try { mus.stop(); } catch {} mus = null; } }
function setHush(on) { hush = on; if (!ac) return; on ? ac.suspend() : ac.resume().then(music); }
addEventListener('hush', e => setHush(e.detail));
document.addEventListener('visibilitychange', () => setHush(document.hidden));
addEventListener('pointerdown', () => { if (ac && !hush && ac.state !== 'running') ac.resume().then(music); else music(); }, true);

// ---------- общий интерфейс ----------
const ov = $('#ov');
function sheet(html, cls = 'sheet') { ov.innerHTML = `<div class="${cls}">${html}</div>`; ov.classList.add('on'); return ov; }
const close = () => { ov.classList.remove('on'); ov.innerHTML = ''; };
function toast(t) { const e = $('#toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(e.t); e.t = setTimeout(() => e.style.display = 'none', Math.max(1800, t.length * 55)); }
function hint(t) { const e = $('#hint'); e.textContent = t || ''; e.style.display = t ? 'block' : 'none'; }
function confetti(color, n = 60) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'cf';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${Math.random() < .5 ? color : rnd(['#fff', '#ffb020', '#3d8bff', '#ff3b5c'])};animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s`;
    document.body.append(c); setTimeout(() => c.remove(), 3800);
  }
}
const ok = (b, f) => b && (b.onclick = f);
function adBtn(label, cb) {  // кнопка «за рекламу»; вне VK (?test) награда сразу
  return {html: `<button class="ad" data-ad>${label} 📺</button>`, bind: root => ok(root.querySelector('[data-ad]'), () => {
    if (P.showReward) P.showReward(r => r ? cb() : toast('Реклама не загрузилась'));
    else if (P.test) cb(); else toast('Реклама доступна в VK');
  })};
}
const rewardOk = () => P.test || (P.reward && P.reward());

// ---------- вскрытие ----------
let busy = false, opensSinceAd = 0;
function roll(box) {
  // обучение: первый пакет — редкое, первая коробка — эпик, первый чёрный ящик — легенда (так и написано на кнопках)
  let r;
  if (box.id === 'bag' && !(S.tut & 1)) { r = 2; S.tut |= 1; }
  else if (box.id === 's' && !(S.tut & 2)) { r = 3; S.tut |= 2; }
  else if (box.id === 'bb' && !(S.tut & 4)) { r = 4; S.tut |= 4; }
  else {
    let x = Math.random() * 100; r = 0;
    while (r < 5 && (x -= box.odds[r]) > 0) r++;
    while (!box.odds[r]) r--;
  }
  const pool = ITEMS.map((it, i) => i).filter(i => ITEMS[i][2] === r);
  return rnd(pool);
}
const guarantee = box => ({bag: [1, 'редкое'], s: [2, 'эпик'], bb: [4, 'легенда']})[box.id];

function pay(box, how) {
  if (how === 'ad') return true;
  if (box.free) { if (now() < S.free) return false; S.free = now() + box.cd * 1000; return true; }
  if (box.key) { if (S.k < box.key) { shopFor('keys'); return false; } S.k -= box.key; return true; }
  if (S.m < box.price) { toast('Не хватает денег — продай находки или прокачай ПВЗ'); return false; }
  S.m -= box.price; return true;
}

function open(box, how) {
  if (busy || !pay(box, how)) return;
  busy = true; hint('');
  const win = roll(box);
  S.inv[win]++; S.op++; if (ITEMS[win][2] > S.best) S.best = ITEMS[win][2];
  S.last = [win, ...S.last].slice(0, 12);
  if (!box.free && how !== 'ad') opensSinceAd++;
  save(); draw();
  spin(box, win, () => { busy = false; result(box, win); });
}

function card(i) {
  const [name, , r] = ITEMS[i];
  return `<div class="cd" style="${rc(RAR[r].color)}"><img src="${IPIC(i)}" alt="${name}"></div>`;
}
function spin(box, win, done, cards) {
  const N = 46, at = 40, W = 110;  // ширина карточки с отступами (--W 104 + 6)
  cards = cards || Array.from({length: N}, (_, k) => k === at ? card(win) : card(rollVisual(box)));
  sheet(`<div style="font-weight:700;font-size:18px">${box.name}</div><div id="rl"><div id="strip">${cards.join('')}</div></div>
    <button id="fast" style="background:none;color:var(--mut)">Быстрее ⏩</button>`, '');
  const strip = $('#strip'), vw = innerWidth;
  const end = -(at * W + W / 2) + vw / 2 + (Math.random() - .5) * W * .7;
  let dur = S.fast ? 2200 : 5200;
  strip.style.transform = 'translateX(0)';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    strip.style.transition = `transform ${dur}ms cubic-bezier(.1,.75,.15,1)`;
    strip.style.transform = `translateX(${end}px)`;
  }));
  $('#fast').onclick = () => { S.fast = 1; strip.style.transition = 'transform 400ms ease-out'; dur = 400; };
  let last = -1, t0 = now(), fin = false;
  const tick = () => {
    if (fin) return;
    const x = new DOMMatrix(getComputedStyle(strip).transform).m41;
    const idx = Math.floor((vw / 2 - x) / W);
    if (idx !== last) { last = idx; snd(Math.random() < .5 ? 'check1' : 'check2', .35, .9 + Math.random() * .25); }
    requestAnimationFrame(tick);
  };
  tick();
  strip.addEventListener('transitionend', function te(e) {
    if (e.propertyName !== 'transform' || now() - t0 < 300) return;
    strip.removeEventListener('transitionend', te); fin = true; setTimeout(done, 350);
  });
}
function rollVisual(box) {  // лента для вида: те же шансы, но чуть щедрее на яркое
  let x = Math.random() * 100, r = 0;
  const o = box.odds.map((p, i) => p * (i >= 3 ? 2.2 : 1)), sum = o.reduce((a, b) => a + b);
  x = x * sum / 100;
  while (r < 5 && (x -= o[r]) > 0) r++;
  while (!o[r]) r--;
  return rnd(ITEMS.map((it, i) => i).filter(i => ITEMS[i][2] === r));
}

function result(box, i) {
  const [name, img, r, val] = ITEMS[i], R = RAR[r];
  snd(r >= 4 ? 'stingA' : r >= 3 ? 'pop2' : r >= 2 ? 'pop1' : 'pick1', r >= 4 ? .8 : .6);
  if (r >= 3) confetti(R.color, r >= 4 ? 120 : 50);
  const fresh1 = S.inv[i] === 1;
  const x2 = r >= 3 && rewardOk() ? adBtn(`Продать ×2 — ${fmt(val * 2)} ₽`, () => { sell(i, 1, 2); after(); }) : null;
  const again = box.free ? '' : `<button class="ac" id="again">Ещё ${box.name} — ${box.key ? box.key + ' 🔑' : fmt(box.price) + ' ₽'}</button>`;
  sheet(`<div id="win" style="${rc(R.color)}"><div class="glow"><img src="${IPIC(i)}"></div>
    <div class="rn">${R.name}${fresh1 ? ' · новое в коллекции!' : ''}</div><h2>${name}</h2><p>Можно продать за ${fmt(val)} ₽</p></div>
    <div class="btns">${x2 ? x2.html : ''}<button id="sell">Продать — ${fmt(val)} ₽</button>
    <button id="keep">${fresh1 ? 'В коллекцию' : 'Оставить'}</button>${again}
    ${r >= 4 && P.share ? '<button id="brag">Похвастаться на стене</button>' : ''}</div>`);
  x2 && x2.bind(ov);
  const after = () => { close(); maybeAd(); draw(); tutor(); };
  ok($('#sell'), () => { sell(i, 1); after(); });
  ok($('#keep'), after);
  ok($('#again'), () => { close(); maybeAd(() => open(box)); });
  ok($('#brag'), () => P.share(`Вскрыл невыкупленную посылку, а там — ${name} (${R.name.toLowerCase()})! Попробуй переплюнуть 📦`));
}
function maybeAd(then) {
  if (opensSinceAd >= 6 && !S.noads && P.ad) { opensSinceAd = 0; P.ad(() => then && then()); }
  else then && then();
}
function sell(i, n = 1, k = 1) {
  n = Math.min(n, S.inv[i]); if (!n) return 0;
  S.inv[i] -= n; const got = ITEMS[i][3] * n * k; S.m += got; snd('kach1', .7); save(); return got;
}

// ---------- экраны ----------
let tab = 'box';
const TABS = [['box', 'Посылки', 'package'], ['inv', 'Находки', 'teddy_bear'], ['pvz', 'Мой ПВЗ', 'gear'], ['shop', 'Магазин', 'old_key']];
function tabs() {
  $('#tabs').innerHTML = TABS.filter(t => t[0] !== 'shop' || P.canPay || P.test || rewardOk() || true).map(([id, n, img]) =>
    `<button data-t="${id}" class="${tab === id ? 'on' : ''}"><img src="${IMG(img)}">${n}${dotFor(id) ? '<i class="dot"></i>' : ''}</button>`).join('');
  $('#tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.t; snd('pick2', .4); draw(); tutor(); $('#view').scrollTop = 0; });
}
const dotFor = id => id === 'pvz' ? UPS.some((u, i) => S.m >= upCost(i)) : id === 'shop' ? S.wh !== today() : false;

const incHelp = () => toast(`Твой ПВЗ приносит ${fmt(income())} ₽ каждую секунду — даже когда ты не в игре (до 4 ч). Улучшения — во вкладке «Мой ПВЗ»`);
function draw() {
  $('#mp').onclick = $('#inc').onclick = incHelp;
  $('#money').textContent = fmt(S.m);
  $('#keys').textContent = S.k;
  $('#inc').innerHTML = `доход ПВЗ<br><b>+${fmt(income())} ₽/сек</b>${mult() > 1 ? `<br>коллекции ×${mult().toFixed(2).replace('.', ',')}` : ''}`;
  tabs();
  ({box: drawBoxes, inv: drawInv, pvz: drawPvz, shop: drawShop})[tab]();
}

function boxBtn(b) {
  if (b.free) {
    const left = Math.ceil((S.free - now()) / 1000);
    return left > 0 ? `<button disabled>через ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</button>` : `<button class="ac" data-o="${b.id}">Бесплатно</button>`;
  }
  if (b.key) return `<button class="ac" data-o="${b.id}">${b.key} 🔑</button>`;
  return `<button class="${S.m >= b.price ? 'ac' : ''}" data-o="${b.id}">${fmt(b.price)} ₽</button>`;
}
function drawBoxes() {
  const adLeft = Math.ceil((S.adm - now()) / 1000);
  const v = $('#view');
  const feed = S.last.length ? `<div class="feedh"><i></i>Твои последние находки</div><div class="feed">${S.last.map(i =>
    `<div style="${rc(RAR[ITEMS[i][2]].color)}"><img src="${IPIC(i)}" alt=""></div>`).join('')}</div>` : '';
  v.innerHTML = `${feed}<div class="boxes">${BOXES.map(b => {
    const g = guarantee(b), first = g && !(S.tut & {bag: 1, s: 2, bb: 4}[b.id]);
    return `<div class="box" style="${bc(b.col)}">${first ? `<span class="tag">гарантия: ${g[1]}</span>` : ''}<button class="odds" data-odds="${b.id}">шансы ⓘ</button>
    <img src="${IMG(b.img)}" style="${b.tint ? 'filter:' + b.tint + ' drop-shadow(0 8px 14px #000a) drop-shadow(0 0 18px var(--bca))' : ''}"><div class="nm">${b.name}</div>${boxBtn(b)}</div>`;
  }).join('')}
  <div class="box" style="${bc('#5fe08a')}"><img src="${IMG('package')}" style="filter:hue-rotate(-25deg) saturate(1.4) drop-shadow(0 8px 14px #000a)"><div class="nm">Коробка M за рекламу</div>
    ${adLeft > 0 ? `<button disabled>через ${Math.floor(adLeft / 60)}:${String(adLeft % 60).padStart(2, '0')}</button>` : '<button class="ad" id="adbox">Смотреть 📺</button>'}</div></div>`;
  v.querySelectorAll('[data-o]').forEach(b => b.onclick = () => open(BOXES.find(x => x.id === b.dataset.o)));
  v.querySelectorAll('[data-odds]').forEach(b => b.onclick = () => odds(BOXES.find(x => x.id === b.dataset.odds)));
  ok($('#adbox'), () => {
    const go = () => { S.adm = now() + 4 * 60e3; open(BOXES.find(x => x.id === 'm'), 'ad'); };
    if (P.showReward) P.showReward(r => r ? go() : toast('Реклама не загрузилась')); else if (P.test) go(); else toast('Реклама доступна в VK');
  });
}
function odds(b) {
  sheet(`<h2>${b.name}: шансы</h2><table class="odt">${b.odds.map((p, r) => p ? `<tr><td style="color:${RAR[r].color}">${RAR[r].name}</td><td>${String(p).replace('.', ',')}%</td></tr>` : '').join('')}</table>
  <p>${b.free ? 'Бесплатно раз в ' + b.cd / 60 + ' минуты.' : ''} Предмет внутри редкости — любой с равным шансом.${guarantee(b) ? ' Первое вскрытие — гарантированно ' + guarantee(b)[1] + '.' : ''}</p>
  <div class="btns"><button id="x">Понятно</button></div>`);
  ok($('#x'), close);
}

function drawInv() {
  const v = $('#view');
  const dupes = r => ITEMS.reduce((a, it, i) => a + (it[2] === r ? Math.max(0, S.inv[i] - 1) : 0), 0);
  const dupVal = ITEMS.reduce((a, it, i) => a + Math.max(0, S.inv[i] - 1) * it[3], 0);
  v.innerHTML = `<div class="row"><div class="grow"><b>Коллекция ${S.inv.filter(n => n).length} из ${ITEMS.length}</b>
    <small>Собери редкость целиком — доход ПВЗ растёт навсегда</small></div>
    <button class="ac" id="selldup" ${dupVal ? '' : 'disabled'}>Продать дубли<br><small style="color:inherit">${fmt(dupVal)} ₽</small></button></div>
  ${RAR.map((R, r) => {
    const own = ITEMS.filter((it, i) => it[2] === r && S.inv[i]).length, all = ITEMS.filter(it => it[2] === r).length;
    return `<div class="rh" style="${rc(R.color)}"><h3>${R.name}</h3><small>${own}/${all} · ${setDone(r) ? '✅ ' : ''}+${Math.round(R.set * 100)}% к доходу</small>
      ${r < 5 && dupes(r) >= 5 ? `<button data-k="${r}">Контракт 5→1</button>` : ''}</div>
    <div class="grid">${ITEMS.map((it, i) => it[2] !== r ? '' : `<div class="it ${S.inv[i] ? '' : 'no'}" style="${rc(R.color)}" data-i="${i}">
      ${S.inv[i] > 1 ? `<b>×${S.inv[i]}</b>` : ''}<img src="${IPIC(i)}"><span>${S.inv[i] ? it[0] : '???'}</span></div>`).join('')}</div>`;
  }).join('')}`;
  ok($('#selldup'), () => { let g = 0; ITEMS.forEach((it, i) => g += sell(i, S.inv[i] - 1)); toast(`+${fmt(g)} ₽`); draw(); });
  v.querySelectorAll('[data-i]').forEach(e => e.onclick = () => item(+e.dataset.i));
  v.querySelectorAll('[data-k]').forEach(e => e.onclick = () => contract(+e.dataset.k));
}
function item(i) {
  const [name, img, r, val] = ITEMS[i], n = S.inv[i];
  if (!n) return toast('Ещё не находил — ищи в посылках');
  sheet(`<div id="win" style="${rc(RAR[r].color)}"><img src="${IPIC(i)}" style="width:120px;height:120px;animation:none">
    <div class="rn">${RAR[r].name}</div><h2>${name}</h2><p>У тебя ${n} шт. · цена ${fmt(val)} ₽</p></div>
    <div class="btns">${n > 1 ? `<button class="ac" id="s1">Продать дубли (${n - 1}) — ${fmt(val * (n - 1))} ₽</button>` : ''}
    <button id="sa">Продать все — ${fmt(val * n)} ₽</button><button id="x">Закрыть</button></div>`);
  ok($('#s1'), () => { sell(i, n - 1); close(); draw(); });
  ok($('#sa'), () => { sell(i, n); close(); draw(); });
  ok($('#x'), close);
}
function contract(r) {  // 5 дублей одной редкости → 1 случайный предмет следующей; берём сначала самые дешёвые дубли
  const order = ITEMS.map((it, i) => i).filter(i => ITEMS[i][2] === r && S.inv[i] > 1).sort((a, b) => ITEMS[a][3] - ITEMS[b][3]);
  let need = 5;
  for (const i of order) while (need && S.inv[i] > 1) { S.inv[i]--; need--; }
  const box = {id: 'contract', name: 'Контракт', free: true, odds: RAR.map((_, k) => k === r + 1 ? 100 : 0)};
  const win = rnd(ITEMS.map((it, i) => i).filter(i => ITEMS[i][2] === r + 1));
  S.inv[win]++; if (r + 1 > S.best) S.best = r + 1; save();
  busy = true; spin(box, win, () => { busy = false; result(box, win); });
}

function drawPvz() {
  const v = $('#view');
  v.innerHTML = `<div class="row"><img src="${IMG('shopping_cart')}" width="48"><div class="grow"><b>Твой ПВЗ приносит ${fmt(income())} ₽/с</b>
    <small>Работает и без тебя: до 4 часов, пока игра закрыта</small></div></div>
  ${UPS.map((u, i) => `<div class="row"><div class="grow"><b>${u.name}</b> <small>уровень ${S.up[i]} · +${fmt(u.add * mult())} ₽/с за уровень</small></div>
    <button class="${S.m >= upCost(i) ? 'ac' : ''}" data-u="${i}" ${S.m >= upCost(i) ? '' : 'disabled'}>${fmt(upCost(i))} ₽</button></div>`).join('')}`;
  v.querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
    const i = +b.dataset.u, c = upCost(i);
    if (S.m < c) return;
    S.m -= c; S.up[i]++; snd('tape1', .6); save(); draw(); tutor();
  });
}

function drawShop() {
  const v = $('#view'), wFree = S.wh !== today(), wAd = !wFree && S.wh2 !== today();
  v.innerHTML = `<div class="row"><img src="${IMG('party_popper')}" width="48"><div class="grow"><b>Колесо удачи</b>
    <small>${wFree ? 'Бесплатный прокрут сегодня' : wAd ? 'Ещё прокрут — за рекламу' : 'Завтра снова'}</small></div>
    ${wFree ? '<button class="ac" id="wh">Крутить</button>' : wAd ? '<button class="ad" id="wh">Крутить 📺</button>' : '<button disabled>✓</button>'}</div>
  <div class="row"><div class="grow"><b>Позвать друзей</b><small>Вместе вскрывать веселее</small></div><button id="inv">Позвать</button></div>
  ${P.canPay || P.test ? `<h3>Ключи от чёрных ящиков</h3>${PAY.filter(p => !(p.once && S.once[p.id])).map(p => `<div class="row">
    <img src="${IMG(p.noads ? 'sparkles' : 'old_key')}" width="44"><div class="grow"><b>${p.name}</b><small>${p.note || ''}</small></div>
    <button class="ac" data-p="${p.id}">${p.votes} ${votes(p.votes)}</button></div>`).join('')}` :
    '<p style="color:var(--mut);text-align:center">Ключи выпадают в колесе и в наградах за вход</p>'}
  <div class="row"><div class="grow"><b>Звуки</b></div><button id="mute">${S.mute ? 'Выкл' : 'Вкл'}</button></div>
  <div class="row"><div class="grow"><b>Музыка</b></div><button id="mus">${S.nomus ? 'Выкл' : 'Вкл'}</button></div>`;
  ok($('#wh'), () => wFree ? wheel() : P.showReward ? P.showReward(r => r ? wheel(true) : toast('Реклама не загрузилась')) : P.test ? wheel(true) : toast('Реклама доступна в VK'));
  ok($('#inv'), () => P.invite ? P.invite() : toast('Доступно в VK'));
  ok($('#mute'), () => { S.mute = !S.mute; save(); draw(); });
  ok($('#mus'), () => { S.nomus = !S.nomus; S.nomus ? musicOff() : music(); save(); draw(); });
  v.querySelectorAll('[data-p]').forEach(b => b.onclick = () => buy(PAY.find(p => p.id === b.dataset.p)));
}
const votes = n => n % 10 === 1 && n % 100 !== 11 ? 'голос' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'голоса' : 'голосов';
function shopFor() { toast('Нужен ключ — загляни в магазин'); tab = 'shop'; draw(); }

function wheel(second) {
  if (second) S.wh2 = today(); else S.wh = today();
  const tot = WHEEL.reduce((a, w) => a + w[1], 0);
  let x = Math.random() * tot, k = 0;
  while ((x -= WHEEL[k][1]) > 0) k++;
  const col = ['#4fc36b', '#3d8bff', '#b04dff', '#ffb020', '#ff3b5c', '#4fc36b', '#ffb020'];
  const cardW = j => `<div class="cd txt" style="${rc(col[j])}">${WHEEL[j][0]}</div>`;
  const cards = Array.from({length: 46}, (_, j) => cardW(j === 40 ? k : Math.floor(Math.random() * WHEEL.length)));
  save(); busy = true;
  spin({name: 'Колесо удачи', odds: []}, 0, () => {
    busy = false;
    const g = WHEEL[k][2];
    if (g.box) { close(); return open(BOXES.find(b => b.id === g.box), 'ad'); }
    grant(g); confetti('#ffb020', 40); snd('pop2', .6);
    sheet(`<h2>Выпало: ${WHEEL[k][0]}</h2><div class="btns"><button class="ac" id="x">Забрать</button></div>`);
    ok($('#x'), () => { close(); draw(); });
  }, cards);
}
function grant(g) { if (g.money) S.m += g.money; if (g.keys) S.k += g.keys; if (g.noads) { S.noads = 1; P.banner && P.banner(false); } save(); }

// ---------- голоса ----------
async function buy(p) {
  if (!P.buy) { if (P.test) { apply(p.id); toast('Тест: выдано без оплаты'); draw(); } return; }
  const okBuy = await P.buy(p.id);
  if (okBuy) { toast('Оплачено, выдаём…'); claim(8); }
}
function apply(id) {
  const p = PAY.find(x => x.id === id); if (!p) return;
  grant(p); if (p.once) S.once[p.id] = 1; save();
}
async function claim(tries = 1) {  // уведомление VK может прийти на сервер чуть позже окна оплаты — спрашиваем несколько раз
  if (!P.pending) return;
  for (let t = 0; t < tries; t++) {
    const orders = await P.pending();
    if (orders.length) {
      orders.forEach(o => apply(o.item));
      if (P.flush) P.flush();
      await P.ack(orders.map(o => o.id));
      snd('pop2', .7); confetti('#ffb020', 60); toast('Покупка выдана, спасибо!'); draw();
      return;
    }
    await new Promise(r => setTimeout(r, 1500));
  }
}

// ---------- обучение, вход, офлайн ----------
function tutor() {
  if (busy || ov.classList.contains('on')) return hint('');
  if (tab !== 'box' && tab !== 'pvz') return hint('');  // подсказки не уводят с вкладок (раньше кидало на «Посылки»)
  if (!(S.tut & 1)) return hint(tab === 'box' ? '👇 Вскрой бесплатный пакет' : '');
  if (!(S.tut & 2)) return hint(S.m >= 150 ? '👇 Купи коробку S — там точно эпик' : '💰 Продай находку, чтобы хватило на коробку');
  if (!S.up[0]) return hint('⚙️ Мой ПВЗ → купи полки: деньги пойдут сами');
  if (!(S.tut & 4) && S.k) return hint('🗝 Открой чёрный ящик ключом — там легенда');
  hint('');
}
function daily() {
  const t = today();
  if (S.d === t) return false;
  S.streak = S.d === today(now() - 864e5) ? S.streak + 1 : 1;
  S.d = t;
  const R = [{money: 500}, {money: 1500}, {keys: 1}, {money: 5000}, {money: 10000}, {money: 20000}, {keys: 3}];
  const txt = ['500 ₽', '1 500 ₽', '1 ключ', '5 000 ₽', '10 000 ₽', '20 000 ₽', '3 ключа'];
  const d = (S.streak - 1) % 7;
  grant(R[d]);
  sheet(`<h2>День ${S.streak} подряд!</h2><p>Награда за вход: <b style="color:var(--ac)">${txt[d]}</b><br>Заходи каждый день — на 7-й день 3 ключа.</p>
    <div style="display:flex;gap:4px;justify-content:center">${txt.map((x, j) => `<div style="flex:1;font-size:10px;padding:6px 2px;border-radius:8px;background:${j <= d ? 'var(--ac);color:#2a1600' : 'var(--card2)'}">${j + 1}<br>${x}</div>`).join('')}</div>
    <div class="btns"><button class="ac" id="x">Забрать</button></div>`);
  ok($('#x'), () => { snd('kach1'); close(); draw(); offline(); tutor(); });
  return true;
}
let offGot = 0;
function offline() {
  if (!offGot || offGot < income() * 30) return;
  const g = offGot; offGot = 0;
  const x2 = rewardOk() ? adBtn(`Забрать ×2 — ${fmt(g * 2)} ₽`, () => { S.m += g * 2; save(); close(); draw(); snd('kach1'); }) : null;
  sheet(`<h2>Пока тебя не было</h2><p>ПВЗ заработал <b style="color:var(--ac)">${fmt(g)} ₽</b></p><div class="btns">${x2 ? x2.html : ''}<button id="x">Забрать</button></div>`);
  x2 && x2.bind(ov);
  ok($('#x'), () => { S.m += g; save(); close(); draw(); snd('kach1'); tutor(); });
}

// ---------- старт и цикл ----------
const away = Math.min(4 * 3600, Math.max(0, (now() - S.t) / 1000));
offGot = S.op ? income() * away * .5 : 0;
if (S.noads && P.banner) P.banner(false); else if (P.banner) P.banner(true);
draw();
if (!daily()) offline();
tutor();
claim(1);
let lastT = now(), lastDraw = 0;
setInterval(() => {
  const t = now(); S.m += income() * (t - lastT) / 1000; lastT = t;
  $('#money').textContent = fmt(S.m);
  if (t - lastDraw > 1000 && !busy && !ov.classList.contains('on')) {
    lastDraw = t;
    if (tab === 'box' || tab === 'pvz') draw(); else tabs();
    tutor();
  }
  if (t - saveT > 10000) { saveT = t; save(); }
}, 200);
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => document.hidden && save());

// для проверки и скриншотов: ?test
if (P.test) window.nvTest = {S, draw, open: id => open(BOXES.find(b => b.id === id)), give: (m, k) => { S.m += m; S.k += k; draw(); }, tab: t => { tab = t; draw(); }, close};
})();
