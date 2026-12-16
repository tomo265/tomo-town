// 初めて開いたときの案内:最初のTOMOがひょこっと出てきて、吹き出しで順番に説明する
// opt.partner:相棒がもういるか / opt.go:相棒の画面を開く
window.tomoGuide = (opt) => {
  opt = opt || {};
  const lines = [
    'こんにちは！ぼくはTOMO。<br>きみが送ってくれたレシートから<br>生まれたんだ。',
    '財布の奥で消えるはずだった<br>レシートも、送ってもらうと<br>命をもらえるんだ。<br>1件ごとに、仲間が1匹ふえるよ。',
    '仲間の色は、使ったお金の種類。<br>色で、何に使ったか分かるんだ。',
    '仲間をタップすると、<br>何の支払いか教えてくれるよ。',
    '毎月、仲間は入れかわるよ。<br>今月はどんな色になるかな？',
  ];
  // 相棒がまだいない人には、最後に相棒を作ってもらう(2026-12-16)
  if (!opt.partner && opt.go) lines.push('さいごに、<br>きみだけの相棒をつくろう！');
  const css = document.createElement('style');
  css.textContent =
    '#tg{position:fixed;inset:0;z-index:40;background:rgba(19,78,74,.28);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:calc(32px + env(safe-area-inset-bottom));animation:tgIn .3s ease-out}' +
    '#tg .bub{position:relative;background:#fff;color:#134E4A;border-radius:20px;padding:18px 20px;margin:0 20px 18px;max-width:320px;font-size:16px;line-height:1.7;text-align:center;box-shadow:0 6px 20px rgba(19,78,74,.18);animation:tgBub .35s ease-out}' +
    '#tg .bub:after{content:"";position:absolute;left:50%;bottom:-10px;margin-left:-10px;border:10px solid transparent;border-bottom:0;border-top-color:#fff}' +
    '#tg .row{display:flex;gap:8px;justify-content:center;margin-top:14px}' +
    '#tg button{border:0;border-radius:999px;padding:11px 26px;font:700 15px inherit;cursor:pointer;transition:transform .12s,filter .12s}' +
    '#tg button:active{transform:scale(.94);filter:brightness(.92)}' +
    '#tg .next{background:#0ABAB5;color:#fff}#tg .skip{background:#E3EEED;color:#134E4A}' +
    '#tg .dots{margin-top:10px;font-size:10px;letter-spacing:4px;color:#B9D3D1}#tg .dots b{color:#0ABAB5}' +
    '#tg svg{width:84px;height:126px;animation:tgPop .6s cubic-bezier(.34,1.56,.64,1) both, tgFloat 2.6s ease-in-out .6s infinite}' +
    '@keyframes tgIn{from{opacity:0}to{opacity:1}}' +
    '@keyframes tgPop{0%{transform:translateY(140px) scale(.6)}100%{transform:none}}' +
    '@keyframes tgFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}' +
    '@keyframes tgBub{0%{transform:scale(.85);opacity:0}100%{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){#tg,#tg *{animation:none!important}}';
  document.head.appendChild(css);
  const g = document.createElement('div');
  g.id = 'tg';
  g.innerHTML = '<div class="bub"><div class="t"></div><div class="row"></div><div class="dots"></div></div>' +
    '<svg viewBox="52 34 76 114" aria-hidden="true"><path d="M60 40 H120 V132 L110 142 L100 132 L90 142 L80 132 L70 142 L60 132 Z" fill="#0ABAB5" stroke="#0ABAB5" stroke-width="6" stroke-linejoin="round"/>' +
    '<circle cx="78" cy="78" r="5" fill="#fff"/><circle cx="102" cy="78" r="5" fill="#fff"/><path d="M76 94 Q90 108 104 94" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>';
  document.body.appendChild(g);
  const bub = g.querySelector('.bub'), t = g.querySelector('.t'), row = g.querySelector('.row'), dots = g.querySelector('.dots');
  let i = 0;
  const btn = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
  const close = () => g.remove();
  const show = () => {
    t.innerHTML = lines[i];
    row.innerHTML = '';
    if (i < lines.length - 1) { row.append(btn('とばす', 'skip', close), btn('つぎへ', 'next', () => { i++; show(); })); }
    else if (!opt.partner && opt.go) row.append(btn('とばす', 'skip', close), btn('相棒をつくる', 'next', () => { close(); opt.go(); })); // 審査の人が「TOMOのいろ」に戻れなかったため、とばすも出す(2026-12-17)
    else row.append(btn('はじめる', 'next', close));
    dots.innerHTML = lines.map((_, k) => k === i ? '<b>●</b>' : '●').join('');
    bub.style.animation = 'none'; void bub.offsetWidth; bub.style.animation = '';
  };
  show();
};
