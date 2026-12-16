# TOMO のリッチメニューの絵(2026-12-16:上の段の右を直す、下の段の左をグラフに入れ替え。2段×4つ。直すとグラフを入れ替え。絵をカードいっぱいに、文字は下に。2026-12-16に「直す」「紹介する」「使い方」を足した)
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

# rich menu: 2 rows x 4 buttons
gap=10; cols=4; rows=2; cw=(W-gap*(cols+1))/cols; ch=(H-gap*(rows+1))/rows
labels=['カメラで撮る','写真を選ぶ','声で送る','グラフ','直す','TOMOのいろ','紹介する','使い方']
blob=['FFE7C2','D7ECFF','FFD9E3','E4F5D2','CDEEE9','FFF1C9','FFE0EC','ECE4F8']
cells=[]; R=118
for i in range(8):
    j=[0,1,2,4,3,5,6,7][i]; x=gap+(j%cols)*(cw+gap); y=gap+(j//cols)*(ch+gap); cells.append((x,y))
    c.set_source_rgba(*INK,.07); rr(x,y+4,cw,ch,22); c.fill(); c.set_source_rgb(*hx(blob[i])); rr(x,y,cw,ch,22); c.fill()
def cxy(i): x,y=cells[i]; return x+cw/2, y+ch/2-22
K=.85*R/96
# アイコンは背景:カードの中に大きく描き、上から薄い膜をかけて文字を読みやすくする
def pre(i):
    x0,y0=cells[i]; c.save(); rr(x0,y0,cw,ch,22); c.clip()
    cx,cy=cxy(i); c.translate(cx,cy); c.scale(K,K); c.translate(-cx,-cy)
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
pre(5); cx,cy=cxy(5)
tomo(cx-46,cy+74,.72,hx('F08AA6'),'smile',look=3,rot=-.12); tomo(cx+46,cy+74,.72,hx('6AB2D6'),'smile',look=-3,rot=.12); tomo(cx,cy+88,.9,hx('F2C14E'),'open')
for x,y,r in [(cx-74,cy-58,9),(cx+72,cy-64,7),(cx+4,cy-82,6)]: star(x,y,r)
c.restore()

# 直す:TOMOと鉛筆
pre(4); cx,cy=cxy(4); tomo(cx-30,cy+82,1.0,TEAL,'smile',look=5)
c.save(); c.translate(cx+40,cy+4); c.rotate(.6)
c.set_source_rgb(*hx('F2C14E')); rr(-11,-48,22,78,3); c.fill()
c.set_source_rgb(*hx('F08AA6')); rr(-11,-60,22,16,5); c.fill()
c.set_source_rgb(*hx('F6DDB5')); c.move_to(-11,30); c.line_to(11,30); c.line_to(0,52); c.close_path(); c.fill()
c.set_source_rgb(*hx('35556A')); c.move_to(-4,44); c.line_to(4,44); c.line_to(0,52); c.close_path(); c.fill()
c.restore(); c.restore()
# 紹介する:TOMOが手を振り、となりに小さな友だちTOMOとハート
pre(6); cx,cy=cxy(6); tomo(cx-26,cy+82,1.0,TEAL,'open',look=4)
tomo(cx+52,cy+78,.62,hx('F2C14E'),'smile',look=-3,rot=.1)
c.save(); c.translate(cx+16,cy-56); c.set_source_rgb(*hx('F08AA6')); s2=1.3; c.scale(s2,s2)
c.move_to(0,6); c.curve_to(-14,-4,-10,-16,0,-9); c.curve_to(10,-16,14,-4,0,6); c.fill(); c.restore()
c.restore()
# 使い方:TOMOと紫の「?」
pre(7); cx,cy=cxy(7); tomo(cx-30,cy+82,1.0,TEAL,'smile',look=5)
c.set_source_rgb(*hx('8E6CC9')); c.arc(cx+46,cy-14,32,0,2*math.pi); c.fill()
c.set_source_rgb(1,1,1); c.select_font_face('Noto Sans CJK JP',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(44); e=c.text_extents('?'); c.move_to(cx+46-e[4]/2,cy+2); c.show_text('?')
c.restore()

for i in range(8):
    x,y=cells[i]
    c.save(); rr(x,y,cw,ch,22); c.clip()
    g2=cairo.LinearGradient(0,y+ch-70,0,y+ch); g2.add_color_stop_rgba(0,1,1,1,0); g2.add_color_stop_rgba(.45,1,1,1,.85); g2.add_color_stop_rgba(1,1,1,1,.95)
    c.set_source(g2); c.rectangle(x,y+ch-70,cw,70); c.fill(); c.restore()
    cx=x+cw/2; lab=labels[i]
    c.select_font_face('Noto Sans CJK JP',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(38 if len(lab)<5 else 34 if len(lab)<6 else 32)
    e=c.text_extents(lab); tx=cx-e[4]/2-e[0]; ty=y+ch-16
    c.move_to(tx,ty); c.text_path(lab); c.set_source_rgba(1,1,1,.95); c.set_line_width(8); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke_preserve(); c.set_source_rgb(*INK); c.fill()
import os, io
os.makedirs('anim', exist_ok=True)
from PIL import Image
buf=io.BytesIO(); s.write_to_png(buf); buf.seek(0)
im=Image.open(buf).convert('RGB').resize((W,H),Image.LANCZOS)
im.quantize(128,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save('anim/richmenu8e.png',optimize=True)
