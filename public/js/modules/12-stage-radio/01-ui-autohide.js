// ============================================================
//  界面自动隐藏（Stage Radio 和所有视觉预设通用）
// ------------------------------------------------------------
//  平时只看到画面本身；
//   - 鼠标移到上面：出现搜索栏、右上角（主页、账号、DIY）、窗口按钮
//   - 鼠标移到下面：出现播放栏、右下角视觉控制台按钮
//   - 鼠标停在这些按钮上、或正在搜索框里打字：不会收起
//  以下情况不隐藏：开场画面、Home 页面（需要看到所有按钮）、桌面壁纸模式
//  显示 / 隐藏只靠 body 上的 class：
//    ui-autohide（正在自动隐藏）、ui-hover-top、ui-hover-bottom
//  样式在 css/stage-radio.css 里。
// ============================================================

var UI_AUTOHIDE_TOP = 120;      // 离画面上边多少像素以内算「到顶部」
var UI_AUTOHIDE_BOTTOM = 150;   // 离画面下边多少像素以内算「到底部」
var UI_AUTOHIDE_TOP_IDS = ['search-area', 'top-right', 'fullscreen-diy-zone', 'desktop-titlebar'];
var UI_AUTOHIDE_BOTTOM_IDS = ['bottom-bar', 'fx-fab', 'fx-fab-hide-btn'];

var uiAutoHide = { lastEvent: null };

function uiAutoHideEnabled() {
  var b = document.body;
  if (!b) return false;
  if (b.classList.contains('splash-active')) return false;
  if (b.classList.contains('empty-home-active')) return false;
  if (b.classList.contains('desktop-wallpaper-mode')) return false;
  return true;
}

function uiAutoHideInside(target, ids) {
  if (!target) return false;
  return ids.some(function (id) {
    var el = document.getElementById(id);
    return !!(el && el.contains(target));
  });
}

function uiAutoHideUpdate(e) {
  var body = document.body;
  if (!body) return;
  var enabled = uiAutoHideEnabled();
  if (enabled !== body.classList.contains('ui-autohide')) body.classList.toggle('ui-autohide', enabled);

  var search = document.getElementById('search-area');
  var top = false, bottom = false;
  if (enabled && e) {
    var frame = document.getElementById('desktop-window-shell');
    var r = frame ? frame.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
    var y = e.clientY;
    top = y < r.top + UI_AUTOHIDE_TOP || uiAutoHideInside(e.target, UI_AUTOHIDE_TOP_IDS);
    bottom = y > r.bottom - UI_AUTOHIDE_BOTTOM || uiAutoHideInside(e.target, UI_AUTOHIDE_BOTTOM_IDS);
  }
  // 正在搜索框里打字：搜索栏不收起
  var active = document.activeElement;
  if (enabled && search && active && active !== body && search.contains(active)) top = true;

  var wasTop = body.classList.contains('ui-hover-top');
  if (top !== wasTop) body.classList.toggle('ui-hover-top', top);
  if (bottom !== body.classList.contains('ui-hover-bottom')) body.classList.toggle('ui-hover-bottom', bottom);

  // 搜索栏平时缩在画面上方：到顶部时把它放下来，离开时收回去
  if (enabled && search && typeof setPeek === 'function') {
    if (top) setPeek(search, true, 'search');
    else if (wasTop) setPeek(search, false, 'search');
  }
  if (enabled && bottom && typeof revealBottomControls === 'function') revealBottomControls(1600);
}

document.addEventListener('mousemove', function (e) {
  uiAutoHide.lastEvent = e;
  uiAutoHideUpdate(e);
});
// 鼠标移出窗口：全部收起
document.addEventListener('mouseout', function (e) {
  if (e.relatedTarget) return;
  uiAutoHide.lastEvent = null;
  uiAutoHideUpdate(null);
});
// 打开 / 关闭 Home、开场画面结束等：马上重新判断要不要隐藏
(function () {
  function watch() {
    if (!document.body) return;
    new MutationObserver(function () {
      if (uiAutoHideEnabled() !== document.body.classList.contains('ui-autohide')) uiAutoHideUpdate(uiAutoHide.lastEvent);
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    uiAutoHideUpdate(null);
  }
  if (document.body) watch();
  else document.addEventListener('DOMContentLoaded', watch);
})();
