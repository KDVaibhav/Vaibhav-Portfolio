from iso2 import *
import iso, iso2
PUR='034D83'; LAV='8EC3E0'; GREY='D5DCE2'; CYAN='46C1D4'; NAVY='034D83'; PLATE='F0F4F6'; INKC='0B2A45'
def line3(s,a,b,z=0.32,col=CYAN,w=0.12):
    def f(): s.d.line([s.P(a[0],a[1],z),s.P(b[0],b[1],z)],fill=hexc(col),width=int(w*s.u))
    add(s,-50,f)
def tile(s,x,y,w=2.4,d=2.4,h=0.3,z=0): s.box(x,y,w,d,h,PLATE,z,key=-100)
def tower(s,x,y,z):
    s.box(x,y,1.8,1.8,0.5,GREY,z); s.box(x+0.25,y+0.25,1.3,1.3,0.5,LAV,z+0.5); s.box(x+0.5,y+0.5,0.8,0.8,0.6,PUR,z+1.0)
    s.ball(x+0.9,y+0.9,z+1.9,0.22,CYAN)
def screen(s,x,y,z,sx=2.6,sy=1.8,rows=3,kb=0):
    s.box(x,y,sx,sy,0.14,NAVY,z,key=kb+1)
    for r in range(rows):
        yy=y+0.3+r*(sy-0.6)/rows
        s.box(x+0.25,yy,sx*0.5,0.16,0.04,'DCE9F2',z+0.14,key=kb+2); s.box(x+0.25+sx*0.55,yy,0.4,0.16,0.04,CYAN,z+0.14,key=kb+2)
def chipk(s,gx,gy,z,t,size=22,dx=0,dy=0): s.chip(gx,gy,z,t,size=size,dx=dx,dy=dy,fg=INKC)
def mini(s,x,y,z,c,h=0.9): s.box(x,y,0.9,0.9,h,c,z)
def shield(s,x,y,z):
    s.box(x,y,1.2,0.3,1.1,PUR,z); tick(s,x+0.1,y+0.35,z+0.0,'FFFFFF')
# ---- slide 3: system in motion (4 tiles, diagonal)
s=Scene(1500,1000,'FFFFFF',300,120,62)
T=[(0.0,0.0),(4.2,0.0),(8.4,0.0),(12.6,0.0)]
for x,y in T: tile(s,x,y,3.2,3.2)
for i in range(3): line3(s,(T[i][0]+1.6,T[i][1]+1.6),(T[i+1][0]+1.6,T[i+1][1]+1.6),col=CYAN,w=0.14)
tower(s,0.7,0.7,0.3)
for k in range(3): s.box(4.2+0.35+k*0.95,1.0,0.7,1.4,0.35+k*0.0,PUR if k!=1 else LAV,0.3,key=1+k*0.1)
s.box(8.4+0.4,1.2,0.5,0.5,1.4,GREY,0.3,key=3); s.box(8.4+2.3,1.2,0.5,0.5,1.4,GREY,0.3,key=3); s.box(8.4+0.4,1.2,2.4,0.5,0.35,CYAN,1.7,key=4)
person(s,12.6+1.0,1.1,PUR,z0=0.3); s.box(12.6+1.7,0.8,1.0,1.4,0.1,'FFFFFF',0.3); tick(s,12.6+1.8,1.1,0.42,CYAN)
for i,t in enumerate(['Orchestrator','Workers','Gate','You approve']): chipk(s,T[i][0]+1.6,T[i][1]+3.2,0.3,t,size=24,dy=26)
s.save('img/q_system.png',pad=14)
# ---- slide 4: pipeline band (7 tiles along screen-horizontal)
s=Scene(2400,900,'FFFFFF',1000,0,50)
a=2.9; TL=[(i*a,(6-i)*a) for i in range(7)]
for x,y in TL: tile(s,x,y,2.4,2.4)
for i in range(6): line3(s,(TL[i][0]+1.2,TL[i][1]+1.2),(TL[i+1][0]+1.2,TL[i+1][1]+1.2),col=CYAN,w=0.12)
def at(i): return TL[i][0],TL[i][1]
x,y=at(0); s.box(x+0.4,y+0.5,1.2,1.2,1.1,NAVY,0.3,key=5); magnifier(s,x+1.6,y+1.6,1.9,INKC)
x,y=at(1)
for k,h in enumerate([0.7,1.4,1.0]): s.box(x+0.3+k*0.65,y+0.6,0.55,1.1,h,[LAV,NAVY,LAV][k],0.3,key=5+k*0.1)
x,y=at(2); envelope(s,x+0.1,y+0.3,NAVY,z0=0.3,sx=1.9,sy=1.4)
x,y=at(3); s.box(x+0.35,y+0.5,1.3,0.4,1.4,NAVY,0.3,key=5); s.ball(x+1.0,y+0.7,1.95,0.3,CYAN)
x,y=at(4); cyl(s,x+1.0,y+1.0,0.45,1.0,NAVY,0.3,key=x+y+5); s.ball(x+1.0,y+1.0,1.65,0.38,'F4C6B8')
x,y=at(5); envelope(s,x+0.1,y+0.3,CYAN,z0=0.3,sx=1.9,sy=1.4)
x,y=at(6); database(s,x+1.0,y+1.0,NAVY,z0=0.3,r=0.75)
for i,t in enumerate(['Find','Decide','Make','Check','Approve','Send','Learn']): chipk(s,TL[i][0]+1.2,TL[i][1]+2.4,0.3,'%d  %s'%(i+1,t),size=20,dy=18)
s.save('img/q_pipeline.png',pad=10)
# ---- slide 6: layers
s=Scene(1300,2400,'FFFFFF',500,1450,60)
G=4.2
Zl=lambda L:L*G
for L in range(5): s.box(0,0,5,3.6,0.3,PLATE,Zl(L),key=L*40-100)
def K(L,k=0): return L*40+k
# L4 console (top), L3 orchestrator, L2 queues, L1 workers, L0 database
screen(s,1.1,0.9,Zl(4)+0.3,2.8,1.8,kb=K(4))
s.box(1.6,0.9,1.6,1.6,0.4,GREY,Zl(3)+0.3,key=K(3)); s.box(1.85,1.15,1.1,1.1,0.4,LAV,Zl(3)+0.7,key=K(3,1)); s.box(2.1,1.4,0.6,0.6,0.5,NAVY,Zl(3)+1.1,key=K(3,2))
for k in range(3): s.box(0.8+k*1.3,1.2,0.9,1.2,0.3,[NAVY,LAV,CYAN][k],Zl(2)+0.3,key=K(2,k*0.1))
for k in range(3): s.box(0.8+k*1.3,1.1,0.9,1.3,0.8,[NAVY,NAVY,LAV][k],Zl(1)+0.3,key=K(1,k*0.1))
database(s,2.2,1.8,NAVY,z0=Zl(0)+0.3,r=0.8)
for i,l in zip([4,3,2,1,0],['Console','Orchestrator','Queues','Workers and gates','Database']): chipk(s,5.0,1.8,Zl(i)+0.3,l,size=36,dx=200,dy=0)
s.save('img/q_layers.png',pad=14)
# ---- slide 7: console
s=Scene(1500,900,'FFFFFF',700,150,80)
s.box(0,0,9,6,0.3,PLATE,0,key=-100)
s.box(1.0,0.9,6.4,3.6,0.14,NAVY,0.3,key=30)
for r in range(4):
    y=1.4+r*0.7
    s.box(1.3,y,3.2,0.24,0.04,'DCE9F2',0.44,key=40); s.box(4.8,y,0.9,0.24,0.04,[CYAN,CYAN,CYAN,LAV][r],0.44,key=40); s.box(6.0,y,0.9,0.24,0.04,'7FA8C6',0.44,key=40)
s.box(5.2,4.8,1.6,0.8,0.3,PUR,0.3,key=60); s.box(2.8,4.8,1.6,0.8,0.3,GREY,0.3,key=60)
chipk(s,4.2,0.9,0.44,'Queue of drafts',size=22,dy=-40)
chipk(s,6.0,5.6,0.6,'Approve',size=22,dy=30)
chipk(s,3.6,5.6,0.6,'Reject',size=22,dy=30)
s.save('img/q_console.png',pad=14)
# ---- slide 8: demo
s=Scene(1700,800,'FFFFFF',150,120,66)
H=[0.3,0.3,0.3]
for i in range(3): tile(s,i*4.4,0,3.2,3.2)
for i in range(2): line3(s,(i*4.4+1.6,1.6),((i+1)*4.4+1.6,1.6),w=0.14)
mini(s,0.9,0.9,0.3,PUR,1.1); magnifier(s,2.1,2.0,1.6,INKC)
envelope(s,4.4+0.6,0.8,PUR,z0=0.3,sx=2.0,sy=1.5)
person(s,8.8+1.0,1.4,PUR,z0=0.3); s.box(8.8+1.7,0.9,1.0,1.4,0.1,'FFFFFF',0.3); tick(s,8.8+1.8,1.2,0.42,CYAN)
for i,t in enumerate(['1  Find top 10','2  Draft','3  Approve (dry run)']): chipk(s,i*4.4+1.6,3.2,0.3,t,size=24,dy=24)
s.save('img/q_demo.png',pad=14)
# ---- slide 9: roadmap steps
s=Scene(1700,900,'FFFFFF',150,150,64)
Hh=[0.5,1.4,2.3]
for i in range(3): s.box(i*4.4,0,3.4,3.4,Hh[i],PLATE,0,key=-100+i)
z=lambda i:Hh[i]
database(s,1.5,1.7,PUR,z0=z(0),r=0.7)
envelope(s,4.4+0.7,1.0,PUR,z0=z(1),sx=2.0,sy=1.4)
for k in range(3): s.box(8.8+0.5+k*0.95,1.3,0.7,1.0,0.6+k*0.5,[LAV,PUR,CYAN][k],z(2),key=3+k*0.1)
for i,t in enumerate(['Now','Next','Then']): chipk(s,i*4.4+1.7,3.4,z(i)-0.1,t,size=28,dy=26)
s.save('img/q_roadmap.png',pad=14)
# ---- slide 10: decision
s=Scene(1100,800,'FFFFFF',550,140,80)
tile(s,0,0,5.5,5.5)
s.box(1.7,1.7,2.1,2.1,1.0,GREY,0.3,key=10); s.box(1.95,1.95,1.6,1.6,0.3,PUR,1.3,key=11)
s.box(2.7,2.7,0.08,0.08,1.0,INKC,1.6,key=100); s.box(2.78,2.7,0.6,0.06,0.4,CYAN,2.2,key=100)
cyl(s,4.6,4.6,0.4,1.0,NAVY,0.3,key=80); add(s,80.5,lambda:s._ball(4.6,4.6,1.6,0.34,'F4C6B8'))
s.save('img/q_decision.png',pad=14)

# ---- title
s=Scene(1500,800,'FFFFFF',150,100,64)
for i in range(3): tile(s,i*4.2,0,3.2,3.2)
for i in range(2): line3(s,(i*4.2+1.6,1.6),((i+1)*4.2+1.6,1.6),w=0.14)
s.box(0.9,0.9,1.4,1.4,1.2,NAVY,0.3,key=5); magnifier(s,2.1,2.1,2.0,INKC)
envelope(s,4.2+0.6,0.8,LAV,z0=0.3,sx=2.0,sy=1.5)
cyl(s,8.4+1.6,1.6,0.45,1.0,NAVY,0.3,key=80); add(s,80.5,lambda:s._ball(8.4+1.6,1.6,1.6,0.36,'F4C6B8'))
s.save('img/q_title.png',pad=14)
