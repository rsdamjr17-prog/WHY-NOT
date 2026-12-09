// Background music: loops forever, with a mute toggle.
// Browsers block sound until the visitor interacts with the page, so we try
// to play right away and otherwise start on the first click, tap, key or wheel.
(function () {
  var audio = document.getElementById('bg-music');
  var btn = document.querySelector('.music-toggle');
  if (!audio || !btn) return;

  audio.volume = 0.6;
  // Safety net in case the loop attribute is ignored.
  audio.addEventListener('ended', function () { audio.currentTime = 0; audio.play().catch(function () {}); });

  var unlockEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  function tryPlay() {
    if (audio.muted || !audio.paused) return;
    var p = audio.play();
    if (p && p.then) p.then(removeUnlock, function () {});
  }
  function removeUnlock() {
    unlockEvents.forEach(function (ev) { window.removeEventListener(ev, tryPlay, true); });
  }
  unlockEvents.forEach(function (ev) { window.addEventListener(ev, tryPlay, { capture: true, passive: true }); });

  function render() {
    var muted = audio.muted;
    btn.setAttribute('aria-pressed', String(muted));
    btn.setAttribute('aria-label', muted ? 'Activar música' : 'Silenciar música');
    btn.classList.toggle('is-muted', muted);
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    audio.muted = !audio.muted;
    if (!audio.muted) tryPlay();
    render();
  });
  // Keep the toggle from also counting as a carousel drag.
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

  render();
  tryPlay();
})();
