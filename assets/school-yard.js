// Warm-up: throw snowballs into the art and hit the flags and bubbles.
(function () {
  var yard = document.getElementById('yard');
  var canvas = document.getElementById('snow');
  var ctx = canvas.getContext('2d');
  var status = document.getElementById('aim-status');
  var again = document.getElementById('again');
  var intro = status.textContent;
  var targets = Array.prototype.map.call(document.querySelectorAll('.target'), function (el) {
    return { el: el, name: el.textContent.trim(), x: el.dataset.x / 100, y: el.dataset.y / 100, hit: false };
  });
  var W = 0, H = 0, running = false, last = 0;
  var balls = [], bits = [], splats = [];

  function resize() {
    // Phones fire resize when the address bar hides; the art only changes with width
    if (yard.clientWidth === W) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = yard.clientWidth;
    H = yard.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    splats = [];
    draw();
  }

  function snow(x, y, r, alpha) {
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#eef5fb');
    g.addColorStop(1, '#b4cde2');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0.1), 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    targets.forEach(function (t) {
      if (!t.hit) return;
      ctx.strokeStyle = '#ffc928';
      ctx.lineWidth = Math.max(2, W * 0.003);
      ctx.beginPath();
      ctx.arc(t.x * W, t.y * H, W * 0.026, 0, 7);
      ctx.stroke();
    });
    splats.forEach(function (s) {
      s.blobs.forEach(function (b) { snow(s.x + b.x, s.y + b.y, b.r, Math.min(1, s.life)); });
    });
    bits.forEach(function (b) { snow(b.x, b.y, b.r, Math.min(1, b.life * 2)); });
    balls.forEach(function (b) {
      var t = b.t;
      snow(b.x0 + (b.x1 - b.x0) * t, b.y0 + (b.y1 - b.y0) * t - Math.sin(t * Math.PI) * H * 0.14, W * (0.06 - 0.045 * t), 1);
    });
  }

  function mark(t) {
    t.hit = true;
    t.el.classList.add('hit');
    var left = targets.filter(function (o) { return !o.hit; }).length;
    status.textContent = left ? t.name + ' hit! ' + left + ' to go.' : 'All six hit! Great arm.';
    again.hidden = left > 0;
  }

  function land(b) {
    var unit = W * 0.012, i, a, d;
    var blobs = [{ x: 0, y: 0, r: unit * 1.3 }];
    for (i = 0; i < 9; i++) {
      a = Math.random() * 6.3;
      d = unit * (0.8 + Math.random() * 1.3);
      blobs.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: unit * (0.25 + Math.random() * 0.55) });
    }
    splats.push({ x: b.x1, y: b.y1, blobs: blobs, life: 2.2 });
    for (i = 0; i < 16; i++) {
      a = Math.random() * 6.3;
      d = W * (0.05 + Math.random() * 0.16);
      bits.push({ x: b.x1, y: b.y1, vx: Math.cos(a) * d, vy: Math.sin(a) * d - W * 0.08, r: unit * (0.15 + Math.random() * 0.3), life: 0.5 + Math.random() * 0.4 });
    }
    // Small screens get a little extra reach
    var reach = Math.max(W * 0.026, 20);
    var near = targets.filter(function (t) { return !t.hit; }).map(function (t) {
      return { t: t, d: Math.hypot(t.x * W - b.x1, t.y * H - b.y1) };
    }).sort(function (m, n) { return m.d - n.d; })[0];
    if (near && near.d <= reach) mark(near.t);
  }

  function step(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    balls.forEach(function (b) { b.t += dt / 0.45; if (b.t >= 1) land(b); });
    balls = balls.filter(function (b) { return b.t < 1; });
    bits.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += W * 0.5 * dt; b.life -= dt; });
    bits = bits.filter(function (b) { return b.life > 0; });
    splats.forEach(function (s) { s.life -= dt; });
    splats = splats.filter(function (s) { return s.life > 0; });
    draw();
    // Stop drawing once everything has settled
    running = balls.length + bits.length + splats.length > 0;
    if (running) requestAnimationFrame(step);
  }

  function throwAt(x, y) {
    balls.push({ x0: W * 0.5, y0: H * 1.08, x1: x, y1: y, t: 0 });
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  }

  yard.addEventListener('click', function (e) {
    var box = yard.getBoundingClientRect();
    throwAt(e.clientX - box.left, e.clientY - box.top);
  });

  targets.forEach(function (t) {
    t.el.addEventListener('click', function () { throwAt(t.x * W, t.y * H); });
  });

  again.addEventListener('click', function () {
    targets.forEach(function (t) { t.hit = false; t.el.classList.remove('hit'); });
    again.hidden = true;
    status.textContent = intro;
    targets[0].el.focus();
    draw();
  });

  window.addEventListener('resize', resize);
  resize();
})();
