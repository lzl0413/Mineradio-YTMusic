'use strict';

// Headless UI smoke test for the YouTube Music provider.
// Drives a real Chromium (Chrome/Edge) over the DevTools protocol so the
// Mineradio frontend is exercised exactly as the Electron renderer would.
//
// Usage: node scripts/check-ytmusic-ui.js
// Env:   MINERADIO_SMOKE_URL (default http://127.0.0.1:3100)
//        MINERADIO_CHROME_PATH (default: auto-detect Chrome/Edge)

const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.MINERADIO_SMOKE_URL || 'http://127.0.0.1:3100';
const OUT_DIR = path.resolve(__dirname, '..', 'docs', 'assets', 'ytmusic');
const DEBUG_PORT = Number(process.env.MINERADIO_SMOKE_CDP_PORT || 9333);
const WAIT = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findChrome() {
  const candidates = [
    process.env.MINERADIO_CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const candidate of candidates) {
    try { if (fs.existsSync(candidate)) return candidate; } catch (_) {}
  }
  return '';
}

async function waitForJson(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError = '';
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
      lastError = 'HTTP ' + response.status;
    } catch (err) {
      lastError = err.message;
    }
    await WAIT(200);
  }
  throw new Error('DevTools endpoint not ready: ' + lastError);
}

function cdpClient(ws) {
  let nextId = 1;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (event) => {
    let message;
    try { message = JSON.parse(event.data); } catch (_) { return; }
    if (message.id && pending.has(message.id)) {
      const entry = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message || 'CDP error'));
      else entry.resolve(message.result);
      return;
    }
    listeners.forEach((fn) => fn(message));
  });
  return {
    send(method, params, sessionId) {
      const id = nextId++;
      const payload = { id, method, params: params || {} };
      if (sessionId) payload.sessionId = sessionId;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify(payload));
        setTimeout(() => {
          if (pending.has(id)) {
            pending.delete(id);
            reject(new Error('CDP timeout: ' + method));
          }
        }, 45000);
      });
    },
    on(fn) { listeners.push(fn); },
  };
}

async function main() {
  const chrome = findChrome();
  if (!chrome) throw new Error('No Chrome/Edge found; set MINERADIO_CHROME_PATH');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mineradio-smoke-'));
  const child = spawn(chrome, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--enable-unsafe-swiftshader',
    '--hide-scrollbars',
    '--mute-audio',
    '--disable-extensions',
    '--window-size=1480,940',
    '--remote-debugging-port=' + DEBUG_PORT,
    '--user-data-dir=' + userDataDir,
    'about:blank',
  ], { stdio: 'ignore', windowsHide: true });

  let ws;
  try {
    const version = await waitForJson('http://127.0.0.1:' + DEBUG_PORT + '/json/version', 20000);
    ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', () => reject(new Error('CDP websocket failed')), { once: true });
    });
    const client = cdpClient(ws);
    const consoleErrors = [];
    const exceptions = [];
    const consoleLogs = [];
    client.on((message) => {
      if (message.method === 'Runtime.consoleAPICalled' && message.params) {
        const type = message.params.type;
        const text = (message.params.args || []).map((a) => {
          if (a.value != null) return String(a.value);
          if (a.description) return a.description;
          try { return JSON.stringify(a.preview || a); } catch (_) { return ''; }
        }).join(' ').slice(0, 400);
        consoleLogs.push(type + ': ' + text);
        if (type === 'error') consoleErrors.push(text.slice(0, 300));
      }
      if (message.method === 'Runtime.exceptionThrown') {
        const details = message.params && message.params.exceptionDetails || {};
        exceptions.push(String(details.text || '') + ' ' + String(details.exception && details.exception.description || '').slice(0, 300));
      }
    });

    const target = await client.send('Target.createTarget', { url: 'about:blank' });
    const attached = await client.send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
    const sessionId = attached.sessionId;
    const send = (method, params) => client.send(method, params, sessionId);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: BASE });
    await WAIT(5000);

    const evaluate = async (expression) => {
      const result = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true,
      });
      if (result.exceptionDetails) {
        throw new Error('page eval failed: ' + (result.exceptionDetails.exception && result.exceptionDetails.exception.description || result.exceptionDetails.text));
      }
      return result.result && result.result.value;
    };

    const boot = await evaluate(`(() => ({
      readyState: document.readyState,
      modulesLoaded: typeof platformMeta === 'function',
      providerNode: !!document.getElementById('login-provider-ytmusic'),
      searchTab: !!document.getElementById('search-mode-ytmusic'),
      statusType: typeof ytmusicLoginStatus,
      ytKey: typeof songProviderKey === 'function' ? songProviderKey({ provider: 'ytmusic', id: 'abc' }) : null,
      playbackProvider: typeof normalizePlaybackProvider === 'function' ? normalizePlaybackProvider('ytmusic') : null,
      qualityLabel: typeof playbackQualityLabel === 'function' ? playbackQualityLabel('hires', 'ytmusic') : null
    }))()`);

    const login = await evaluate(`(async () => {
      document.body.classList.remove('splash-active');
      const splash = document.getElementById('splash');
      if (splash) splash.style.display = 'none';
      loginProvider = 'ytmusic';
      updateLoginProviderUi();
      setLoginAuthDrawerOpen(true);
      const modal = document.getElementById('login-modal');
      if (modal) { modal.classList.add('show'); modal.style.display = 'flex'; modal.style.visibility = 'visible'; modal.style.opacity = '1'; }
      await new Promise((r) => setTimeout(r, 400));
      // Exercise the real device-code flow through the UI button handler.
      await startYtmusicDeviceLogin();
      await new Promise((r) => setTimeout(r, 900));
      return {
        title: (document.getElementById('login-modal-title') || {}).textContent || '',
        desc: (document.getElementById('login-modal-desc') || {}).textContent || '',
        devicePanelShown: !!document.getElementById('ytmusic-device-panel') && document.getElementById('ytmusic-device-panel').classList.contains('show'),
        deviceCode: (document.getElementById('ytmusic-device-code') || {}).textContent || '',
        qrIsImage: /^data:image\\/png/.test((document.getElementById('qr-img') || {}).src || ''),
        refreshLabel: (document.getElementById('refresh-qr-btn') || {}).textContent || '',
        statusText: (document.getElementById('qr-status') || {}).textContent || '',
        officialNode: (document.getElementById('login-mode-official') || {}).textContent || '',
        cookieNode: (document.getElementById('login-mode-cookie') || {}).textContent || ''
      };
    })()`);

    const shotA = path.join(OUT_DIR, 'login-modal-ytmusic.png');
    const captureA = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(shotA, Buffer.from(captureA.data, 'base64'));

    const search = await evaluate(`(async () => {
      const modal = document.getElementById('login-modal');
      if (modal) { modal.classList.remove('show'); modal.style.display = 'none'; }
      setSearchMode('ytmusic');
      const input = document.getElementById('search-input');
      if (input) input.value = '周杰伦 晴天';
      await doSearch('周杰伦 晴天');
      await new Promise((r) => setTimeout(r, 1200));
      return {
        mode: searchMode,
        resultCount: document.querySelectorAll('#search-results .search-result').length,
        tags: Array.from(document.querySelectorAll('#search-results .tag-source')).slice(0, 3).map((n) => n.textContent),
        firstTitle: (document.querySelector('#search-results .search-result-title') || {}).textContent || '',
        resultsText: (document.getElementById('search-results') || {}).textContent || ''
      };
    })()`);

    const shotB = path.join(OUT_DIR, 'search-ytmusic.png');
    const captureB = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(shotB, Buffer.from(captureB.data, 'base64'));

    const urlProbe = await evaluate(`(async () => {
      const song = playlist[0];
      const result = await apiJson('/api/ytmusic/song/url?id=' + encodeURIComponent(song.id) + '&quality=hires', { timeoutMs: 25000 });
      let proxy = { status: 0, type: '', bytes: 0, error: '' };
      try {
        const response = await fetch('/api/audio?url=' + encodeURIComponent(result.url), { headers: { Range: 'bytes=0-2047' } });
        const buffer = await response.arrayBuffer();
        proxy = { status: response.status, type: response.headers.get('content-type'), bytes: buffer.byteLength, error: '' };
      } catch (err) { proxy.error = err && err.message; }
      return { id: song.id, playable: result.playable, hasUrl: !!result.url, error: result.error || '', message: result.message || '', level: result.level || '', proxy, proxyUrl: '/api/audio?url=' + encodeURIComponent(result.url) };
    })()`);

    await send('Network.enable');
    const audioNetwork = [];
    client.on((message) => {
      if (message.method === 'Network.responseReceived' && message.params && /\/api\/audio/.test(message.params.response.url || '')) {
        audioNetwork.push({ status: message.params.response.status, mime: message.params.response.mimeType, from: message.params.response.headers && message.params.response.headers['content-type'] });
      }
      if (message.method === 'Network.loadingFailed') {
        audioNetwork.push({ failed: message.params.errorText });
      }
    });

    const playback = await evaluate(`(async () => {
      const diag = { ctxBefore: audioCtx && audioCtx.state, err: '', beforeAudio: !!audio };
      window.__smokeToasts = [];
      window.__audioAttempts = [];
      const originalToast = showToast;
      showToast = function (msg) { window.__smokeToasts.push(String(msg)); return originalToast(msg); };
      const originalPlay = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        window.__audioAttempts.push({ stage: 'play', src: this.src, readyState: this.readyState, errorCode: this.error && this.error.code });
        const promise = originalPlay.apply(this, arguments);
        if (promise && promise.catch) promise.catch((err) => window.__audioAttempts.push({ stage: 'play-reject', name: err && err.name, message: err && err.message, src: this.src }));
        return promise;
      };
      document.addEventListener('error', (event) => {
        const target = event.target;
        if (!target || target.tagName !== 'AUDIO') return;
        window.__audioAttempts.push({ stage: 'media-error', src: target.src, code: target.error && target.error.code, message: target.error && target.error.message });
      }, true);
      const mediaTest = { events: [] };
      try {
        const probe = new Audio();
        probe.crossOrigin = 'anonymous';
        ['loadstart', 'progress', 'suspend', 'stalled', 'error', 'loadedmetadata', 'canplay', 'ended'].forEach((name) => {
          probe.addEventListener(name, () => mediaTest.events.push(name));
        });
        probe.src = ${JSON.stringify(urlProbe.proxyUrl)};
        probe.load();
        await new Promise((r) => setTimeout(r, 4000));
        mediaTest.readyState = probe.readyState;
        mediaTest.networkState = probe.networkState;
        mediaTest.error = probe.error ? { code: probe.error.code, message: probe.error.message } : null;
        try { probe.pause(); probe.removeAttribute('src'); probe.load(); } catch (e) {}
      } catch (e) { mediaTest.fatal = e && e.message; }
      diag.mediaTest = mediaTest;

      try { if (typeof initAudio === 'function') initAudio(); } catch (e) { diag.err += 'initAudio: ' + (e && e.message) + '; '; }
      diag.afterInitAudio = !!audio;
      try {
        if (playlist && playlist[0]) {
          playQueue = [cloneSong(playlist[0])];
          currentIdx = 0;
        }
        diag.queueLen = playQueue.length;
        diag.beginOk = beginSourceFallbackPlaybackInvocation({});
        diag.started = await playQueueAt(0);
      } catch (e) { diag.err += 'playQueueAt: ' + (e && (e.stack || e.message)) + '; '; }
      await new Promise((r) => setTimeout(r, 9000));
      const song = playQueue[currentIdx];
      return Object.assign(diag, {
        idx: currentIdx,
        name: song && song.name,
        provider: song && song.provider,
        hasAudio: !!audio,
        srcIsProxy: !!(audio && audio.src && audio.src.indexOf('/api/audio') >= 0),
        srcHead: audio && audio.src ? audio.src.slice(0, 110) : '',
        readyState: audio ? audio.readyState : -1,
        paused: audio ? audio.paused : null,
        currentTime: audio ? Number(audio.currentTime) || 0 : 0,
        playingFlag: typeof playing !== 'undefined' ? !!playing : null,
        errorCode: audio && audio.error ? audio.error.code : 0,
        ctxAfter: audioCtx && audioCtx.state,
        toasts: window.__smokeToasts || [],
        audioAttempts: window.__audioAttempts || []
      });
    })()`);

    const shotC = path.join(OUT_DIR, 'playback-ytmusic.png');
    const captureC = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(shotC, Buffer.from(captureC.data, 'base64'));

    const ok = boot.providerNode && boot.searchTab && boot.ytKey === 'ytmusic'
      && boot.playbackProvider === 'ytmusic'
      && login.devicePanelShown && /^[A-Z0-9]{3,4}(-[A-Z0-9]{3,4}){2}$/.test(login.deviceCode)
      && login.qrIsImage && search.resultCount > 0
      && playback.srcIsProxy && playback.readyState >= 1;

    const report = { ok, boot, login, search, urlProbe, playback, audioNetwork, consoleErrors, exceptions, consoleLogs: consoleLogs.slice(-40), screenshots: [shotA, shotB, shotC] };
    console.log(JSON.stringify(report, null, 2));
    if (!ok) process.exitCode = 2;
  } finally {
    try { if (ws) ws.close(); } catch (_) {}
    try { child.kill(); } catch (_) {}
    await WAIT(400);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main().catch((err) => {
  console.error('[SMOKE] fatal:', err && (err.stack || err.message));
  process.exit(1);
});
