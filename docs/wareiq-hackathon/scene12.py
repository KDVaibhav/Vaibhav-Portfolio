from iso7 import *
def new(): return Scene(2400,1500,'FFFFFF',900,200,46)
# title
s=new(); kb,z=plat2(s,0,0,10,7.5,0.8,1)
hubbuilding(s,kb,0.9,0.9,z,4.8,2.8,2.5); rack2(s,kb,6.9,1.1,z,1.6,1.6,2.7); billboard(s,kb,0.6,5.7,z); mailbox2(s,kb,7.4,5.0,z)
s.save('img/v_title.png',pad=14)
# city: grid of small shops, three reached first
s=new(); kb,z=plat2(s,0,0,11,9,0.5,1)
for i in range(3):
    for j in range(3):
        awn=NAVY if (i+j)>=3 else '9AA6B2'
        shop(s,kb,0.9+i*3.3,0.8+j*2.7,z,2.3,1.6,1.4,awn)
s.save('img/v_city.png',pad=14)
# trust trio
for nm,fn in (('t1',lambda s,kb,z:(db2(s,kb,2.2,1.8,z,0.8),db2(s,kb,3.6,2.5,z,0.5) and None)),('t2',lambda s,kb,z:clipboard(s,kb,1.7,1.3,z)),('t3',lambda s,kb,z:desk3(s,kb,0.6,1.0,z,'tick',3))):
    s=Scene(1400,900,'FFFFFF',500,120,46); kb,z=plat2(s,0,0,4.8,3.8,0.5,1); fn(s,kb,z); s.save('img/v_%s.png'%nm,pad=10)
# layers
s=Scene(2600,1500,'FFFFFF',900,200,46); c=3.7; q=3.8; hs=[1.4,1.1,0.8,0.55,0.35]
K=[plat2(s,i*q,0,c,c,hs[i],i+1) for i in range(5)]
kb,z=K[0]; consolemon(s,kb,0.0+0.0-0.0+(-0.0),1.4,z) if False else desk3(s,kb,0.5,1.0,z,'lines',0)
kb,z=K[1]; hubbuilding(s,kb,q+0.35,0.7,z,3.0,2.0,2.0)
kb,z=K[2]; parcels(s,kb,2*q+0.5,1.4,z,3)
kb,z=K[3]; rack2(s,kb,3*q+0.5,1.0,z,1.3,1.3,2.4); rack2(s,kb,3*q+2.0,1.6,z,1.3,1.3,2.4)
kb,z=K[4]; db2(s,kb,4*q+1.8,1.8,z,0.85)
for i,t in enumerate(['Console','Orchestrator','Queues','Workers','Database']): tag(s,i*q+c/2,c,hs[i],t,'In demo',size=16,dy=26)
s.save('img/v_layers.png',pad=14)
# console
s=new(); kb,z=plat2(s,0,0,7.4,5.2,0.6,1); consolemon(s,kb,1.4,1.2,z); 
s.save('img/v_console.png',pad=14)
# roadmap
s=Scene(2800,1500,'FFFFFF',900,200,46); c=5.6; q=c+0.1
a=plat2(s,0,0,c,c,0.5,1); b=plat2(s,q,0,c,c,0.9,2); d=plat2(s,2*q,0,c,c,1.3,3)
kb,z=a; desk3(s,kb,1.4,1.5,z,'tick',3)
kb,z=b; radarboard(s,kb,q+3.0,0.9,z,2.0,1.5); attribboard(s,kb,q+1.6,3.5,z,2.0,1.5)
kb,z=d; hubbuilding(s,kb,2*q+0.5,0.5,z,3.0,2.0,2.0); rack2(s,kb,2*q+3.9,0.7,z,1.2,1.2,2.2)
for i,(t_,st) in enumerate([('Now','In demo'),('Next','Next'),('Then','Planned')]): tag(s,i*q+c/2,c,[0.5,0.9,1.3][i],t_,st,size=16,dy=26)
s.save('img/v_roadmap.png',pad=14)
# decision
s=new(); kb,z=plat2(s,0,0,8,5.6,0.7,1); desk3(s,kb,0.9,1.0,z,'tick',3); clipboard(s,kb,4.6,0.9,z); mailbox2(s,kb,6.4,3.6,z)
s.save('img/v_decision.png',pad=14)
# backup icons
def icon(nm,fn):
    s=Scene(1000,700,'FFFFFF',380,100,40); kb,z=plat2(s,0,0,4.4,3.6,0.4,1); fn(s,kb,z); s.save('img/v_%s.png'%nm,pad=8)
icon('j1',lambda s,kb,z:shop2(s,kb,0.7,0.7,z,2.6,1.9,1.7))
icon('j3',lambda s,kb,z:desk3(s,kb,0.7,1.0,z,'list',0))
icon('j4',lambda s,kb,z:desk3(s,kb,0.7,1.0,z,'lines',6))
icon('j5',lambda s,kb,z:clipboard(s,kb,1.4,0.9,z))
icon('j6',lambda s,kb,z:desk3(s,kb,0.7,1.0,z,'tick',3))
icon('j7',lambda s,kb,z:mailbox2(s,kb,1.6,1.0,z))
icon('a5',lambda s,kb,z:chartboard(s,kb,1.0,1.0,z))
