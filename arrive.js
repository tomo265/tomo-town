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
