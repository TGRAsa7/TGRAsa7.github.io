(function () {
  var REPO = 'TGRAsa7/ChenAxic';
  var RELEASES = 'https://github.com/' + REPO + '/releases';

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function formatSize(bytes) {
    if (!bytes) return '—';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  function fillRelease() {
    fetch('https://api.github.com/repos/' + REPO + '/releases/latest')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (data) {
        var asset = (data.assets || []).filter(function (a) {
          return /\.apk$/i.test(a.name);
        })[0];

        var map = {
          tag: data.tag_name,
          date: formatDate(data.published_at),
          size: asset ? formatSize(asset.size) : '—'
        };

        document.querySelectorAll('[data-release]').forEach(function (el) {
          var key = el.getAttribute('data-release');
          if (map[key]) el.textContent = map[key];
        });

        var url = asset ? asset.browser_download_url : RELEASES + '/latest';
        document.querySelectorAll('[data-download]').forEach(function (a) {
          a.href = url;
        });
      })
      .catch(function () {
        document.querySelectorAll('[data-release]').forEach(function (el) {
          if (el.getAttribute('data-release') === 'size') el.textContent = '见下载页';
        });
      });
  }

  function playReveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var nodes = document.querySelectorAll('.reveal');
    if (!nodes.length) return;

    // 先确认观察器可用，再开启动画类，避免脚本异常导致内容长期不可见
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });

    document.documentElement.classList.add('js-motion');
    nodes.forEach(function (node) { observer.observe(node); });
  }

  fillRelease();
  playReveal();
})();