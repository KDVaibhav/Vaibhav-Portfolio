from iso7 import *
def new(): return Scene(3000,1800,'FFFFFF',1500,260,44)
# ---- layers: cross
s=new(); c=4.4; g=0.1; H=4.8; hx=c+g
cells={'console':(hx+(H-c)/2,0,2),'queues':(0,hx+(H-c)/2,3),'brain':(hx+H+g,hx+(H-c)/2,5),'workers':(hx+(H-c)/2,hx+H+g,6)}
hc=(hx+H/2,hx+H/2)
edge={'console':(hc[0],hx),'queues':(hx,hc[1]),'brain':(hx+H,hc[1]),'workers':(hc[0],hx+H)}
K={}
for k,(x,y,r) in cells.items():
    K[k]=plat2(s,x,y,c,c,0.5,r,route=[[ (x+c/2,y+c/2),edge[k]]])
kh,zh=plat2(s,hx,hx,H,H,0.9,4,route=[[hc,edge[k]] for k in edge]+[[hc,(hx,hx)],[hc,(hx+H,hx)]])
hubbuilding(s,kh,hx+0.9,hx+0.9,zh,3.0,2.2,2.1)
cx=lambda k:(cells[k][0]+c/2,cells[k][1]+c/2)
kb,z=K['console']; desk3(s,kb,cx('console')[0]-1.35,cx('console')[1]-0.65,z,'list',0)
kb,z=K['queues']; belt(s,kb,cx('queues')[0]-1.7,cx('queues')[1]-0.6,z)
kb,z=K['brain']; db2(s,kb,cx('brain')[0]-0.8,cx('brain')[1]-0.3,z,0.8); cabinet(s,kb,cx('brain')[0]+0.4,cx('brain')[1]-0.9,z)
kt=plat2(s,0,0,c,c,0.5,1,route=[[(c/2,c/2),(hx,hx)]]); radarboard(s,kt[0],c/2-1.4,c/2-0.15,kt[1])
ka=plat2(s,hx+H+g,0,c,c,0.5,2.5,route=[[(hx+H+g+c/2,c/2),(hx+H,hx)]]); attribboard(s,ka[0],hx+H+g+c/2-1.5,c/2-0.15,ka[1])
tag(s,0,c/2,0.5,'Competitor radar','Next',size=24,dx=-110,dy=10); tag(s,hx+H+g+c,c/2,0.5,'Attribution, PostHog','Planned',size=24,dx=120,dy=-6)
kb,z=K['workers']; rack2(s,kb,cx('workers')[0]-1.6,cx('workers')[1]-1.6,z,1.3,1.3,2.4); rack2(s,kb,cx('workers')[0]-0.1,cx('workers')[1]-1.6,z,1.3,1.3,2.4); gatebooth(s,kb,cx('workers')[0]-1.7,cx('workers')[1]+0.6,z)
def tg(k,t,st,dx,dy,fx,fy): x,y,_=cells[k]; tag(s,x+fx*c,y+fy*c,0.5,t,st,size=24,dx=dx,dy=dy)
tg('console','Console','In demo',70,-40,0.5,0); tg('queues','Queues','In demo',-60,0,0,0.5); tg('brain','Database + company brain','In demo',130,10,1,0.5); tg('workers','Workers + gate','In demo',0,28,0.5,1)
tag(s,hx+H,hx+H/2,0.9,'Orchestrator','In demo',size=24,dx=0,dy=-150)
s.save('img/v_layers.png',pad=14)
# ---- full architecture: 3x3 ring
s=new(); c=4.0; q=4.1; Hc=4.2
# grid: ring cells at 3x3 with the centre hub
pos={'external':(0,0),'console':(1,0),'queues':(2,0),'brain':(0,1),'workers':(2,1),'channels':(0,2),'database':(1,2),'gate':(2,2)}
rank={'external':1,'console':2,'brain':3,'queues':4,'hub':5,'database':8,'workers':6,'channels':7,'gate':9}
org={k:(v[0]*q,v[1]*q) for k,v in pos.items()}
hx0=q; hy0=q
hc=(hx0+c/2,hy0+c/2)
cen={k:(org[k][0]+c/2,org[k][1]+c/2) for k in org}
def toward(k):
    # point on shared boundary between hub and cell k
    (ox,oy)=org[k]
    px=min(max(hc[0],ox),ox+c) ; py=min(max(hc[1],oy),oy+c)
    # clamp to hub edges for edge cells; for corners use the corner
    ex=hx0 if ox<hx0 else (hx0+c if ox>hx0 else hc[0]); ey=hy0 if oy<hy0 else (hy0+c if oy>hy0 else hc[1])
    return (ex,ey)
K={}
for k in org:
    K[k]=plat2(s,org[k][0],org[k][1],c,c,0.5,rank[k],route=[[cen[k],toward(k)]]+([[(0.05,cen[k][1]),cen[k]]] if k=='brain' else [])+([[(cen[k][0],org[k][1]+c-0.0),cen[k]]] if k=='database' else []))
kh,zh=plat2(s,hx0,hy0,c,c,0.9,rank['hub'],route=[[hc,toward(k)] for k in org])
hubbuilding(s,kh,hx0+0.5,hy0+0.6,zh,3.0,2.2,2.1)
kb,z=K['external']; shop2(s,kb,cen['external'][0]-1.2,cen['external'][1]-0.9,z,2.4,1.8,1.6,'STORE LIST'); 
kb,z=K['console']; desk3(s,kb,cen['console'][0]-1.35,cen['console'][1]-0.65,z,'list',0)
kb,z=K['queues']; belt(s,kb,cen['queues'][0]-1.7,cen['queues'][1]-0.6,z)
kb,z=K['brain']; cabinet(s,kb,cen['brain'][0]-0.8,cen['brain'][1]-0.6,z)
kb,z=K['workers']; rack2(s,kb,cen['workers'][0]-1.5,cen['workers'][1]-0.8,z,1.3,1.3,2.4); rack2(s,kb,cen['workers'][0]+0.0,cen['workers'][1]-0.8,z,1.3,1.3,2.4)
kb,z=K['channels']; mailbox2(s,kb,cen['channels'][0]-1.6,cen['channels'][1]-0.6,z); phone2(s,kb,cen['channels'][0]+0.4,cen['channels'][1]-0.3,z,'msg',0.9)
kb,z=K['database']; db2(s,kb,cen['database'][0],cen['database'][1],z,0.85)
RXa=-q; RYa=q
kr=plat2(s,RXa,RYa,c,c,0.5,1.5,route=[[(RXa+c/2,RYa+c/2),(-0.05,RYa+c/2)]]); radarboard(s,kr[0],RXa+c/2-1.4,RYa+c/2-0.15,kr[1])
AXa=q; AYa=3*q
ka=plat2(s,AXa,AYa,c,c,0.5,10,route=[[(AXa+c/2,AYa+c/2),(AXa+c/2,AYa-0.05)]]); attribboard(s,ka[0],AXa+c/2-0.9,AYa+c/2-0.15,ka[1])
tag(s,RXa,RYa+c/2,0.5,'Competitor radar','Next',size=22,dx=-110,dy=10); tag(s,AXa+c,AYa+c/2,0.5,'Attribution, PostHog','Planned',size=22,dx=120,dy=10)
kb,z=K['gate']; gatebooth(s,kb,cen['gate'][0]-1.8,cen['gate'][1]-0.6,z)
def tg(k,t,st,dx,dy,fx,fy): tag(s,org[k][0]+fx*c,org[k][1]+fy*c,0.5,t,st,size=22,dx=dx,dy=dy)
tg('external','External sources','Next',-20,-26,0.5,0); tg('console','Console','In demo',30,-30,0.5,0) if False else None
tg('console','Console','In demo',60,-26,1,0); tg('queues','Queues','In demo',90,0,1,0.5); tg('brain','Company brain','In demo',-90,-20,0.5,0)
tg('workers','Workers','In demo',90,0,1,0.5); tg('channels','Channels (dry run)','In demo',-60,30,0,1); tg('database','Database','In demo',-60,-10,0,0.5); tg('gate','Gate','In demo',80,28,1,1)
s.save('img/v_arch.png',pad=14)
