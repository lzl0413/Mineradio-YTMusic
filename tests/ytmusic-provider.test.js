'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const appRoot = path.resolve(__dirname, '..');
const api = require(path.join(appRoot, 'ytmusic-api.js'));

test('YouTube duration and id normalisation', () => {
  assert.equal(api.parseDurationText('4:30'), 270000);
  assert.equal(api.parseDurationText('1:35:38'), 5738000);
  assert.equal(api.parseDurationText(''), 0);
  assert.equal(api.parseDurationText('n/a'), 0);
  assert.equal(api.normalizeVideoId('https://music.youtube.com/watch?v=SJKoWAd5ySo'), 'SJKoWAd5ySo');
  assert.equal(api.normalizeVideoId('SJKoWAd5ySo'), 'SJKoWAd5ySo');
  assert.equal(api.normalizePlaylistId('VLPLnbOFYlamFHAjtt8taeQ1dX00eA2B5O0b'), 'PLnbOFYlamFHAjtt8taeQ1dX00eA2B5O0b');
  assert.equal(api.normalizePlaylistId('ytmusic:LM'), 'LM');
});

test('parsed YT Music track maps to the Mineradio song shape', () => {
  const song = api.mapParsedTrack({
    id: 'SJKoWAd5ySo',
    title: '晴天',
    duration: { text: '4:30' },
    album: { name: '葉惠美', id: 'MPREb_nqKuADavt3c' },
    artists: [{ name: '周杰倫', channel_id: 'UC8CU5nVhC2B93sGigWsYrJw' }],
    thumbnails: [{ url: 'https://img/120.jpg', width: 120 }, { url: 'https://img/544.jpg', width: 544 }],
  }, { playlistId: 'PL1', playlistIndex: 3 });
  assert.equal(song.provider, 'ytmusic');
  assert.equal(song.id, 'SJKoWAd5ySo');
  assert.equal(song.videoId, 'SJKoWAd5ySo');
  assert.equal(song.name, '晴天');
  assert.equal(song.artist, '周杰倫');
  assert.deepEqual(Array.from(song.artists), [{ name: '周杰倫', id: 'UC8CU5nVhC2B93sGigWsYrJw' }]);
  assert.equal(song.album, '葉惠美');
  assert.equal(song.albumId, 'MPREb_nqKuADavt3c');
  assert.equal(song.duration, 270000);
  assert.equal(song.cover, 'https://img/544.jpg');
  assert.equal(song.playable, true);
  assert.equal(song.playlistId, 'PL1');
  assert.equal(song.playlistIndex, 3);
  assert.equal(song.ytmusicUrl, 'https://music.youtube.com/watch?v=SJKoWAd5ySo');
});

test('plain YouTube Music lyrics become timed LRC', () => {
  const lrc = api.lyricTextToLrc('第一行\n\n第二行\nSource: Musixmatch', 20000);
  const lines = lrc.split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^\[\d{2}:\d{2}\]第一行$/);
  assert.match(lines[1], /^\[\d{2}:\d{2}\]第二行$/);
  assert.match(lines[0], /\[00:0[0-1]\]/);
  assert.ok(!/Source/i.test(lrc));
});

test('quality preference selects the matching audio itag', () => {
  const formats = [
    { itag: 141, bitrate: 256000, mime_type: 'audio/mp4' },
    { itag: 251, bitrate: 160000, mime_type: 'audio/webm' },
    { itag: 140, bitrate: 128000, mime_type: 'audio/mp4' },
  ];
  assert.equal(api.pickAudioFormat(formats, 'hires').itag, 141);
  assert.equal(api.pickAudioFormat(formats, 'exhigh').itag, 251);
  assert.equal(api.pickAudioFormat(formats, 'standard').itag, 140);
  assert.equal(api.pickAudioFormat(formats, 'unknown').itag, 141);
  assert.equal(api.normalizeQualityKey('320k'), 'exhigh');
  assert.equal(api.normalizeQualityKey('flac'), 'lossless');
});

test('cookie import normalisation accepts a Cookie header', () => {
  const raw = 'Cookie: SID=abc; HSID=def; SAPISID=ghi; __Secure-3PSID=jkl;\n';
  const normalized = api.normalizeYtmusicCookieInput(raw);
  assert.equal(normalized, 'SID=abc; HSID=def; SAPISID=ghi; __Secure-3PSID=jkl');
  assert.equal(api.cookieLooksUsable(normalized), true);
  assert.equal(api.cookieLooksUsable('SID=abc'), false);
  assert.equal(api.cookieLooksUsable('SAPISID=ghi'), false);
});

test('library page walker extracts playlists', () => {
  const page = {
    contents: [{
      gridRenderer: {
        items: [{
          musicTwoRowItemRenderer: {
            title: { runs: [{ text: '我的混音' }] },
            subtitle: { runs: [{ text: 'YouTube Music' }] },
            navigationEndpoint: { browseEndpoint: { browseId: 'VLPLabc123' } },
            thumbnail: { musicThumbnailRenderer: { thumbnail: { thumbnails: [{ url: 'https://img/1.jpg' }] } } },
          },
        }, {
          musicTwoRowItemRenderer: {
            title: { runs: [{ text: '不是歌单' }] },
            navigationEndpoint: { browseEndpoint: { browseId: 'UCchannel' } },
          },
        }],
      },
    }],
  };
  const playlists = api.extractPlaylistsFromLibraryPage(page);
  assert.equal(playlists.length, 1);
  assert.equal(playlists[0].id, 'PLabc123');
  assert.equal(playlists[0].name, '我的混音');
  assert.equal(playlists[0].cover, 'https://img/1.jpg');
});

test('missing ids fail without touching the network', async () => {
  const url = await api.handleYtmusicSongUrl({ id: '' });
  assert.equal(url.playable, false);
  assert.equal(url.error, 'YTMUSIC_ID_MISSING');
  const lyric = await api.handleYtmusicLyric('', 0);
  assert.equal(lyric.provider, 'ytmusic');
  assert.equal(lyric.lyric, '');
});

test('server wires the provider routes, capabilities and googlevideo relay', () => {
  const serverSource = fs.readFileSync(path.join(appRoot, 'server.js'), 'utf8');
  [
    '/api/ytmusic/status',
    '/api/ytmusic/login/start',
    '/api/ytmusic/login/check',
    '/api/ytmusic/login/cookie',
    '/api/ytmusic/logout',
    '/api/ytmusic/search',
    '/api/ytmusic/user/playlists',
    '/api/ytmusic/playlist/tracks',
    '/api/ytmusic/album/detail',
    '/api/ytmusic/song/url',
    '/api/ytmusic/lyric',
  ].forEach((route) => assert.ok(serverSource.includes(route), 'missing route ' + route));
  assert.match(serverSource, /ytmusic:\s*\{[\s\S]*?search:\s*true/);
  assert.match(serverSource, /isGooglevideoAudioUrl\(audioUrl\)/);
  assert.match(serverSource, /relayGooglevideoAudio\(req, res, audioUrl\)/);
  assert.match(serverSource, /GOOGLEVIDEO_CHUNK_BYTES = 1024 \* 1024/);
});

test('OAuth library limits and the browser-cookie bridge are wired', () => {
  const apiSource = fs.readFileSync(path.join(appRoot, 'ytmusic-api.js'), 'utf8');
  assert.match(apiSource, /YTMUSIC_LIBRARY_NEEDS_COOKIE/);
  assert.match(apiSource, /async function getReadClient/);
  assert.match(apiSource, /async function candidateFromInfo/);
  assert.match(apiSource, /'web-auth'/);
  assert.match(apiSource, /libraryNeedsCookie/);

  const mainSource = fs.readFileSync(path.join(appRoot, 'desktop', 'main.js'), 'utf8');
  assert.match(mainSource, /YTMUSIC_LOGIN_PARTITION/);
  assert.match(mainSource, /ytmusic-music-open-login/);
  assert.match(mainSource, /YTMUSIC_LOGIN_COOKIE_PRIORITY/);
  assert.match(mainSource, /openYtmusicMusicLoginWindow/);
  assert.match(mainSource, /findYtmusicSystemBrowser/);
  assert.match(mainSource, /Storage\.getCookies/);

  const preloadSource = fs.readFileSync(path.join(appRoot, 'desktop', 'preload.js'), 'utf8');
  assert.match(preloadSource, /openYtmusicMusicLogin/);

  const loginSource = fs.readFileSync(path.join(appRoot, 'public', 'js', 'modules', '08-account', '03-login-modal-flows.js'), 'utf8');
  assert.match(loginSource, /async function openYtmusicBrowserLogin/);
  assert.match(loginSource, /openYtmusicMusicLogin/);
});

test('YouTube Music lyrics fall back to timed QQ/NetEase LRC', () => {
  const serverSource = fs.readFileSync(path.join(appRoot, 'server.js'), 'utf8');
  assert.match(serverSource, /async function fetchQQLyricForYtmusic/);
  assert.match(serverSource, /async function fetchNeteaseLyricForYtmusic/);
  assert.match(serverSource, /fallbackSource = 'qq-fallback'/);
  assert.match(serverSource, /fallbackSource = 'netease-fallback'/);
  assert.match(serverSource, /fallbackSource = 'lrclib-fallback'/);
  assert.match(serverSource, /async function fetchLrclibLyricForYtmusic\(/);
  assert.match(serverSource, /function lyricFallbackLooksUsable/);
  assert.match(serverSource, /function lyricLanguageMatchesRequest/);
  assert.match(serverSource, /lyricLanguageMatchesRequest\(languageRequestName, artist, lyric\)/);

  const lyricSource = fs.readFileSync(path.join(appRoot, 'public', 'js', 'modules', '06-lyrics', '00-lyrics-fetch-parse.js'), 'utf8');
  assert.match(lyricSource, /name=' \+ encodeURIComponent\(song\.name/);
  assert.match(lyricSource, /'lyrics-v7'/);
});

test('YouTube Music exposes a live home feed for discovery', () => {
  const apiSource = fs.readFileSync(path.join(appRoot, 'ytmusic-api.js'), 'utf8');
  assert.match(apiSource, /async function handleYtmusicHomeFeed/);
  assert.match(apiSource, /collectHomeFeedSongs/);
  assert.match(apiSource, /ytmusic-home/);
  const serverSource = fs.readFileSync(path.join(appRoot, 'server.js'), 'utf8');
  assert.match(serverSource, /'\/api\/ytmusic\/home'/);
  assert.match(serverSource, /handleYtmusicHomeFeed/);
  const dashboard = fs.readFileSync(path.join(appRoot, 'public', 'js', 'modules', '05-playback', '03a-home-dashboard.js'), 'utf8');
  assert.match(dashboard, /ytmusic: 'YouTube Music'/);
  assert.match(dashboard, /endpoint: '\/api\/ytmusic\/home\?limit=18'/);
  assert.match(dashboard, /openHomePlatformRecommendations\('ytmusic', 'discover'\)/);
  const html = fs.readFileSync(path.join(appRoot, 'public', 'index.html'), 'utf8');
  assert.match(html, /data-home-recommend-source="ytmusic" aria-selected="true"/);
});

test('NetEase recommendation fallback excludes YouTube Music playlists', () => {
  const source = fs.readFileSync(path.join(appRoot, 'public', 'js', 'modules', '05-playback', '03-home-discover-weather.js'), 'utf8');
  assert.match(source, /neteaseFallbackPlaylists/);
  assert.match(source, /pl\.provider \|\| 'netease'/);
});

test('search uses the original mode tabs without the custom source filter', () => {
  const searchSource = fs.readFileSync(path.join(appRoot, 'public', 'js', 'modules', '05-playback', '07-search.js'), 'utf8');
  assert.doesNotMatch(searchSource, /SEARCH_SOURCE_FILTER_STORE_KEY/);
  assert.doesNotMatch(searchSource, /searchSourceFilterEnabled/);
  assert.doesNotMatch(searchSource, /toggleSearchFilterPanel/);
  const html = fs.readFileSync(path.join(appRoot, 'public', 'index.html'), 'utf8');
  assert.doesNotMatch(html, /id="search-filter-btn"/);
  const css = fs.readFileSync(path.join(appRoot, 'public', 'css', 'index.css'), 'utf8');
  assert.doesNotMatch(css, /\.search-filter-panel/);
});
