// Download page: shows each build's version and size from the download server's latest.json.
// If the file can't be read the links still work; a build that isn't published yet says so.
(function () {
    var MANIFEST = 'https://app.qresto.in/downloads/latest.json';
    var cards = document.querySelectorAll('.dl-card[data-app]');
    if (!cards.length || !window.fetch) return;

    var size = function (bytes) {
        var mb = Number(bytes) / (1024 * 1024);
        return mb > 0 ? (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' MB' : '';
    };

    fetch(MANIFEST, { cache: 'no-cache' })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (manifest) {
            if (!manifest || typeof manifest !== 'object') return;
            cards.forEach(function (card) {
                var build = (manifest[card.dataset.app] || {})[card.dataset.platform];
                var meta = card.querySelector('[data-meta]');
                var link = card.querySelector('[data-link]');
                if (!build || !/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(String(build.version))) {
                    if (link) {
                        link.setAttribute('aria-disabled', 'true');
                        link.removeAttribute('href');
                        link.textContent = 'Coming soon';
                    }
                    return;
                }
                if (meta) meta.textContent = 'Version ' + build.version + (size(build.size) ? ' · ' + size(build.size) : '');
            });
        })
        .catch(function () { /* offline or not set up yet: keep the plain links */ });
})();
