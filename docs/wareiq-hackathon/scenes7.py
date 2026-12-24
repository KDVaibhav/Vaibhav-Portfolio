from iso4 import *
# ---- 2 loop
s=Scene(2000,1500,'FFFFFF',1000,200,50)
C=3.8; Dd=9.6
pf=plat(s,0,0,C,C,0.5,1); pm=plat(s,Dd,0,C,C,0.5,2); ps=plat(s,0,Dd,C,C,0.5,3); pg=plat(s,Dd,Dd,C,C,0.5,5); kh,zh=plat(s,4.9,4.9,3.8,3.8,0.5,4)
kb,z=pf; shop(s,kb,0.3,0.3,z,2.1,1.5,1.35); shop(s,kb,2.6,0.5,z,1.0,1.1,0.9)
kb,z=pm; phone(s,kb,Dd+0.6,0.5,z,'post'); envelope(s,kb,Dd+0.8,1.8,z,2.4,1.5)
kb,z=pg; desk(s,kb,Dd+0.4,Dd+1.4,z)
kb,z=ps; mailbox(s,kb,1.2,Dd+1.2,z)
rack(s,kh,6.0,6.0,zh,1.5,1.5,2.2)
m=C/2
tag(s,m,0,0.5,'Find','In demo',size=20,dy=-26); tag(s,Dd+C,m,0.5,'Make','In demo',size=20,dx=60,dy=-6); tag(s,Dd+m,Dd+C,0.5,'Check and approve','In demo',size=20,dy=26); tag(s,0,Dd+m,0.5,'Send (dry run)','In demo',size=20,dx=-70,dy=-6)
garrow(s,(C+0.3,m),(Dd-0.3,m)); garrow(s,(Dd+m,C+0.3),(Dd+m,Dd-0.3)); garrow(s,(Dd-0.3,Dd+m),(C+0.3,Dd+m)); garrow(s,(m,Dd-0.3),(m,C+0.3))
loop(s,(Dd+1.0,Dd+1.0,1.0),(Dd+3.2,2.5,0.9),col='034D83',lift=1.8,key=9100)
s.save('img/s_pipeline.png',pad=12)
# ---- 3 demo
s=Scene(1900,1200,'FFFFFF',700,200,52)
C=4.6
pa=plat(s,0,0,C,C,0.9,1); pd=plat(s,5.0,5.0,C,C,0.5,3); pp=plat(s,10.0,0,C,C,0.9,2)
kb,z=pa; shop(s,kb,0.4,0.3,z,2.1,1.5,1.35); shop(s,kb,2.9,0.4,z,1.3,1.1,0.95); shop(s,kb,0.6,2.5,z,1.3,1.1,0.95)
kb,z=pd; phone(s,kb,5.7,5.6,z,'post'); envelope(s,kb,6.5,7.0,z,2.4,1.5)
kb,z=pp; desk(s,kb,10.5,1.3,z); mailbox(s,kb,13.1,0.5,z)
tag(s,2.3,4.6,0.9,'1  Find top 10','In demo',size=20,dy=24); tag(s,7.3,9.6,0.5,'2  Draft 10 emails, 1 post','In demo',size=20,dy=24); tag(s,12.3,4.6,0.9,'3  Approve 3, dry run','In demo',size=20,dy=24)
garrow(s,(4.8,2.4),(6.8,4.8),0.3); garrow(s,(9.6,7.3),(11.6,4.8),0.3)
loop(s,(11.6,3.2,1.2),(8.2,6.4,1.0),col='034D83',lift=1.8,key=9100)
s.save('img/s_demo.png',pad=12)
