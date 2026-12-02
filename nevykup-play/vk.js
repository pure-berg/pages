// Связка с VK: заполняет window.plat и запускает game.js. Не в VK игра идёт сама (без рекламы и платежей; ?test — покупки бесплатно).
// plat.get/set — облако (VKWebAppStorage), plat.ad — межстраничная, plat.reward()/showReward — за награду, plat.share — стена,
// plat.canPay/buy/pending/ack — голоса через наш сервер tools/vkpay (на iOS VK голоса не продаёт — магазин скрыт).
(() => {
const plat = window.plat = {vk: false, canPay: false};
const send = (m, p) => vkBridge.send(m, p);
const Q = new URLSearchParams(location.search);
const PAY = 'https://31-97-79-209.sslip.io/vkpay/';
const APP = 'https://vk.com/app' + (Q.get('vk_app_id') || '');
plat.test = Q.has('test');

let adAt = Date.now(), adReady = false, rewardReady = false;
const checkAd = () => send('VKWebAppCheckNativeAds', {ad_format: 'interstitial'}).then(r => adReady = r.result).catch(() => {});
const checkReward = () => send('VKWebAppCheckNativeAds', {ad_format: 'reward'}).then(r => rewardReady = r.result).catch(() => {});
function ad(done) {  // межстраничная не чаще раза в 90 с
  if (!adReady || Date.now() - adAt < 90000) return done();
  adReady = false;
  hush(true);
  send('VKWebAppShowNativeAds', {ad_format: 'interstitial'}).then(r => { if (r.result) adAt = Date.now(); }).catch(() => {})
    .finally(() => { hush(false); done(); checkAd(); });
}
function showReward(done) {
  rewardReady = false; hush(true);
  send('VKWebAppShowNativeAds', {ad_format: 'reward'}).then(r => (hush(false), done(!!r.result)), () => (hush(false), done(false)))
    .finally(() => { adAt = Date.now(); checkReward(); });
}
const hush = on => dispatchEvent(new CustomEvent('hush', {detail: on}));  // музыка молчит на рекламе
const post = (path, body) => fetch(PAY + path, {method: 'POST', headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({launch: location.search, ...body})}).then(r => r.json());

const KEYS = ['nv'], cache = {}, dirty = new Set();
let flushT;
const flush = () => { for (const k of dirty) send('VKWebAppStorageSet', {key: k, value: cache[k]}).catch(() => {}); dirty.clear(); };

function start() {
  const s = document.createElement('script'); s.src = 'game.js';
  document.head.append(s);
}
const bridge = document.createElement('script');
bridge.src = 'vk-bridge.min.js';
bridge.onerror = start;
bridge.onload = async () => {
  try {
    await Promise.race([send('VKWebAppInit'), new Promise((_, no) => setTimeout(no, 2500))]);
  } catch { return start(); }
  plat.vk = true;
  try {
    const r = await send('VKWebAppStorageGet', {keys: KEYS});
    for (const {key, value} of r.keys) cache[key] = value;
    plat.get = k => cache[k] || '';
    plat.set = (k, v) => { v = String(v); if (cache[k] === v) return; cache[k] = v; dirty.add(k); clearTimeout(flushT); flushT = setTimeout(flush, 1500); };
    plat.flush = flush;
  } catch {}
  addEventListener('pagehide', flush);
  vkBridge.subscribe(({detail: {type}}) => { if (type === 'VKWebAppViewHide') { flush(); hush(true); } if (type === 'VKWebAppViewRestore') hush(false); });
  plat.ad = ad;
  plat.reward = () => rewardReady;
  plat.showReward = showReward;
  plat.share = text => send('VKWebAppShowWallPostBox', {message: text, attachments: APP}).catch(() => {});
  plat.invite = () => send('VKWebAppShowInviteBox').catch(() => {});
  plat.canPay = !/iphone|ipad/.test(Q.get('vk_platform') || '');
  plat.buy = item => send('VKWebAppShowOrderBox', {type: 'item', item}).then(r => !!(r && r.success), () => false);
  plat.pending = () => post('pending').then(r => r.orders || []).catch(() => []);
  plat.ack = ids => post('ack', {ids}).catch(() => {});
  plat.banner = on => send(on ? 'VKWebAppShowBannerAd' : 'VKWebAppHideBannerAd', {banner_location: 'bottom', layout_type: 'resize'}).catch(() => {});
  checkAd(); checkReward();
  start();
};
document.head.append(bridge);
})();
