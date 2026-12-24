from iso3 import *
def mini_store(s,kb,gx,gy,z,hot):
    B(s,kb+gx+gy,gx,gy,0.9,0.8,0.6,BODY,z)
    for k in range(3): B(s,kb+gx+gy+2,gx+k*0.3,gy+0.8,0.3,0.2,0.08,NAVY if hot and k%2==0 else ('FFFFFF' if hot else GREYB),z+0.5)
def bridge2(s,gx,gy,sx,sy): s.box(gx,gy,sx,sy,0.35,GREYB,0.0,key=-40)
# ---- 1 system
s=Scene(1900,1400,'FFFFFF',950,220,50)
C=3.2; HS=4.6; HO=4.4
pos={'email':(5.4,0,'Email  In demo','In demo',1),'call':(0,5.4,'Call  Planned','Planned',2),'sms':(10.6,5.4,'SMS / WhatsApp  Planned','Planned',4),'web':(5.4,10.6,'Web visit  Planned','Planned',5),'content':(10.6,10.6,'Content / social  In demo','In demo',6)}
K={k:plat(s,v[0],v[1],C,C,0.5,v[4]) for k,v in pos.items()}
kh,zh=plat(s,HO,HO,HS,HS,0.9,3)
for (a,b) in [((6.7,3.2),(6.7,4.4)),((7.3,4.4),(7.3,3.2)),((3.2,6.7),(4.4,6.7)),((4.4,7.3),(3.2,7.3)),((9.0,6.7),(10.6,6.7)),((10.6,7.3),(9.0,7.3)),((6.7,9.0),(6.7,10.6)),((7.3,10.6),(7.3,9.0))]: garrow(s,a,b,0.22)
kb,z=K['email']; letter(s,kb,6.1,0.9,z,sc=1.1)
kb,z=K['call']; handset(s,kb,0.9,6.2,z)
kb,z=K['sms']; phone(s,kb,11.4,6.3,z)
kb,z=K['web']; browser(s,kb,6.0,11.3,z)
kb,z=K['content']; phone(s,kb,11.4,11.3,z,post=True)
database(s,kh,5.6,5.6,zh,0.6); tower(s,kh,7.5,5.2,zh); shield(s,kh,5.2,8.0,zh); person(s,kh,8.4,8.5,zh)
ring(s,6.0,6.0,zh+0.1,1.15)
tg={'email':(6.9,0,0,-24),'call':(0,7.0,-70,-4),'sms':(13.8,7.0,70,6),'web':(7.0,13.8,0,26),'content':(12.2,13.8,0,26)}
for k,v in pos.items(): t=tg[k]; tag(s,t[0],t[1],0.5,v[2],v[3],size=17,dx=t[2],dy=t[3])
s.save('img/r_system.png',pad=12)
# ---- 2 ring
s=Scene(1900,1400,'FFFFFF',950,220,48)
C=3.4; D=8.0
pf=plat(s,0,0,C,C,0.5,1); pm=plat(s,D,0,C,C,0.5,2); pg=plat(s,D,D,C,C,0.5,5); ps=plat(s,0,D,C,C,0.5,3); kh,zh=plat(s,4.0,4.0,3.4,3.4,0.9,4)
kb,z=pf; store(s,kb,0.8,0.6,z,1.1); mini_store(s,kb,2.3,2.2,z,False); mini_store(s,kb,0.4,2.3,z,False)
kb,z=pm; letter(s,kb,D+0.5,0.5,z); phone(s,kb,D+2.0,1.9,z,post=True)
kb,z=pg; shield(s,kb,D+0.4,D+0.5,z); console(s,kb,D+1.2,D+1.9,z); person(s,kb,D+2.9,D+1.2,z)
kb,z=ps; mailbox(s,kb,0.9,D+0.8,z)
database(s,kh,5.4,5.4,zh,0.7); ring(s,5.4,5.4,zh+0.1,1.3)
m=C/2
tag(s,m,0,0.5,'Find','In demo',size=20,dy=-26); tag(s,D+C,m,0.5,'Make','In demo',size=20,dx=60,dy=-6); tag(s,D+m,D+C,0.5,'Check and approve','In demo',size=20,dy=26); tag(s,0,D+m,0.5,'Send (dry run)','In demo',size=20,dx=-70,dy=-6)
garrow(s,(C+0.3,m),(D-0.3,m)); garrow(s,(D+m,C+0.3),(D+m,D-0.3)); garrow(s,(D-0.3,D+m),(C+0.3,D+m)); garrow(s,(m,D-0.3),(m,C+0.3))
loop(s,(D+1.0,D+1.0,1.0),(D+1.0,1.0,1.0),col='034D83',lift=1.8,key=9100)
s.save('img/r_pipeline.png',pad=12)
# ---- 3 demo
s=Scene(1800,1100,'FFFFFF',700,200,60)
pa=plat(s,0,0,3.6,3.6,0.9,1); pd=plat(s,3.9,3.9,3.6,3.6,0.5,3); pp=plat(s,7.8,0,3.6,3.6,0.9,2)
kb,z=pa; mini_store(s,kb,0.5,0.5,z,True); mini_store(s,kb,1.8,0.5,z,False); mini_store(s,kb,0.5,1.9,z,False); mini_store(s,kb,1.8,1.9,z,False)
kb,z=pd; letter(s,kb,4.3,4.4,z); phone(s,kb,6.0,6.2,z,post=True)
kb,z=pp; person(s,kb,8.8,1.0,z); console(s,kb,9.3,1.8,z); mailbox(s,kb,10.2,0.5,z)
tag(s,1.8,3.6,0.9,'1  Find top 10','In demo',size=20,dy=24); tag(s,5.7,7.5,0.5,'2  Draft 10 emails, 1 post','In demo',size=20,dy=24); tag(s,9.6,3.6,0.9,'3  Approve 3, dry run','In demo',size=20,dy=24)
garrow(s,(3.8,1.8),(5.7,3.8),0.3); garrow(s,(7.6,5.4),(9.6,3.8),0.3)
loop(s,(9.4,2.8,1.0),(6.6,5.4,1.0),col='034D83',lift=1.6,key=9100)
s.save('img/r_demo.png',pad=12)
