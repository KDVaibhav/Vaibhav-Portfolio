from iso import *
import math
def add(s,key,fn): s.items.append((key,'fn',fn))
_old=Scene.render
def render(s):
    for k,t,a in sorted(s.items,key=lambda i:i[0]):
        if t=='box': s._box(*a)
        elif t=='ball': s._ball(*a)
        else: a()
    s.items=[]
Scene.render=render
def cyl(s,cx,cy,r,h,col,z0=0.35,key=None):
    def f():
        x,y=s.P(cx,cy,z0); a=r*1.2247*s.u; b=r*0.7071*s.u; ht=h*s.u
        s.d.ellipse([x-a,y-b,x+a,y+b],fill=shade(col,0.72))
        s.d.rectangle([x-a,y-ht,x+a,y],fill=shade(col,0.85))
        s.d.rectangle([x-a*0.55,y-ht,x-a*0.05,y],fill=shade(col,0.98))
        s.d.pieslice([x-a,y-b,x+a,y+b],0,180,fill=shade(col,0.85))
        s.d.ellipse([x-a,y-ht-b,x+a,y-ht+b],fill=shade(col,1.25))
    add(s,(key if key is not None else cx+cy+r*2)+z0*0.01,f)
def decal_left(s,gx,gy,sx,sy,a0,a1,z0,z1,col):
    P=s.P; s.d.polygon([P(gx+a0,gy+sy,z1),P(gx+a1,gy+sy,z1),P(gx+a1,gy+sy,z0),P(gx+a0,gy+sy,z0)],fill=hexc(col) if isinstance(col,str) else col)
def decal_right(s,gx,gy,sx,sy,a0,a1,z0,z1,col):
    P=s.P; s.d.polygon([P(gx+sx,gy+a0,z1),P(gx+sx,gy+a1,z1),P(gx+sx,gy+a1,z0),P(gx+sx,gy+a0,z0)],fill=hexc(col) if isinstance(col,str) else col)
def shop(s,gx,gy,col=BEIGE,awn=TEAL,h=0.9,z0=0.35,sx=1.0,sy=0.8):
    key=gx+gy+sx+sy
    s.box(gx,gy,sx,sy,h,col,z0)
    add(s,key+0.5+z0*0.01,lambda: [decal_left(s,gx,gy,sx,sy,sx*0.35,sx*0.65,z0,z0+h*0.55,shade(col,0.5)),decal_right(s,gx,gy,sx,sy,sy*0.2,sy*0.6,z0+h*0.25,z0+h*0.6,shade('FFFFFF',0.95))])
    for k in range(4):
        s.box(gx+k*sx/4,gy+sy,sx/4,0.28,0.12,awn if k%2==0 else 'FFFFFF',z0+h-0.2,key=0.7)
def envelope(s,gx,gy,col=AMBER,z0=0.35,sx=1.7,sy=1.2,h=0.3):
    s.box(gx,gy,sx,sy,h,col,z0)
    def f():
        P=s.P; z=z0+h
        A,B,C,D=(gx,gy),(gx+sx,gy),(gx+sx,gy+sy),(gx,gy+sy)
        m=(gx+sx/2,gy+sy*0.58)
        s.d.polygon([P(*A,z),P(*B,z),P(*m,z)],fill=shade(col,1.05),outline=shade(col,0.6))
        s.d.line([P(*C,z),P(*m,z),P(*D,z)],fill=shade(col,0.6),width=2*S)
    add(s,gx+gy+sx+sy+0.5,f)
def person(s,cx,cy,col=SLATE,z0=0.35):
    cyl(s,cx,cy,0.3,0.75,col,z0); s.ball(cx,cy,z0+1.05,0.26,'F4C6B8')
def boom(s,gx,gy,z0=0.35,up=0.0):
    s.box(gx,gy,0.45,0.45,1.0,'8A8A8A',z0)
    for k in range(5): s.box(gx+0.12,gy+0.5+k*0.42,0.2,0.42,0.16,CORAL if k%2==0 else 'FFFFFF',z0+0.85)
def magnifier(s,gx,gy,z,col=INK):
    def f():
        x,y=s.P(gx,gy,z); r=0.5*s.u
        s.d.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,255,170),outline=hexc(col),width=int(0.1*s.u))
        s.d.line([(x+r*0.7,y+r*0.7),(x+r*1.7,y+r*1.7)],fill=hexc(col),width=int(0.16*s.u))
    add(s,gx+gy+100,f)
def arcarrow(s,cx,cy,z,r,col=CORAL,start=40,end=330):
    def f():
        pts=[s.P(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a)),z) for a in range(start,end,6)]
        s.d.line(pts,fill=hexc(col),width=int(0.16*s.u),joint='curve')
        (x0,y0),(x1,y1)=pts[-2],pts[-1]
        ang=math.atan2(y1-y0,x1-x0); L=0.45*s.u
        s.d.polygon([(x1+L*math.cos(ang),y1+L*math.sin(ang)),(x1+L*0.6*math.cos(ang+2.2),y1+L*0.6*math.sin(ang+2.2)),(x1+L*0.6*math.cos(ang-2.2),y1+L*0.6*math.sin(ang-2.2))],fill=hexc(col))
    add(s,cx+cy+3,f)
def database(s,cx,cy,col=TEAL,z0=0.35,r=0.7):
    for k in range(3): cyl(s,cx,cy,r,0.4,col,z0+k*0.5,key=cx+cy+k*0.01)
def bars(s,x,y,col=SLATE,z0=0.35,star=True):
    for k,h in enumerate([0.7,1.3,0.95]): s.box(x+k*0.55,y,0.45,0.9,h,col if k!=1 else shade(col,1.1),z0)
    if star: s.ball(x+0.77,y+0.45,z0+1.3+0.3,0.2,AMBER)
def tick(s,gx,gy,z,col='5BA37A'):
    def f():
        P=s.P; pts=[P(gx,gy+0.2,z),P(gx+0.25,gy+0.45,z),P(gx+0.7,gy-0.1,z)]
        s.d.line(pts,fill=hexc(col),width=int(0.14*s.u))
    add(s,gx+gy+100,f)
def flag(s,x,y,z,col=CORAL):
    s.box(x,y,0.08,0.08,1.0,INK,z); s.box(x+0.08,y,0.6,0.06,0.4,col,z+0.6)
