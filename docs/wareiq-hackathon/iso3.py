from iso2 import *
import iso, math
NAVY='034D83'; CY='46C1D4'; INKC=(24,30,40); BODY='F4F6F8'; GREYB='C9CFD6'; PALE='DCEAF5'; PLATE='FFFFFF'
LW=lambda s:max(2,int(0.035*s.u))
def _box(s,gx,gy,sx,sy,h,col,z0):
    P=s.P; d=s.d; z1=z0+h; ol=INKC; w=LW(s)
    top=[P(gx,gy,z1),P(gx+sx,gy,z1),P(gx+sx,gy+sy,z1),P(gx,gy+sy,z1)]
    left=[P(gx,gy+sy,z1),P(gx+sx,gy+sy,z1),P(gx+sx,gy+sy,z0),P(gx,gy+sy,z0)]
    right=[P(gx+sx,gy,z1),P(gx+sx,gy+sy,z1),P(gx+sx,gy+sy,z0),P(gx+sx,gy,z0)]
    d.polygon(top,fill=shade(col,1.12)); d.polygon(left,fill=shade(col,0.93)); d.polygon(right,fill=shade(col,0.80))
    for poly in (top,left,right): d.line(poly+[poly[0]],fill=ol,width=w,joint='curve')
iso.Scene._box=_box
def B(s,key,gx,gy,sx,sy,h,col,z0): s.box(gx,gy,sx,sy,h,col,z0,key=key-gx-gy)
def A(s,key,fn): add(s,key,fn)
def dleft(s,gx,gy,sx,sy,z0,pts,col,key,line=None):
    def f():
        P=s.P; poly=[P(gx+u,gy+sy,z0+v) for u,v in pts]
        s.d.polygon(poly,fill=hexc(col) if isinstance(col,str) else col)
        if line: s.d.line(poly+[poly[0]],fill=line,width=LW(s))
    A(s,key,f)
def dtop(s,gx,gy,z,pts,col,key,line=None):
    def f():
        poly=[s.P(gx+u,gy+v,z) for u,v in pts]
        s.d.polygon(poly,fill=hexc(col)); 
        if line: s.d.line(poly+[poly[0]],fill=line,width=LW(s))
    A(s,key,f)
def cylo(s,cx,cy,r,h,col,z0,key):
    def f():
        x,y=s.P(cx,cy,z0); a=r*1.2247*s.u; b=r*0.7071*s.u; ht=h*s.u; w=LW(s)
        s.d.ellipse([x-a,y-b,x+a,y+b],fill=shade(col,0.8),outline=INKC,width=w)
        s.d.rectangle([x-a,y-ht,x+a,y],fill=shade(col,0.93))
        s.d.pieslice([x-a,y-b,x+a,y+b],0,180,fill=shade(col,0.93),outline=INKC,width=w)
        s.d.rectangle([x-a*0.5,y-ht,x-a*0.1,y],fill=shade(col,1.05))
        s.d.line([(x-a,y-ht),(x-a,y)],fill=INKC,width=w); s.d.line([(x+a,y-ht),(x+a,y)],fill=INKC,width=w)
        s.d.ellipse([x-a,y-ht-b,x+a,y-ht+b],fill=shade(col,1.12),outline=INKC,width=w)
    A(s,key,f)
def plat(s,gx,gy,sx,sy,h,rank,z0=0):
    kb=rank*100
    s.box(gx,gy,sx,sy,h,'E9EDF1',z0,key=kb-50)
    s.box(gx+0.18,gy+0.18,sx-0.36,sy-0.36,0.05,PLATE,z0+h,key=kb-49)
    return kb,z0+h+0.05
def store(s,kb,gx,gy,z,sc=1.0):
    sx,sy,h=1.7*sc,1.3*sc,1.0*sc
    B(s,kb+gx+gy,gx,gy,sx,sy,h,BODY,z)
    dleft(s,gx,gy,sx,sy,z,[(0.25*sc,0),(0.7*sc,0),(0.7*sc,0.6*sc),(0.25*sc,0.6*sc)],NAVY,kb+gx+gy+sx+sy+1)
    for k in range(4): B(s,kb+gx+gy+sx+sy+2,gx+k*sx/4,gy+sy,sx/4,0.3*sc,0.12,NAVY if k%2==0 else 'FFFFFF',z+h-0.25)
    dleft(s,gx,gy,sx,sy,z,[(1.0*sc,0.25*sc),(1.5*sc,0.25*sc),(1.5*sc,0.6*sc),(1.0*sc,0.6*sc)],PALE,kb+gx+gy+sx+sy+1,INKC)
def parcel(s,kb,gx,gy,z,sc=1.0):
    B(s,kb+gx+gy,gx,gy,1.2*sc,1.2*sc,0.9*sc,'E4D3B8',z); B(s,kb+gx+gy+2.5,gx+0.45*sc,gy,0.25*sc,1.2*sc,0.02,NAVY,z+0.9*sc)
def letter(s,kb,gx,gy,z,col='FFFFFF',sc=1.0):
    sx,sy=1.9*sc,1.3*sc
    B(s,kb+gx+gy,gx,gy,sx,sy,0.25,col,z)
    A(s,kb+gx+gy+sx+sy,lambda:(s.d.line([s.P(gx,gy,z+0.25),s.P(gx+sx/2,gy+sy*0.55,z+0.25),s.P(gx+sx,gy,z+0.25)],fill=INKC,width=LW(s)),s.d.line([s.P(gx,gy+sy,z+0.25),s.P(gx+sx*0.4,gy+sy*0.45,z+0.25)],fill=INKC,width=LW(s)),s.d.line([s.P(gx+sx,gy+sy,z+0.25),s.P(gx+sx*0.6,gy+sy*0.45,z+0.25)],fill=INKC,width=LW(s))))
def slab(s,kb,gx,gy,sx,h,z,col=BODY): B(s,kb+gx+gy,gx,gy,sx,0.16,h,col,z)
def phone(s,kb,gx,gy,z,post=False):
    sx,h=0.95,1.6; slab(s,kb,gx,gy,sx,h,z)
    k=kb+gx+gy+sx+1
    dleft(s,gx,gy,sx,0.16,z,[(0.08,0.15),(sx-0.08,0.15),(sx-0.08,h-0.15),(0.08,h-0.15)],NAVY,k)
    if post:
        dleft(s,gx,gy,sx,0.16,z,[(0.16,0.85),(sx-0.16,0.85),(sx-0.16,h-0.25),(0.16,h-0.25)],'FFFFFF',k+1)
        dleft(s,gx,gy,sx,0.16,z,[(0.16,0.3),(0.7,0.3),(0.7,0.6),(0.16,0.6)],CY,k+1)
    else:
        dleft(s,gx,gy,sx,0.16,z,[(0.14,0.9),(0.7,0.9),(0.7,1.2),(0.14,1.2)],'FFFFFF',k+1)
        dleft(s,gx,gy,sx,0.16,z,[(0.3,0.45),(0.82,0.45),(0.82,0.75),(0.3,0.75)],CY,k+1)
def browser(s,kb,gx,gy,z):
    sx,h=2.0,1.4; slab(s,kb,gx,gy,sx,h,z); k=kb+gx+gy+sx+1
    dleft(s,gx,gy,sx,0.16,z,[(0,h-0.28),(sx,h-0.28),(sx,h),(0,h)],NAVY,k)
    dleft(s,gx,gy,sx,0.16,z,[(0.9,0.35),(0.9,0.95),(1.08,0.82),(1.28,0.82)],CY,k+1,INKC)
def handset(s,kb,gx,gy,z):
    sx,h=1.3,1.5; slab(s,kb,gx,gy,sx,h,z); k=kb+gx+gy+sx+1
    def f():
        P=s.P; pts=[P(gx+sx/2+0.38*math.cos(math.radians(a)),gy+0.16,z+h/2+0.38*math.sin(math.radians(a))) for a in range(200,340,10)]
        pts=[P(gx+0.35+0.6*t/10,gy+0.16,z+0.35+0.8*math.sin(t/10*math.pi)) for t in range(0,11)]
        s.d.line(pts,fill=hexc(NAVY),width=int(0.22*s.u))
        s.d.ellipse([pts[0][0]-0.14*s.u,pts[0][1]-0.14*s.u,pts[0][0]+0.14*s.u,pts[0][1]+0.14*s.u],fill=hexc(CY))
        s.d.ellipse([pts[-1][0]-0.14*s.u,pts[-1][1]-0.14*s.u,pts[-1][0]+0.14*s.u,pts[-1][1]+0.14*s.u],fill=hexc(CY))
    A(s,k,f)
def shield(s,kb,gx,gy,z):
    sx,h=1.5,1.9; slab(s,kb,gx,gy,sx,h,z,'FFFFFF'); k=kb+gx+gy+sx+1
    dleft(s,gx,gy,sx,0.16,z,[(0.2,1.55),(0.75,1.75),(1.3,1.55),(1.3,0.95),(0.75,0.2),(0.2,0.95)],NAVY,k)
    dleft(s,gx,gy,sx,0.16,z,[(0.42,0.98),(0.55,0.85),(0.75,1.1),(1.05,1.4),(0.95,1.5),(0.75,1.3)],'FFFFFF',k+1)
def person(s,kb,gx,gy,z):
    cylo(s,gx,gy,0.38,1.0,NAVY,z,kb+gx+gy+5); A(s,kb+gx+gy+5.5,lambda:s._ball(gx,gy,z+1.4,0.36,'F2D2C4'))
def console(s,kb,gx,gy,z):
    B(s,kb+gx+gy,gx,gy,1.6,0.9,0.5,GREYB,z); slab(s,kb,gx+0.1,gy+0.1,1.4,0.9,z+0.5,NAVY)
def database(s,kb,gx,gy,z,r=0.8):
    for k in range(3): cylo(s,gx,gy,r,0.42,NAVY if k!=1 else '2E73A6',z+k*0.5,kb+gx+gy+k*0.1)
def tower(s,kb,gx,gy,z):
    B(s,kb+gx+gy,gx,gy,1.6,1.6,0.6,BODY,z); B(s,kb+gx+gy+0.1,gx+0.25,gy+0.25,1.1,1.1,0.6,PALE,z+0.6); B(s,kb+gx+gy+0.2,gx+0.5,gy+0.5,0.6,0.6,0.6,NAVY,z+1.2)
    A(s,kb+gx+gy+3,lambda:s._ball(gx+0.8,gy+0.8,z+2.1,0.2,CY))
def mailbox(s,kb,gx,gy,z):
    B(s,kb+gx+gy,gx,gy,1.5,1.0,0.9,NAVY,z); dleft(s,gx,gy,1.5,1.0,z,[(0.3,0.5),(1.2,0.5),(1.2,0.65),(0.3,0.65)],'FFFFFF',kb+gx+gy+3)
    B(s,kb+gx+gy+4,gx+1.3,gy+0.05,0.07,0.07,0.8,INKC,z+0.9); B(s,kb+gx+gy+4,gx+1.37,gy+0.05,0.4,0.05,0.25,CY,z+1.3)
def bridge(s,a,b,z=0.45,w=0.7):
    # flat slab between points (axis aligned)
    (x0,y0),(x1,y1)=a,b
    s.box(min(x0,x1),min(y0,y1),abs(x1-x0) or w,abs(y1-y0) or w,0.12,GREYB,z,key=-20)
def loop(s,A_,B_,col=CY,lift=2.6,key=9000,w=0.1):
    def f():
        p0=s.P(*A_); p1=s.P(*B_); cx=(p0[0]+p1[0])/2; cy=min(p0[1],p1[1])-lift*s.u
        pts=[]
        for i in range(31):
            t=i/30; x=(1-t)**2*p0[0]+2*(1-t)*t*cx+t*t*p1[0]; y=(1-t)**2*p0[1]+2*(1-t)*t*cy+t*t*p1[1]; pts.append((x,y))
        s.d.line(pts,fill=hexc(col),width=int(w*s.u),joint='curve')
        (x0,y0),(x1,y1)=pts[-3],pts[-1]; ang=math.atan2(y1-y0,x1-x0); L=0.5*s.u
        s.d.polygon([(x1+L*0.5*math.cos(ang),y1+L*0.5*math.sin(ang)),(x1+L*0.6*math.cos(ang+2.4),y1+L*0.6*math.sin(ang+2.4)),(x1+L*0.6*math.cos(ang-2.4),y1+L*0.6*math.sin(ang-2.4))],fill=hexc(col))
    add(s,key,f)
def tag(s,gx,gy,z,text,status,size=20,dy=0,dx=0):
    fill={'In demo':NAVY,'Next':CY,'Planned':'8FA3B5',None:'FFFFFF'}[status]
    fg='FFFFFF' if status else '14202B'
    s.chip(gx,gy,z,text,fill=fill,fg=fg,size=size,dy=dy,dx=dx)
def garrow(s,a,b,w=0.32,col=CY,z=0.02,key=-30):
    def f():
        (x0,y0),(x1,y1)=a,b; dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=-uy,ux; hl=0.7; hw=w*1.9
        bx,by=x1-ux*hl,y1-uy*hl
        pts=[(x0+nx*w/2,y0+ny*w/2),(bx+nx*w/2,by+ny*w/2),(bx+nx*hw,by+ny*hw),(x1,y1),(bx-nx*hw,by-ny*hw),(bx-nx*w/2,by-ny*w/2),(x0-nx*w/2,y0-ny*w/2)]
        s.d.polygon([s.P(x,y,z) for x,y in pts],fill=hexc(col))
    add(s,key,f)
def ring(s,cx,cy,z,r,col=CY,key=8000):
    def f():
        pts=[s.P(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a)),z) for a in range(30,340,6)]
        s.d.line(pts,fill=hexc(col),width=int(0.12*s.u),joint='curve')
        (x0,y0),(x1,y1)=pts[-3],pts[-1]; ang=math.atan2(y1-y0,x1-x0); L=0.55*s.u
        s.d.polygon([(x1+L*0.5*math.cos(ang),y1+L*0.5*math.sin(ang)),(x1+L*0.6*math.cos(ang+2.4),y1+L*0.6*math.sin(ang+2.4)),(x1+L*0.6*math.cos(ang-2.4),y1+L*0.6*math.sin(ang-2.4))],fill=hexc(col))
    add(s,key,f)
