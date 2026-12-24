from iso7 import *
s=Scene(2400,1000,'FFFFFF',500,330,46)
c=3.7;q=3.8
s.items=[];s.shadows=[]
K=[]
for i in range(4):
    K.append(plat2(s,i*q,0,c,c,0.5,1+i,route=[[(i*q+c/2,c/2),(i*q+c+0.1,c/2)]] if i<3 else []))
cx=lambda i:i*q+c/2
kb,z=K[0]; shop2(s,kb,cx(0)-1.25,0.9,z,W=2.5,Dp=1.8,H=1.7,band='STORES')
kb,z=K[1]; mailbox2(s,kb,cx(1)-0.7,c/2-0.6,z)
kb,z=K[2]; desk3(s,kb,cx(2)-1.3,c/2-0.65,z,'lines',3,W=2.6,Dp=1.3)
kb,z=K[3]; desk3(s,kb,cx(3)-1.3,c/2-0.65,z,'tick',2,W=2.6,Dp=1.3)
for i,(t,st) in enumerate([('Find stores','In demo'),('First touch','In demo'),('Replies','Next'),('Conversations','Next')]):
    tag(s,i*q+c/2,c,0.5,t,st,size=24,dy=26)
s.save('img/v_value.png',pad=14)
