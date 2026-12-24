from iso4 import *
from PIL import ImageFilter
import iso, math
INK2=(33,48,66)
SIDE='DDE4EB'; RIM='FFFFFF'; FLOOR='EEF3F7'
def rr(x0,y0,x1,y1,r,n=7):
    pts=[]
    for cx,cy,a0 in [(x1-r,y0+r,-90),(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180)]:
        for i in range(n+1):
            a=math.radians(a0+90*i/n); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return pts
def poly2(s,pts,z,col,line=True,w=1.0):
    P=[s.P(x,y,z) for x,y in pts]
    s.d.polygon(P,fill=hexc(col) if isinstance(col,str) else col)
    if line: s.d.line(P+[P[0]],fill=INK2,width=max(1,int(LW(s)*w)),joint='curve')
def plat2(s,gx,gy,sx,sy,h,rank,route=None,R=0.45):
    kb=rank*100
    if not hasattr(s,'shadows'): s.shadows=[]
    s.shadows.append((gx,gy,sx,sy))
    out=rr(gx,gy,gx+sx,gy+sy,R); inn=rr(gx+0.3,gy+0.3,gx+sx-0.3,gy+sy-0.3,R*0.6); dep=0.09
    def f():
        n=len(out)
        for i in range(n):
            a,b=out[i],out[(i+1)%n]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1; nx,ny=dy/L,-dx/L
            if nx+ny>0.01:
                q=[s.P(a[0],a[1],h),s.P(b[0],b[1],h),s.P(b[0],b[1],0),s.P(a[0],a[1],0)]
                sh=0.97-0.2*max(0,nx)/(abs(nx)+abs(ny)+1e-9)
                s.d.polygon(q,fill=shade(SIDE,sh)); s.d.line([q[0],q[3]],fill=INK2,width=max(1,int(LW(s)*0.6)))
        poly2(s,out,0,SIDE,False)
        P0=[s.P(x,y,0) for x,y in out]; P1=[s.P(x,y,h) for x,y in out]
        # silhouette outline of sides
        s.d.line(P0[:],fill=INK2,width=LW(s),joint='curve')
        poly2(s,out,h,RIM)
        m=len(inn)
        for i in range(m):
            a,b=inn[i],inn[(i+1)%m]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1; nx,ny=dy/L,-dx/L
            if nx+ny<-0.01:
                q=[s.P(a[0],a[1],h),s.P(b[0],b[1],h),s.P(b[0],b[1],h-dep),s.P(a[0],a[1],h-dep)]
                s.d.polygon(q,fill=shade(SIDE,0.85))
        poly2(s,inn,h-dep,FLOOR)
        for ent in (route or []):
            seg,colr,arrs=(ent,CY,[]) if isinstance(ent,list) else ent
            pts=[s.P(x,y,h-dep+0.004) for x,y in seg]
            s.d.line(pts,fill=hexc(colr),width=int(0.2*s.u),joint='curve')
            for p in (pts[0],pts[-1]):
                r=0.17*s.u; s.d.ellipse([p[0]-r,p[1]-r*0.6,p[0]+r,p[1]+r*0.6],fill=hexc(colr))
            for ax,ay,dx,dy in arrs:
                L=math.hypot(dx,dy); dx,dy=dx/L,dy/L; nx,ny=-dy,dx; q=0.5
                tri=[(ax+dx*q,ay+dy*q),(ax-dx*q*0.7+nx*q*0.8,ay-dy*q*0.7+ny*q*0.8),(ax-dx*q*0.7-nx*q*0.8,ay-dy*q*0.7-ny*q*0.8)]
                s.d.polygon([s.P(x,y,h-dep+0.01) for x,y in tri],fill=hexc(colr),outline=INK2)
    add(s,kb-50,f)
    return kb,h-dep+0.004
def shadows(s):
    if not getattr(s,'shadows',None): return
    lay=Image.new('RGBA',s.im.size,(0,0,0,0)); d=ImageDraw.Draw(lay)
    for gx,gy,sx,sy in s.shadows:
        for k in (0.0,):
            pts=[s.P(x+0.55,y+0.55,0) for x,y in rr(gx,gy,gx+sx,gy+sy,0.5)]
            d.polygon(pts,fill=(20,50,80,70))
    lay=lay.filter(ImageFilter.GaussianBlur(0.45*s.u))
    s.im.paste(Image.alpha_composite(s.im.convert('RGBA'),lay).convert('RGB'))
    s.d=ImageDraw.Draw(s.im,'RGBA')
_r0=iso.Scene.render
def _render(s):
    if not getattr(s,'_sh',False): s._sh=True; shadows(s)
    _r0(s)
iso.Scene.render=_render
_save=iso.Scene.save
def save2(s,path,pad=24):
    s.render() if False else None
    # draw shadows before items: items still queued
    _save(s,path,pad)
iso.Scene.save=save2
# ---------- objects (white/grey bodies, navy accents)
def rack2(s,kb,gx,gy,z,W=1.7,Dp=1.7,H=2.6):
    o=Ob(s,kb+D(gx,gy,W,Dp)); o.box(gx,gy,W,Dp,H,'F4F6F8',z)
    L=Lf(gx,gy,W,Dp,z); R=Rf(gx,gy,W,Dp,z)
    for k in range(5):
        v0=0.2+k*0.46; o.poly(rect(L,0.12,v0,W-0.12,v0+0.34),NAVY if k%2==0 else MID)
        o.poly(circ(L,W-0.3,v0+0.17,0.06,6),CY,False); o.line([L(0.28,v0+0.17),L(W-0.7,v0+0.17)],'DCEAF5',0.03)
    for k in range(7): o.line([R(0.25,0.25+k*0.33),R(Dp-0.25,0.25+k*0.33)],'AEB8C2',0.025)
def db2(s,kb,gx,gy,z,r=0.7):
    o=Ob(s,kb+gx+gy+r)
    for k in range(3): o.cyl(gx,gy,r,0.42,'F4F6F8' if k!=1 else PALE,z+k*0.5)
    for k in range(3): pass
def laptop(s,kb,gx,gy,z,W=1.5,tick=True):
    o=Ob(s,kb+D(gx,gy,W,1.2)); o.box(gx,gy+0.3,W,0.9,0.1,'DCE2E8',z)
    T=Tf(gx,gy+0.3,z+0.1)
    for r in range(3): o.poly(rect(T,0.1,0.15+r*0.22,W-0.1,0.25+r*0.22),'F4F6F8',False)
    o.box(gx,gy+0.25,W,0.07,1.05,'26323F',z+0.05)
    L=Lf(gx,gy+0.25,W,0.07,z+0.05); o.poly(rect(L,0.08,0.1,W-0.08,0.98),'FFFFFF',False)
    o.poly(circ(L,W/2,0.54,0.3,16),CY); o.line([L(W/2-0.15,0.52),L(W/2-0.04,0.4),L(W/2+0.16,0.68)],'FFFFFF',0.07)
def desk2(s,kb,gx,gy,z,W=2.7,Dp=1.3):
    o=Ob(s,kb+D(gx,gy,W,Dp))
    for (lx,ly) in [(0.1,0.1),(W-0.22,0.1),(0.1,Dp-0.22),(W-0.22,Dp-0.22)]: o.box(gx+lx,gy+ly,0.12,0.12,0.7,'AEB8C2',z)
    o.box(gx,gy,W,Dp,0.14,'FFFFFF',z+0.7)
    laptop(s,kb+0.5,gx+0.25,gy+0.05,z+0.84)
    o.box(gx+1.95,gy+0.55,0.5,0.45,0.28,NAVY,z+0.84)  # mug-ish tray/box
def phone2(s,kb,gx,gy,z,mode='msg',k=1.05):
    sx,sy,h=1.15*k,0.22,2.2*k; o=Ob(s,kb+D(gx,gy,sx,sy)); o.box(gx,gy,sx,sy,h,'DCE2E8' if mode=='call' else '26323F',z)
    L0=Lf(gx,gy,sx,sy,z); L=lambda u,v:L0(u*k,v*k)
    o.poly(rect(L0,0.07*k,0.1*k,sx-0.07*k,h-0.1*k),'FFFFFF',False); o.poly(rect(L,0.4,2.2-0.09,0.75,2.2-0.06),'8FA3B5',False)
    if mode=='msg':
        o.poly(rect(L,0.07,1.7,1.08,2.1),NAVY,False)
        o.poly(rect(L,0.14,1.3,0.8,1.6),PALE); o.poly(rect(L,0.32,0.9,1.0,1.2),CY); o.poly(rect(L,0.14,0.5,0.7,0.8),PALE); o.poly(rect(L,0.14,0.15,1.0,0.35),'EDF1F4')
    elif mode=='call':
        o.poly(rect(L,0.07,0.1,1.08,2.1),NAVY,False)
        o.poly(circ(L,0.575,1.0,0.4,18),CY)
        def f():
            s_=s; pts=[L(0.575+0.17*math.cos(math.radians(a)),0.97+0.17*math.sin(math.radians(a))) for a in range(130,320,12)]
            P=[s_.P(*p) for p in pts]; w=int(0.11*s_.u*k)
            s_.d.line(P,fill=hexc('FFFFFF'),width=w,joint='curve')
            for p in (P[0],P[-1]): r=w*0.65; s_.d.ellipse([p[0]-r,p[1]-r,p[0]+r,p[1]+r],fill=hexc('FFFFFF'))
            for rr_ in (0.3,0.44):
                Q=[s_.P(*L(0.575+rr_*math.cos(math.radians(a))*0.6+0.35,1.0+rr_*math.sin(math.radians(a)))) for a in range(-50,51,10)]
                s_.d.line(Q,fill=hexc(NAVY),width=int(0.04*s_.u*k),joint='curve')
        o._add(f)
        o.poly(rect(L,0.2,0.3,0.95,0.45),'C9CFD6',False)
    else:
        o.poly(rect(L,0.07,1.7,1.08,2.1),NAVY,False)
        o.poly(rect(L,0.1,0.75,1.05,1.55),PALE); o.poly([L(0.1,0.75),L(0.45,1.2),L(0.65,0.98),L(0.85,1.3),L(1.05,0.75)],MID,False); o.poly(circ(L,0.85,1.38,0.09,8),CY,False)
        o.poly(rect(L,0.1,0.5,0.8,0.62),'C9CFD6',False); o.poly(rect(L,0.1,0.28,0.6,0.4),'C9CFD6',False)
def browser2(s,kb,gx,gy,z,k=1.2):
    browser(s,kb,gx,gy,z) if k==1 else None
def envelope2(s,kb,gx,gy,z,W=3.0,Dp=2.0):
    envelope(s,kb,gx,gy,z,W,Dp)
    # letter peeking: a sheet raised above
