/* Home Shield 最新消息跑馬燈：只要修改下面的 NEWS 清單，就能更新所有頁面的標題。 */
(function () {
  var NEWS = [
    { t: '老宅延壽計畫：屋齡 30 年以上的住宅，可以先了解這些', u: '/news.html#lao-zhai' },
    { t: '延壽前，建議先檢查這 6 個重點：先檢測，再預防', u: '/news.html#six-checks' }
  ];
  var KEY = 'hsTickerOff';
  try { if (sessionStorage.getItem(KEY) === '1') return; } catch (e) {}

  function init() {
    if (document.getElementById('hs-ticker')) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    var st = document.createElement('style');
    st.textContent =
      '#hs-ticker{display:flex;align-items:center;gap:10px;background:#102638;color:#fff;font:500 14px/1.2 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;padding:0 8px 0 0;min-height:38px;position:relative;z-index:5}' +
      '#hs-ticker .tk-label{flex:none;background:#c9a45c;color:#102638;font-weight:700;padding:11px 14px;letter-spacing:.06em}' +
      '#hs-ticker .tk-view{flex:1;min-width:0;overflow:hidden;white-space:nowrap}' +
      '#hs-ticker .tk-track{display:inline-flex;will-change:transform;animation:hstk var(--d,30s) linear infinite}' +
      '#hs-ticker.paused .tk-track,#hs-ticker .tk-view:hover .tk-track,#hs-ticker .tk-view:focus-within .tk-track{animation-play-state:paused}' +
      '#hs-ticker a{color:#fff;text-decoration:none;padding:0 28px 0 0}' +
      '#hs-ticker a:hover,#hs-ticker a:focus-visible{text-decoration:underline;color:#e6c98a}' +
      '#hs-ticker a::before{content:"•";color:#c9a45c;margin-right:12px}' +
      '#hs-ticker button{flex:none;background:transparent;border:1px solid rgba(255,255,255,.45);color:#fff;border-radius:99px;min-width:28px;height:28px;font-size:12px;cursor:pointer;line-height:1}' +
      '#hs-ticker button:focus-visible,#hs-ticker a:focus-visible{outline:2px solid #e6c98a;outline-offset:2px}' +
      '@keyframes hstk{to{transform:translateX(calc(-1 * var(--w,0px)))}}' +
      '#hs-ticker.still .tk-track{animation:none}#hs-ticker.still .tk-view{overflow:hidden;text-overflow:ellipsis}' +
      '@media (max-width:600px){#hs-ticker{font-size:13px}#hs-ticker .tk-label{padding:11px 10px}}';
    document.head.appendChild(st);

    var bar = document.createElement('div');
    bar.id = 'hs-ticker';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '最新消息');
    var label = document.createElement('span');
    label.className = 'tk-label';
    label.textContent = '最新消息';
    var view = document.createElement('div');
    view.className = 'tk-view';
    var track = document.createElement('div');
    track.className = 'tk-track';
    view.appendChild(track);

    function addSet() {
      NEWS.forEach(function (n) {
        var a = document.createElement('a');
        a.href = n.u;
        a.textContent = n.t;
        track.appendChild(a);
      });
    }
    addSet();

    var pause = document.createElement('button');
    pause.type = 'button';
    pause.textContent = '❚❚';
    pause.setAttribute('aria-label', '暫停跑馬燈');
    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '✕';
    close.setAttribute('aria-label', '關閉最新消息列');

    bar.appendChild(label);
    bar.appendChild(view);
    if (!reduce) bar.appendChild(pause);
    bar.appendChild(close);

    var hd = document.querySelector('.site-header');
    if (hd && hd.parentNode) {
      hd.parentNode.insertBefore(bar, hd.nextSibling);
      if (getComputedStyle(hd).position === 'fixed') bar.style.marginTop = hd.offsetHeight + 'px';
    } else {
      document.body.insertBefore(bar, document.body.firstChild);
    }

    function layout() {
      if (reduce) {
        bar.classList.add('still');
        while (track.children.length > 1) track.removeChild(track.lastChild);
        return;
      }
      while (track.children.length > NEWS.length) track.removeChild(track.lastChild);
      track.style.removeProperty('--w');
      var setW = track.scrollWidth;
      if (!setW) return;
      var copies = Math.ceil(view.clientWidth / setW) + 1;
      for (var i = 0; i < copies; i++) addSet();
      track.style.setProperty('--w', setW + 'px');
      track.style.setProperty('--d', Math.max(12, setW / 55) + 's');
    }
    layout();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(layout, 200); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

    pause.addEventListener('click', function () {
      var p = bar.classList.toggle('paused');
      pause.textContent = p ? '▶' : '❚❚';
      pause.setAttribute('aria-label', p ? '繼續跑馬燈' : '暫停跑馬燈');
    });
    close.addEventListener('click', function () {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
