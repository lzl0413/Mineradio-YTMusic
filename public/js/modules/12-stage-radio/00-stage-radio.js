// ============================================================
//  Stage Radio · Cinema — Mineradio 内置页面
//  由原来的 Better Lyrics 主题 + 油猴脚本（v6.8）改写：
//  全屏封面取色背景（切歌时颜色渐变）、粒子、最多显示 4 句歌词、
//  电影式切歌（渐隐 + 片名字幕卡）。数据来自 Mineradio 自己的
//  播放器（audio）、当前歌曲（currentLyricSong）和歌词（lyricsLines）。
//
//  打开：播放栏上的「SR」按钮；关闭：再点一次、右上角 ×、或按 Esc。
//  样式在 public/css/stage-radio.css。
//
//  加特效：在下面 STAGE_RADIO_EFFECTS 里加一个对象：
//    {
//      name: 'my-effect',
//      enabled: true,
//      init: function (root) {},          // 页面第一次建好时调用一次，可以往 root 里加元素
//      onSong: function (song, root) {},  // 每次切歌调用
//      frame: function (state, root) {},  // 打开时每一帧调用；state 见 stageRadioFrame()
//    }
// ============================================================

var STAGE_RADIO_CFG = {
  titleCard: true,    // 切歌时显示片名字幕卡
  titleStay: 5000,    // 字幕卡完全出场后再停留多久（毫秒），之后渐隐
  titleHold: 1800,    // 字幕卡出现后多久放出新歌词（毫秒）
  // —— 切歌时封面 / 背景（封面：渐隐 → 空档 → 渐显） ——
  coverDelay: 2500,   // 新封面最早在新歌开始后多久才渐显（毫秒）
  endFade: 1600,      // 歌曲还剩多久时，封面就先渐隐（毫秒）：歌放完时刚好隐去
  endLyrics: 2600,    // 歌曲还剩多久时，歌词开始退场（毫秒）：和入场同一个效果倒着播
  noteFull: 3,        // 第一句开唱前几秒，音符刚好装满，然后亮一下「叮」、渐隐（秒）
  introLead: 2,       // 第一句开唱前几秒，歌词浮上来（秒）；在这之前显示音符
  noteAfterArt: 500,  // 封面开始渐显后多久，音符也开始渐显（毫秒）
  lyricsAfterArt: 1200, // 新封面开始渐显后多久，才放出新歌词（毫秒）：封面出来了歌词才出来
  coverOut: 1600,     // 封面渐隐多久（毫秒），和 CSS 里 .sr-art-out 一致
  minHide: 1200,      // 渐隐完后封面至少空着多久（毫秒）
  maxWait: 6000,      // 渐隐完后最多等多久（新封面还没载好也直接渐显）
  coverIn: 2400,      // 封面渐显多久（毫秒），和 CSS 里 .sr-art-in 一致
  bgXfade: 4500,      // 背景旧颜色渐变成新颜色多久（毫秒），和 CSS 里 --sr-bg-xfade 一致
  bgSize: 64,         // 背景取色画布大小，越小越省
  bgBlur: 9,          // 背景画布上的模糊（像素，作用在 64×64 小图上，很省）
  idleHide: 2500,     // 鼠标不动多久后隐藏光标和关闭按钮（毫秒）
  lite: 'auto',       // 省电模式：'auto' = 电脑较弱时自动开；true = 强制开；false = 强制关
  // —— 鼓点律动（和原来的油猴脚本同一套参数） ——
  beat: true,         // 鼓点 / 低音效果总开关：false = 全部关掉，也不再分析声音
  kickHz: 150,        // 只看多低的声音（Hz）：150 = 底鼓 + 贝斯；抓到贝斯太多可以试 100
  kickRatio: 1.5,     // 视觉鼓点密度：越大越稀疏，越小越密集（1.1~1.9）
  kickLowFloor: 0.50, // 只有低频占比够高的重击才震：贝斯/人声/普通拍不触发
  kickStrengthFloor: 0.55, // 这一下鼓点本身要够强
  kickFloor: 0.25,    // 低音整体太小声的不算（0~1）：前奏、安静段落里的小声响不会出水波纹
  kickPeakFloor: 0.06, // 这一下低音的「冲击」至少要多大才算
  minGap: 220,        // 两下「咚」之间至少隔多少毫秒
  boomRatio: 0.6,     // 这一下的低音音量要有这首歌最近最响低音的几成
  heavyHalfLife: 8000, // 「最近最重的鼓」记多久（毫秒，半衰期）：越长，越只抓整首歌里最重的那几下
  heavyRatio: 0.75,   // 只要重鼓：这一下要有最近几下重鼓力度的几成才算（越大越只抓最重的）
  ripple: 0.6,        // 鼓点背景发光亮度：0 = 关，1 更明显
  hitPeak: 80,        // 一下重鼓后多少毫秒到最亮 / 跳最高：背景发光、镜头、歌词（或音符）都在这一刻，和水波纹同步
  camera: 1,          // 重鼓时镜头推近幅度：0 = 关，1.5 更明显（省电模式自动关）
  lyricBeat: true,    // 鼓点时当前那句歌词轻轻跳一下：false = 关
  bloom: true,        // 鼓点氛围光：false = 关
  wave: true,         // 鼓点水波纹：从封面向外扩散的一圈圈波纹，false = 关
  waveStrength: 0.8,  // 水波纹强度（亮度和扩散距离）：0.2 很淡，1.6 很明显
  waveMax: 4,         // 同时最多几圈波纹（太多会费显卡）
  waveHz: 120,        // 鼓点只看多低的声音（Hz）：120 以下 = 底鼓 / 低音贝斯
  waveFloor: 0.06,    // 低音太弱不出波纹（0~1）
  waveGap: 380,       // 两圈波纹最短间隔（毫秒）
  strength: 1.0,      // 歌词跳动幅度：0.5 含蓄，1.5 明显
};

var STAGE_RADIO_EFFECTS = [
  {
    // 鼓点律动：分析低频（底鼓 / 贝斯），
    //  - 一直：把低音强度写进 --sr-bass，背景轻轻呼吸放大、粒子变亮
    //  - 「咚」的时候：氛围光亮一下、镜头推近、当前歌词跳一下
    name: 'beat',
    enabled: function () { return !!STAGE_RADIO_CFG.beat; },
    init: function (root) {
      var pulse = root.querySelector('.sr-bg-pulse');
      this.bloom = stageRadioEl('div', 'sr-bloom', pulse || root);
      this.camEl = root.querySelector('.sr-stage');
      this.light = root.querySelector('.sr-bg-light');
    },
    onSong: function () {
      this.prevLow = null;
      this.prevMid = null;
      this.lowHist = [];
      this.midHist = [];
      this.lastFlux = 0;
      this.lastFluxRising = false;
      this.lastKick = 0;
      this.lastRipple = 0;
      this.lastWave = 0;
      this.heavyEnv = 0;
      this.boomEnv = 0;
      this.lastEnvT = 0;
    },
    // 把一段频率的每一格换成真实振幅（频谱字节是分贝刻度，先换回线性），存进 out
    bins: function (a, fromHz, toHz, out) {
      var sr = (typeof audioCtx !== 'undefined' && audioCtx && audioCtx.sampleRate) || 44100;
      var binHz = sr / a.fftSize;
      var lo = Math.max(1, Math.floor(fromHz / binHz));
      var hi = Math.max(lo, Math.min(this.buf.length - 1, Math.ceil(toHz / binHz)));
      var minDb = a.minDecibels, span = a.maxDecibels - a.minDecibels, ref = Math.pow(10, a.maxDecibels / 20);
      out.length = 0;
      for (var i = lo; i <= hi; i++) {
        var v = this.buf[i];
        out.push(v ? Math.pow(10, (minDb + (v / 255) * span) / 20) / ref : 0);
      }
      return out;
    },
    // 频谱通量：这一帧比上一帧「新冒出来」的能量（只算变大的部分）。
    // 鼓点 / 低音一敲下去，这个值会突然跳很高；持续的长音不会。
    flux: function (cur, prev) {
      if (!prev || prev.length !== cur.length) return 0;
      var sum = 0;
      for (var i = 0; i < cur.length; i++) { var d = cur[i] - prev[i]; if (d > 0) sum += d; }
      return sum / cur.length;
    },
    // 最近一段时间的平均值和波动，用来定「这一下够不够突出」的门槛（自动适应安静 / 吵的段落）
    stats: function (hist) {
      if (!hist.length) return { mean: 0, sd: 0 };
      var m = 0, i;
      for (i = 0; i < hist.length; i++) m += hist[i];
      m /= hist.length;
      var v = 0;
      for (i = 0; i < hist.length; i++) { var d = hist[i] - m; v += d * d; }
      return { mean: m, sd: Math.sqrt(v / hist.length) };
    },
    readLow: function () {
      var a = (typeof beatAnalyser !== 'undefined' && beatAnalyser) ? beatAnalyser : (typeof analyser !== 'undefined' ? analyser : null);
      if (!a) return -1;
      if (!this.buf || this.buf.length !== a.frequencyBinCount) this.buf = new Uint8Array(a.frequencyBinCount);
      a.getByteFrequencyData(this.buf);
      // 底鼓的主要频段（40~100Hz）；先做对数压缩，大鼓的「咚」更突出，持续的低音长音不会一直触发
      var low = this.bins(a, 40, Math.min(100, STAGE_RADIO_CFG.waveHz), this.lowArr || (this.lowArr = []));
      for (var j = 0; j < low.length; j++) low[j] = Math.log(1 + 20 * low[j]) / Math.log(21);
      var mid = this.bins(a, 250, 2500, this.midArr || (this.midArr = []));
      this.lowFlux = this.flux(low, this.prevLow);
      this.midFlux = this.flux(mid, this.prevMid);
      this.prevLow = low.slice();
      this.prevMid = mid.slice();
      var sum = 0;
      for (var i = 0; i < low.length; i++) sum += low[i] * low[i];
      return Math.min(1, Math.sqrt(sum / Math.max(1, low.length)));
    },
    frame: function (state, root) {
      var cfg = STAGE_RADIO_CFG;
      var e = state.paused ? -1 : this.readLow();
      if (e < 0) { root.style.setProperty('--sr-bass', '0'); this.prevLow = null; this.prevMid = null; return; }
      this.smooth = (this.smooth || 0) * 0.8 + e * 0.2;
      root.style.setProperty('--sr-bass', Math.min(1, this.smooth * 1.4).toFixed(3));

      // With the shared beat clock, kicks arrive through MRBeatBus. Keep the
      // old detector only as a fallback when the bus is unavailable.
      if (window.MRBeatBus) return;

      // —— 鼓点抓取（低音起音检测）——
      // 1. 低音通量要高过「最近约 1 秒的平均 + 几倍波动」（门槛自动跟着歌曲变）
      // 2. 要是一个尖峰：上一帧还在升、这一帧开始降，才算那一下（不会一个鼓点算两次）
      // 3. 低音要比中高频更突出：人声、军鼓、拍手那种全频段的「啪」不算
      var lowHist = this.lowHist || (this.lowHist = []);
      var midHist = this.midHist || (this.midHist = []);
      var ls = this.stats(lowHist), ms = this.stats(midHist);
      var lf = this.lowFlux || 0, mf = this.midFlux || 0;
      var prevMf = this.lastMidFlux || 0;   // 上一帧（也就是尖峰那一帧）的中高频通量
      this.lastMidFlux = mf;
      lowHist.push(lf); if (lowHist.length > 90) lowHist.shift();
      midHist.push(mf); if (midHist.length > 90) midHist.shift();
      if (lowHist.length < 20) { this.lastFlux = lf; return; }

      var sens = Math.max(0.2, Math.min(1, 2.1 - cfg.kickRatio));   // 控制台「鼓点灵敏度」0.2~1
      var c = 4.2 - 2.0 * sens;                                      // 越灵敏，门槛越低（整体很严，只要特别重的鼓）
      var thr = ls.mean + c * ls.sd + 0.0015;
      var prev = this.lastFlux || 0;
      var rising = lf > prev;
      var peak = this.lastFluxRising && !rising;   // 上一帧是尖峰
      var peakVal = prev;
      this.lastFlux = lf;
      this.lastFluxRising = rising;
      var now = performance.now();
      if (!peak || peakVal < thr || peakVal < cfg.kickPeakFloor || e < cfg.kickFloor || now - (this.lastKick || 0) < cfg.minGap) return;
      var lowZ = (peakVal - ls.mean) / Math.max(1e-4, ls.sd);
      var midZ = (Math.max(prevMf, mf) - ms.mean) / Math.max(1e-4, ms.sd);
      // 中高频明显比低音更突出：是军鼓 / 拍手 / 人声，不是低沉的「咚」。
      // （副歌爆发那种全频段一起来的超重一下，低音也很突出，不会被挡掉）
      if (midZ > lowZ + 1.5) return;
      // 只要「咚」一声的重低音（RnB 的 808、大鼓）：这一下低音的音量要接近这首歌最近最响的低音
      var boom = this.boomEnv || 0;
      boom = boom * Math.pow(0.5, (now - (this.lastBoomT || now)) / 6000);
      this.lastBoomT = now;
      this.boomEnv = Math.max(boom, e);
      if (e < boom * cfg.boomRatio) return;
      // 只要重鼓：记住最近几下重鼓有多重（慢慢回落），比它轻很多的低音就不算
      var env = this.heavyEnv || 0;
      env = Math.max(env * Math.pow(0.5, (now - (this.lastEnvT || now)) / cfg.heavyHalfLife), 0);
      this.lastEnvT = now;
      if (peakVal < env * cfg.heavyRatio) { this.heavyEnv = env; return; }
      this.heavyEnv = Math.max(env, peakVal);
      this.lastKick = now;
      var k = Math.max(0, Math.min(1, (lowZ - c) / 4 + 0.45));
      // 一下重鼓 = 一圈水波纹 + 背景亮一下 + 歌词跳一下（同一帧开始，一一对应）
      if (cfg.wave) stageRadioSpawnWave(root, k);
      this.onKick(k, root, now);
    },
    onKick: function (k, root, now) {
      var cfg = STAGE_RADIO_CFG;
      var lite = root.classList.contains('sr-lite');
      // 背景发光：每一下重鼓都亮，和水波纹、歌词跳动同一刻到最亮（约 0.08 秒），再慢慢暗回去
      var HIT = STAGE_RADIO_CFG.hitPeak;
      if (cfg.bloom && cfg.ripple > 0) {
        var glow = cfg.ripple * (0.55 + 0.45 * k);
        var glowKeys = [{ opacity: 0 }, { opacity: glow, offset: HIT / 1100 }, { opacity: 0 }];
        var glowOpt = { duration: 1100, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
        if (this.bloom) this.bloom.animate(glowKeys, glowOpt);
        if (this.light) this.light.animate(glowKeys, glowOpt);
      }
      // 镜头推近：整块舞台（封面 + 歌词）轻轻往前一下再回去
      if (cfg.camera > 0 && !lite && this.camEl) {
        var z = 1 + 0.012 * cfg.camera * k;
        this.camEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + z.toFixed(4) + ')', offset: HIT / 520 }, { transform: 'scale(1)' }],
          { duration: 520, easing: 'ease-out' });
      }
      // 当前歌词跳一下
      if (cfg.lyricBeat) {
        var line = root.querySelector('.sr-line[data-sr="cur"]');
        if (line) {
          var up = (0.02 + 0.03 * k) * cfg.strength;
          line.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-0.04em) scale(' + (1 + up).toFixed(3) + ')', offset: HIT / 380 }, { transform: 'translateY(0) scale(1)' }],
            { duration: 380, easing: 'ease-out' });
        }
      }
    },
    onExternalKick: function (root, k) {
      if (!STAGE_RADIO_CFG.beat) return;
      k = Math.max(0, Math.min(1, Number(k) || 0.55));
      if (STAGE_RADIO_CFG.wave) stageRadioSpawnWave(root, k);
      this.onKick(k, root, performance.now());
    },
  },
];

// ---------- 鼓点水波纹（照搬 YT Music Stage Radio） ----------
function stageRadioSpawnWave(root, k) {
  // 低音「咚」：在画面中间偏右随机一点冒出一圈双线细环，
  // 从很小慢慢扩大到约 2.6 倍、同时淡掉（约 2.4 秒）
  var cfg = STAGE_RADIO_CFG;
  var layer = root.querySelector('.sr-ripples');
  if (!layer) return;
  var max = root.classList.contains('sr-lite') ? Math.min(2, cfg.waveMax) : cfg.waveMax;
  while (layer.children.length >= max) layer.removeChild(layer.firstChild);
  var op = Math.min(1, (0.62 + 0.15 * k) * Math.max(0.1, cfg.waveStrength) / 0.8);
  var ripple = document.createElement('div');
  ripple.className = 'sr-ripple';
  ripple.style.left = (55 + (Math.random() * 2 - 1) * 9).toFixed(2) + '%';
  ripple.style.top = (50 + (Math.random() * 2 - 1) * 8).toFixed(2) + '%';
  layer.appendChild(ripple);
  var o = Math.min(0.8, op);
  var anim = ripple.animate([
    { transform: 'translate(-50%, -50%) scale(0.12)', opacity: op },
    { transform: 'translate(-50%, -50%) scale(' + (0.13 + 3.56 * o).toFixed(3) + ')', opacity: 0 }
  ], { duration: 1150 + 1800 * o, easing: 'cubic-bezier(0.15, 0.6, 0.35, 1)', fill: 'both' });
  anim.onfinish = function () { if (ripple.parentNode) ripple.parentNode.removeChild(ripple); };
}

// ---------- 设置：保存 / 读取（视觉控制台里的开关会改这里） ----------
var STAGE_RADIO_PREF_KEY = 'mineradio.stageRadio.v1';
var STAGE_RADIO_PREF_FIELDS = ['beat', 'wave', 'bloom', 'camera', 'lyricBeat', 'titleCard', 'waveStrength', 'kickRatio'];

function loadStageRadioPrefs() {
  try {
    var saved = JSON.parse(localStorage.getItem(STAGE_RADIO_PREF_KEY) || '{}');
    STAGE_RADIO_PREF_FIELDS.forEach(function (key) {
      if (saved[key] === undefined) return;
      if (key === 'camera') STAGE_RADIO_CFG.camera = saved.camera ? 1 : 0;
      else STAGE_RADIO_CFG[key] = saved[key];
    });
  } catch (_) {}
}

function saveStageRadioPrefs() {
  try {
    var out = {};
    STAGE_RADIO_PREF_FIELDS.forEach(function (key) { out[key] = STAGE_RADIO_CFG[key]; });
    localStorage.setItem(STAGE_RADIO_PREF_KEY, JSON.stringify(out));
  } catch (_) {}
}

// 鼓点灵敏度（控制台滑块 0.2~1）↔ kickRatio（1.9~1.1）：越灵敏，门槛越低
function stageRadioSensitivityFromRatio(ratio) { return Math.max(0.2, Math.min(1, 2.1 - ratio)); }
function stageRadioRatioFromSensitivity(v) { return Math.max(1.1, Math.min(1.9, 2.1 - v)); }

function syncStageRadioConsole() {
  var cfg = STAGE_RADIO_CFG;
  var map = { 't-srBeat': cfg.beat, 't-srWave': cfg.wave, 't-srBloom': cfg.bloom, 't-srCamera': cfg.camera > 0, 't-srLyricBeat': cfg.lyricBeat, 't-srTitle': cfg.titleCard };
  Object.keys(map).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle('on', !!map[id]);
  });
  // 鼓点总开关关掉时，下面几个跟鼓点有关的开关变暗
  ['t-srWave', 't-srBloom', 't-srCamera', 't-srLyricBeat'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle('sr-muted', !cfg.beat);
  });
  stageRadioInjectPresetCard();
  var wave = document.getElementById('sr-wave-strength');
  if (wave) {
    wave.value = cfg.waveStrength;
    if (wave.nextElementSibling) wave.nextElementSibling.textContent = Number(cfg.waveStrength).toFixed(2);
  }
  var sens = document.getElementById('sr-kick-sensitivity');
  if (sens) {
    var v = stageRadioSensitivityFromRatio(cfg.kickRatio);
    sens.value = v;
    if (sens.nextElementSibling) sens.nextElementSibling.textContent = Math.round(v * 100) + '%';
  }
}

// ---------- 视觉预设里的 Stage Radio 卡片（和其他预设排在一起，点一下进入 / 退出） ----------
var STAGE_RADIO_CARD_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3" y="6" width="8" height="8" rx="1.5"/><path d="M14 8h7M14 11h5M14 14h7"/><circle cx="7" cy="10" r="6.5" opacity=".45"/><circle cx="7" cy="10" r="9" opacity=".22"/></svg>';
function stageRadioInjectPresetCard() {
  var grid = document.getElementById('preset-grid');
  if (!grid) return;
  var card = grid.querySelector('.preset-card-sr');
  if (!card) {
    card = document.createElement('div');
    card.className = 'preset-card preset-card-premium preset-card-sr';
    card.style.setProperty('--preset-accent', '#f3d9b1');
    card.style.setProperty('--preset-accent-2', '#9ec9ff');
    card.title = 'Stage Radio（Esc 退出）';
    card.innerHTML = '<div class="pc-icon">' + STAGE_RADIO_CARD_ICON + '</div>' +
      '<div class="pc-name">Stage Radio <span class="pc-name-en">CINEMA</span></div>' +
      '<div class="pc-desc">电影歌词页 · 鼓点水波纹</div>';
    card.addEventListener('click', function () { toggleStageRadio(); });
    grid.appendChild(card);
  }
  card.classList.toggle('active', !!(typeof stageRadio !== 'undefined' && stageRadio.open));
}
(function () {
  // 预设列表重画 / 刷新时把卡片补回去
  if (typeof buildPresetGrid === 'function') {
    var origBuild = buildPresetGrid;
    buildPresetGrid = function () { var r = origBuild.apply(this, arguments); stageRadioInjectPresetCard(); return r; };
  }
  if (typeof refreshPresetGrid === 'function') {
    var origRefresh = refreshPresetGrid;
    refreshPresetGrid = function () { var r = origRefresh.apply(this, arguments); stageRadioInjectPresetCard(); return r; };
  }
})();

function toggleStageRadioOption(key) {
  var cfg = STAGE_RADIO_CFG;
  if (key === 'camera') cfg.camera = cfg.camera > 0 ? 0 : 1;
  else cfg[key] = !cfg[key];
  if (key === 'beat' && !cfg.beat && stageRadio.root) stageRadio.root.style.setProperty('--sr-bass', '0');
  saveStageRadioPrefs();
  syncStageRadioConsole();
  if (typeof showToast === 'function') {
    var names = { beat: '鼓点律动', wave: '鼓点水波纹', bloom: '鼓点氛围光', camera: '镜头推近', lyricBeat: '歌词跳动', titleCard: '切歌片名卡' };
    var on = key === 'camera' ? cfg.camera > 0 : !!cfg[key];
    showToast('Stage Radio · ' + (names[key] || key) + (on ? ' 已开启' : ' 已关闭'));
  }
}

function bindStageRadioConsole() {
  var wave = document.getElementById('sr-wave-strength');
  if (wave && !wave.__srBound) {
    wave.__srBound = true;
    wave.addEventListener('input', function () {
      STAGE_RADIO_CFG.waveStrength = Number(wave.value) || 0.8;
      if (wave.nextElementSibling) wave.nextElementSibling.textContent = STAGE_RADIO_CFG.waveStrength.toFixed(2);
    });
    wave.addEventListener('change', saveStageRadioPrefs);
  }
  var sens = document.getElementById('sr-kick-sensitivity');
  if (sens && !sens.__srBound) {
    sens.__srBound = true;
    sens.addEventListener('input', function () {
      var v = Number(sens.value) || 0.6;
      STAGE_RADIO_CFG.kickRatio = stageRadioRatioFromSensitivity(v);
      if (sens.nextElementSibling) sens.nextElementSibling.textContent = Math.round(v * 100) + '%';
    });
    sens.addEventListener('change', saveStageRadioPrefs);
  }
  syncStageRadioConsole();
}

loadStageRadioPrefs();
// 等整份脚本跑完（stageRadio 已建好）再绑定控制台
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindStageRadioConsole);
else setTimeout(bindStageRadioConsole, 0);

var stageRadio = {
  root: null,
  open: false,
  raf: 0,
  songKey: '',
  linesRef: null,
  linesLen: -1,
  curIndex: -2,
  lineEls: [],
  bgOn: null,
  bgOff: null,
  coverUrl: '',
  titleTimer: 0,
  switchTimer: 0,
  idleTimer: 0,
};

// ---------- MR BeatClock consumer ----------
// Stage Radio no longer runs its own heavy-kick detector. The offline beatmap
// and the realtime engine emit events; we queue them against the audio clock,
// then drain in the normal RAF so CSS animations start on the beat.
var stageRadioBeatQueue = [];
var stageRadioBeatLastAudio = -1;
var stageRadioBeatMapRef = null;
var stageRadioBeatProfileRef = null;
var stageRadioBeatProfile = null;

function stageRadioPercentile(values, p) {
  if (!values || !values.length) return 0;
  var sorted = values.slice().sort(function (a, b) { return a - b; });
  return sorted[Math.max(0, Math.min(sorted.length - 1, Math.floor(sorted.length * p)))];
}

function stageRadioMapProfileNow() {
  var map = (typeof currentBeatMap !== 'undefined') ? currentBeatMap : null;
  if (map === stageRadioBeatProfileRef && stageRadioBeatProfile) return stageRadioBeatProfile;
  stageRadioBeatProfileRef = map;
  if (!map) { stageRadioBeatProfile = null; return null; }
  var list = (map.pulseBeats && map.pulseBeats.length) ? map.pulseBeats : (map.beats || []);
  var lows = [];
  var strengths = [];
  var impactsByWindow = {};
  for (var i = 0; i < list.length; i++) {
    var event = list[i];
    if (typeof event === 'number') continue;
    var low = Number(event.low);
    var strength = Number(event.strength);
    if (isFinite(low)) lows.push(low);
    if (isFinite(strength)) strengths.push(strength);
    var at = Number(event.time);
    if (isFinite(at) && isFinite(low) && isFinite(strength)) {
      var windowIdx = Math.floor(at / 8);
      var impact = low * 0.40 + strength * 0.60;
      if (!impactsByWindow[windowIdx]) impactsByWindow[windowIdx] = [];
      impactsByWindow[windowIdx].push(impact);
    }
  }
  // Relative to this song: a quiet ballad may have low around 0.35 while an
  // EDM track sits around 0.7. Fixed absolute floors would silence one of them.
  var lowFloor = Math.max(0.24, Math.min(0.52, stageRadioPercentile(lows, 0.30) - 0.04));
  var strengthFloor = Math.max(0.36, Math.min(0.64, stageRadioPercentile(strengths, 0.30) - 0.03));
  var windowMeans = {};
  var means = [];
  Object.keys(impactsByWindow).forEach(function (key) {
    var values = impactsByWindow[key];
    var sum = 0;
    for (var j = 0; j < values.length; j++) sum += values[j];
    var mean = sum / Math.max(1, values.length);
    windowMeans[key] = mean;
    means.push(mean);
  });
  var windowFloor = 0;
  if (means.length >= 3) {
    var p25 = stageRadioPercentile(means, 0.25);
    var p75 = stageRadioPercentile(means, 0.75);
    // Only songs with a clear quiet/loud contrast get a "climax" gate.
    // Steady drum songs (e.g. 安和桥) keep following every heavy kick.
    if (p25 > 0.05 && p75 > p25 * 1.15) windowFloor = stageRadioPercentile(means, 0.50);
  }
  stageRadioBeatProfile = {
    lowFloor: lowFloor,
    strengthFloor: strengthFloor,
    windowMeans: windowMeans,
    windowFloor: windowFloor,
    windowSize: 8
  };
  return stageRadioBeatProfile;
}

function stageRadioQueueBeat(detail) {
  if (!stageRadio.open || !STAGE_RADIO_CFG.beat || !detail) return;
  var nowAudio = audio ? (Number(audio.currentTime) || 0) : 0;
  var beatTime = Number(detail.time);
  if (!isFinite(beatTime)) beatTime = nowAudio;
  var delayMs = Math.max(0, (beatTime - nowAudio) * 1000);
  if (delayMs > 300 || beatTime < nowAudio - 0.15) return;
  var low = Number(detail.low);
  var strength = Number(detail.strength);
  if (!isFinite(low)) low = detail.source === 'live' ? 0 : 0;
  if (!isFinite(strength)) strength = 0.55;
  var lowFloor = Number(STAGE_RADIO_CFG.kickLowFloor);
  var strengthFloor = Number(STAGE_RADIO_CFG.kickStrengthFloor);
  if (!isFinite(lowFloor)) lowFloor = 0.50;
  if (!isFinite(strengthFloor)) strengthFloor = 0.55;
  if (detail.source === 'map') {
    var mapProfile = stageRadioMapProfileNow();
    if (mapProfile) {
      lowFloor = mapProfile.lowFloor;
      strengthFloor = mapProfile.strengthFloor;
      if (mapProfile.windowFloor > 0) {
        var sectionMean = mapProfile.windowMeans[Math.floor(beatTime / mapProfile.windowSize)] || 0;
        if (sectionMean < mapProfile.windowFloor) return;
      }
    }
  }
  if (detail.ghost) return;
  if (low < lowFloor || strength < strengthFloor) return;
  var kickRatio = Number(STAGE_RADIO_CFG.kickRatio);
  if (!isFinite(kickRatio)) kickRatio = 1.5;
  var sensitivity = Math.max(0.2, Math.min(1, 2.1 - kickRatio));
  // Visual refractory period. A single kick can produce multiple onsets in
  // the analyser/map; only the first one drives the ripple/camera/lyric.
  var minBeatGap = 0.24 - sensitivity * 0.06;
  if (stageRadioBeatLastAudio >= 0 && beatTime - stageRadioBeatLastAudio < minBeatGap) return;
  stageRadioBeatLastAudio = beatTime;
  var strength = Number(detail.strength);
  if (!isFinite(strength)) strength = 0.55;
  stageRadioBeatQueue.push({
    at: performance.now() + Math.min(240, delayMs),
    audioTime: beatTime,
    k: Math.max(0, Math.min(1, strength))
  });
  if (stageRadioBeatQueue.length > 24) stageRadioBeatQueue.splice(0, stageRadioBeatQueue.length - 24);
}

function stageRadioDrainBeats(root) {
  if (!stageRadioBeatQueue.length) return;
  var now = performance.now();
  var pending = [];
  for (var i = 0; i < stageRadioBeatQueue.length; i++) {
    var item = stageRadioBeatQueue[i];
    if (item.at > now) { pending.push(item); continue; }
    if (audio && Math.abs((Number(audio.currentTime) || 0) - item.audioTime) > 0.35) continue;
    var fx = STAGE_RADIO_EFFECTS[0];
    if (fx && typeof fx.onExternalKick === 'function') {
      try { fx.onExternalKick(root, item.k); } catch (e) { console.warn('[StageRadio] external beat', e); }
    }
  }
  stageRadioBeatQueue = pending;
}

if (window.MRBeatBus && typeof window.MRBeatBus.addEventListener === 'function') {
  window.MRBeatBus.addEventListener('beat', function (e) { stageRadioQueueBeat(e.detail); });
}


function stageRadioIsLite() {
  var lite = STAGE_RADIO_CFG.lite;
  if (lite === true) return true;
  if (lite === false) return false;
  return (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
}

function stageRadioEl(tag, cls, parent) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (parent) parent.appendChild(e);
  return e;
}

function stageRadioBuild() {
  if (stageRadio.root) return stageRadio.root;
  // 放进窗口外壳里：和播放栏在同一层级，播放栏才能浮在上面，窗口圆角也一致
  var root = stageRadioEl('div', '', document.getElementById('desktop-window-shell') || document.body);
  root.id = 'stage-radio';
  root.setAttribute('aria-hidden', 'true');
  if (stageRadioIsLite()) root.classList.add('sr-lite');

  var bg = stageRadioEl('div', 'sr-bg', root);
  var stage = stageRadioEl('div', 'sr-bg-stage', bg);
  var pulse = stageRadioEl('div', 'sr-bg-pulse', stage);
  var c1 = stageRadioEl('canvas', 'sr-on', pulse);
  var c2 = stageRadioEl('canvas', '', pulse);
  c1.width = c1.height = c2.width = c2.height = STAGE_RADIO_CFG.bgSize;
  // 和 YT Music Stage Radio 一样的层次：封面背景 → 水波纹 → 低音柔光 → 暗角 → 粒子
  stageRadioEl('div', 'sr-ripples', bg);
  stageRadioEl('div', 'sr-bg-light', bg);
  stageRadioEl('div', 'sr-bg-vignette', bg);
  stageRadioEl('div', 'sr-particles', bg);
  stageRadio.bgOn = c1;
  stageRadio.bgOff = c2;

  var stageEl = stageRadioEl('div', 'sr-stage', root);
  var artWrap = stageRadioEl('div', 'sr-art-wrap', stageEl);
  var artBox = stageRadioEl('div', 'sr-art-box', artWrap);
  stageRadio.art = stageRadioEl('div', 'sr-art', artBox);
  var lyrics = stageRadioEl('div', 'sr-lyrics', stageEl);
  stageRadio.col = stageRadioEl('div', 'sr-lyrics-col', lyrics);
  // 前奏音符（和 YouTube Music 一样）：第一句开唱前 5 秒才换成歌词
  var note = stageRadioEl('div', 'sr-note', lyrics);
  // 像往玻璃杯里倒发光的液体：淡淡的空音符里，液面带着小波浪从下往上涨，前奏快完时刚好装满
  //   液体越往下越带封面的颜色、越靠近液面越亮；液面有一条发亮的波浪线；里面有小气泡往上冒
  var WAVE = 'M-24 0 Q-21 -0.9 -18 0 T-12 0 T-6 0 T0 0 T6 0 T12 0 T18 0 T24 0 T30 0 T36 0';
  var bubbles = '';
  for (var bi = 0; bi < 7; bi++) bubbles += '<circle class="sr-note-bubble" r="0" cx="12" cy="30"/>';
  note.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<defs>' +
      '<clipPath id="sr-note-clip"><path class="sr-note-water" d="' + WAVE + ' V30 H-24 Z" transform="translate(0 22)"/></clipPath>' +
      '<clipPath id="sr-note-shape"><text x="12" y="12"></text></clipPath>' +
      '<linearGradient id="sr-note-liquid" gradientUnits="userSpaceOnUse" x1="0" y1="22" x2="0" y2="4">' +
        '<stop offset="0" class="sr-liq-deep"/><stop offset="0.55" class="sr-liq-mid"/><stop offset="1" class="sr-liq-top"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<text class="sr-note-empty" x="12" y="12"></text>' +
    '<text class="sr-note-full" x="12" y="12" clip-path="url(#sr-note-clip)" fill="url(#sr-note-liquid)"></text>' +
    '<g clip-path="url(#sr-note-shape)">' +
      '<g clip-path="url(#sr-note-clip)">' + bubbles + '</g>' +
      '<path class="sr-note-surface-glow" d="' + WAVE + '" transform="translate(0 22)"/>' +
      '<path class="sr-note-surface" d="' + WAVE + '" transform="translate(0 22)"/>' +
    '</g></svg>';
  stageRadio.noteWater = note.querySelector('.sr-note-water');
  stageRadio.noteSurfaces = note.querySelectorAll('.sr-note-surface, .sr-note-surface-glow');
  stageRadio.noteGrad = note.querySelector('#sr-note-liquid');
  stageRadio.noteBubbles = Array.prototype.map.call(note.querySelectorAll('.sr-note-bubble'), function (el, i) {
    return { el: el, x: 0.15 + Math.random() * 0.7, speed: 0.12 + Math.random() * 0.14, phase: Math.random(), r: 0.14 + Math.random() * 0.16, wob: Math.random() * 6.28 };
  });
  stageRadio.noteTexts = note.querySelectorAll('text');

  var fx = stageRadioEl('div', 'sr-fx', root);
  stageRadioEl('div', 'sr-grain', fx);
  var title = stageRadioEl('div', 'sr-title', fx);
  stageRadioEl('div', 'sr-title-kicker', title).textContent = 'Now Playing';
  stageRadio.titleName = stageRadioEl('div', 'sr-title-name', title);
  stageRadioEl('div', 'sr-title-line', title);
  stageRadio.titleArtist = stageRadioEl('div', 'sr-title-artist', title);

  var close = stageRadioEl('button', 'sr-close', document.getElementById('desktop-window-shell') || document.body);
  close.id = 'stage-radio-close';
  stageRadio.closeBtn = close;
  close.type = 'button';
  close.title = '退出 Stage Radio（Esc）';
  close.textContent = '×';
  close.addEventListener('click', function () { closeStageRadio(); });

  // 歌单架那层 3D 画面盖在 Stage Radio 上面，所以鼠标在整个页面上听（打开时才有）
  stageRadio.onDocMove = function (e) {
    stageRadioWake();
    stageRadioUpdateHover(e);
  };
  stageRadio.onDocLeave = function (e) {
    if (!e.relatedTarget) stageRadioUpdateHover(null);
  };
  root.addEventListener('dblclick', function () {
    if (typeof toggleFullscreen === 'function') toggleFullscreen();
  });

  stageRadio.root = root;
  STAGE_RADIO_EFFECTS.forEach(function (fxItem) {
    try { if (typeof fxItem.init === 'function') fxItem.init(root); } catch (e) { console.warn('[StageRadio] effect init', fxItem.name, e); }
  });
  return root;
}

// 搜索栏 / 播放栏等界面按钮的自动隐藏，所有视觉预设通用，见 01-ui-autohide.js
function stageRadioUpdateHover(e) {
  if (typeof uiAutoHideUpdate === 'function') uiAutoHideUpdate(e);
}

function stageRadioWake() {
  var root = stageRadio.root;
  if (!root) return;
  root.classList.remove('sr-idle');
  document.body.classList.remove('sr-ui-idle');
  clearTimeout(stageRadio.idleTimer);
  stageRadio.idleTimer = setTimeout(function () {
    if (stageRadio.open) { root.classList.add('sr-idle'); document.body.classList.add('sr-ui-idle'); }
  }, STAGE_RADIO_CFG.idleHide);
}

function stageRadioSongKey(song) {
  if (!song) return '';
  return [song.source || song.provider || '', song.id || song.videoId || song.localKey || '', song.name || song.title || ''].join('|');
}

function stageRadioCoverUrl(song) {
  if (!song) return '';
  if (typeof songCoverSrc === 'function') return songCoverSrc(song, 1200) || '';
  return song.cover || '';
}

// ---------- 背景：封面缩成 64×64 并模糊，再放大铺满全屏 ----------
function stageRadioPaintBackground(url, ready) {
  ready = ready || function (commit) { commit(); };
  if (!url || url === stageRadio.coverUrl) { ready(null); return; }
  stageRadio.coverUrl = url;
  var img = new Image();
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.crossOrigin = 'anonymous';
  img.onerror = function () {
    // 有的封面不让读颜色：不带 crossOrigin 再载一次，只是不取主色
    if (stageRadio.coverUrl !== url) return;
    if (!img.crossOrigin) { ready(null); return; }
    img.onerror = null;
    img.removeAttribute('crossorigin');
    img.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'sr=1';
  };
  img.onload = function () {
    if (stageRadio.coverUrl !== url) return;
    var next = stageRadio.bgOff;
    var prev = stageRadio.bgOn;
    var ctx = next.getContext('2d');
    var size = STAGE_RADIO_CFG.bgSize;
    ctx.clearRect(0, 0, size, size);
    // 和 YT Music Stage Radio 一样：整张封面放大一点铺满小画布，
    // 模糊 + 提高饱和度 + 压暗一半，再整体放大 1.35 倍铺满全屏
    var pad = size * 0.15;
    ctx.filter = 'blur(3px) saturate(1.8) brightness(0.5)';
    ctx.drawImage(img, -pad, -pad, size + pad * 2, size + pad * 2);
    ctx.filter = 'none';
    try { stageRadioPickAccent(ctx, size); } catch (e) { /* 读不到颜色就保留原来的主色 */ }
    // 新的一层先透明地放到最上面，等封面也准备好了再一起浮现
    next.classList.remove('sr-on');
    next.parentNode.appendChild(next);
    stageRadio.bgOn = next;
    stageRadio.bgOff = prev;
    ready(function () {
      void next.offsetWidth;            // 先让浏览器记住「透明」，渐变才会真的播出来
      next.classList.add('sr-on');
      setTimeout(function () {
        if (stageRadio.bgOff === prev) prev.classList.remove('sr-on');
      }, STAGE_RADIO_CFG.bgXfade + 150);
    });
  };
  img.src = url;
}

// 从背景小图取一个主色（偏亮、偏饱和），歌词和水波纹都用它，看起来和背景是一体的
function stageRadioPickAccent(ctx, size) {
  var root = stageRadio.root;
  if (!root) return;
  var data;
  try { data = ctx.getImageData(0, 0, size, size).data; } catch (_) { return; }
  var best = null, bestScore = -1, sr = 0, sg = 0, sb = 0, n = 0;
  for (var i = 0; i < data.length; i += 16) {
    var r = data[i], g = data[i + 1], b = data[i + 2];
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    var sat = mx ? (mx - mn) / mx : 0, lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    sr += r; sg += g; sb += b; n++;
    var score = sat * 1.4 + (1 - Math.abs(lum - 0.55));
    if (score > bestScore) { bestScore = score; best = [r, g, b]; }
  }
  if (!best || !n) return;
  // 混一点平均色，再提亮，避免太艳或太暗
  var mix = [0, 1, 2].map(function (j) { return best[j] * 0.7 + [sr, sg, sb][j] / n * 0.3; });
  var m = Math.max(mix[0], mix[1], mix[2]) || 1;
  var lift = Math.max(1, 200 / m);
  var c = mix.map(function (v) { return Math.min(255, Math.round(v * lift)); });
  var soft = c.map(function (v) { return Math.round(v * 0.45 + 255 * 0.55); });
  root.style.setProperty('--sr-accent', c.join(' '));
  root.style.setProperty('--sr-accent-soft', soft.join(' '));
}

// ---------- 歌词 ----------
// 作词 / 作曲 / 编曲 / 出品 / Produced by … 这类制作名单不是歌词，Stage Radio 里不显示
var STAGE_RADIO_CREDIT_LINE = /^\s*[(\[（【]?\s*(原\s*唱(者)?|演\s*唱(者)?|翻\s*唱|翻\s*自|主\s*唱|歌\s*手|伴\s*奏|original(ly)?(\s*(by|artist|singer))?|cover(ed)?\s*by|作\s*词|作\s*曲|填\s*词|词|曲|编\s*曲|原\s*曲|改\s*编|编\s*配|采\s*样|制\s*作(人)?|监\s*制|出\s*品(人|方)?|发\s*行(方)?|出\s*版|版\s*权|企\s*划|统\s*筹|策\s*划|混\s*音|母\s*带|缩\s*混|录\s*音(师|室)?|和\s*声(编写|编排)?|和\s*音|配\s*唱|人\s*声|吉\s*他|贝\s*斯|鼓|键\s*盘|钢\s*琴|弦\s*乐|乐\s*队|演\s*奏|音\s*乐\s*总\s*监|艺\s*人\s*统\s*筹|封\s*面|设\s*计|视\s*觉|海\s*报|摄\s*影|特\s*别\s*鸣\s*谢|鸣\s*谢|op|sp|isrc|lyrics?(\s*by)?|lyricist|written(\s*by)?|writers?|music(\s*by)?|composed(\s*by)?|composers?|produced(\s*by)?|producers?|executive\s*producers?|arrange[dr]?(\s*by)?|arrangement|mix(ed|ing)?(\s*by)?|mix\s*engineer|master(ed|ing)?(\s*by)?|recorded(\s*by)?|recording(\s*engineer)?|engineer(ed)?(\s*by)?|vocals?(\s*(by|producer|arrangement))?|backing\s*vocals?|guitars?|bass|drums?|keyboards?|piano|strings|programming|publisher|published(\s*by)?|label|presented(\s*by)?|artwork|cover\s*design)[^:：\n]{0,14}[:：]/i;
// 身份后面还可以带几个字再接冒号，比如「混音师：」「和声编写/配唱制作人：」「Mix Engineer：」
function stageRadioIsCreditLine(text) {
  return STAGE_RADIO_CREDIT_LINE.test(String(text || ''));
}
function stageRadioUsableLines() {
  var lines = Array.isArray(lyricsLines) ? lyricsLines : [];
  return lines.filter(function (line) {
    var text = line && String(line.text || '').trim();
    return text && !stageRadioIsCreditLine(text);
  });
}

// ---------- 对唱：一个歌手在左、一个在右 ----------
// 歌词里没有单独的「谁在唱」资料，只能看歌词行开头的标记，例如：
//   「男：」「女：」「合：」「陶喆：」「(女)」「[Jay]」「Beyoncé:」
// 标记通常只在换人时出现，后面没标记的行沿用上一个人。
// 第一个出现的歌手放左边，第二个放右边，「合 / 合唱」放中间。找不到两个不同的歌手就照常显示。
var STAGE_RADIO_DUET_BOTH = /^(合|合唱|齐唱|男女|男女合|全|all|both|together|duet)$/i;
var STAGE_RADIO_DUET_GENERIC = /^(男|女|男生|女生|男声|女声|male|female|m|f)$/i;
var STAGE_RADIO_CREDIT = /(词|曲|编|制作|监制|混音|母带|录音|和声|吉他|贝斯|鼓|键盘|弦乐|出品|发行|企划|统筹|版权|op|sp|isrc|lyric|lyrics|composer|composed|written|writer|produc|arrang|mix|master|record|vocal|guitar|bass|drum|piano|key|string|publish|label|by)/i;
function stageRadioArtistNames(song) {
  var raw = song ? [song.artist, song.singer].concat((song.artists || []).map(function (a) { return a && (a.name || a); })) : [];
  var names = [];
  raw.forEach(function (v) {
    String(v || '').split(/\s*(?:\/|&|,|，|、|;|；|×|\bx\b|\bfeat\.?|\bft\.?|\band\b|\bwith\b)\s*/i).forEach(function (n) {
      n = n.trim().toLowerCase();
      if (n && names.indexOf(n) < 0) names.push(n);
    });
  });
  return names;
}
function stageRadioDuetTag(text) {
  var m = /^\s*[(\[（【]?\s*([^:：()\[\]（）【】]{1,24}?)\s*[)\]）】]?\s*[:：]\s*(.*)$/.exec(text);
  if (m) return { name: m[1].trim(), rest: m[2], colon: true };
  m = /^\s*[(\[（【]\s*([^)\]）】]{1,24}?)\s*[)\]）】]\s*(.*)$/.exec(text);
  if (m) return { name: m[1].trim(), rest: m[2], colon: false };
  return null;
}
function stageRadioDuetSides(lines, song) {
  var artists = stageRadioArtistNames(song);
  function isArtist(name) {
    var n = name.toLowerCase();
    return artists.some(function (a) { return a.length >= 2 && (n === a || n.indexOf(a) >= 0 || (n.length >= 2 && a.indexOf(n) >= 0)); });
  }
  var tags = lines.map(function (line) {
    var t = stageRadioDuetTag(String(line.text || ''));
    if (!t || !t.rest.trim()) return null;
    var name = t.name;
    if (STAGE_RADIO_DUET_BOTH.test(name)) return { key: 'both', rest: t.rest };
    if (STAGE_RADIO_DUET_GENERIC.test(name) || isArtist(name)) return { key: name.toLowerCase(), rest: t.rest };
    // 不认识的名字：只接受带冒号、不像工作人员名单、而且在整首歌里出现两次以上的
    if (!t.colon || STAGE_RADIO_CREDIT.test(name) || /\s{2,}/.test(name)) return null;
    return { key: name.toLowerCase(), rest: t.rest, loose: true };
  });
  var counts = {};
  tags.forEach(function (t) { if (t) counts[t.key] = (counts[t.key] || 0) + 1; });
  tags = tags.map(function (t) { return t && t.loose && counts[t.key] < 2 ? null : t; });
  var order = [];
  tags.forEach(function (t) { if (t && t.key !== 'both' && order.indexOf(t.key) < 0) order.push(t.key); });
  if (order.length < 2) return null;
  var side = '';
  return lines.map(function (line, i) {
    var t = tags[i];
    if (t) side = t.key === 'both' ? 'both' : (order.indexOf(t.key) % 2 === 0 ? 'a' : 'b');
    return { side: side || 'a', text: t ? t.rest : String(line.text || '') };
  });
}

function stageRadioRenderLines() {
  var col = stageRadio.col;
  var lines = stageRadioUsableLines();
  stageRadio.lines = lines;
  stageRadio.linesRef = lyricsLines;
  stageRadio.linesLen = Array.isArray(lyricsLines) ? lyricsLines.length : 0;
  stageRadio.curIndex = -2;
  col.textContent = '';
  stageRadio.lineEls = [];
  if (!lines.length || (lines.length === 1 && lines[0].fallback)) {
    var empty = stageRadioEl('div', 'sr-empty', col);
    empty.textContent = lines.length ? '' : '歌词加载中…';
    col.style.transform = 'translateY(-50%)';
    return;
  }
  var duet = null;
  try { duet = stageRadioDuetSides(lines, typeof currentLyricSong === 'function' ? currentLyricSong() : null); } catch (e) { duet = null; }
  stageRadio.root.classList.toggle('sr-duet', !!duet);
  lines.forEach(function (line, i) {
    var el = stageRadioEl('div', 'sr-line', col);
    // 正文 + 一层叠在上面的「光」：光只出现在已经唱过（被扫到）的那一段
    var main = stageRadioEl('div', 'sr-main', el);
    var txt = stageRadioEl('span', 'sr-text', main);
    txt.textContent = duet ? duet[i].text : String(line.text || '');
    var glow = stageRadioEl('span', 'sr-glow', main);
    glow.setAttribute('aria-hidden', 'true');
    stageRadioEl('span', 'sr-glow-text', glow).textContent = txt.textContent;
    if (duet) el.setAttribute('data-singer', duet[i].side);
    if (line.translation) {
      var tr = stageRadioEl('span', 'sr-tr', el);
      tr.textContent = line.translation;
    }
    stageRadio.lineEls.push(el);
  });
}

function stageRadioLyricTime() {
  if (!audio) return 0;
  var raw = Number(audio.currentTime) || 0;
  return typeof getAdjustedLyricPlaybackTime === 'function' ? getAdjustedLyricPlaybackTime(raw) : raw;
}

function stageRadioFindIndex(lines, t) {
  // 下一句真的开唱才换句：当前句 = 最后一句开始时间 <= t 的那一句
  var lo = 0, hi = lines.length - 1, ans = -1;
  while (lo <= hi) {
    var mid = (lo + hi) >> 1;
    if ((Number(lines[mid].t) || 0) <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

// 当前句卡拉OK：唱到哪里，哪里变白（有逐字时间就逐字，没有就按整句时长慢慢扫过去）
// 这句有没有可用的开始时间（下一句的时间要比它晚，才算是跟着歌走的歌词）
function stageRadioLineTimed(line, next) {
  if (!line || !isFinite(Number(line.t))) return false;
  if (next) return isFinite(Number(next.t)) && Number(next.t) > Number(line.t);
  return Number(line.t) > 0;
}
// 只有每句开始时间时的扫光进度：
// 先按字数估计这句要唱多久（中文约 0.3 秒一个字，英文约 0.38 秒一个词），
// 不超过到下一句的时间；这样长间奏前的句子不会扫得特别慢
function stageRadioLineSweep(line, next, t) {
  var start = Number(line.t);
  var span = stageRadioLineSpan(line, next);
  var x = Math.max(0, Math.min(1, (t + 0.02 - start) / span));
  return 1 - Math.pow(1 - x, 1.3);   // 稍微先快后慢，比较像真的在唱
}
// 这句大概要唱多久（秒）
function stageRadioLineSpan(line, next) {
  var start = Number(line.t);
  var gap =next ? Number(next.t) - start : Math.max(2, Number(line.duration) || 4.8);
  var text = String(line.text || '');
  var cjk = (text.match(/[⺀-鿿豈-﫿가-힯぀-ヿ]/g) || []).length;
  var words = (text.replace(/[⺀-鿿豈-﫿가-힯぀-ヿ]/g, ' ').match(/[A-Za-z0-9À-ɏ']+/g) || []).length;
  var est = 0.4 + cjk * 0.3 + words * 0.38;
  return Math.max(0.6, Math.min(gap * 0.95, est * 1.15));
}

function stageRadioUpdateKaraoke(t) {
  var idx = stageRadio.curIndex;
  var els = stageRadio.lineEls;
  if (idx < 0 || !els || !els[idx]) return;
  var lines = stageRadio.lines;
  // 1. 有逐字时间的歌词：跟着歌一个字一个字扫亮
  // 2. 只有每句开始时间的歌词（YouTube Music 大多是这种）：按这句大概要唱多久，从左到右扫过去
  // 3. 完全没有时间（不能跟着歌扫）的歌词：当前这句直接整句亮起来
  var p = 1;
  var line = lines[idx];
  var hasWords = typeof lyricLineHasNativeKaraoke === 'function' && line && (function () {
    try { return !!lyricLineHasNativeKaraoke(line); } catch (_) { return false; }
  })();
  if (hasWords && typeof getLyricLineProgress === 'function') {
    try { p = getLyricLineProgress(line, lines[idx + 1], t); } catch (_) { p = 1; }
  } else if (stageRadioLineTimed(line, lines[idx + 1])) {
    p = stageRadioLineSweep(line, lines[idx + 1], t);
  }
  p = Math.max(0, Math.min(1, Number(p) || 0));
  if (Math.abs(p - (stageRadio.lastKaraoke || 0)) < 0.002 && stageRadio.karaokeIdx === idx) return;
  stageRadio.lastKaraoke = p;
  stageRadio.karaokeIdx = idx;
  var main = els[idx].querySelector('.sr-main');
  if (main) main.style.setProperty('--sr-p', (p * 100).toFixed(2) + '%');
}

function stageRadioUpdateLyrics(t) {
  var els = stageRadio.lineEls;
  if (!els.length) return;
  var idx = stageRadioFindIndex(stageRadio.lines, t);
  if (idx === stageRadio.curIndex) return;
  var prev = stageRadio.curIndex;
  stageRadio.curIndex = idx;
  // 5 句：上上句、上一句、当前句、下一句、下下句
  var marks = { '-2': 'p2', '-1': 'p1', '0': 'cur', '1': 'n1', '2': 'n2' };
  var from = Math.max(0, Math.min(prev, idx) - 3);
  var to = Math.min(els.length - 1, Math.max(prev, idx) + 3);
  if (prev < 0 || Math.abs(idx - prev) > 3) { from = 0; to = els.length - 1; }
  for (var i = from; i <= to; i++) {
    // 还没开唱（idx = -1）：第一句当作「下一句」等着
    var mark = idx < 0 ? (i === 0 ? 'n1' : (i === 1 ? 'n2' : '')) : marks[String(i - idx)];
    if (mark) els[i].setAttribute('data-sr', mark); else els[i].removeAttribute('data-sr');
    if (mark) els[i].style.setProperty('--sr-i', String({ p2: 0, p1: 1, cur: 2, n1: 3, n2: 4 }[mark]));
  }
  // 整列平移：让看得到的这几句（上上句 ~ 下下句）整体的中线，对准专辑封面的中线
  var base = Math.max(idx, 0);
  var first = els[Math.max(0, idx < 0 ? 0 : idx - 2)];
  var last = els[Math.min(els.length - 1, base + 2)];
  var y = (first.offsetTop + last.offsetTop + last.offsetHeight) / 2;
  stageRadio.col.style.transform = 'translateY(calc(' + (-y) + 'px + var(--sr-lyrics-shift)))';
}

// ---------- 切歌：渐隐 + 片名字幕卡 ----------
// 封面：先用一张普通图片把封面载好，载好了再贴到封面框上。
// 直接贴网址时，偶尔会和背景取色那次读取撞在一起而失败，封面就变成空白框。
// 失败了就隔一会儿重试，再不行就退回原始（小尺寸）封面。
function stageRadioSetArt(url, fallback, ready) {
  ready = ready || function (commit) { commit(); };
  var art = stageRadio.art;
  if (!art) { ready(null); return; }
  var token = (stageRadio.artToken || 0) + 1;
  stageRadio.artToken = token;
  if (!url) { while (art.firstChild) art.removeChild(art.firstChild); ready(null); return; }
  var tries = [url, url, fallback].filter(Boolean);
  var i = 0;
  function attempt() {
    if (stageRadio.artToken !== token) return;
    if (i >= tries.length) { ready(null); return; }
    var src = tries[i];
    var img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = function () {
      if (stageRadio.artToken !== token) return;
      // 直接把载好的这张图放进封面框（不用 CSS 背景图，避免和背景取色那次读取互相干扰）
      // 换图本身是一瞬间的事：渐隐 / 渐显由 stageRadioOnSong 控制整个封面框来做
      img.className = 'sr-art-img';
      img.alt = '';
      // 先在后台把图片解码好，换上去时就不会卡一下
      var decoded = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      decoded.then(function () { if (stageRadio.artToken === token) ready(commitArt); });
      function commitArt(fadeIn) {
        if (stageRadio.artToken !== token) return;
        while (art.firstChild) art.removeChild(art.firstChild);
        art.appendChild(img);
        if (fadeIn) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: STAGE_RADIO_CFG.coverIn, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)' });
      }
    };
    img.onerror = function () { i++; setTimeout(attempt, 600); };
    img.src = src;
  }
  attempt();
}

// 片名字幕卡：把歌名拆成一个个字，出场时一个接一个从下面浮上来、由模糊变清楚
function stageRadioSetTitleName(name) {
  var el = stageRadio.titleName;
  if (!el) return;
  el.textContent = '';
  el.setAttribute('aria-label', name);
  var tokens = String(name).match(/[⺀-鿿豈-﫿＀-￯　-〿]|[^\s⺀-鿿豈-﫿＀-￯　-〿]+|\s+/g) || [];
  var i = 0;
  tokens.forEach(function (tok) {
    if (/^\s+$/.test(tok)) { el.appendChild(document.createTextNode(' ')); return; }
    var word = stageRadioEl('span', 'sr-title-word', el);
    Array.from(tok).forEach(function (ch) {
      var c = stageRadioEl('span', 'sr-title-ch', word);
      c.textContent = ch;
      c.style.setProperty('--ci', String(i++));
    });
  });
  el.style.setProperty('--cn', String(i));
}

function stageRadioOnSong(song) {
  var root = stageRadio.root;
  stageRadio.songKey = stageRadioSongKey(song);
  stageRadioBeatQueue = [];
  stageRadioBeatLastAudio = -1;
  stageRadioBeatMapRef = (typeof currentBeatMap !== 'undefined') ? currentBeatMap : null;
  var url = stageRadioCoverUrl(song);
  // 切歌时封面和背景（时间都在 STAGE_RADIO_CFG 里）：
  //   一切歌（或歌曲快放完时）：旧封面渐隐 1.6 秒，背景稍微变暗、镜头慢慢推近，背景颜色开始 4.5 秒渐变
  //   渐隐完：至少空 1.2 秒，等新封面载好（最多等 6 秒），且新歌至少已经播了 2.5 秒
  //   然后：封面渐显 2.4 秒，背景 3 秒亮回来、镜头慢慢拉远
  var C = STAGE_RADIO_CFG;
  var xToken = (stageRadio.xfadeToken || 0) + 1;
  stageRadio.xfadeToken = xToken;
  clearTimeout(stageRadio.artTimer);
  stageRadio.endingOut = '';
  stageRadio.lyricsLeaving = '';
  stageRadioPickNote();
  // 音符等封面开始渐显 0.5 秒后，也跟着慢慢渐显
  clearTimeout(stageRadio.noteTimer);
  root.classList.add('sr-note-wait');
  function noteLater(ms) {
    clearTimeout(stageRadio.noteTimer);
    stageRadio.noteTimer = setTimeout(function () { if (live()) root.classList.remove('sr-note-wait'); }, ms);
  }
  var switchAt = performance.now();
  function live() { return stageRadio.xfadeToken === xToken; }
  // 刚打开 Stage Radio / 还没有封面：不等、不渐隐，直接显示
  var instant = stageRadio.justOpened || !stageRadio.art || !stageRadio.art.firstChild;
  stageRadio.justOpened = false;
  if (instant) root.classList.remove('sr-art-out', 'sr-art-in');
  var sameArt = url && url === stageRadio.artUrl;
  stageRadio.artUrl = url;
  var artCommit = null, artDone = false, bgCommit = null, outAt = 0, entered = false;
  function startBg() { if (bgCommit && (instant || outAt)) { var fn = bgCommit; bgCommit = null; fn(); } }
  function onArt(commit) {
    if (!live()) return;
    artDone = true; artCommit = commit;
    if (instant) { if (commit) commit(true); artCommit = null; }
    else if (entered && commit) { commit(true); artCommit = null; }   // 等太久才载好：直接淡入新图
  }
  function onBg(commit) { if (!live()) return; bgCommit = commit; startBg(); }
  function enter() {
    entered = true;
    if (artCommit) { artCommit(false); artCommit = null; }   // 封面框还是透明的时候换图
    root.classList.remove('sr-art-out');
    root.classList.add('sr-art-in');
    stageRadio.artTimer = setTimeout(function () { if (live()) root.classList.remove('sr-art-in'); }, C.coverIn + 200);
    // 封面出来了，歌词才出来
    clearTimeout(stageRadio.switchTimer);
    stageRadio.switchTimer = setTimeout(function () { if (live()) showLyrics(); }, C.lyricsAfterArt);
    noteLater(C.noteAfterArt);
  }
  function waitIn() {
    if (!live()) return;
    var t = performance.now() - outAt - C.coverOut;
    if ((t >= C.minHide && artDone && performance.now() - switchAt >= C.coverDelay) || t >= C.maxWait) { enter(); return; }
    stageRadio.artTimer = setTimeout(waitIn, 100);
  }
  function goOut() {
    if (!live()) return;
    root.classList.remove('sr-art-in');
    // 上一首的封面还没渐显完又切歌：已经是透明的就不用再等
    outAt = performance.now() - (root.classList.contains('sr-art-out') ? C.coverOut : 0);
    root.classList.add('sr-art-out');
    startBg();
    waitIn();
  }
  if (!instant && !sameArt) goOut();
  else if (!instant) {
    // 封面一样：不用换图；如果快放完时已经隐去了，就照样等一下再渐显回来
    artDone = true;
    if (root.classList.contains('sr-art-out')) { outAt = performance.now() - C.coverOut; waitIn(); }
    else outAt = performance.now();
  }
  if (!sameArt || instant) stageRadioSetArt(url, song && song.cover, onArt);
  // 自定义封面就用它本身；平台封面则换成小尺寸的网址
  var bgUrl = (song && song.cover && typeof coverUrlWithSize === 'function' && url === coverUrlWithSize(song.cover, 1200)) ? coverUrlWithSize(song.cover, 300) : url;
  stageRadioPaintBackground(bgUrl && bgUrl !== url ? bgUrl : url, onBg);
  stageRadioSetTitleName(song ? (song.name || song.title || '') : '');
  stageRadio.titleArtist.textContent = song ? (song.artist || '') : '';

  clearTimeout(stageRadio.titleTimer);
  clearTimeout(stageRadio.switchTimer);
  root.classList.add('sr-switching');
  if (STAGE_RADIO_CFG.titleCard && song) {
    // 每次切歌都重新播一次出场动画
    root.classList.remove('sr-titlecard');
    void root.offsetWidth;
    root.classList.add('sr-titlecard');
    // 字幕卡完全出场（歌名、细线、歌手名都到位）之后再停留 5 秒，然后渐隐
    var chars = (song.name || song.title || '').length;
    var shownAt = (0.7 + Math.min(chars, 40) * 0.055 + 1.4) * 1000;
    stageRadio.titleTimer = setTimeout(function () { root.classList.remove('sr-titlecard'); }, shownAt + STAGE_RADIO_CFG.titleStay);
  }
  function showLyrics() {
    stageRadioRenderLines();
    root.classList.remove('sr-switching', 'sr-leaving');
    // 新歌词一句一句浮起来（和 YouTube 版最新的入场一样）
    root.classList.remove('sr-entering');
    void root.offsetWidth;
    root.classList.add('sr-entering');
    clearTimeout(stageRadio.enterTimer);
    stageRadio.enterTimer = setTimeout(function () { root.classList.remove('sr-entering'); }, 3400);
  }
  // 封面要渐隐再渐显时，歌词等封面出来再放（在 enter() 里）；封面不换时照旧等字幕卡
  if (!root.classList.contains('sr-art-out')) noteLater(C.noteAfterArt);
  if (!root.classList.contains('sr-art-out') || entered) stageRadio.switchTimer = setTimeout(showLyrics, STAGE_RADIO_CFG.titleCard ? STAGE_RADIO_CFG.titleHold : 600);

  STAGE_RADIO_EFFECTS.forEach(function (fxItem) {
    try { if (typeof fxItem.onSong === 'function') fxItem.onSong(song, root); } catch (e) { console.warn('[StageRadio] effect onSong', fxItem.name, e); }
  });
}

function stageRadioEffectOn(fxItem) {
  return typeof fxItem.enabled === 'function' ? fxItem.enabled() : fxItem.enabled !== false;
}

// 歌曲快放完时，封面先渐隐（背景也稍微变暗），下一首开始后再渐显新封面
function stageRadioCheckEnding(root) {
  if (!audio || !stageRadio.art || !stageRadio.art.firstChild) return;
  var d = Number(audio.duration), t = Number(audio.currentTime) || 0;
  var left = isFinite(d) && d > 10 ? (d - t) * 1000 : Infinity;
  var C = STAGE_RADIO_CFG;
  if (!stageRadio.lyricsLeaving) {
    if (left <= C.endLyrics && !audio.paused && !root.classList.contains('sr-switching')) {
      stageRadio.lyricsLeaving = stageRadio.songKey;
      root.classList.remove('sr-entering');
      root.classList.add('sr-leaving');
    }
  } else if (stageRadio.lyricsLeaving === stageRadio.songKey && left > C.endLyrics + 1000) {
    stageRadio.lyricsLeaving = '';
    root.classList.remove('sr-leaving');
    root.classList.remove('sr-entering');
    void root.offsetWidth;
    root.classList.add('sr-entering');
    clearTimeout(stageRadio.enterTimer);
    stageRadio.enterTimer = setTimeout(function () { root.classList.remove('sr-entering'); }, 3400);
  }
  if (!stageRadio.endingOut) {
    if (left <= C.endFade && !audio.paused && !root.classList.contains('sr-art-out')) {
      stageRadio.endingOut = stageRadio.songKey;
      root.classList.remove('sr-art-in');
      root.classList.add('sr-art-out');
    }
  } else if (stageRadio.endingOut === stageRadio.songKey && left > C.endFade + 1000) {
    // 往回拖了进度 / 单曲循环：把封面渐显回来
    stageRadio.endingOut = '';
    root.classList.remove('sr-art-out');
    root.classList.add('sr-art-in');
    clearTimeout(stageRadio.artTimer);
    stageRadio.artTimer = setTimeout(function () { root.classList.remove('sr-art-in'); }, C.coverIn + 200);
  }
}

// 前奏：离第一句开唱还早时，歌词先藏起来，只显示一个慢慢呼吸的音符；
// 开唱前 5 秒，音符淡出，歌词用入场效果一句一句浮上来
// 每首歌随机用一个音符：♪ ♫ 𝄞
var STAGE_RADIO_NOTES = ['♪', '♫', '𝄞'];
var STAGE_RADIO_NOTE_FONT = '"Segoe UI Symbol", "Noto Music", "Segoe UI Emoji", serif';
function stageRadioPickNote() {
  var texts = stageRadio.noteTexts;
  if (!texts) return;
  var g = STAGE_RADIO_NOTES[Math.floor(Math.random() * STAGE_RADIO_NOTES.length)];
  // 量出这个音符真正有颜色的部分有多高：太高（像 𝄞）就缩小，整个放进 24×24 的正中间，不会被切掉；
  // 水位也按它真正的上下边来涨
  var a = 14, d = 2;
  try {
    var c = stageRadioPickNote.ctx || (stageRadioPickNote.ctx = document.createElement('canvas').getContext('2d'));
    c.font = '400 20px ' + STAGE_RADIO_NOTE_FONT;
    var m = c.measureText(g);
    if (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 0) { a = m.actualBoundingBoxAscent; d = m.actualBoundingBoxDescent; }
  } catch (_) {}
  var k = Math.min(1, 20 / (a + d));
  var half = (a + d) * k / 2;
  texts.forEach(function (el) {
    el.textContent = g;
    el.setAttribute('font-size', (20 * k).toFixed(2));
    el.setAttribute('y', (12 + (a - d) * k / 2).toFixed(2));
  });
  stageRadio.noteBox = { top: 12 - half, bottom: 12 + half };
  stageRadio.noteGlyph = { g: g, size: 20 * k, y: 12 + (a - d) * k / 2 };
}

function stageRadioUpdateIntro(root, t) {
  // 用这首歌最新的歌词来算第一句什么时候唱（切歌时屏幕上的歌词还没换，不能用那份）
  var cache = stageRadio.firstLine || (stageRadio.firstLine = {});
  if (cache.ref !== lyricsLines || cache.len !== (lyricsLines ? lyricsLines.length : 0)) {
    var u = [];
    try { u = stageRadioUsableLines(); } catch (_) {}
    cache.ref = lyricsLines;
    cache.len = lyricsLines ? lyricsLines.length : 0;
    cache.t = u.length && !u[0].fallback ? Number(u[0].t) : NaN;
  }
  var first = cache.t;
  var intro = isFinite(first) && t < first - STAGE_RADIO_CFG.introLead;
  if (intro && stageRadio.noteWater) {
    // 水位 = 前奏已经过了多少（0 ~ 1）；水面左右慢慢流动
    var p = Math.max(0, Math.min(1, t / Math.max(0.5, first - STAGE_RADIO_CFG.noteFull)));
    var nb = stageRadio.noteBox || { top: 2, bottom: 22 };
    var y = nb.bottom + 0.6 - p * (nb.bottom - nb.top + 1.6);   // 多涨一点点，满的时候波浪也盖过顶
    var now = performance.now() / 1000;
    var x = -((now * 4) % 12);
    var tf = 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')';
    stageRadio.noteWater.setAttribute('transform', tf);
    stageRadio.noteSurfaces.forEach(function (el) { el.setAttribute('transform', tf); });
    // 颜色跟着液面走：液面最亮，往下越来越带封面的颜色
    stageRadio.noteGrad.setAttribute('y1', nb.bottom.toFixed(2));
    stageRadio.noteGrad.setAttribute('y2', Math.min(y, nb.bottom - 1).toFixed(2));
    // 小气泡：从底部慢慢往上冒，到液面就消失（被液体的形状裁掉），左右轻轻晃
    var span = nb.bottom - nb.top;
    stageRadio.noteBubbles.forEach(function (b) {
      var k = (now * b.speed + b.phase) % 1;
      var by = nb.bottom - k * span;
      var bx = 12 + (b.x * 24 - 12) * 0.55 + Math.sin(now * 2 + b.wob) * 0.4;
      b.el.setAttribute('cx', bx.toFixed(2));
      b.el.setAttribute('cy', by.toFixed(2));
      b.el.setAttribute('r', (by > y + 0.4 ? b.r : 0).toFixed(2));
    });
  }
  // 装满了：亮一下「叮」，然后慢慢隐去（往回拖进度就收回）
  var ding = isFinite(first) && t >= first - STAGE_RADIO_CFG.noteFull && t < first - STAGE_RADIO_CFG.introLead + 2;
  if (ding !== root.classList.contains('sr-note-ding')) {
    root.classList.toggle('sr-note-ding', ding);
  }
  if (intro === root.classList.contains('sr-intro')) return;
  root.classList.toggle('sr-intro', intro);
  if (!intro && !root.classList.contains('sr-switching')) {
    root.classList.remove('sr-entering');
    void root.offsetWidth;
    root.classList.add('sr-entering');
    clearTimeout(stageRadio.enterTimer);
    stageRadio.enterTimer = setTimeout(function () { root.classList.remove('sr-entering'); }, 3400);
  }
}

function stageRadioFrame() {
  stageRadio.raf = 0;
  if (!stageRadio.open) return;
  var root = stageRadio.root;
  var song = typeof currentLyricSong === 'function' ? currentLyricSong() : null;
  if (stageRadioSongKey(song) !== stageRadio.songKey) stageRadioOnSong(song);
  stageRadioCheckEnding(root);

  var len = Array.isArray(lyricsLines) ? lyricsLines.length : 0;
  if (!root.classList.contains('sr-switching') && (lyricsLines !== stageRadio.linesRef || len !== stageRadio.linesLen)) {
    stageRadioRenderLines();
  }

  var paused = !audio || audio.paused;
  root.classList.toggle('sr-paused', paused);
  var t = stageRadioLyricTime();
  stageRadioUpdateIntro(root, t);
  stageRadioUpdateLyrics(t);
  stageRadioUpdateKaraoke(t);

  var state = { song: song, time: t, paused: paused, lineIndex: stageRadio.curIndex, lines: stageRadio.lines || [] };
  var beatMapNow = (typeof currentBeatMap !== 'undefined') ? currentBeatMap : null;
  if (beatMapNow !== stageRadioBeatMapRef) {
    stageRadioBeatMapRef = beatMapNow;
    stageRadioBeatQueue = [];
    stageRadioBeatLastAudio = -1;
  }
  stageRadioDrainBeats(root);
  STAGE_RADIO_EFFECTS.forEach(function (fxItem) {
    if (typeof fxItem.frame !== 'function' || !stageRadioEffectOn(fxItem)) return;
    try { fxItem.frame(state, root); } catch (e) { console.warn('[StageRadio] effect frame', fxItem.name, e); }
  });

  stageRadio.raf = requestAnimationFrame(stageRadioFrame);
}

// ---------- 打开 / 关闭 ----------
function openStageRadio() {
  var root = stageRadioBuild();
  if (stageRadio.open) return;
  stageRadio.open = true;
  stageRadio.songKey = '';
  stageRadio.justOpened = true;
  stageRadio.linesRef = null;
  stageRadioBeatQueue = [];
  stageRadioBeatLastAudio = -1;
  stageRadioBeatMapRef = (typeof currentBeatMap !== 'undefined') ? currentBeatMap : null;
  // 从 Home 打开 Stage Radio：先把 Home 关掉（之后在 Stage Radio 里点 Home 才会叠在上面）
  if (document.body.classList.contains('empty-home-active') && typeof dismissHomePage === 'function') {
    try { dismissHomePage(); } catch (_) {}
  }
  document.body.classList.add('sr-open');
  document.addEventListener('mousemove', stageRadio.onDocMove);
  document.addEventListener('mouseout', stageRadio.onDocLeave);
  root.setAttribute('aria-hidden', 'false');
  root.classList.add('sr-visible');
  requestAnimationFrame(function () { root.classList.add('sr-shown'); });
  stageRadioWake();
  if (!stageRadio.raf) stageRadio.raf = requestAnimationFrame(stageRadioFrame);
  syncStageRadioConsole();
}

function closeStageRadio() {
  var root = stageRadio.root;
  if (!root || !stageRadio.open) return;
  stageRadio.open = false;
  stageRadioBeatQueue = [];
  stageRadioBeatLastAudio = -1;
  document.body.classList.remove('sr-open', 'sr-ui-idle');
  document.removeEventListener('mousemove', stageRadio.onDocMove);
  document.removeEventListener('mouseout', stageRadio.onDocLeave);
  stageRadioUpdateHover(null);
  root.setAttribute('aria-hidden', 'true');
  root.classList.remove('sr-shown', 'sr-titlecard');
  if (stageRadio.raf) cancelAnimationFrame(stageRadio.raf);
  stageRadio.raf = 0;
  setTimeout(function () { if (!stageRadio.open) root.classList.remove('sr-visible'); }, 900);
  syncStageRadioConsole();
}

function toggleStageRadio() {
  if (stageRadio.open) closeStageRadio(); else openStageRadio();
}

document.addEventListener('keydown', function (e) {
  if (!stageRadio.open || e.key !== 'Escape') return;
  // Let an open modal/dialog consume Escape first; closing SR here would make
  // the dialog appear only after the visual stage is gone.
  if (document.querySelector('.modal-mask.show')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  closeStageRadio();
}, true);

window.StageRadio = {
  open: openStageRadio,
  close: closeStageRadio,
  toggle: toggleStageRadio,
  cfg: STAGE_RADIO_CFG,
  effects: STAGE_RADIO_EFFECTS,
};
