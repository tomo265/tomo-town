// 新しい仲間が来たとき:いちばん新しいTOMOが画面の右から歩いてきて、自分の場所にぴょんと入る
// (記録の返事で歩いていったTOMOが、ここに着く、という続きの演出)
window.tomoArrive = function (count, month) {
  var seen = 0;
  try {
    var k = 'tomo_seen_' + month;
    seen = Number(localStorage.getItem(k) || 0);
    localStorage.setItem(k, String(count));
  } catch (e) { seen = count - 1; }
  if (!(count > seen)) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('#town .f'));
  if (!els.length) return;
  var g = els.reduce(function (a, b) { return Number(b.dataset.i) > Number(a.dataset.i) ? b : a; });
  var orig = g.getAttribute('transform') || '';
  var m = orig.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)\s*scale\(([-\d.]+)\)/);
  if (!m) return;
  var tx = +m[1], ty = +m[2], s = +m[3];
  var ground = 812 - 200 * s, sx = 410;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var NS = 'http://www.w3.org/2000/svg';
  var put = function (x, y, rot) {
    g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ' ' + (100 * s).toFixed(1) + ' ' + (200 * s).toFixed(1) + ') scale(' + s + ')');
  };
  put(sx, ground, 0);
  var burst = function () {
    var svg = g.ownerSVGElement;
    if (!svg) return;
    var cx = tx + 100 * s, cy = ty + 110 * s;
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
    var W = 1800, J = 650, T0 = performance.now();
    var step = function (now) {
      var t = now - T0;
      if (t < W) {
        var p = t / W, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        put(sx + (tx - sx) * e, ground - Math.abs(Math.sin(p * Math.PI * 8)) * 8, Math.sin(p * Math.PI * 8) * 6);
      } else if (t < W + J) {
        var q = (t - W) / J;
        put(tx, ground + (ty - ground) * q - Math.sin(q * Math.PI) * 70, 0);
      } else {
        g.setAttribute('transform', orig);
        burst();
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  // 初めての案内が出ているときは、案内を閉じてから歩いてくる
  var wait = function () {
    if (document.getElementById('tg') || document.getElementById('guide')) setTimeout(wait, 300);
    else setTimeout(go, 500);
  };
  setTimeout(wait, 300);
};
