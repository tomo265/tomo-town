// 新しい仲間が来たとき:いちばん新しいTOMOが、毎回ちがう登場のしかたで自分の場所に入り、ゆらゆら揺れて落ち着く
// (記録の返事で歩いていったTOMOが、ここに着く、という続きの演出)
// あわせて、並んでいる仲間たちのゆれ方を一匹ずつ変えて、動きがそろわないようにする
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var ease = function (p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var out = function (p) { return 1 - Math.pow(1 - p, 3); };
  // 登場のしかた(8通り)。p は 0〜1、戻り値は [x, y, 回転(度)]。T = 自分の場所、G = 地面の高さ
  var MOVES = [
    { d: 2400, f: function (p, T, G) { // 右から歩いてきて、ぴょんと上がる
      if (p < 0.72) { var q = p / 0.72, e = ease(q); return [410 + (T[0] - 410) * e, G - Math.abs(Math.sin(q * Math.PI * 8)) * 8, Math.sin(q * Math.PI * 8) * 6]; }
      var r = (p - 0.72) / 0.28; return [T[0], G + (T[1] - G) * r - Math.sin(r * Math.PI) * 70, 0]; } },
    { d: 2600, f: function (p, T) { // 上からふわふわ舞い降りる
      var e = out(p); return [T[0] + Math.sin(p * Math.PI * 3) * 28 * (1 - p), -160 + (T[1] + 160) * e, Math.sin(p * Math.PI * 3) * 14 * (1 - p)]; } },
    { d: 1900, f: function (p, T) { // 上から落ちてきて、ばねのようにびよーん
      if (p < 0.35) { var q = p / 0.35; return [T[0], -200 + (T[1] + 240) * q * q, 0]; }
      var r = (p - 0.35) / 0.65; return [T[0], T[1] + 40 * Math.cos(r * Math.PI * 3) * Math.exp(-r * 4), 0]; } },
    { d: 2300, f: function (p, T, G) { // 左からころころ転がってきて、ぴょん
      if (p < 0.7) { var q = p / 0.7, e = out(q); return [-60 + (T[0] + 60) * e, G, 720 * e]; }
      var r = (p - 0.7) / 0.3; return [T[0], G + (T[1] - G) * r - Math.sin(r * Math.PI) * 60, 0]; } },
    { d: 2400, f: function (p, T, G) { // 左から大きく3回スキップ
      if (p < 0.75) { var q = p / 0.75; return [-60 + (T[0] + 60) * q, G - Math.abs(Math.sin(q * Math.PI * 3)) * 60, Math.sin(q * Math.PI * 6) * 10]; }
      var r = (p - 0.75) / 0.25; return [T[0], G + (T[1] - G) * r - Math.sin(r * Math.PI) * 50, 0]; } },
    { d: 2800, f: function (p, T) { // 下から風船みたいにふわーっと上がる
      var e = out(p); return [T[0] + Math.sin(p * Math.PI * 4) * 18 * (1 - p), 900 + (T[1] - 900) * e, Math.sin(p * Math.PI * 4) * 8 * (1 - p)]; } },
    { d: 1700, f: function (p, T) { // 右上からすーっと弧をえがいて飛んでくる
      var e = out(p), sx = 440, sy = -120, cx = T[0] + 160, cy = T[1] - 260;
      var x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * T[0];
      var y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * T[1];
      return [x, y, -30 * (1 - e)]; } },
    { d: 1700, f: function (p, T) { // くるくる回りながら落ちてくる
      var e = out(p); return [T[0], -180 + (T[1] + 180) * e, 720 * (1 - e)]; } },
  ];
  // ツリーにぶら下がっている仲間の、ふだんの動き(一匹ずつちがう)。ひもの付け根(100,30)を支点にする
  var IDLE = [
    function (t, p) { return { r: 11 * Math.sin(t * 1.6 + p) }; },                                   // 大きくゆらゆら
    function (t, p) { return { r: 4 * Math.sin(t * 1.2 + p), k: Math.cos(t * 1.4 + p) }; },          // ひもの先でくるくる回る
    function (t, p) { return { r: 3 * Math.sin(t * 1.1 + p), dy: 10 * Math.sin(t * 2.4 + p) }; },    // ぴょこぴょこ(ひもが伸び縮み)
    function (t, p) { return { r: 9 * Math.sin(t * 2.2 + p) * Math.sin(t * 0.5 + p) }; },            // ゆれたり、止まったり
    function (t, p) { return { r: 6 * Math.sin(t * 1.3 + p), dx: 7 * Math.sin(t * 2.6 + p) }; },     // 8の字
    function (t, p) { var b = Math.sin(t * 3 + p); return { r: 5 * Math.sin(t * 1.5 + p), sx: 1 - 0.05 * b, sy: 1 + 0.08 * b }; }, // 息をするみたいにふくらむ
    function (t, p) { var c = (t * 0.35 + p) % 3; return { r: c < 0.6 ? 16 * Math.sin(c / 0.6 * Math.PI * 4) * (1 - c / 0.6) : 3 * Math.sin(t * 1.5 + p) }; }, // ときどき、ぶるぶる
    function (t, p) { return { r: 9 * Math.sin(t * 0.9 + p) + 3 * Math.sin(t * 3.3 + p) }; },        // ゆっくり大きく、ときどきぴくっ
  ];
  // ときどき、だれか一匹が小技をする
  var TRICKS = [
    function (q) { return { r: 360 * ease(q) }; },                                  // ひもを軸にぐるっと一回転
    function (q) { return { dy: -46 * Math.sin(q * Math.PI) }; },                    // ぴょーんと跳ねる
    function (q) { return { r: 20 * Math.sin(q * Math.PI * 8) * (1 - q) }; },        // ぶるぶるっ
    function (q) { return { k: Math.cos(q * Math.PI * 2) }; },                       // くるっと裏返る
  ];
  // ときどき、だれかがまばたきする
  var blinkOn = false;
  function blink() {
    if (blinkOn) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    blinkOn = true;
    var one = function () {
      var eyes = document.querySelectorAll('#town .ey');
      if (eyes.length) {
        var e = eyes[Math.floor(Math.random() * eyes.length)];
        e.setAttribute('transform', 'translate(0 80) scale(1 0.12) translate(0 -80)');
        setTimeout(function () { e.removeAttribute('transform'); }, 150);
      }
      setTimeout(one, 500 + Math.random() * 1200);
    };
    setTimeout(one, 800);
  }
  var idleOn = false;
  function idle(els) {
    if (idleOn) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var list = [];
    els.forEach(function (g, i) {
      var a = g.querySelector('.sw'), line = g.querySelector('line');
      if (!a || !line) return;
      a.style.animation = 'none';
      a.style.transformOrigin = '0 0';
      a.style.transformBox = 'view-box';
      var r = Math.sin((Number(g.dataset.i) + 1) * 78.233) * 43758.5453; r = r - Math.floor(r);
      list.push({ a: a, line: line, m: IDLE[(Number(g.dataset.i) * 5 + 3) % IDLE.length], p: r * 6.28, sp: 0.8 + r * 0.5, trick: null });
    });
    if (!list.length) return;
    idleOn = true;
    var next = performance.now() + 2500;
    var step = function (now) {
      var t = now / 1000;
      if (now > next) {
        var who = list[Math.floor(Math.random() * list.length)];
        if (!who.trick) who.trick = { f: TRICKS[Math.floor(Math.random() * TRICKS.length)], t0: now, d: 1100 };
        next = now + 2200 + Math.random() * 3300;
      }
      list.forEach(function (o) {
        var v = o.m(t * o.sp, o.p);
        if (o.trick) {
          var q = (now - o.trick.t0) / o.trick.d;
          if (q >= 1) o.trick = null;
          else { var w = o.trick.f(q); for (var key in w) v[key] = key === 'k' ? w[key] : (v[key] || 0) + w[key]; }
        }
        var dx = v.dx || 0, dy = v.dy || 0, k = v.k === undefined ? 1 : v.k;
        o.a.setAttribute('transform', 'translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ') rotate(' + (v.r || 0).toFixed(1) + ' 100 30) translate(100 30) scale(' +
          (k * (v.sx || 1)).toFixed(3) + ' ' + (v.sy || 1).toFixed(3) + ') translate(-100 -30)');
        o.line.setAttribute('x1', (100 + dx).toFixed(1));
        o.line.setAttribute('y1', (30 + dy).toFixed(1));
      });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // 相棒:地面を歩き回り、立ち止まると仲間と同じ動き(8種類)と小技(4種類)をランダムにする。表情はまばたきだけ(2026-12-16 伊東さん)
  var wanderOn = false;
  function wander() {
    if (wanderOn) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var pt = document.querySelector('#town .pt'); if (!pt) return;
    var body = pt.querySelector('.b1, .mt'), inner = body && body.parentNode;
    if (!body || !inner) return;
    var m = (inner.getAttribute('transform') || '').match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
    if (!m) return;
    wanderOn = true;
    body.style.animation = 'none';
    var cx = +m[1] + 30;                     // 相棒の真ん中(画面の座標)
    var pad = pt.querySelector('rect[rx="13"]') ? 86 : 48; // ごほうびの吹き出しがあるときは、吹き出しが切れない範囲
    var pet = pt.querySelector('.pet');
    var minX = pad - cx, maxX = 390 - pad - cx - (pet ? 44 : 0);    // 画面の端に出ない範囲で左右に歩く
    var X = 0, target = 0, mode = 'idle', until = performance.now() + 1500, mv = IDLE[0], ph = 0, trick = null;
    var pick = function (now) {
      if (Math.random() < 0.55) { mode = 'walk'; var d = (60 + Math.random() * 140) * (Math.random() < 0.5 ? -1 : 1); target = Math.max(minX, Math.min(maxX, X + d)); if (Math.abs(target - X) < 30) target = X - d * 0.6; target = Math.max(minX, Math.min(maxX, target)); }
      else { mode = 'idle'; until = now + 2500 + Math.random() * 3500; mv = IDLE[Math.floor(Math.random() * IDLE.length)]; ph = Math.random() * 6.28; trick = null; }
    };
    var nextTrick = performance.now() + 1800;
    // まばたき:相棒の目だけ、2〜5秒ごと
    var bl = function () { var e = pt.querySelector('.ey'); if (e) { e.setAttribute('transform', 'translate(0 80) scale(1 0.12) translate(0 -80)'); setTimeout(function () { e.removeAttribute('transform'); }, 140); } setTimeout(bl, 2000 + Math.random() * 3000); };
    setTimeout(bl, 1200);
    var last = performance.now();
    var step = function (now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var t = now / 1000, v = { r: 0, dx: 0, dy: 0, k: 1, sx: 1, sy: 1 };
      if (mode === 'walk') {
        var dir = target > X ? 1 : -1;
        X += dir * 55 * dt;
        if ((dir > 0 && X >= target) || (dir < 0 && X <= target)) { X = target; pick(now); }
        var hop = Math.abs(Math.sin(t * 9));
        v.dy = -hop * 22;          // てくてく弾む
        var a = hop > 0.3 ? 0.1 * hop : -0.16 * (0.3 - hop) / 0.3; v.sy = 1 + a; v.sx = 1 / Math.sqrt(v.sy); // 跳ねると細長く、着地でつぶれる(2026-12-22 伊東さん)
        v.r = 5 * Math.sin(t * 9);                        // 左右にゆれる
      } else {
        var w = mv(t * 1.1, ph);
        v.r = (w.r || 0) * 0.7; v.dx = (w.dx || 0) * 2; v.dy = -Math.abs(w.dy || 0) * 2; if (w.k !== undefined) v.k = w.k; v.sx = w.sx || 1; v.sy = w.sy || 1;
        if (!trick && now > nextTrick) { trick = { f: TRICKS[Math.floor(Math.random() * TRICKS.length)], t0: now, d: 1100 }; nextTrick = now + 2200 + Math.random() * 2500; }
        if (trick) {
          var q = (now - trick.t0) / trick.d;
          if (q >= 1) trick = null;
          else { var tw = trick.f(q); if (tw.r !== undefined) v.r += tw.r; if (tw.dy !== undefined) v.dy += tw.dy * 2.6; if (tw.k !== undefined) v.k = tw.k; }
        }
        if (now > until && !trick) pick(now);
      }
      if (mode !== 'walk') { var br = 1 + 0.045 * Math.sin(t * 2.6); if (v.dy < -4) br *= 1 + Math.min(0.15, -v.dy / 300); v.sy *= br; v.sx /= Math.sqrt(br); } // 息をする・跳ぶと伸びる
      pt.setAttribute('transform', 'translate(' + X.toFixed(1) + ' 0)');
      if (pet) pet.setAttribute('transform', 'translate(0 ' + (-Math.abs(Math.sin(t * (mode === 'walk' ? 9 : 3) + 1)) * (mode === 'walk' ? 8 : 3)).toFixed(1) + ')'); // ペットも一緒にぴょこぴょこ
      body.setAttribute('transform', 'translate(' + v.dx.toFixed(1) + ' ' + v.dy.toFixed(1) + ') rotate(' + v.r.toFixed(1) + ' 100 120) translate(100 190) scale(' + (v.k * v.sx).toFixed(3) + ' ' + v.sy.toFixed(3) + ') translate(-100 -190)');
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  window.tomoArrive = function (count, month) {
    var els = Array.prototype.slice.call(document.querySelectorAll('#town .f'));
    // 並んでいる仲間のゆれ方を一匹ずつ変える(速さ・向き・始まり)
    els.forEach(function (g, i) {
      var a = g.querySelector('[class]:not(line)');
      if (!a) return;
      var r = Math.sin((i + 1) * 12.9898) * 43758.5453; r = r - Math.floor(r);
      a.style.animationDuration = (2 + r * 2.6).toFixed(2) + 's';
      a.style.animationDirection = r > 0.5 ? 'alternate-reverse' : 'alternate';
    });
    idle(els);
    blink();
    wander();
    var seen = 0;
    try {
      var k = 'tomo_seen_' + month;
      seen = Number(localStorage.getItem(k) || 0);
      localStorage.setItem(k, String(count));
    } catch (e) { seen = count - 1; }
    if (!(count > seen) || !els.length) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var g = els.reduce(function (a, b) { return Number(b.dataset.i) > Number(a.dataset.i) ? b : a; });
    var orig = g.getAttribute('transform') || '';
    var m = orig.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)\s*scale\(([-\d.]+)\)/);
    if (!m) return;
    var tx = +m[1], ty = +m[2], s = +m[3], G = 812 - 200 * s;
    var mv = MOVES[(Number(g.dataset.i) * 3) % MOVES.length];
    var put = function (x, y, rot, px, py) {
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ' ' + (px * s).toFixed(1) + ' ' + (py * s).toFixed(1) + ') scale(' + s + ')');
    };
    var first = mv.f(0, [tx, ty], G);
    put(first[0], first[1], first[2], 100, 100);
    var burst = function () {
      var svg = g.ownerSVGElement;
      if (!svg) return;
      var cx = tx + 100 * s, cy = ty + 100 * s;
      var col = (g.querySelector('[style*="color"]') || g).style.color || '#F5C24C';
      var parts = [];
      for (var i = 0; i < 8; i++) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('r', '3.2');
        c.setAttribute('fill', i % 2 ? '#F5C24C' : col);
        svg.appendChild(c);
        parts.push([c, i * Math.PI / 4]);
      }
      var T0 = performance.now();
      var step = function (now) {
        var p = Math.min((now - T0) / 650, 1);
        parts.forEach(function (q) {
          var d = 10 + 34 * (1 - Math.pow(1 - p, 2));
          q[0].setAttribute('cx', (cx + Math.cos(q[1]) * d).toFixed(1));
          q[0].setAttribute('cy', (cy + Math.sin(q[1]) * d).toFixed(1));
          q[0].setAttribute('opacity', (1 - p).toFixed(2));
        });
        if (p < 1) requestAnimationFrame(step);
        else parts.forEach(function (q) { q[0].remove(); });
      };
      requestAnimationFrame(step);
    };
    var go = function () {
      var T0 = performance.now(), SW = 1300;
      var step = function (now) {
        var t = now - T0;
        if (t < mv.d) {
          var v = mv.f(t / mv.d, [tx, ty], G);
          put(v[0], v[1], v[2], 100, 100);
        } else if (t < mv.d + SW) {
          // 着いたら、ぶら下がったままゆらゆら揺れて落ち着く(ひもの上を支点にする)
          var r = (t - mv.d) / SW;
          if (r < 0.06 && !g.dataset.burst) { g.dataset.burst = '1'; burst(); }
          put(tx, ty, 22 * Math.sin(r * Math.PI * 4) * Math.exp(-r * 3.5), 100, -40);
        } else {
          g.setAttribute('transform', orig);
          return;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    // 初めての案内が出ているときは、案内を閉じてから登場する
    var wait = function () {
      if (document.getElementById('tg') || document.getElementById('guide')) setTimeout(wait, 300);
      else setTimeout(go, 500);
    };
    setTimeout(wait, 300);
  };
})();
