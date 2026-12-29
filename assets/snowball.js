// Warm-up: click anywhere to throw a snowball at the snowmen.
(function () {
  var field = document.getElementById('field');
  var canvas = document.getElementById('throws');
  var ctx = canvas.getContext('2d');
  var hitsEl = document.getElementById('hits');
  var hitsLabel = document.getElementById('hits-label');
  var W = 0, H = 0, hits = 0, running = false, last = 0, handDip = 0;
  var balls = [], flakes = [], splats = [];
  // x and size are fractions of the field; hidden counts down until the snowman pops back up
  var men = [
    { x: 0.2, y: 0.8, size: 0.3, hidden: 0, rise: 1 },
    { x: 0.44, y: 0.83, size: 0.24, hidden: 0, rise: 1 },
    { x: 0.66, y: 0.78, size: 0.26, hidden: 0, rise: 1 }
  ];

  function load(src) {
    var img = new Image();
    img.onload = draw;
    img.src = src;
    return img;
  }
  var manImg = load('/assets/games/snowman.svg');
  var handImg = load('/assets/games/mitten-throw.svg');

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = field.clientWidth;
    H = field.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    splats = [];
    draw();
  }

  function manBox(m) {
    var h = Math.min(H * m.size, W * m.size * 1.15);
    var w = h * 0.75;
    return { x: m.x * W - w / 2, y: m.y * H - h * m.rise, w: w, h: h, base: m.y * H };
  }

  function handBox() {
    var h = Math.min(H * 0.42, W * 0.5);
    return { w: h * 340 / 420, h: h, x: W * 0.84 - h * 0.4, y: H - h * 0.86 + handDip * h * 0.6 };
  }

  function circle(x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0.1), 0, 7);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    splats.forEach(function (s) { circle(s.x, s.y, s.r, 'rgba(255,255,255,' + Math.min(s.life, 1) + ')', 'rgba(185,220,243,' + Math.min(s.life, 1) + ')'); });
    men.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (m) {
      var b = manBox(m);
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - b.w, 0, b.w * 3, b.base);
      ctx.clip();
      if (manImg.complete && manImg.naturalWidth && m.rise > 0) ctx.drawImage(manImg, b.x, b.y, b.w, b.h);
      ctx.restore();
      // The drift each snowman hides behind
      ctx.beginPath();
      ctx.ellipse(m.x * W, b.base + b.h * 0.04, b.w * 0.95, b.h * 0.15, 0, 0, 7);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(m.x * W, b.base + b.h * 0.04, b.w * 0.95, b.h * 0.15, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = '#b9dcf3';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    flakes.forEach(function (f) { circle(f.x, f.y, f.r * Math.min(1, f.life * 2), '#fff', '#b9dcf3'); });
    balls.forEach(function (b) {
      var t = b.t;
      circle(b.x0 + (b.x1 - b.x0) * t, b.y0 + (b.y1 - b.y0) * t - Math.sin(t * Math.PI) * H * 0.12, b.r * (1 - 0.72 * t), '#fff', '#b9dcf3');
    });
    var h = handBox();
    if (handImg.complete && handImg.naturalWidth) ctx.drawImage(handImg, h.x, h.y, h.w, h.h);
  }

  function burst(x, y, n, power) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * power;
      flakes.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.6, r: 3 + Math.random() * 8, life: 0.6 + Math.random() * 0.5 });
    }
  }

  function land(b) {
    var target = men.filter(function (m) {
      var k = manBox(m);
      return m.hidden <= 0 && m.rise > 0.6 && b.x1 > k.x + k.w * 0.1 && b.x1 < k.x + k.w * 0.9 && b.y1 > k.y && b.y1 < k.base;
    }).pop();
    if (target) {
      target.hidden = 1.4;
      target.rise = 0;
      hits += 1;
      hitsEl.textContent = hits;
      hitsLabel.textContent = hits === 1 ? 'hit' : 'hits';
      burst(b.x1, b.y1, 34, 260);
    } else {
      burst(b.x1, b.y1, 12, 130);
      if (b.y1 > H * 0.62) splats.push({ x: b.x1, y: b.y1, r: 13, life: 4 });
    }
  }

  function step(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    balls.forEach(function (b) { b.t += dt / 0.42; if (b.t >= 1) land(b); });
    balls = balls.filter(function (b) { return b.t < 1; });
    flakes.forEach(function (f) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 620 * dt; f.life -= dt; });
    flakes = flakes.filter(function (f) { return f.life > 0; });
    splats.forEach(function (s) { s.life -= dt; });
    splats = splats.filter(function (s) { return s.life > 0; });
    men.forEach(function (m) {
      if (m.hidden > 0) m.hidden -= dt;
      else if (m.rise < 1) m.rise = Math.min(1, m.rise + dt * 4);
    });
    handDip = Math.max(0, handDip - dt * 3);
    draw();
    // Stop drawing once everything has settled
    running = balls.length || flakes.length || splats.length || handDip > 0 || men.some(function (m) { return m.rise < 1; });
    if (running) requestAnimationFrame(step);
  }

  function throwAt(x, y) {
    var h = handBox();
    balls.push({ x0: h.x + h.w * 0.5, y0: h.y + h.h * 0.28, x1: x, y1: y, r: h.w * 0.27, t: 0 });
    handDip = 1;
    if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(step);
    }
  }

  field.addEventListener('click', function (e) {
    if (e.target.closest('button, a')) return;
    var box = field.getBoundingClientRect();
    throwAt(e.clientX - box.left, e.clientY - box.top);
  });

  document.getElementById('throw').addEventListener('click', function () {
    var up = men.filter(function (m) { return m.hidden <= 0 && m.rise > 0.6; });
    var m = up.length ? up[Math.floor(Math.random() * up.length)] : men[1];
    var b = manBox(m);
    throwAt(b.x + b.w / 2, b.base - b.h * 0.6);
  });

  window.addEventListener('resize', resize);
  resize();
})();
