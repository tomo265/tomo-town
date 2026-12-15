# TOMO のリッチメニューの絵(大きなボタン5つ+右上の小さな「?」)
import cairocffi as cairo, math
S=2; W,H=1200,405
TEAL=(10/255,186/255,181/255)
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
INK=hx('134E4A')
s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W*S,H*S); c=cairo.Context(s); c.scale(S,S)
g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,*hx('EAF8F6')); g.add_color_stop_rgb(1,*hx('D2EFEB')); c.set_source(g); c.paint()
def rr(x,y,w,h,r):
    c.new_sub_path(); c.arc(x+w-r,y+r,r,-math.pi/2,0); c.arc(x+w-r,y+h-r,r,0,math.pi/2); c.arc(x+r,y+h-r,r,math.pi/2,math.pi); c.arc(x+r,y+r,r,math.pi,1.5*math.pi); c.close_path()
def tomo(cx,by,sc,col,mouth='smile',look=0,rot=0):
    c.save(); c.translate(cx,by); c.rotate(rot); c.scale(sc,sc); c.translate(-90,-142)
    c.move_to(60,40); c.line_to(120,40); c.line_to(120,132)
    for x,y in [(110,142),(100,132),(90,142),(80,132),(70,142),(60,132)]: c.line_to(x,y)
    c.close_path(); c.set_source_rgb(*col); c.set_line_width(6); c.set_line_join(cairo.LINE_JOIN_ROUND); c.fill_preserve(); c.stroke()
    c.set_source_rgb(1,1,1)
    for ex in (78,102): c.arc(ex+look,78,5.5,0,2*math.pi); c.fill()
    c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND)
    if mouth=='open': c.move_to(78+look,94); c.curve_to(80+look,112,100+look,112,102+look,94); c.close_path(); c.fill()
    else: c.move_to(76+look,94); c.curve_to(83+look,105,97+look,105,104+look,94); c.stroke()
    c.restore()
def star(x,y,r,col='F5C24C'):
    c.save(); c.translate(x,y); c.set_source_rgb(*hx(col)); c.move_to(0,-r)
    for k in range(1,8):
        a=k*math.pi/4; q=r if k%2==0 else r*.35; c.line_to(q*math.sin(a),-q*math.cos(a))
    c.close_path(); c.fill(); c.restore()
# rich menu: 5 big buttons + small ? in the top-right corner
gap=12; n=5; cw=(W-gap*(n+1))/n; ch=H-gap*2
labels=['カメラで撮る','写真を選ぶ','声で送る','グラフ','TOMOのいろ']
blob=['FFE7C2','D7ECFF','FFD9E3','E4F5D2','FFF1C9']
cells=[]
for i in range(n):
    x=gap+i*(cw+gap); y=gap; cells.append((x,y))
    c.set_source_rgba(*INK,.07); rr(x,y+5,cw,ch,26); c.fill(); c.set_source_rgb(1,1,1); rr(x,y,cw,ch,26); c.fill()
    cx=x+cw/2; c.set_source_rgb(*hx(blob[i])); c.arc(cx,y+150,96,0,2*math.pi); c.fill()
    c.set_source_rgb(*INK); c.select_font_face('Noto Sans CJK JP',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); fs=34 if len(labels[i])<6 else 30; c.set_font_size(fs)
    e=c.text_extents(labels[i]); c.move_to(cx-e[4]/2,y+ch-34); c.show_text(labels[i])
def cxy(i): x,y=cells[i]; return x+cw/2, y+150
K=.85
def pre(i):
    cx,cy=cxy(i); c.save(); c.translate(cx,cy); c.scale(K,K); c.translate(-cx,-cy)
pre(0); cx,cy=cxy(0); tomo(cx-26,cy+82,1.0,TEAL,'open',look=4)
c.save(); c.translate(cx+42,cy+24); c.rotate(-.12); c.scale(.85,.85)
c.set_source_rgb(*hx('35556A')); rr(-38,-26,76,54,10); c.fill(); rr(-14,-36,28,14,4); c.fill()
c.set_source_rgb(1,1,1); c.arc(0,1,17,0,2*math.pi); c.fill(); c.set_source_rgb(*hx('7FD3F0')); c.arc(0,1,11,0,2*math.pi); c.fill(); c.restore(); c.restore()
pre(1); cx,cy=cxy(1)
for k,(dx,dy,r,col) in enumerate([(30,-30,.18,'F08AA6'),(40,-12,-.05,'8CC665'),(46,6,.1,'6AB2D6')]):
    c.save(); c.translate(cx+dx,cy+dy); c.rotate(r); c.set_source_rgb(1,1,1); rr(-40,-34,80,68,8); c.fill()
    c.set_source_rgb(*hx('C9DCDB')); c.set_line_width(2); rr(-40,-34,80,68,8); c.stroke()
    c.set_source_rgb(*hx(col)); rr(-32,-26,64,44,4); c.fill()
    c.set_source_rgb(*hx('FFFDF7')); c.move_to(-32,18); c.line_to(-10,-6); c.line_to(6,10); c.line_to(18,0); c.line_to(32,18); c.close_path(); c.fill(); c.restore()
tomo(cx-46,cy+82,1.0,TEAL,'smile',look=5); c.restore()
pre(2); cx,cy=cxy(2); tomo(cx-24,cy+82,1.05,TEAL,'open',look=3)
c.save(); c.translate(cx+46,cy+6); c.set_source_rgb(*hx('35556A')); rr(-12,-30,24,44,12); c.fill()
c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(0,14); c.line_to(0,30); c.stroke()
c.set_source_rgb(*hx('F08AA6'))
for r in (22,36): c.arc(0,-8,r,-0.7,0.7); c.stroke()
c.restore(); c.restore()
pre(3); cx,cy=cxy(3); c.save(); c.translate(cx+36,cy-6); c.set_line_width(22); a0=-math.pi/2
for p,col in [(.45,'F2C14E'),(.2,'8CC665'),(.18,'F08AA6'),(.17,'6AB2D6')]:
    c.set_source_rgb(*hx(col)); c.arc(0,0,40,a0,a0+p*2*math.pi-.04); c.stroke(); c.new_path(); a0+=p*2*math.pi
c.restore(); tomo(cx-42,cy+82,.98,TEAL,'smile',look=5); c.restore()
pre(4); cx,cy=cxy(4)
tomo(cx-46,cy+74,.72,hx('F08AA6'),'smile',look=3,rot=-.12); tomo(cx+46,cy+74,.72,hx('6AB2D6'),'smile',look=-3,rot=.12); tomo(cx,cy+88,.9,hx('F2C14E'),'open')
for x,y,r in [(cx-74,cy-58,9),(cx+72,cy-64,7),(cx+4,cy-82,6)]: star(x,y,r)
c.restore()
# the small help circle, top-right corner of the last button
hx0,hy0=W-gap-40,gap+40
c.set_source_rgb(*hx('8E6CC9')); c.arc(hx0,hy0,30,0,2*math.pi); c.fill()
c.set_source_rgb(1,1,1); c.select_font_face('Noto Sans CJK JP',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(38); e=c.text_extents('?'); c.move_to(hx0-e[4]/2,hy0+13); c.show_text('?')
import os, io
os.makedirs('anim', exist_ok=True)
from PIL import Image
buf=io.BytesIO(); s.write_to_png(buf); buf.seek(0)
im=Image.open(buf).convert('RGB').resize((W,H),Image.LANCZOS)
im.quantize(128,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save('anim/richmenu5q.png',optimize=True)
