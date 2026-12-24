from iso6 import *
def laptop2(s,kb,gx,gy,z,mode='tick',W=1.5):
    o=Ob(s,kb+D(gx,gy,W,1.2)); o.box(gx,gy+0.3,W,0.9,0.1,'DCE2E8',z)
    T=Tf(gx,gy+0.3,z+0.1)
    for r in range(3): o.poly(rect(T,0.1,0.15+r*0.22,W-0.1,0.25+r*0.22),'F4F6F8',False)
    o.box(gx,gy+0.25,W,0.07,1.05,'26323F',z+0.05)
    L=Lf(gx,gy+0.25,W,0.07,z+0.05); o.poly(rect(L,0.08,0.1,W-0.08,0.98),'FFFFFF',False)
    if mode=='tick':
        o.poly(circ(L,W/2,0.54,0.3,16),CY); o.line([L(W/2-0.15,0.52),L(W/2-0.04,0.4),L(W/2+0.16,0.68)],'FFFFFF',0.07)
    elif mode=='lines':
        o.poly(rect(L,0.15,0.8,W-0.15,0.92),NAVY,False)
        for k in range(4): o.poly(rect(L,0.18,0.62-k*0.13,W-0.18-(0.25 if k==3 else 0),0.68-k*0.13),'C9CFD6',False)
        o.poly(rect(L,W-0.55,0.14,W-0.15,0.24),CY,False)
    elif mode=='list':
        for k in range(4):
            o.poly(circ(L,0.25,0.8-k*0.2,0.045,6),CY,False); o.poly(rect(L,0.38,0.77-k*0.2,W-0.2,0.83-k*0.2),'C9CFD6' if k else NAVY,False)
    elif mode=='chart':
        for k,h in enumerate([0.25,0.4,0.33,0.6]): o.poly(rect(L,0.2+k*0.28,0.15,0.4+k*0.28,0.15+h),NAVY if k==3 else CY,False)
def desk3(s,kb,gx,gy,z,mode='tick',letters=0,W=2.7,Dp=1.3,mug=True):
    o=Ob(s,kb+D(gx,gy,W,Dp))
    for (lx,ly) in [(0.1,0.1),(W-0.22,0.1),(0.1,Dp-0.22),(W-0.22,Dp-0.22)]: o.box(gx+lx,gy+ly,0.12,0.12,0.7,'AEB8C2',z)
    o.box(gx,gy,W,Dp,0.14,'FFFFFF',z+0.7)
    laptop2(s,kb+0.5,gx+0.25,gy+0.05,z+0.84,mode)
    if letters:
        o2=Ob(s,kb+D(gx,gy,W,Dp)+0.6)
        o2.box(gx+1.95,gy+0.45,0.6,0.45,0.03*letters,'FFFFFF',z+0.84)
        T=Tf(gx+1.95,gy+0.45,z+0.84+0.03*letters); o2.line([T(0,0),T(0.3,0.22),T(0.6,0)],INKC,0.025); o2.poly(rect(T,0.4,0.3,0.55,0.4),CY,False)
    elif mug: o.box(gx+2.0,gy+0.55,0.28,0.28,0.3,NAVY,z+0.84)
def shop2(s,kb,gx,gy,z,W=2.9,Dp=2.1,H=1.9,band='YOUR STORE'):
    shop(s,kb,gx,gy,z,W,Dp,H)
    o=Ob(s,kb+D(gx,gy,W,Dp)+0.5); R=Rf(gx,gy,W,Dp,z)
    o.poly(rect(R,0.3,H-0.45,Dp-0.3,H-0.12),NAVY)
    facetext(o,lambda u,v:R(Dp-u,v),0.3,H-0.45,Dp-0.3,H-0.12,band,size=0.18)
def stack_db(s,kb,gx,gy,z,r=0.75): db2(s,kb,gx,gy,z,r)
def clipboard(s,kb,gx,gy,z):
    o=Ob(s,kb+gx+gy+1); W,h=1.5,2.0
    o.box(gx+0.1,gy,0.1,0.1,0.8,'AEB8C2',z); o.box(gx+W-0.2,gy,0.1,0.1,0.8,'AEB8C2',z)
    o.box(gx,gy,W,0.12,h,'DCE2E8',z+0.8)
    L=Lf(gx,gy,W,0.12,z+0.8); o.poly(rect(L,0.12,0.12,W-0.12,h-0.12),'FFFFFF',False); o.poly(rect(L,0.45,h-0.12,W-0.45,h+0.04),NAVY)
    for k in range(4):
        o.poly(rect(L,0.2,1.25-k*0.32,0.38,1.43-k*0.32),CY if k<3 else 'C9CFD6'); o.poly(rect(L,0.5,1.3-k*0.32,W-0.2,1.38-k*0.32),'C9CFD6',False)
def chartboard(s,kb,gx,gy,z):
    o=Ob(s,kb+gx+gy+1); W,h=2.4,1.7
    o.box(gx+0.3,gy,0.12,0.12,0.9,'AEB8C2',z); o.box(gx+W-0.42,gy,0.12,0.12,0.9,'AEB8C2',z)
    o.box(gx,gy,W,0.2,h,'26323F',z+0.9)
    L=Lf(gx,gy,W,0.2,z+0.9); o.poly(rect(L,0.09,0.09,W-0.09,h-0.09),'FFFFFF',False)
    for k,hh in enumerate([0.4,0.65,0.55,0.95,1.2]): o.poly(rect(L,0.25+k*0.4,0.2,0.55+k*0.4,0.2+hh),NAVY if k==4 else CY)
    o.line([L(0.2,0.15),L(W-0.2,0.15)],'8FA3B5',0.03)
def parcels(s,kb,gx,gy,z,n=3):
    for i in range(n):
        o=Ob(s,kb+D(gx+i*1.1,gy,0.9,0.9)); o.box(gx+i*1.1,gy,0.9,0.9,0.7+0.1*(i%2),'E4D3B8',z)
        o.box(gx+i*1.1+0.35,gy,0.2,0.9,0.02,NAVY,z+0.7+0.1*(i%2))
def smallshop(s,kb,gx,gy,z,navy=False):
    shop(s,kb,gx,gy,z,1.5,1.2,1.0)
def consolemon(s,kb,gx,gy,z):
    W,h=4.6,3.0; o=Ob(s,kb+D(gx,gy,W,0.3))
    o.box(gx+1.8,gy,1.0,0.8,0.12,'DCE2E8',z); o.box(gx+2.15,gy+0.25,0.3,0.25,0.7,'AEB8C2',z+0.12)
    zz=z+0.82
    o.box(gx,gy,W,0.26,h,'26323F',zz)
    L=Lf(gx,gy,W,0.26,zz); o.poly(rect(L,0.1,0.1,W-0.1,h-0.1),'FFFFFF',False)
    o.poly(rect(L,0.1,h-0.5,W-0.1,h-0.1),NAVY,False); logo(o,L,0.42,h-0.3,0.14)
    facetext(o,L,0.65,h-0.5,2.4,h-0.1,'Review queue',size=0.2,align='l')
    o.poly(rect(L,0.1,0.1,1.6,h-0.5),'EDF1F4',False)
    for k in range(5):
        yy=h-0.85-k*0.45; o.poly(rect(L,0.2,yy-0.3,1.5,yy+0.05),'FFFFFF' if k else PALE)
        o.poly(circ(L,0.38,yy-0.12,0.07,8),CY if k<3 else '8FA3B5',False); o.poly(rect(L,0.55,yy-0.16,1.3,yy-0.08),'C9CFD6',False)
    o.poly(rect(L,1.8,h-1.2,W-0.25,h-0.7),'FFFFFF'); o.poly(rect(L,1.95,h-0.95,W-0.5,h-0.88),NAVY,False); o.poly(rect(L,1.95,h-1.1,W-1.0,h-1.04),'C9CFD6',False)
    for k in range(3): o.poly(rect(L,1.8,h-1.5-k*0.2-0.0,W-0.25-(0.5 if k==2 else 0.0),h-1.42-k*0.2),'C9CFD6',False)
    o.poly(rect(L,1.8,0.25,2.6,0.6),'DCEAF5'); facetext(o,L,1.8,0.25,2.6,0.6,'Source facts',fg=NAVY,size=0.14)
    o.poly(rect(L,W-2.0,0.25,W-1.05,0.6),CY); facetext(o,L,W-2.0,0.25,W-1.05,0.6,'Approve',size=0.17)
    o.poly(rect(L,W-0.95,0.25,W-0.25,0.6),'DCE2E8'); facetext(o,L,W-0.95,0.25,W-0.25,0.6,'Reject',fg='181E28',size=0.17)
def cabinet(s,kb,gx,gy,z,W=1.6,Dp=1.2,H=2.1):
    o=Ob(s,kb+D(gx,gy,W,Dp)); o.box(gx,gy,W,Dp,H,'F4F6F8',z)
    L=Lf(gx,gy,W,Dp,z)
    for k in range(3):
        v0=0.12+k*0.64; o.poly(rect(L,0.1,v0,W-0.1,v0+0.56),'FFFFFF'); o.poly(rect(L,W/2-0.25,v0+0.4,W/2+0.25,v0+0.47),NAVY,False)
        o.poly(rect(L,W/2-0.3,v0+0.12,W/2+0.3,v0+0.3),PALE,False)
    o.poly(circ(L,W-0.28,H-0.2,0.0,3),NAVY,False) if False else None
def gatebooth(s,kb,gx,gy,z):
    o=Ob(s,kb+D(gx,gy,1.2,1.2)); o.box(gx,gy,1.2,1.2,1.5,'F4F6F8',z); o.box(gx-0.08,gy-0.08,1.36,1.36,0.14,NAVY,z+1.5)
    L=Lf(gx,gy,1.2,1.2,z); o.poly(rect(L,0.2,0.7,1.0,1.2),PALE); o.poly(rect(L,0.45,0.1,0.75,0.55),'26323F')
    # boom barrier along +x side
    o2=Ob(s,kb+D(gx,gy,1.2,1.2)+0.4)
    for k in range(4): o2.box(gx+1.2+k*0.42,gy+0.5,0.42,0.2,0.16,NAVY if k%2==0 else 'FFFFFF',z+0.9)
    o2.box(gx+2.9,gy+0.45,0.1,0.3,0.9,'AEB8C2',z)
def belt(s,kb,gx,gy,z,L=3.4):
    o=Ob(s,kb+D(gx,gy,L,1.2)); o.box(gx,gy,L,1.2,0.35,'26323F',z); o.box(gx+0.1,gy+0.1,L-0.2,1.0,0.06,'AEB8C2',z+0.35)
    T=Tf(gx,gy,z+0.41)
    for k in range(10): o.line([T(0.3+k*0.3,0.15),T(0.3+k*0.3,1.05)],'7B8794',0.025)
    for i,(x,w) in enumerate([(0.2,0.8),(1.3,0.7),(2.4,0.8)]):
        o2=Ob(s,kb+D(gx,gy,L,1.2)+0.3+i*0.01); o2.box(gx+x,gy+0.25,w,0.7,0.6,'E4D3B8',z+0.41); o2.box(gx+x+w/2-0.08,gy+0.25,0.16,0.7,0.02,NAVY,z+1.01)
def radarboard(s,kb,gx,gy,z,W=2.8,h=2.0):
    o=Ob(s,kb+D(gx,gy,W,0.3))
    o.box(gx+0.35,gy+0.05,0.16,0.16,1.0,'AEB8C2',z); o.box(gx+W-0.51,gy+0.05,0.16,0.16,1.0,'AEB8C2',z)
    o.box(gx,gy,W,0.26,h,'26323F',z+1.0)
    L=Lf(gx,gy,W,0.26,z+1.0); o.poly(rect(L,0.09,0.09,W-0.09,h-0.09),NAVY,False)
    cx,cy=W/2,h/2
    for r in (0.78,0.52,0.26): o.poly(circ(L,cx,cy,r,28),'0B3A5E' if r!=0.52 else '0E4A78',False,0.6)
    o.poly([L(cx,cy),L(cx+0.78*math.cos(math.radians(10)),cy+0.78*math.sin(math.radians(10))),L(cx+0.78*math.cos(math.radians(55)),cy+0.78*math.sin(math.radians(55)))],CY,False)
    for (bx,by) in [(0.5,0.3),(-0.35,-0.25),(0.15,-0.5)]: o.poly(circ(L,cx+bx,cy+by,0.07,8),'FFFFFF',False)
    o.line([L(cx,cy),L(cx+0.78,cy+0.28)],CY,0.04)
    o.poly(rect(L,0.2,0.15,0.9,0.28),'1E6AA0',False); o.poly(rect(L,W-0.9,0.15,W-0.2,0.28),'1E6AA0',False)
def attribboard(s,kb,gx,gy,z,W=3.0,h=2.1):
    o=Ob(s,kb+D(gx,gy,W,0.3))
    o.box(gx+0.4,gy+0.05,0.16,0.16,0.9,'AEB8C2',z); o.box(gx+W-0.56,gy+0.05,0.16,0.16,0.9,'AEB8C2',z)
    o.box(gx,gy,W,0.26,h,'26323F',z+0.9)
    L=Lf(gx,gy,W,0.26,z+0.9); o.poly(rect(L,0.09,0.09,W-0.09,h-0.09),'FFFFFF',False)
    o.poly(rect(L,0.09,h-0.5,W-0.09,h-0.09),NAVY,False); facetext(o,L,0.2,h-0.5,W-0.2,h-0.09,'UTM TAGS',size=0.2,align='l')
    for k,(nm,wd) in enumerate([('email',1.5),('social',1.2),('sms',0.8)]):
        y=h-0.95-k*0.42
        o.poly(rect(L,0.2,y-0.17,0.95,y+0.13),PALE,False); facetext(o,L,0.2,y-0.17,0.95,y+0.13,nm,fg=NAVY,size=0.15)
        o.poly(rect(L,1.05,y-0.12,1.05+wd,y+0.08),CY if k<2 else '8FA3B5',False)
    o.poly(rect(L,0.2,0.15,W-0.2,0.35),'EDF1F4',False); facetext(o,L,0.2,0.15,W-0.2,0.35,'source / medium / campaign',fg='5A5A5A',size=0.12,bold=False)
