from iso7 import *
s=Scene(2600,1700,'FFFFFF',1000,300,46)
c=3.7; q=3.8; HW=5.6; g=0.1
a0=(HW-c)/2
ox=[HW+g+i*q for i in range(4)]; cy=[HW+g+i*q for i in range(4)]
s.items=[]; s.shadows=[]
hubroute=[[(HW/2,HW/2),(HW,HW/2)],[(HW/2,HW/2),(HW/2,HW)]]
kb0,zh=plat2(s,0,0,HW,HW,0.9,1,route=hubroute)
O=[];C=[]
for i in range(4):
    x=ox[i]; rt=[[(x-0.05,a0+c/2),(x+c/2,a0+c/2)]]
    O.append(plat2(s,x,a0,c,c,0.5,2+i,route=rt))
    y=cy[i]; rt=[[(a0+c/2,y-0.05),(a0+c/2,y+c/2)]]
    C.append(plat2(s,a0,y,c,c,0.5,2+i+0.5,route=rt))
hubbuilding(s,kb0,0.5,0.4,zh,W=3.6,Dp=2.2,H=2.2)
cabinet(s,kb0,0.6,3.4,zh); gatebooth(s,kb0,3.0,3.5,zh)
ocx=lambda i:(ox[i]+c/2,a0+c/2); ccy=lambda i:(a0+c/2,cy[i]+c/2)
# outbound
kb,z=O[0]; shop2(s,kb,ox[0]+0.4,a0+0.7,z,W=2.5,Dp=1.8,H=1.7,band='STORE LIST')
kb,z=O[1]; clipboard(s,kb,ocx(1)[0]-0.6,ocx(1)[1]-0.5,z)
kb,z=O[2]; mailbox2(s,kb,ox[2]+0.6,a0+1.2,z); phone2(s,kb,ox[2]+2.3,a0+1.7,z,'msg',0.9)
kb,z=O[3]; desk3(s,kb,ox[3]+0.5,a0+1.2,z,'tick',letters=2,W=2.6,Dp=1.3)
# content
kb,z=C[0]; radarboard(s,kb,a0+c/2-1.4,cy[0]+c/2-0.15,z,2.6,1.9)
kb,z=C[1]; phone2(s,kb,a0+c/2-0.6,cy[1]+c/2,z,'msg',1.1)
kb,z=C[2]; billboard(s,kb,a0+c/2-1.5,cy[2]+c/2-0.15,z)
kb,z=C[3]; attribboard(s,kb,a0+c/2-1.4,cy[3]+c/2-0.15,z,2.6,1.9)
ot=[('1 Seller list','In demo'),('2 Enrich, personalise','In demo'),('3 Sequence','In demo'),('4 Replies','Next')]
ct=[('1 Radar','Next'),('2 Draft posts','In demo'),('3 Schedule, post','Planned'),('4 Measure, PostHog','Planned')]
for i,(t,st) in enumerate(ot): tag(s,ox[i]+c/2,a0+c,0.5,t,st,size=22,dy=24)
for i,(t,st) in enumerate(ct): tag(s,a0+c,cy[i]+c/2,0.5,t,st,size=22,dx=85)
tag(s,HW/2,HW/2,zh+2.6,'Company brain + approval gate','In demo',size=22,dy=-40)
tag(s,ox[1]+c/2,a0-0.2,0.5,'OUTBOUND, one to one',None,size=26,dy=-170)
tag(s,a0-0.2,cy[1]+c/2,0.5,'CONTENT, one to many',None,size=26,dx=-250,dy=-70)
s.save('img/s_system4.png',pad=14)
