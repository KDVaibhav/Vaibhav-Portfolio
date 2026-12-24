from iso5 import *
from PIL import Image, ImageDraw, ImageFont
def facetext(o,F,u0,v0,u1,v1,text,fg='FFFFFF',size=0.55,bold=True,align='c',px=120):
    s=o.s
    def f():
        w=int((u1-u0)*px); h=int((v1-v0)*px)
        im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
        ft=ImageFont.truetype(FB if bold else FR,int(size*px))
        d.text((w/2 if align=='c' else 4,h/2),text,font=ft,fill=hexc(fg)+(255,),anchor='mm' if align=='c' else 'lm')
        tl=s.P(*F(u0,v1)); tr=s.P(*F(u1,v1)); bl=s.P(*F(u0,v0))
        e1=((tr[0]-tl[0])/w,(tr[1]-tl[1])/w); e2=((bl[0]-tl[0])/h,(bl[1]-tl[1])/h)
        det=e1[0]*e2[1]-e1[1]*e2[0]
        xs=[tl[0],tr[0],bl[0],bl[0]+tr[0]-tl[0]]; ys=[tl[1],tr[1],bl[1],bl[1]+tr[1]-tl[1]]
        x0,y0,x1,y1=int(min(xs))-2,int(min(ys))-2,int(max(xs))+2,int(max(ys))+2
        # out (x,y) -> in (a,b): solve
        def inv(x,y):
            dx,dy=x-tl[0],y-tl[1]
            return ((dx*e2[1]-dy*e2[0])/det,(-dx*e1[1]+dy*e1[0])/det)
        a0,b0=inv(x0,y0); ax,bx=inv(x0+1,y0); ay,by=inv(x0,y0+1)
        data=(ax-a0,ay-a0,a0,bx-b0,by-b0,b0)
        out=im.transform((x1-x0,y1-y0),Image.AFFINE,data,resample=Image.BICUBIC)
        s.im.paste(out,(x0,y0),out)
    o._add(f)
def logo(o,F,cu,cv,r):
    o.poly(circ(F,cu,cv,r,24),CY)
    o.poly(circ(F,cu,cv,r*0.62,24),'FFFFFF',False)
    o.poly(circ(F,cu,cv,r*0.3,16),NAVY,False)
    o.poly([F(cu,cv),F(cu+r*0.95,cv+r*0.95),F(cu+r*0.5,cv+r*0.95)][:3],NAVY,False)
def hubbuilding(s,kb,gx,gy,z,W=4.6,Dp=2.8,H=2.4):
    o=Ob(s,kb+D(gx,gy,W,Dp)); o.box(gx,gy,W,Dp,H,'F4F6F8',z)
    o.box(gx-0.08,gy-0.08,W+0.16,Dp+0.16,0.18,PALE,z+H)
    o.box(gx+0.4,gy+0.4,1.2,1.0,0.35,'DCE2E8',z+H+0.18)   # roof unit
    o.box(gx+W-1.6,gy+0.5,0.9,0.9,0.2,'DCE2E8',z+H+0.18)
    L=Lf(gx,gy,W,Dp,z); R=Rf(gx,gy,W,Dp,z)
    o.poly(rect(L,0.25,H-0.75,W-0.25,H-0.12),NAVY)           # sign band
    logo(o,L,0.75,H-0.435,0.25)
    facetext(o,L,1.1,H-0.7,W-0.3,H-0.17,'AGENTIC GTM',size=min(0.36,(W-1.6)/7.5))
    o.poly(rect(L,0.3,0.15,1.6,1.3),PALE); o.line([L(0.95,0.15),L(0.95,1.3)]); o.line([L(0.3,0.72),L(1.6,0.72)])
    o.poly(rect(L,1.95,0.15,2.7,1.45),'26323F'); o.poly(rect(L,2.05,0.25,2.6,1.35),PALE)
    o.poly(rect(L,3.1,0.15,4.35,1.3),PALE); o.line([L(3.725,0.15),L(3.725,1.3)]); o.line([L(3.1,0.72),L(4.35,0.72)])
    o.poly(rect(R,0.35,0.35,Dp-0.35,1.7),PALE)
    for k in range(6): o.line([R(0.35,0.35+k*0.22),R(Dp-0.35,0.35+k*0.22)],'8FA3B5',0.02)
def monitor(s,kb,gx,gy,z):
    o=Ob(s,kb+D(gx,gy,2.9,0.9)); o.box(gx+0.9,gy,1.1,0.8,0.1,'DCE2E8',z); o.box(gx+1.3,gy+0.3,0.3,0.2,0.6,'AEB8C2',z+0.1)
    browser(s,kb,gx,gy+0.3,z+0.6)
def billboard(s,kb,gx,gy,z):
    W,h=3.2,1.9; o=Ob(s,kb+D(gx,gy,W,0.3))
    o.box(gx+0.4,gy+0.05,0.18,0.18,1.0,'AEB8C2',z); o.box(gx+W-0.58,gy+0.05,0.18,0.18,1.0,'AEB8C2',z)
    o.box(gx,gy,W,0.26,h,'26323F',z+1.0)
    L=Lf(gx,gy,W,0.26,z+1.0); o.poly(rect(L,0.09,0.09,W-0.09,h-0.09),'FFFFFF',False)
    o.poly(rect(L,0.2,0.75,1.7,h-0.2),PALE); o.poly([L(0.2,0.75),L(0.75,1.3),L(1.1,1.0),L(1.5,1.5),L(1.7,1.3),L(1.7,0.75)],MID,False); o.poly(circ(L,1.4,1.45,0.1,8),CY,False)
    o.poly(rect(L,1.9,1.25,2.9,1.4),NAVY,False); 
    for k in range(3): o.poly(rect(L,1.9,1.0-k*0.2,2.9-k*0.3,1.08-k*0.2),'C9CFD6',False)
    o.poly(circ(L,2.55,0.45,0.17,12),CY); o.poly(rect(L,0.2,0.2,1.2,0.35),'C9CFD6',False)
def mailbox2(s,kb,gx,gy,z):
    mailbox(s,kb,gx,gy,z)
    o=Ob(s,kb+D(gx,gy,1.4,1.2)+0.5); L=Lf(gx,gy,1.4,1.2,z)
    o.poly(rect(L,0.35,1.45,1.05,1.95),'FFFFFF'); o.line([L(0.35,1.95),L(0.7,1.7),L(1.05,1.95)])
    o.poly(rect(L,0.9,1.5,1.0,1.6),CY,False)
