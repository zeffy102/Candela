// Play the intro once. If it can't load or autoplay, show the still logo instead.
// The file is fetched whole because Safari won't stream video from a host
// that ignores range requests, which Cloudflare Pages does.
(function () {
  var intro = document.getElementById('intro');
  var video = intro.querySelector('video');
  function showStill() { intro.classList.add('show-still'); }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.fetch) { showStill(); return; }
  video.addEventListener('error', showStill);
  video.addEventListener('playing', function () { intro.classList.remove('show-still'); });
  fetch(video.getAttribute('data-src'))
    .then(function (res) {
      if (!res.ok) throw new Error('Intro video: HTTP ' + res.status);
      return res.blob();
    })
    .then(function (blob) {
      video.src = URL.createObjectURL(blob);
      return video.play();
    })
    .catch(showStill);
})();
