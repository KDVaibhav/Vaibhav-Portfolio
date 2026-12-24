from iso7 import *
s=Scene(2600,1600,'FFFFFF',1100,330,46)
c=3.7; q=3.8; HW=11.4; HD=7.5
kb0,zh=plat2(s,0,0,HW,HD,0.9,1)
cells={'email':(0,HD+0.1,2),'call':(q,HD+0.1,3),'sms':(2*q,HD+0.1,5),'web':(HW+0.1,0,4),'content':(HW+0.1,q,6)}
bus=6.7; vx=10.6
fx=[c/2+i*q for i in range(3)]; ry=[c/2,q+c/2]
hub=[[(fx[0],bus),(fx[2],bus)]]
hub=[[(0,HD/2),(HW/2,HD/2)],[(fx[0],HD),(fx[0],bus),(vx,bus),(vx,ry[0]),(HW,ry[0])],[(fx[1],HD),(fx[1],bus)],[(fx[2],HD),(fx[2],bus)],[(vx,ry[1]),(HW,ry[1])]]
K={}
# redo hub with routes (replace first platform): draw route on a second pass hub
s.items=[]; s.shadows=[]
kb0,zh=plat2(s,0,0,HW,HD,0.9,1,route=hub)
for i,n in enumerate(['email','call','sms']):
    x,y,r=cells[n]; K[n]=plat2(s,x,y,c,c,0.5,r,route=[[(x+c/2,y-0.05),(x+c/2,y+c/2)]])
for n,my in (('web',ry[0]),('content',ry[1])):
    x,y,r=cells[n]; rt=[[(x-0.05,my),(x+c/2,my)]]
    if n=='web': rt.append([(x+c/2,-0.05),(x+c/2,my)])
    K[n]=plat2(s,x,y,c,c,0.5,r,route=rt)
ym=(HD-c)/2
RX=-c-0.1
K['radar']=plat2(s,RX,ym,c,c,0.5,0,route=[[(RX+c/2,ym+c/2),(-0.05,ym+c/2)]])
AX=HW+0.1; AY=-q
K['attr']=plat2(s,AX,AY,c,c,0.5,0,route=[[(AX+c/2,AY+c/2),(AX+c/2,-0.05)]])
hubbuilding(s,kb0,0.9,0.9,zh)
rack2(s,kb0,8.2,0.9,zh,1.6,1.6,2.7); cabinet(s,kb0,5.9,1.3,zh)
desk2(s,kb0,6.3,4.3,zh)
def cc(n): x,y,_=cells[n]; return x+c/2,y+c/2
def at(n,w,d): x,y=cc(n); return x-w/2,y-d/2
kb,z=K['email']; mailbox2(s,kb,*at('email',1.4,1.2),z)
kb,z=K['call']; phone2(s,kb,*at('call',1.2,0.22),z,'call',1.0)
kb,z=K['sms']; phone2(s,kb,*at('sms',1.2,0.22),z,'msg',1.0)
kb,z=K['web']; monitor(s,kb,*at('web',2.7,1.1),z)
kb,z=K['content']; billboard(s,kb,*at('content',3.2,0.3),z)
lab={'email':('Email','In demo'),'call':('Call','Planned'),'sms':('SMS / WhatsApp','Planned'),'web':('Web visit','Planned'),'content':('Content / social','In demo')}
for n,(t,st) in lab.items():
    x,y,_=cells[n]
    if n in ('web','content'): tag(s,x+c,y+c/2,0.5,t,st,size=16,dx=95,dy=0)
    else: tag(s,x+c/2,y+c,0.5,t,st,size=16,dy=26)
kb,z=K['radar']; radarboard(s,kb,RX+c/2-1.4,ym+c/2-0.15,z)
kb,z=K['attr']; attribboard(s,kb,AX+c/2-1.5,AY+c/2-0.15,z)
tag(s,RX,ym+c/2,0.5,'Competitor radar','Next',size=16,dx=-110,dy=10)
tag(s,AX+c,AY+c/2,0.5,'Attribution, PostHog','Planned',size=16,dx=120,dy=-6)
tag(s,6.7,2.0,zh+2.1,'Company brain','In demo',size=15,dy=-14)
s.save('img/s_system3.png',pad=14)
