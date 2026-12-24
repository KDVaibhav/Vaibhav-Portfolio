from iso7 import *
s=Scene(1700,1000,'FFFFFF',420,330,46)
c=3.7;q=3.8
s.items=[];s.shadows=[]
K=[plat2(s,i*q,0,c,c,0.5,1+i,route=[[(c/2,c/2),(q+c/2,c/2)]] if i==0 else []) for i in range(2)]
kb,z=K[0]; desk3(s,kb,c/2-1.3,c/2-0.65,z,'lines',6,W=2.6,Dp=1.3)
kb,z=K[1]; desk3(s,kb,q+c/2-1.3,c/2-0.65,z,'tick',2,W=2.6,Dp=1.3)
tag(s,c/2,c,0.5,'By hand','Planned',size=24,dy=26); tag(s,q+c/2,c,0.5,'With the system','In demo',size=24,dy=26)
s.save('img/v_time.png',pad=14)
