function isTypingTarget(target) {
  if (!target) return false;
  var tag = String(target.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return !!(target.isContentEditable || (target.closest && target.closest('[contenteditable="true"]')));
}
function readCustomCoverMap() {
  try {
    var raw = localStorage.getItem(CUSTOM_COVER_STORE_KEY);
    var parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}
function saveCustomCoverMap() {
  try {
    localStorage.setItem(CUSTOM_COVER_STORE_KEY, JSON.stringify(customCoverMap || {}));
    return true;
  } catch (e) {
    console.warn('custom cover save failed:', e);
    return false;
  }
}
function normalizeCoverUrl(url) {
  url = String(url == null ? '' : url).trim();
  if (!url) return '';
  if (/^\/\//.test(url)) return 'https:' + url;
  if (/^(https?:|data:image\/|blob:|mineradio-local:\/\/)/i.test(url)) return url;
  try {
    if (url.charAt(0) === '/' && location && location.origin) return location.origin + url;
  } catch (_error) { }
  return url;
}
function songCoverUrl(song) {
  if (!song) return '';
  return normalizeCoverUrl(
    song.cover || song.picUrl || song.albumCover || song.album_cover || song.coverUrl ||
    song.thumbnail || (song.album && (song.album.cover || song.album.picUrl)) || ''
  );
}
function isInlineCoverSrc(src) {
  return typeof src === 'string' && (
    /^data:image\//i.test(src) ||
    /^blob:/i.test(src) ||
    /^mineradio-local:\/\/cover\//i.test(src)
  );
}
function isProxyableCoverUrl(url) {
  return /^https?:\/\//i.test(String(url || ''));
}
function coverProxySrc(url, cacheBust) {
  url = normalizeCoverUrl(url);
  if (!url) return '';
  if (isInlineCoverSrc(url)) return url;
  if (!isProxyableCoverUrl(url)) return '';
  return '/api/cover?url=' + encodeURIComponent(url) + (cacheBust ? '&v=' + Date.now() : '');
}
function coverUrlWithSize(url, size) {
  url = normalizeCoverUrl(url);
  if (!url || isInlineCoverSrc(url) || !/^https?:\/\//i.test(url)) return url || '';
  if (!size) return url;
  // YouTube Music / Google 封面：尺寸写在网址里（=w120-h120 或 =s120），直接改成想要的大小
  if (/^https?:\/\/[^/]*(googleusercontent\.com|ggpht\.com)\//i.test(url)) {
    var px = Math.max(60, Math.min(2048, Math.round(size)));
    if (/=w\d+-h\d+/i.test(url)) return url.replace(/=w\d+-h\d+/i, '=w' + px + '-h' + px);
    if (/=s\d+/i.test(url)) return url.replace(/=s\d+/i, '=s' + px);
    if (url.indexOf('=') < 0) return url + '=w' + px + '-h' + px;
    return url;
  }
  // Only NetEase's image CDN understands the legacy ?param=NyN resize syntax.
  // Appending it to signed/other CDN URLs can make a valid cover fail during playback.
  var host = '';
  try { host = new URL(url).hostname; } catch (_error) { }
  if (/126\.net$/i.test(host)) {
    var param = 'param=' + size + 'y' + size;
    if (/[?&]param=\d+y\d+/i.test(url)) return url.replace(/([?&])param=\d+y\d+/i, '$1' + param);
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + param;
  }
  return url;
}
function songCustomCoverKey(song) {
  if (!song) return '';
  if (song.customCoverKey) return String(song.customCoverKey);
  if (song.provider === 'qq' || song.source === 'qq' || song.type === 'qq') return 'qq:' + (song.mid || song.songmid || song.id || (song.name + '|' + song.artist));
  if (song.provider === 'qishui' || song.source === 'qishui' || song.type === 'qishui') return 'qishui:' + (song.id || song.providerSongId || (song.name + '|' + song.artist));
  if (song.provider === 'kugou' || song.source === 'kugou' || song.type === 'kugou' || song.hash || song.audioHash) return 'kugou:' + (song.hash || song.fileHash || song.audioHash || song.id || (song.name + '|' + song.artist));
  if (song.localKey) return 'local:' + song.localKey;
  if (song.type === 'podcast' && song.programId) return 'podcast:' + song.programId;
  if (song.id != null && song.id !== '') return 'id:' + song.id;
  var title = String(song.name || song.title || '').trim();
  var artist = String(song.artist || '').trim();
  return (title || artist) ? ('meta:' + (title + '|' + artist).slice(0, 220)) : '';
}
function getCustomCoverForSong(song) {
  if (!song) return '';
  if (song.customCover) return song.customCover;
  var key = songCustomCoverKey(song);
  return key && customCoverMap[key] ? customCoverMap[key] : '';
}
function hydrateCustomCover(song) {
  if (!song) return song;
  var custom = getCustomCoverForSong(song);
  if (custom) song.customCover = custom;
  return song;
}
function songCoverSrc(song, size) {
  var custom = getCustomCoverForSong(song);
  if (custom) return custom;
  return songCoverUrl(song) ? coverUrlWithSize(songCoverUrl(song), size) : '';
}
function cssImageUrl(url) {
  return String(url || '').replace(/\\/g, '\\\\').replace(/"/g, '%22');
}
function setHomeArt(id, url, size) {
  var el = document.getElementById(id);
  if (!el) return;
  var src = url ? coverUrlWithSize(url, size || 260) : '';
  el.style.backgroundImage = src ? 'url("' + cssImageUrl(src) + '")' : '';
  el.classList.toggle('has-cover', !!src);
  el.classList.toggle('home-skeleton', !src && homeDiscoverState.loading);
}
function compactHomeCount(n) {
  n = Number(n) || 0;
  if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
  if (n >= 10000) return Math.round(n / 10000) + '万';
  return n ? String(n) : '';
}
