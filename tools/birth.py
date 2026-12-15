# 記録の返事に出す「レシートがTOMOに生まれ変わって、いろへ歩いていく」動く絵(項目の色ごと)
import cairocffi as cairo, math, colorsys, os
from PIL import Image
W,H=360,240; N=56; FLOOR=214
CATS=[('住宅',23,55,62),('水道・光熱費',199,55,62),('通信費',245,55,68),('保険',222,55,64),('税・社会保障',268,45,66),
 ('食費',46,75,58),('日用品',92,45,56),('衣服・美容',337,60,70),('健康・医療',115,40,58),('交通費',138,45,54),
 ('自動車',0,60,66),('趣味・娯楽',291,40,66),('交際費',314,50,68),('教養・教育',69,50,52),('その他',30,10,64)]
def hsl(h,s,l): return colorsys.hls_to_rgb(h/360,l/100,s/100)
def ease(t): t=min(max(t,0),1); return t*t*(3-2*t)
def seg(t,a,b): return min(max((t-a)/(b-a),0),1)
def body(c):
    c.move_to(60,40); c.line_to(120,40); c.line_to(120,132)
    for x,y in [(110,142),(100,132),(90,142),(80,132),(70,142),(60,132)]: c.line_to(x,y)
    c.close_path()
def figure(c,cx,by,col,m,sx=1,sy=1,rot=0,look=0,step=0):
    # m: 0=レシート 1=TOMO
    c.save(); c.translate(cx,by); c.rotate(rot); c.scale(sx,sy); c.translate(-90,-142)
    fill=tuple(1+(k-1)*m for k in col)
    body(c); c.set_source_rgb(*fill); c.set_line_width(6); c.set_line_join(cairo.LINE_JOIN_ROUND); c.fill_preserve()
    c.set_source_rgb(*[0.80+(k-0.80)*m for k in col]); c.set_line_width(6 if m>0.5 else 3); c.stroke()
    if m<1:  # レシートの文字の線
        c.set_source_rgba(0.72,0.76,0.76,1-m); c.set_line_width(4); c.set_line_cap(cairo.LINE_CAP_ROUND)
        for y,w in [(58,36),(72,28),(86,40),(100,22),(114,34)]: c.move_to(70,y); c.line_to(70+w,y); c.stroke()
    if m>0:
        a=seg(m,.4,1); c.set_source_rgba(1,1,1,a)
        for ex in (78,102): c.arc(ex+look,78,5,0,2*math.pi); c.fill()
        c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(76+look,94); c.curve_to(83+look,105,97+look,105,104+look,94); c.stroke()
    c.restore()
def star(c,x,y,r,a,col=(0.96,0.76,0.27)):
    if a<=0: return
    c.save(); c.translate(x,y); c.set_source_rgba(*col,a); c.move_to(0,-r)
    for k in range(1,8):
        ang=k*math.pi/4; rr=r if k%2==0 else r*.35; c.line_to(rr*math.sin(ang),-rr*math.cos(ang))
    c.close_path(); c.fill(); c.restore()
def shadow(c,x,k):
    k=max(k,.05); c.save(); c.set_source_rgba(0.07,0.31,0.29,0.12*k); c.translate(x,FLOOR+4); c.scale(40*k,7*k); c.arc(0,0,1,0,2*math.pi); c.fill(); c.restore()
def frame(t,col):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s)
    cx=120; by=FLOOR; sx=sy=1; rot=0; m=0; look=0; sh=1
    # 1) レシートがふわっと落ちてくる 0-.22
    f=seg(t,0,.22); by=FLOOR-170*(1-ease(f)); rot=.25*math.sin(f*math.pi*2)*(1-f); sh=ease(f)
    # 着地でつぶれる .22-.28
    q=math.sin(math.pi*seg(t,.22,.3)); sy=1-.12*q; sx=1+.08*q
    # 2) 光ってぷるぷる .3-.46
    g=seg(t,.3,.46)
    if 0<g<1: cx+=3*math.sin(g*40)*g
    # 光の輪
    glow=math.sin(math.pi*seg(t,.36,.56))
    if glow>0:
        for k in range(2):
            r=seg(t,.38+k*.06,.6+k*.06)
            if 0<r<1:
                c.set_source_rgba(*col,.7*(1-r)); c.set_line_width(6*(1-r)+1.5)
                c.arc(120,FLOOR-55,30+90*ease(r),0,2*math.pi); c.stroke()
    # 3) 色が付いてTOMOになる .44-.56
    m=ease(seg(t,.44,.56))
    # 4) うれしくてぴょこん .58-.7
    j=math.sin(math.pi*seg(t,.58,.7)); by-=48*j; sh*=1-.5*j
    # 5) 右へ歩いていく .72-.92
    w=seg(t,.72,.92); cx+=140*ease(w)
    if 0<w<1: by-=7*abs(math.sin(w*math.pi*5)); rot=.08*math.sin(w*math.pi*5)
    # 6) 振り返る .92-1
    look=-5*ease(seg(t,.92,.97))
    shadow(c,cx,sh)
    figure(c,cx,by,col,m,sx,sy,rot,look)
    for i,(x,y,r,d) in enumerate([(70,70,12,0),(176,58,10,.03),(160,118,8,.06),(84,128,7,.09)]):
        star(c,x,y,r,max(0,1-abs(t-.52-d)/.1))
    for i,(x,y,r) in enumerate([(150,72,8),(178,50,6)]):
        star(c,x+60,y,r,max(0,1-abs(t-.66-i*.03)/.07))
    return Image.frombuffer('RGBA',(W,H),bytes(s.get_data()),'raw','BGRa',0,1).copy()
os.makedirs('anim',exist_ok=True)
for i,(name,h,sat,l) in enumerate(CATS):
    col=hsl(h,sat,l); fr=[frame(k/(N-1),col) for k in range(N)]
    dur=[50]*N; dur[-1]=2500
    fr=[f.quantize(colors=128,method=Image.Quantize.FASTOCTREE) for f in fr]
    fr[0].save(f'anim/birth_{i+1:02d}.png',save_all=True,append_images=fr[1:],duration=dur,loop=1,disposal=1,blend=0)
