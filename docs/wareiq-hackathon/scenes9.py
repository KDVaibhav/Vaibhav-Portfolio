from iso5 import *
# ---- scene 2: the loop
s=Scene(2000,1500,'FFFFFF',1000,160,46)
c=4.0; P=c+0.1
pos={'top':(1,0),'tr':(2,0),'right':(2,1),'br':(2,2),'bottom':(1,2),'bl':(0,2),'left':(0,1),'tl':(0,0)}
ring=['top','tr','right','br','bottom','bl','left','tl']
org=lambda k:(pos[k][0]*P,pos[k][1]*P)
cen=lambda k:(org(k)[0]+c/2,org(k)[1]+c/2)
rank={'tl':1,'top':2,'left':3,'tr':4,'hub':5,'bl':6,'right':7,'bottom':8,'br':9}
def route(k):
    i=ring.index(k); pv=ring[i-1]; nx=ring[(i+1)%8]
    a=cen(k); p=cen(pv); n=cen(nx)
    mp=((a[0]+p[0])/2,(a[1]+p[1])/2); mn=((a[0]+n[0])/2,(a[1]+n[1])/2)
    d=(mn[0]-a[0],mn[1]-a[1]); L=(d[0]**2+d[1]**2)**.5
    ar=[(mn[0]-d[0]/L*0.0,mn[1],d[0],d[1])] if False else [((a[0]+mn[0])/2 if k in('tr','br','bl','tl') else mn[0]-d[0]/L*1.0, (a[1]+mn[1])/2 if k in('tr','br','bl','tl') else mn[1]-d[1]/L*1.0, d[0],d[1])]
    return [([mp,a,mn],CY,ar)]
extra={'bottom':[([cen('bottom'),(P+c/2,P+c)],NAVY,[])],'top':[([cen('top'),(P+c/2,P)],NAVY,[])]}
K={}
for k in ring:
    h=0.5 if k in('top','right','bottom','left') else 0.35
    r=route(k)+extra.get(k,[])
    K[k]=plat2(s,org(k)[0],org(k)[1],c,c,h,rank[k],route=r)
hc=(P+c/2,P+c/2)
hub=plat2(s,P,P,c,c,0.9,rank['hub'],route=[([hc,(P+c/2,P)],NAVY,[(hc[0],P+0.4+0.9,0,-1)]),([hc,(P+c/2,P+c)],NAVY,[])])
kh,zh=hub
kb,z=K['top']; shop(s,kb,cen('top')[0]-1.3,cen('top')[1]-1.0,z,2.6,1.9,1.6)
kb,z=K['right']; phone2(s,kb,cen('right')[0]-1.7,cen('right')[1]-0.35,z,'post'); envelope(s,kb,cen('right')[0]-0.1,cen('right')[1]-0.7,z,2.0,1.4)
kb,z=K['bottom']; desk2(s,kb,cen('bottom')[0]-1.35,cen('bottom')[1]-0.65,z)
kb,z=K['left']; mailbox(s,kb,cen('left')[0]-0.7,cen('left')[1]-0.6,z)
rack2(s,kh,P+0.8,P+0.9,zh); db2(s,kh,P+3.0,P+1.5,zh,0.6)
def tg(k,t,dx,dy,fx,fy): tag(s,org(k)[0]+fx*c,org(k)[1]+fy*c,0.5,t,'In demo',size=17,dx=dx,dy=dy)
tg('top','1  Find',60,-44,0.5,0); tg('right','2  Make',100,0,1,0.5); tg('bottom','3  Check and approve',0,26,0.5,1); tg('left','4  Send (dry run)',-95,-2,0,0.5)
s.save('img/s_pipeline2.png',pad=14)
# ---- scene 3: demo
s=Scene(2200,1200,'FFFFFF',500,160,48)
c=5.0; g=0.1; q=c+g
pa=plat2(s,0,0,c,c,0.5,1,route=[([(c/2,c/2),(c+g/2,c/2)],CY,[(c-0.5,c/2,1,0)])])
pb=plat2(s,q,0,c,c,0.8,2,route=[([(q-g/2,c/2),(q+c/2,c/2),(2*q-g/2,c/2)],CY,[(2*q-0.5,c/2,1,0)])])
pc=plat2(s,2*q,0,c,c,1.1,3,route=[([(2*q-g/2,c/2),(2*q+c/2,c/2)],CY,[])])
kb,z=pa; shop(s,kb,0.9,0.9,z,3.0,2.2,1.9)
kb,z=pb; phone2(s,kb,q+0.5,1.0,z,'post',1.25); envelope(s,kb,q+2.0,1.6,z,2.7,1.9)
kb,z=pc; desk2(s,kb,2*q+0.5,1.0,z); mailbox(s,kb,2*q+3.5,0.8,z)
tag(s,c/2,c,0.5,'1  Find top 10','In demo',size=17,dx=-10,dy=26); tag(s,q+c/2,c,0.8,'2  Draft 10 emails, 1 post','In demo',size=17,dx=10,dy=26); tag(s,2*q+c/2,c,1.1,'3  Approve 3, dry run','In demo',size=17,dx=10,dy=26)
s.save('img/s_demo2.png',pad=14)
