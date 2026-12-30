// Mini search: find twelve objects in the art before the clock runs out.
(function () {
  var SECONDS = 60;
  var ZOOM = 1.8;
  var scene = document.getElementById('greenhouse');
  var art = scene.querySelector('.greenhouse-art');
  var lens = document.getElementById('lens');
  var status = document.getElementById('search-status');
  var clock = document.getElementById('clock');
  var again = document.getElementById('again');
  var items = Array.prototype.slice.call(document.querySelectorAll('.hidden-object'));
  var intro = status.textContent;
  var found = 0;
  var state = 'ready';
  var deadline = 0;
  var ticker;
  var lensTimer;

  function row(item) { return document.querySelector('.finds [data-item="' + item.dataset.item + '"]'); }

  function showClock(seconds) {
    clock.textContent = Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2);
    clock.classList.toggle('low', seconds <= 10);
  }

  function finish(message) {
    state = 'over';
    clearInterval(ticker);
    status.textContent = message;
    again.hidden = false;
  }

  function tick() {
    var left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    showClock(left);
    if (left === 0) {
      items.forEach(function (item) {
        if (!item.classList.contains('found')) item.classList.add('missed');
      });
      finish('Time’s up. You found ' + found + ' of 12. The ones you missed are circled.');
    }
  }

  function start() {
    state = 'playing';
    deadline = Date.now() + SECONDS * 1000;
    ticker = setInterval(tick, 200);
    status.textContent = 'The clock is ticking. Find all twelve.';
  }

  scene.addEventListener('click', function (event) {
    if (state === 'playing') tick();
    if (state === 'over') return;
    if (state === 'ready') start();
    var item = event.target.closest('.hidden-object');
    if (!item || item.classList.contains('found')) return;
    item.classList.add('found');
    row(item).classList.add('found');
    found += 1;
    var name = item.getAttribute('aria-label');
    if (found === items.length) {
      finish('You found all twelve with ' + Math.ceil((deadline - Date.now()) / 1000) + ' seconds to spare!');
    } else {
      status.textContent = name + ' found. ' + (items.length - found) + ' to go.';
    }
  });

  again.addEventListener('click', function () {
    items.forEach(function (item) {
      item.classList.remove('found', 'missed');
      row(item).classList.remove('found');
    });
    found = 0;
    state = 'ready';
    showClock(SECONDS);
    status.textContent = intro;
    again.hidden = true;
    items[0].focus({ preventScroll: true });
    scene.scrollIntoView({ block: 'center' });
  });

  function moveLens(event) {
    var box = scene.getBoundingClientRect();
    var x = event.clientX - box.left;
    var y = event.clientY - box.top;
    var half = lens.offsetWidth / 2;
    if (!lens.style.backgroundImage) lens.style.backgroundImage = 'url("' + (art.currentSrc || art.src) + '")';
    lens.style.transform = 'translate(' + (x - half) + 'px,' + (y - half) + 'px)';
    lens.style.backgroundSize = box.width * ZOOM + 'px ' + box.height * ZOOM + 'px';
    lens.style.backgroundPosition = (half - x * ZOOM) + 'px ' + (half - y * ZOOM) + 'px';
    lens.classList.add('on');
    clearTimeout(lensTimer);
  }
  function hideLens() { lens.classList.remove('on'); }

  // A mouse carries the lens around. A tap shows it for a moment.
  scene.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'mouse') moveLens(event);
  });
  scene.addEventListener('pointerleave', function (event) {
    if (event.pointerType === 'mouse') hideLens();
  });
  scene.addEventListener('click', function (event) {
    if (event.pointerType !== 'touch') return;
    moveLens(event);
    lensTimer = setTimeout(hideLens, 700);
  });
})();
