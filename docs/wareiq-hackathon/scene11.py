from iso7 import *
# ---- scene 2: loop
s=Scene(2800,1600,'FFFFFF',1200,330,46)
c=4.6; q=c+0.1
# hub behind the 2x2 block
HH=4.8
kh0,zh=plat2(s,0,0,2*q-0.1,HH,0.9,1,route=[[( c/2,HH),(c/2,HH+0.0)],[(q+c/2,HH),(q+c/2,HH)]])
oy=HH+0.1
cells={'find':(0,oy,2),'make':(q,oy,3),'send':(0,oy+q,4),'check':(q,oy+q,5)}
cen={k:(v[0]+c/2,v[1]+c/2) for k,v in cells.items()}
# loop route (clockwise on screen): find -> make -> check -> send -> find
def mp(a,b): return ((a[0]+b[0])/2,(a[1]+b[1])/2)
R={'find':[[mp(cen['send'],cen['find']),cen['find'],mp(cen['find'],cen['make'])]],
   'make':[[mp(cen['find'],cen['make']),cen['make'],mp(cen['make'],cen['check'])]],
   'check':[[mp(cen['make'],cen['check']),cen['check'],mp(cen['check'],cen['send'])]],
   'send':[[mp(cen['check'],cen['send']),cen['send'],mp(cen['send'],cen['find'])]]}
def arr(k,pt,d): return (pt[0],pt[1],d[0],d[1])
RA={'find':[(mp(cen['find'],cen['make'])[0]-0.9,mp(cen['find'],cen['make'])[1],1,0)],
    'make':[(mp(cen['make'],cen['check'])[0],mp(cen['make'],cen['check'])[1]-0.9,0,1)],
    'check':[(mp(cen['check'],cen['send'])[0]+0.9,mp(cen['check'],cen['send'])[1],-1,0)],
    'send':[(mp(cen['send'],cen['find'])[0],mp(cen['send'],cen['find'])[1]+0.9,0,-1)]}
K={}
for k,(x,y,r) in cells.items():
    K[k]=plat2(s,x,y,c,c,0.5,r,route=[(R[k][0],CY,RA[k])])
# hub routes (navy): hub front edge to find and make
s.items=[x for x in s.items if x[0]!=50]; s.shadows=s.shadows[1:]
kh0,zh=plat2(s,0,0,2*q-0.1,HH,0.9,1,route=[([(c/2,HH),(c/2,HH-1.5)],NAVY,[]),([(q+c/2,HH),(q+c/2,HH-1.5)],NAVY,[]),([(0,HH/2),(1.8,HH/2)],NAVY,[]),([(2*q-0.1,HH/2),(2*q-1.9,HH/2)],NAVY,[])])
hubbuilding(s,kh0,0.7,0.5,zh,4.6,2.6,2.4)
rack2(s,kh0,6.0,0.7,zh,1.6,1.6,2.7)
db2(s,kh0,7.9,1.2,zh,0.65)
kb,z=K['find']; shop2(s,kb,cen['find'][0]-1.45,cen['find'][1]-1.05,z)
kb,z=K['make']; desk3(s,kb,cen['make'][0]-1.9,cen['make'][1]-1.2,z,'lines',4,W=2.4); phone2(s,kb,cen['make'][0]+0.9,cen['make'][1]+0.4,z,'msg',1.0)
kb,z=K['check']; desk3(s,kb,cen['check'][0]-1.35,cen['check'][1]-0.65,z,'tick',3)
kb,z=K['send']; mailbox2(s,kb,cen['send'][0]-1.7,cen['send'][1]-0.8,z); phone2(s,kb,cen['send'][0]+0.7,cen['send'][1]-0.1,z,'msg',0.9)
kr=plat2(s,-c-0.1,0.1,c,c,0.5,0,route=[([(-c/2-0.1,0.1+c/2),(-0.05,HH/2)],NAVY,[])])
radarboard(s,kr[0],-c/2-0.1-1.4,0.1+c/2-0.15,kr[1])
ka=plat2(s,2*q,0.1,c,c,0.5,2.5,route=[([(2*q+c/2,0.1+c/2),(2*q-0.05,HH/2)],NAVY,[])])
attribboard(s,ka[0],2*q+c/2-1.5,0.1+c/2-0.15,ka[1])
tag(s,-c-0.1,0.1+c/2,0.5,'Competitor radar','Next',size=21,dx=-110,dy=10)
tag(s,2*q+c,0.1+c/2,0.5,'Attribution, PostHog','Planned',size=21,dx=120,dy=-6)
def lab(k,t,dx,dy,fx,fy):
    x,y,_=cells[k]; tag(s,x+fx*c,y+fy*c,0.5,t,'In demo',size=21,dx=dx,dy=dy)
lab('find','1  Find: sellers, trends',-130,0,0,0.5); lab('make','2  Make: emails, posts',150,0,1,0.5); lab('check','3  Check and approve',70,24,1,1); lab('send','4  Send: email dry run, posts Planned',-60,26,0,1)
s.save('img/v_loop.png',pad=14)
# ---- scene 3: demo
s=Scene(2400,1500,'FFFFFF',900,200,46)
c=4.8; q=c+0.1
pa=plat2(s,0,0,c,c,0.5,1,route=[([(c/2,c/2),(q-0.05,c/2)],CY,[(c-0.6,c/2,1,0)])])
pb=plat2(s,q,0,c,c,0.8,2,route=[([(q-0.05,c/2),(q+c/2,c/2),(q+c/2,q-0.05)],CY,[(q+c/2,c-0.6,0,1)])])
pc=plat2(s,q,q,c,c,1.1,3,route=[([(q+c/2,q-0.05),(q+c/2,q+c/2)],CY,[])])
kb,z=pa; shop2(s,kb,c/2-1.45,c/2-1.05,z)
kb,z=pb; desk3(s,kb,q+c/2-1.35,c/2-0.65,z,'lines',10)
kb,z=pc; mailbox2(s,kb,q+3.0,q+0.4,z); desk3(s,kb,q+0.3,q+1.9,z,'tick',3)
tag(s,0,c/2,0.5,'1  Find top 10','In demo',size=21,dx=-60,dy=34); tag(s,q+c,c/2,0.8,'2  Draft 10 emails, 1 post','In demo',size=21,dx=120,dy=0); tag(s,q+c,q+c,1.1,'3  Approve 3, dry run','In demo',size=21,dx=20,dy=26)
s.save('img/v_demo.png',pad=14)
