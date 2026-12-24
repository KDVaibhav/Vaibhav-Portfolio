from iso4 import *
s=Scene(2000,1500,'FFFFFF',1000,200,50)
C=3.4; HS=4.8; HO=4.4
pos={'email':(5.6,0,'Email  In demo','In demo',1),'call':(0,5.6,'Call  Planned','Planned',2),'sms':(10.8,5.6,'SMS / WhatsApp  Planned','Planned',4),'web':(5.6,10.8,'Web visit  Planned','Planned',5),'content':(10.8,10.8,'Content / social  In demo','In demo',6)}
K={k:plat(s,v[0],v[1],C,C,0.5,v[4]) for k,v in pos.items()}
kh,zh=plat(s,HO,HO,HS,HS,0.7,3)
for q in [(6.2,3.4,1.6,1.0),(3.4,6.2,1.0,1.6),(9.2,6.2,1.6,1.6),(6.2,9.2,1.6,1.6)]: s.box(q[0],q[1],q[2],q[3],0.5,'E9EDF1',0,key=-45)
for (a,b) in [((6.9,3.4),(6.9,4.4)),((7.5,4.4),(7.5,3.4)),((3.4,6.9),(4.4,6.9)),((4.4,7.5),(3.4,7.5)),((9.2,6.9),(10.8,6.9)),((10.8,7.5),(9.2,7.5)),((6.9,9.2),(6.9,10.8)),((7.5,10.8),(7.5,9.2))]: garrow(s,a,b,0.22,z=0.52)
kb,z=K['email']; envelope(s,kb,6.0,0.7,z)
kb,z=K['call']; deskphone(s,kb,0.7,6.4,z)
kb,z=K['sms']; phone(s,kb,11.8,6.5,z,'msg')
kb,z=K['web']; browser(s,kb,6.0,11.5,z)
kb,z=K['content']; phone(s,kb,11.8,11.5,z,'post')
rack(s,kh,4.9,4.8,zh); desk(s,kh,5.7,7.1,zh)
tg={'email':(7.3,0,0,-24),'call':(0,7.3,-70,-4),'sms':(14.2,7.3,70,6),'web':(7.3,14.2,0,26),'content':(12.5,14.2,0,26)}
for k,v in pos.items(): t=tg[k]; tag(s,t[0],t[1],0.5,v[2],v[3],size=17,dx=t[2],dy=t[3])
s.save('img/s_system.png',pad=12)
