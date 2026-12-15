// 町のBGM(オルゴール風のオリジナル曲)。最初は音なし。右上の🎵で切り替え、オンにしたら次に開いたときも流れる
(() => {
  const KEY = 'tomo_bgm';
  let on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'BGM');
  btn.textContent = '🎵';
  btn.style.cssText = 'position:fixed;top:10px;right:12px;z-index:30;width:40px;height:40px;border-radius:50%;border:0;padding:0;' +
    'background:rgba(255,255,255,.85);font-size:20px;line-height:40px;box-shadow:0 2px 8px rgba(19,78,74,.15);' +
    'transition:opacity .2s,transform .12s;-webkit-tap-highlight-color:transparent;cursor:pointer';
  document.body.appendChild(btn);
  const paint = () => { btn.style.opacity = on ? '1' : '.45'; btn.style.outline = on ? '2px solid #0ABAB5' : 'none'; };
  paint();

  // 曲を作る(1回分。終わりの響きは頭に重ねて、切れ目なくくり返せるようにする)
  const build = sr => {
    let seed = 1;
    const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const beat = 60 / 92;
    const L = Math.round(24 * beat * sr);
    const out = new Float32Array(L);
    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    const bars = [[76, 79, 84], [83, 79, 76], [77, 81, 84], [83, 0, 79], [76, 79, 81], [79, 76, 74], [72, 74, 76], [72, 0, 0]];
    const bass = [48, 52, 53, 55, 45, 48, 53, 48];
    const chord = [[55, 60], [55, 59], [57, 60], [55, 59], [57, 60], [55, 60], [57, 60], [55, 60]];
    // 櫛歯(金属の棒)の音:基音と、ずれた高い倍音がすぐ消える
    const tine = (start, m, dur, amp) => {
      const f = mtof(m + 12);
      const n = Math.round(dur * sr), s0 = Math.round(start * sr);
      const parts = [[2.0, 0.18, 5], [6.27, 0.22, 14], [9.1, 0.08, 22], [17.55, 0.05, 40]].filter(p => f * p[0] < sr / 2 - 500).map(p => p.concat(rand() * 6));
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        let y = (Math.sin(2 * Math.PI * f * t) + 0.6 * Math.sin(2 * Math.PI * f * 1.0015 * t)) * Math.exp(-t * 1.9);
        for (const p of parts) y += p[1] * Math.sin(2 * Math.PI * f * p[0] * t + p[3]) * Math.exp(-t * p[2]);
        y *= Math.min(t / 0.0015, 1);
        if (t < 0.01) y += (rand() * 2 - 1) * Math.exp(-t * 900) * 0.15;
        out[(s0 + i) % L] += amp * y;
      }
    };
    const jit = () => (rand() - 0.5) * 0.016;
    bars.forEach((ns, b) => ns.forEach((m, i) => { if (m) tine(Math.max(0, (b * 3 + i) * beat + jit()), m, 2.4, 0.30); }));
    for (let b = 0; b < 8; b++) {
      tine(b * 3 * beat, bass[b], 2.6, 0.24);
      chord[b].forEach((m, j) => tine((b * 3 + 1 + j) * beat + jit(), m, 1.8, 0.11));
    }
    // 木の箱の響き
    const dry = out.slice();
    [[0.023, 0.35], [0.041, 0.28], [0.067, 0.22], [0.11, 0.15], [0.19, 0.10], [0.31, 0.06]].forEach(([d, g]) => {
      const s = Math.round(d * sr);
      for (let i = 0; i < L; i++) out[(i + s) % L] += g * dry[i];
    });
    let peak = 0;
    for (let i = 0; i < L; i++) peak = Math.max(peak, Math.abs(out[i]));
    for (let i = 0; i < L; i++) out[i] /= peak * 1.12;
    return out;
  };

  let ctx, gain, buf, src;
  const start = () => {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
        gain = ctx.createGain();
        gain.gain.value = 0.35;
        gain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      if (!buf) {
        const sr = 32000;
        const data = build(sr);
        buf = ctx.createBuffer(1, data.length, sr);
        buf.getChannelData(0).set(data);
      }
      if (src) return;
      src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start();
    } catch (e) { console.log('bgm', e); }
  };
  const stop = () => { try { if (src) { src.stop(); src.disconnect(); } } catch (e) {} src = null; };

  btn.addEventListener('click', e => {
    e.stopPropagation();
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (err) {}
    paint();
    btn.style.transform = 'scale(.88)';
    setTimeout(() => { btn.style.transform = ''; }, 120);
    if (on) start(); else stop();
  });
  // オンにしてある人は、画面に一度触れたら流れ始める(スマホは、触る前に音を出せない決まり)
  const first = () => { document.removeEventListener('pointerdown', first, true); if (on) start(); };
  document.addEventListener('pointerdown', first, true);
  // 画面を離れたら止め、戻ったら続きから
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
  });
})();
