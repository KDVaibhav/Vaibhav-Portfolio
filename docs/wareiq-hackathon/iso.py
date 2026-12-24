from PIL import Image, ImageDraw, ImageFont
import math
S=2
FB='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
FR='/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
def hexc(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))
def shade(c,f):
    c=hexc(c) if isinstance(c,str) else c
    return tuple(max(0,min(255,int(v*f if f<1 else v+(255-v)*(f-1)))) for v in c)
class Scene:
    def __init__(s,w,h,bg,ox,oy,u=60):
        s.w,s.h,s.u,s.ox,s.oy=w*S,h*S,u*S,ox*S,oy*S
        s.im=Image.new('RGB',(s.w,s.h),hexc(bg)); s.d=ImageDraw.Draw(s.im,'RGBA'); s.items=[]
    def P(s,x,y,z): return (s.ox+(x-y)*0.866*s.u, s.oy+(x+y)*0.5*s.u - z*s.u)
    def box(s,gx,gy,sx,sy,h,col,z0=0,key=None):
        s.items.append((gx+gy+sx+sy+z0*0.01+(key or 0),'box',(gx,gy,sx,sy,h,col,z0)))
    def _box(s,gx,gy,sx,sy,h,col,z0):
        P=s.P; d=s.d; z1=z0+h
        top=[P(gx,gy,z1),P(gx+sx,gy,z1),P(gx+sx,gy+sy,z1),P(gx,gy+sy,z1)]
        left=[P(gx,gy+sy,z1),P(gx+sx,gy+sy,z1),P(gx+sx,gy+sy,z0),P(gx,gy+sy,z0)]
        right=[P(gx+sx,gy,z1),P(gx+sx,gy+sy,z1),P(gx+sx,gy+sy,z0),P(gx+sx,gy,z0)]
        d.polygon(top,fill=shade(col,1.25)); d.polygon(left,fill=shade(col,0.88)); d.polygon(right,fill=shade(col,0.72))
    def ball(s,gx,gy,z,r,col):
        s.items.append((gx+gy+3+z*0.01,'ball',(gx,gy,z,r,col)))
    def _ball(s,gx,gy,z,r,col):
        x,y=s.P(gx,gy,z); r=r*s.u
        s.d.ellipse([x-r,y-r,x+r,y+r],fill=shade(col,0.85))
        s.d.ellipse([x-r*0.8,y-r*0.85,x+r*0.55,y+r*0.5],fill=shade(col,1.2))
    def render(s):
        for k,t,a in sorted(s.items,key=lambda i:i[0]):
            (s._box if t=='box' else s._ball)(*a)
        s.items=[]
    def chip(s,gx,gy,z,text,fill='FFFFFF',fg='251F21',size=15,dx=0,dy=0,bold=True):
        s.render()
        x,y=s.P(gx,gy,z); x+=dx*S; y+=dy*S
        f=ImageFont.truetype(FB if bold else FR,size*S)
        tw=s.d.textlength(text,font=f); pad=10*S; hh=size*S+14*S
        s.d.rounded_rectangle([x-tw/2-pad,y-hh/2,x+tw/2+pad,y+hh/2],radius=hh/2,fill=hexc(fill),outline=(220,214,208))
        s.d.text((x,y),text,font=f,fill=hexc(fg),anchor='mm')
    def save(s,path,pad=24):
        from PIL import ImageChops
        s.render(); im=s.im.resize((s.w//S,s.h//S),Image.LANCZOS)
        bg=Image.new('RGB',im.size,im.getpixel((0,0)))
        bb=ImageChops.difference(im,bg).getbbox()
        if bb: im=im.crop((max(0,bb[0]-pad),max(0,bb[1]-pad),min(im.width,bb[2]+pad),min(im.height,bb[3]+pad)))
        im.save(path); print(path,im.size)
INK='251F21'; TEAL='73A89A'; SAND='F4EFEC'; BEIGE='DDD5CE'; AMBER='E3A857'; CORAL='D9826B'; SLATE='8FA3B5'; PLINTH='E6DFD8'
def plinth(s,x0,y0,sx,sy,col=PLINTH):
    s.box(x0,y0,sx,sy,0.35,col,key=-100)
