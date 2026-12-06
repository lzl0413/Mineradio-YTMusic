'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appRoot = path.resolve(__dirname, '..');
const read = (relative) => fs.readFileSync(path.join(appRoot, relative), 'utf8');

function namedFunctionSource(source, name) {
  const declaration = new RegExp(`(?:async\\s+)?function\\s+${name}\\s*\\(`).exec(source);
  assert.ok(declaration, 'missing ' + name + '()');
  const bodyStart = source.indexOf('{', declaration.index + declaration[0].length);
  let depth = 0;
  let quote = '';
  let regex = false;
  let regexClass = false;
  let lineComment = false;
  let blockComment = false;
  let escaped = false;
  for (let index = bodyStart; index < source.length; index += 1) {
    const character = source[index];
    const nextCharacter = source[index + 1];
    if (lineComment) { if (character === '\n') lineComment = false; continue; }
    if (blockComment) { if (character === '*' && nextCharacter === '/') { blockComment = false; index += 1; } continue; }
    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = '';
      continue;
    }
    if (regex) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '[') regexClass = true;
      else if (character === ']') regexClass = false;
      else if (character === '/' && !regexClass) regex = false;
      continue;
    }
    if (character === '/' && nextCharacter === '/') { lineComment = true; index += 1; continue; }
    if (character === '/' && nextCharacter === '*') { blockComment = true; index += 1; continue; }
    if (character === '/' ) {
      let previousIndex = index - 1;
      while (previousIndex >= bodyStart && /\s/.test(source[previousIndex])) previousIndex -= 1;
      const previous = source[previousIndex] || '';
      if (!previous || /[=(,:;!&|?{}\[]/.test(previous)) { regex = true; regexClass = false; continue; }
    }
    if (character === '"' || character === "'" || character === '`') { quote = character; continue; }
    if (character === '{') depth += 1;
    if (character === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(declaration.index, index + 1);
    }
  }
  throw new Error('unterminated ' + name + '()');
}

function runBundle(sources, names, expose, sandbox) {
  const code = names.map((name) => namedFunctionSource(sources, name)).join('\n') + '\n' + expose;
  vm.runInNewContext(code, sandbox);
  return sandbox;
}

test('songProviderKey normalises YouTube Music songs', () => {
  const searchSource = read('public/js/modules/05-playback/07-search.js');
  const sandbox = runBundle(searchSource, ['songProviderKey'], 'this.key = songProviderKey;', {});
  assert.equal(sandbox.key({ provider: 'ytmusic', id: 'abc' }), 'ytmusic');
  assert.equal(sandbox.key({ source: 'ytmusic' }), 'ytmusic');
  assert.equal(sandbox.key({ type: 'ytmusic' }), 'ytmusic');
  assert.equal(sandbox.key({ ytmusicId: 'abc' }), 'ytmusic');
  assert.equal(sandbox.key({ provider: 'qq', mid: 'x' }), 'qq');
});

test('playback provider and search routing understand ytmusic', () => {
  const qualitySource = read('public/js/modules/05-playback/00-api-quality-output.js');
  const qualitySandbox = runBundle(qualitySource, ['normalizePlaybackProvider'], 'this.normalize = normalizePlaybackProvider;', {});
  assert.equal(qualitySandbox.normalize('ytmusic'), 'ytmusic');
  assert.equal(qualitySandbox.normalize('unknown'), 'netease');

  const searchSource = read('public/js/modules/05-playback/07-search.js');
  const searchSandbox = runBundle(searchSource, ['searchProviderUrl', 'searchModeProvider'], `
    this.url = searchProviderUrl;
    this.mode = searchModeProvider;
  `, { encodeURIComponent });
  assert.match(searchSandbox.url('ytmusic', '晴天', 12, 24), /^\/api\/ytmusic\/search\?keywords=.*&limit=12&offset=24$/);
  assert.equal(searchSandbox.mode('ytmusic'), 'ytmusic');
  assert.equal(searchSandbox.mode('podcast'), '');
});

test('account and playlist surfaces recognise ytmusic', () => {
  const accountSource = read('public/js/modules/08-account/01-login-modal-utils.js');
  const accountSandbox = runBundle(accountSource, ['normalizeAccountProviderKey', 'platformMeta'], `
    this.normalize = normalizeAccountProviderKey;
    this.meta = platformMeta;
  `, {});
  assert.equal(accountSandbox.normalize('ytmusic'), 'ytmusic');
  assert.equal(accountSandbox.meta('ytmusic').label, 'YouTube Music');
  assert.equal(accountSandbox.meta('ytmusic').short, 'YT');

  const playlistSource = read('public/js/modules/06-lyrics/02-playlist-detail.js');
  const playlistSandbox = runBundle(playlistSource, ['normalizePlaylistProvider', 'playlistTracksEndpoint', 'playlistProviderLabel'], `
    this.normalize = normalizePlaylistProvider;
    this.tracksUrl = playlistTracksEndpoint;
    this.label = playlistProviderLabel;
  `, { encodeURIComponent });
  assert.equal(playlistSandbox.normalize('ytmusic'), 'ytmusic');
  assert.equal(playlistSandbox.label('ytmusic'), 'YT');
  assert.match(playlistSandbox.tracksUrl('ytmusic', 'PL123', { limit: 50, offset: 0 }), /^\/api\/ytmusic\/playlist\/tracks\?id=PL123&limit=50&offset=0$/);
});

test('lyrics endpoint points at the ytmusic provider', () => {
  const lyricsSource = read('public/js/modules/06-lyrics/00-lyrics-fetch-parse.js');
  const searchSource = read('public/js/modules/05-playback/07-search.js');
  const combined = searchSource + '\n' + lyricsSource;
  const sandbox = {
    encodeURIComponent,
    playbackDurationFromSong: (song) => Math.round((song && song.duration || 0) / 1000),
  };
  const code = namedFunctionSource(searchSource, 'songProviderKey') + '\n' +
    namedFunctionSource(lyricsSource, 'lyricEndpointForSong') + '\n' +
    'this.endpoint = lyricEndpointForSong;';
  vm.runInNewContext(code, sandbox);
  assert.equal(
    sandbox.endpoint({ provider: 'ytmusic', id: 'abc123', duration: 270000 }),
    '/api/ytmusic/lyric?id=abc123&duration=270000&name=&artist='
  );
});

test('index.html exposes the YT Music login node, search tab and account actions', () => {
  const html = read('public/index.html');
  assert.match(html, /id="login-provider-ytmusic"[^>]*data-login-provider="ytmusic"/);
  assert.match(html, /id="search-mode-ytmusic"/);
  assert.match(html, /id="account-add-ytmusic"/);
  assert.match(html, /id="user-provider-ytmusic"/);
  assert.match(html, /id="ytmusic-device-panel"/);
  assert.match(html, /id="ytmusic-device-code"/);
});

test('CSS provides YT Music provider styling', () => {
  const css = read('public/css/index.css');
  assert.match(css, /\.tag-source\.ytmusic/);
  assert.match(css, /\.login-auth-drawer\.ytmusic-mode/);
  assert.match(css, /\.ytmusic-device-code/);
  assert.match(css, /--source-ytmusic:/);
});
