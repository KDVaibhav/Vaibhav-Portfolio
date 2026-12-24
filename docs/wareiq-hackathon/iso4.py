from iso3 import *
import iso3, math
DARK='16324D'; MID='2E73A6'; WOOD='D9DEE3'; SKIN='F2D2C4'
class Ob:
    def __init__(o,s,key): o.s=s; o.key=key; o.n=0
    def _add(o,f): o.n+=1; add(o.s,o.key+o.n*1e-3,f)
    def box(o,gx,gy,sx,sy,h,col,z0): o._add(lambda:o.s._box(gx,gy,sx,sy,h,col,z0))
    def poly(o,pts,col,line=True,w=1.0):
        s=o.s
        def f():
            poly=[s.P(*p) for p in pts]
            s.d.polygon(poly,fill=hexc(col) if isinstance(col,str) else col)
            if line: s.d.line(poly+[poly[0]],fill=INKC,width=max(1,int(LW(s)*w)),joint='curve')
        o._add(f)
    def line(o,pts,col=INKC,w=0.03):
        s=o.s
        o._add(lambda:s.d.line([s.P(*p) for p in pts],fill=hexc(col) if isinstance(col,str) else col,width=max(1,int(w*s.u)),joint='curve'))
    def ball(o,gx,gy,z,r,col): o._add(lambda:o.s._ball(gx,gy,z,r,col))
    def cyl(o,cx,cy,r,h,col,z0): 
        s=o.s
        def f():
            x,y=s.P(cx,cy,z0); a=r*1.2247*s.u; b=r*0.7071*s.u; ht=h*s.u; w=LW(s)
            s.d.ellipse([x-a,y-b,x+a,y+b],fill=shade(col,0.8),outline=INKC,width=w)
            s.d.rectangle([x-a,y-ht,x+a,y],fill=shade(col,0.93)); s.d.pieslice([x-a,y-b,x+a,y+b],0,180,fill=shade(col,0.93),outline=INKC,width=w)
            s.d.rectangle([x-a*0.5,y-ht,x-a*0.1,y],fill=shade(col,1.05))
            s.d.line([(x-a,y-ht),(x-a,y)],fill=INKC,width=w); s.d.line([(x+a,y-ht),(x+a,y)],fill=INKC,width=w)
            s.d.ellipse([x-a,y-ht-b,x+a,y-ht+b],fill=shade(col,1.12),outline=INKC,width=w)
        o._add(f)
def Lf(gx,gy,sx,sy,z0): return lambda u,v:(gx+u,gy+sy+0.004,z0+v)
def Rf(gx,gy,sx,sy,z0): return lambda u,v:(gx+sx+0.004,gy+u,z0+v)
def Tf(gx,gy,z1): return lambda u,v:(gx+u,gy+v,z1+0.004)
def rect(F,u0,v0,u1,v1): return [F(u0,v0),F(u1,v0),F(u1,v1),F(u0,v1)]
def circ(F,cu,cv,r,n=14): return [F(cu+r*math.cos(2*math.pi*i/n),cv+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def D(gx,gy,sx,sy): return gx+gy+(sx+sy)/2
# ---------- objects
def shop(s,kb,gx,gy,z,W=2.4,Dp=1.8,H=1.5,awn=NAVY):
    o=Ob(s,kb+D(gx,gy,W,Dp)); o.box(gx,gy,W,Dp,H,BODY,z)
    o.box(gx-0.06,gy-0.06,W+0.12,Dp+0.12,0.16,PALE,z+H)
    L=Lf(gx,gy,W,Dp,z); R=Rf(gx,gy,W,Dp,z)
    o.poly(rect(L,W*0.62,0,W*0.9,1.05),PALE); o.line([L(W*0.76,0),L(W*0.76,1.05)]); o.poly(circ(L,W*0.66,0.5,0.04,6),DARK)
    o.poly(rect(L,0.25,0.35,W*0.5,1.0),PALE); o.line([L(0.25+(W*0.5-0.25)/2,0.35),L(0.25+(W*0.5-0.25)/2,1.0)]); o.line([L(0.25,0.675),L(W*0.5,0.675)])
    o.poly(rect(R,0.35,0.35,Dp-0.35,1.0),PALE)
    for k in range(5): o.line([R(0.35,0.35+k*0.13),R(Dp-0.35,0.35+k*0.13)],'8FA3B5',0.02)
    n=8
    for k in range(n):
        u0,u1=W*k/n,W*(k+1)/n; y0=gy+Dp
        o.poly([(gx+u0,y0,z+1.28),(gx+u1,y0,z+1.28),(gx+u1,y0+0.75,z+0.95),(gx+u0,y0+0.75,z+0.95)],awn if k%2==0 else 'FFFFFF')
    o.poly(rect(L,W*0.3,H+0.0,W*0.7,H+0.0)[:0] or [L(W*0.3,H),L(W*0.7,H),L(W*0.7,H+0.0),L(W*0.3,H+0.0)],NAVY,False)
def envelope(s,kb,gx,gy,z,W=2.6,Dp=1.7):
    o=Ob(s,kb+D(gx,gy,W,Dp)); o.box(gx,gy,W,Dp,0.26,'FFFFFF',z)
    T=Tf(gx,gy,z+0.26)
    o.line([T(0,0),T(W/2,Dp*0.58),T(W,0)],INKC,0.045); o.line([T(0,Dp),T(W*0.42,Dp*0.5)],INKC,0.03); o.line([T(W,Dp),T(W*0.58,Dp*0.5)],INKC,0.03)
    o.poly([T(W/2-0.18,Dp*0.58-0.18),T(W/2+0.18,Dp*0.58-0.18),T(W/2+0.18,Dp*0.58+0.18),T(W/2-0.18,Dp*0.58+0.18)],CY)
    o.poly(rect(T,W-0.7,Dp-0.6,W-0.2,Dp-0.15),NAVY)
def phone(s,kb,gx,gy,z,mode='msg'):
    sx,sy,h=1.15,0.2,2.2; o=Ob(s,kb+D(gx,gy,sx,sy)); o.box(gx,gy,sx,sy,h,'26323F',z)
    L=Lf(gx,gy,sx,sy,z); o.poly(rect(L,0.07,0.1,sx-0.07,h-0.1),'FFFFFF',False); o.poly(rect(L,0.4,h-0.09,0.75,h-0.06),'8FA3B5',False)
    if mode=='msg':
        o.poly(rect(L,0.07,h-0.5,sx-0.07,h-0.1),PALE,False)
        o.poly(rect(L,0.14,1.35,0.8,1.65),PALE); o.poly(rect(L,0.3,0.95,1.0,1.25),CY); o.poly(rect(L,0.14,0.55,0.7,0.85),PALE)
        o.poly(rect(L,0.14,0.18,sx-0.14,0.38),'EDF1F4')
    else:
        o.poly(circ(L,0.25,h-0.3,0.1),MID); o.poly(rect(L,0.42,h-0.34,0.9,h-0.26),'C9CFD6',False)
        o.poly(rect(L,0.1,0.95,sx-0.1,1.7),PALE); o.poly([L(0.1,0.95),L(0.45,1.35),L(0.65,1.15),L(0.85,1.45),L(sx-0.1,0.95)],MID,False); o.poly(circ(L,0.85,1.5,0.09,8),CY,False)
        o.poly(rect(L,0.1,0.65,0.8,0.75),'C9CFD6',False); o.poly(rect(L,0.1,0.45,0.6,0.55),'C9CFD6',False)
        o.poly([L(0.2,0.2),L(0.28,0.1),L(0.36,0.2),L(0.28,0.3)][:4],CY,False) if False else None
def browser(s,kb,gx,gy,z):
    sx,sy,h=2.7,0.2,1.9; o=Ob(s,kb+D(gx,gy,sx,sy)); o.box(gx,gy,sx,sy,h,'26323F',z)
    L=Lf(gx,gy,sx,sy,z); o.poly(rect(L,0.07,0.07,sx-0.07,h-0.07),'FFFFFF',False)
    o.poly(rect(L,0.07,h-0.38,sx-0.07,h-0.07),'E6EBEF',False)
    for i,c in enumerate([CY,MID,'8FA3B5']): o.poly(circ(L,0.25+i*0.2,h-0.225,0.06,8),c,False)
    o.poly(rect(L,1.0,h-0.3,sx-0.2,h-0.15),'FFFFFF')
    o.poly(rect(L,0.2,0.85,1.45,h-0.55),PALE); o.poly([L(0.2,0.85),L(0.7,1.25),L(0.95,1.05),L(1.2,1.4),L(1.45,0.85)],MID,False); o.poly(circ(L,1.15,1.42,0.09,8),CY,False)
    for k,w in enumerate([0.9,0.7,0.8]): o.poly(rect(L,1.65,1.3-k*0.22,1.65+w,1.4-k*0.22),'C9CFD6',False)
    o.poly(rect(L,1.65,0.55,2.3,0.78),CY)
    o.poly([L(1.95,1.0),L(1.95,0.35),L(2.12,0.5),L(2.3,0.5)],DARK)
def deskphone(s,kb,gx,gy,z):
    o=Ob(s,kb+D(gx,gy,1.9,1.4)); o.box(gx,gy,1.9,1.4,0.4,DARK,z)
    T=Tf(gx,gy,z+0.4)
    o.box(gx+0.08,gy+0.08,0.4,0.5,0.32,MID,z+0.4); o.box(gx+1.42,gy+0.08,0.4,0.5,0.32,MID,z+0.4)
    o.box(gx+0.08,gy+0.08,1.74,0.5,0.24,NAVY,z+0.72)
    o.poly(rect(T,1.2,0.75,1.75,1.05),CY)
    for r in range(3):
        for c in range(3): o.poly(rect(T,0.2+c*0.3,0.72+r*0.2,0.42+c*0.3,0.86+r*0.2),'C9CFD6',False)
def rack(s,kb,gx,gy,z,W=1.6,Dp=1.6,H=2.5):
    o=Ob(s,kb+D(gx,gy,W,Dp)); o.box(gx,gy,W,Dp,H,DARK,z)
    L=Lf(gx,gy,W,Dp,z); R=Rf(gx,gy,W,Dp,z)
    for k in range(5):
        v0=0.15+k*0.45; o.poly(rect(L,0.1,v0,W-0.1,v0+0.34),MID)
        o.line([L(0.3,v0+0.17),L(W-0.65,v0+0.17)],'DCEAF5',0.025); o.poly(circ(L,W-0.3,v0+0.17,0.05,6),CY,False); o.poly(circ(L,W-0.46,v0+0.17,0.05,6),CY,False)
    for k in range(8): o.line([R(0.2,0.2+k*0.28),R(Dp-0.2,0.2+k*0.28)],'4A7396',0.025)
def desk(s,kb,gx,gy,z):
    W,Dp=2.8,1.4
    # person behind the desk (drawn first)
    p=Ob(s,kb+gx+gy-0.2); px,py=gx+0.55,gy-0.45
    p.box(px-0.4,py-0.1,0.8,0.5,0.5,'C9CFD6',z)   # chair seat
    p.cyl(px,py+0.1,0.38,0.9,NAVY,z+0.5); p.ball(px,py+0.1,z+1.75,0.34,'2B2B33'); p.ball(px,py+0.18,z+1.7,0.33,SKIN)
    o=Ob(s,kb+D(gx,gy,W,Dp)); 
    for (lx,ly) in [(0.1,0.1),(W-0.22,0.1),(0.1,Dp-0.22),(W-0.22,Dp-0.22)]: o.box(gx+lx,gy+ly,0.12,0.12,0.78,'8FA3B5',z)
    o.box(gx,gy,W,Dp,0.14,WOOD,z+0.78)
    zt=z+0.92
    o.box(gx+1.1,gy+0.62,1.0,0.7,0.06,'8FA3B5',zt)
    o.box(gx+1.1,gy+0.5,1.0,0.07,0.75,'26323F',zt+0.02)
    L=Lf(gx+1.1,gy+0.5,1.0,0.07,zt+0.02); o.poly(rect(L,0.05,0.06,0.95,0.7),'FFFFFF',False)
    o.line([L(0.3,0.38),L(0.45,0.22),L(0.75,0.55)],CY,0.07); 
    o.box(gx+0.3,gy+0.7,0.5,0.4,0.05,'FFFFFF',zt)
def mailbox(s,kb,gx,gy,z):
    W,Dp,H=1.4,1.2,1.8; o=Ob(s,kb+D(gx,gy,W,Dp)); o.box(gx,gy,W,Dp,H,NAVY,z)
    o.poly([(gx,gy+Dp,z+H),(gx+W,gy+Dp,z+H),(gx+W,gy+0.3,z+H+0.35),(gx,gy+0.3,z+H+0.35)],'1E6AA0')
    L=Lf(gx,gy,W,Dp,z); o.poly(rect(L,0.2,1.25,W-0.2,1.42),'0B1E30'); o.poly(rect(L,0.2,0.15,W-0.2,0.95),'1E6AA0'); o.poly(circ(L,W-0.4,0.55,0.06,6),CY); o.poly(rect(L,0.3,0.7,0.8,0.82),'DCEAF5',False)
    o.box(gx+W,gy+0.1,0.06,0.06,1.0,INKC,z+0.7) if False else None
def truck(s,kb,gx,gy,z):
    W,Dp=3.0,1.4; o=Ob(s,kb+D(gx,gy,W+1.1,Dp)); o.box(gx,gy,W,Dp,1.6,'FFFFFF',z+0.35)
    o.box(gx+W,gy+0.05,1.0,Dp-0.1,1.1,NAVY,z+0.35)
    L=Lf(gx,gy,W,Dp,z); o.poly(rect(L,0.3,0.9,W-0.3,1.5),PALE,False); o.poly(rect(L,0.3,0.55,1.4,0.75),CY,False)
    Rr=Rf(gx+W,gy+0.05,1.0,Dp-0.1,z+0.35); o.poly(rect(Rr,0.2,0.4,Dp-0.3,0.95),PALE)
    for wx in (0.6,W-0.5,W+0.5):
        F=Lf(gx,gy,W,Dp,z) ; o.poly(circ(F,wx,0.35,0.33,14),'26323F'); o.poly(circ(F,wx,0.35,0.14,10),'C9CFD6',False)
def person_desk_hub(s,kb,gx,gy,z): desk(s,kb,gx,gy,z)
