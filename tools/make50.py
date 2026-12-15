import cairocffi as cairo, math, os, random
from PIL import Image
W=H=240; TEAL=(10/255,186/255,181/255); N=30
def tomo(c, cx, by, sx=1, sy=1, rot=0, eyes='dot', mouth='smile', pivot_bottom=True):
    # by = bottom y of body; body 60x102 (incl. zigzag)
    c.save(); c.translate(cx, by); c.rotate(rot); c.scale(sx, sy); c.translate(-90, -142)
    c.move_to(60,40); c.line_to(120,40); c.line_to(120,132)
    for x,y in [(110,142),(100,132),(90,142),(80,132),(70,142),(60,132)]: c.line_to(x,y)
    c.close_path(); c.set_source_rgb(*TEAL); c.set_line_width(6); c.set_line_join(cairo.LINE_JOIN_ROUND); c.fill_preserve(); c.stroke()
    c.set_source_rgb(1,1,1); c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for ex in (78,102):
        if eyes=='dot': c.arc(ex,78,5,0,2*math.pi); c.fill()
        elif eyes=='happy': c.move_to(ex-6,81); c.curve_to(ex-3,73,ex+3,73,ex+6,81); c.stroke()
        elif eyes=='closed': c.move_to(ex-6,78); c.line_to(ex+6,78); c.stroke()
    c.set_line_width(7)
    if mouth=='open': c.move_to(78,94); c.curve_to(80,112,100,112,102,94); c.close_path(); c.fill()
    elif mouth=='o': c.arc(90,100,6,0,2*math.pi); c.fill()
    else: c.move_to(76,94); c.curve_to(83,105,97,105,104,94); c.stroke()
    c.restore()
def shadow(c, k=1.0):
    k=max(k,.05)
    c.save(); c.set_source_rgba(0.07,0.31,0.29,0.12*k); c.translate(120,216); c.scale(40*k,7*k); c.arc(0,0,1,0,2*math.pi); c.fill(); c.restore()
B=212
S=lambda x: math.sin(x)
def bump(t,a,b): return S(math.pi*(t-a)/(b-a)) if a<=t<=b else 0
# ---- 動き(戻り値: dict)
def m_jump(t):
    sq=bump(t,0,.15)*.18+bump(t,.65,.8)*.15; y=-70*bump(t,.15,.65)
    return dict(y=y,sx=1+sq*.7,sy=1-sq,sh=1-.5*bump(t,.15,.65),mouth='open' if .2<t<.7 else 'smile',peak=.4)
def m_sway(t):
    return dict(rot=.16*S(2*math.pi*t),y=-6*abs(S(2*math.pi*t)),eyes='closed' if .49<t<.55 else 'dot',peak=.5)
def m_spin(t):
    p=min(t/.6,1); sx=math.cos(2*math.pi*(.5-.5*math.cos(math.pi*p)))
    return dict(sx=max(abs(sx),.06),y=-30*S(math.pi*p),mouth='open' if .6<t<.9 else 'smile',peak=.7)
def m_stretch(t):
    s=bump(t,.1,.7)
    return dict(sy=1+.22*s,sx=1-.1*s,eyes='happy' if s>.5 else 'dot',mouth='o' if s>.5 else 'smile',peak=.4)
def m_skip(t):
    x=-40+80*t if t<.5 else 40-80*(t-.5); y=-28*abs(S(4*math.pi*t))
    return dict(x=x,y=y,rot=.12*S(4*math.pi*t),sh=1-.3*abs(S(4*math.pi*t)),mouth='open',peak=.5)
def m_shake(t):
    a=bump(t,.1,.6)
    return dict(x=6*a*S(2*math.pi*t*12),sy=1-.05*a,eyes='closed' if a>.3 else 'dot',mouth='o' if a>.3 else 'smile',peak=.7)
def m_bow(t):
    a=bump(t,.1,.75)
    return dict(rot=.45*a,eyes='closed' if a>.4 else 'dot',peak=.85,mouth='smile')
def m_thud(t):
    y=-95*bump(t,.05,.45); sq=bump(t,.45,.7)*.3
    return dict(y=y,sx=1+sq*.8,sy=1-sq,sh=1-.6*bump(t,.05,.45),eyes='closed' if .45<t<.6 else 'happy' if t>.6 else 'dot',mouth='open',peak=.6)
def m_peek(t):
    up=min(t/.35,1); y=140*(1-(1-(1-up)**3)) if False else 140*(1-up)**2
    return dict(y=y,clip=True,eyes='dot' if t<.6 else 'happy',mouth='o' if t<.45 else 'open',sh=up,peak=.6)
def m_nod(t):
    return dict(y=8*abs(S(4*math.pi*t)),rot=-.08*abs(S(4*math.pi*t)),eyes='happy',mouth='smile',peak=.5)
MOTIONS=[('jump',m_jump),('sway',m_sway),('spin',m_spin),('stretch',m_stretch),('skip',m_skip),('shake',m_shake),('bow',m_bow),('thud',m_thud),('peek',m_peek),('nod',m_nod)]
# ---- 飾り
def star(c,x,y,r,col,a):
    if a<=0: return
    c.save(); c.translate(x,y); c.set_source_rgba(*col,a); c.move_to(0,-r)
    for k in range(1,8):
        ang=k*math.pi/4; rr=r if k%2==0 else r*.35; c.line_to(rr*math.sin(ang),-rr*math.cos(ang))
    c.close_path(); c.fill(); c.restore()
def heart(c,x,y,r,col,a):
    if a<=0: return
    c.save(); c.translate(x,y); c.scale(r/10,r/10); c.set_source_rgba(*col,a)
    c.move_to(0,6); c.curve_to(-14,-4,-6,-14,0,-6); c.curve_to(6,-14,14,-4,0,6); c.fill(); c.restore()
def note(c,x,y,r,col,a):
    if a<=0: return
    c.save(); c.translate(x,y); c.scale(r/10,r/10); c.set_source_rgba(*col,a)
    c.save(); c.translate(-4,8); c.scale(1.3,1); c.arc(0,0,4.5,0,2*math.pi); c.restore(); c.fill()
    c.set_line_width(2.4); c.move_to(1.5,8); c.line_to(1.5,-12); c.stroke(); c.move_to(1.5,-12); c.curve_to(8,-9,9,-4,6,0); c.stroke(); c.restore()
def petal(c,x,y,r,col,a,rot):
    if a<=0: return
    c.save(); c.translate(x,y); c.rotate(rot); c.scale(r,r*.55); c.set_source_rgba(*col,a); c.arc(0,0,1,0,2*math.pi); c.fill(); c.restore()
GOLD=(.96,.76,.27); PINK=(.96,.55,.66); TEALD=(.04,.6,.58)
def d_sparkle(c,t,pk):
    for i,(x,y,r) in enumerate([(46,64,13),(196,84,10),(186,36,8),(60,120,7)]):
        a=max(0,1-abs(t-pk-i*.04)/.22); star(c,x,y,r*(.6+.4*a),GOLD,a)
def d_hearts(c,t,pk):
    for i,(x0,ph) in enumerate([(50,0),(190,.33),(170,.66)]):
        p=(t+ph)%1; heart(c,x0+6*S(6*p),170-130*p,9+4*(1-p),PINK,min(1,p*4)*(1-p))
def d_notes(c,t,pk):
    for i,(x0,ph) in enumerate([(54,0),(192,.5),(36,.25)]):
        p=(t+ph)%1; note(c,x0+10*S(5*p),150-110*p,11,TEALD,min(1,p*4)*(1-p))
COLS=[(.96,.76,.27),(.96,.55,.66),(.36,.73,.9),(.55,.8,.45),(.72,.55,.9)]
rnd=random.Random(7); CONF=[(rnd.uniform(15,225),rnd.uniform(-40,0),rnd.uniform(60,140),rnd.choice(COLS),rnd.uniform(0,6),rnd.uniform(-2,2)) for _ in range(22)]
def d_confetti(c,t,pk):
    for x,y0,v,col,r0,sp in CONF:
        y=y0+v*t*2.2; 
        if y>230: continue
        c.save(); c.translate(x+8*S(6*t+r0),y); c.rotate(r0+sp*6*t); c.set_source_rgba(*col,1); c.rectangle(-4,-2.5,8,5); c.fill(); c.restore()
PET=[(rnd.uniform(10,230),rnd.uniform(0,1),rnd.uniform(.7,1.2)) for _ in range(9)]
def d_petals(c,t,pk):
    for x0,ph,sc in PET:
        p=(t+ph)%1; petal(c,x0+18*S(2*math.pi*p),-10+220*p,6*sc,(.98,.75,.82),min(1,p*5)*(1-p*.6),2*math.pi*p)
DECOS=[('sparkle',d_sparkle),('hearts',d_hearts),('notes',d_notes),('confetti',d_confetti),('petals',d_petals)]
def render(mf,df):
    out=[]
    for i in range(N):
        t=i/N; p=dict(x=0,y=0,sx=1,sy=1,rot=0,eyes='dot',mouth='smile',sh=1,clip=False,peak=.5); p.update(mf(t))
        s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s)
        if df in (d_petals,d_confetti): df(c,t,p['peak'])
        shadow(c,p['sh'])
        c.save()
        if p['clip']: c.rectangle(0,0,W,B+8); c.clip()
        tomo(c,120+p['x'],B+p['y'],p['sx'],p['sy'],p['rot'],p['eyes'],p['mouth'])
        c.restore()
        if df not in (d_petals,d_confetti): df(c,t,p['peak'])
        out.append(Image.frombuffer('RGBA',(W,H),bytes(s.get_data()),'raw','BGRa',0,1).copy())
    return out
os.makedirs('anim',exist_ok=True)
for mi,(mn,mf) in enumerate(MOTIONS):
    for di,(dn,df) in enumerate(DECOS):
        fr=render(mf,df); name=f'anim/{mn}_{dn}.png'
        fr[0].save(name,save_all=True,append_images=fr[1:],duration=50,loop=0,disposal=1,blend=0)
