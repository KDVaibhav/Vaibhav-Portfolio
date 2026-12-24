from iso2 import *
def line3(s,a,b,z=0.4,col=TEAL,w=0.05):
    def f(): s.d.line([s.P(a[0],a[1],z),s.P(b[0],b[1],z)],fill=hexc(col)+(190,),width=int(w*s.u))
    add(s,-50,f)
def screen_panel(s,gx,gy,z,sx=3.2,sy=2.2,rows=4):
    s.box(gx,gy,sx,sy,0.12,'FFFFFF',z,key=2)
    for r in range(rows):
        s.box(gx+0.25,gy+0.3+r*(sy-0.6)/rows,sx*0.55,0.14,0.03,'D8D0C8',z+0.12,key=3)
        s.box(gx+0.25+sx*0.6,gy+0.3+r*(sy-0.6)/rows,0.35,0.14,0.03,[TEAL,AMBER,TEAL,CORAL][r%4],z+0.12,key=3)
# ---- A pipeline
s=Scene(1900,900,'FFFFFF',150,130,92)
s.box(0,0,15,4,0.35,PLINTH,0,key=-100)
z=0.35
xs=[0.6+i*1.95 for i in range(7)]
shop(s,xs[0],0.6,BEIGE,TEAL,1.0,z0=z,sx=1.3,sy=1.1)
bars(s,xs[1]+0.1,0.6,TEAL,z0=z)
envelope(s,xs[2],0.6,AMBER,z0=z,sx=1.5,sy=1.1); s.ball(xs[2]+0.75,1.15,z+1.0,0.28,AMBER)
boom(s,xs[3]+0.2,0.6,z0=z); s.box(xs[3]+0.9,0.6,0.9,1.1,0.1,'FFFFFF',z); tick(s,xs[3]+1.0,0.8,z+0.12)
person(s,xs[4]+0.5,1.1,SLATE,z0=z); s.box(xs[4]+1.0,0.6,0.9,1.1,0.1,'FFFFFF',z); tick(s,xs[4]+1.1,0.8,z+0.12)
envelope(s,xs[5],0.6,'C9BDB2',z0=z,sx=1.5,sy=1.1)
database(s,xs[6]+0.7,1.2,TEAL,z0=z,r=0.6); arcarrow(s,xs[6]+0.7,1.2,z+1.9,1.1,CORAL,40,330)
for i in range(7):
    s.box(0.3+i*1.95,2.7,1.9,0.5,0.06,'CFE3DB' if i%2==0 else 'BCD7CD',z,key=0.1)
for i,x in enumerate([0.6,2.6,4.5,6.4,8.3,10.3,12.2]):
    s.box(x+0.3,2.8,0.3,0.3,0.3,AMBER if i%2==0 else CORAL,z+0.06,key=5)
names=['Find','Decide','Make','Check','Approve','Send','Learn']
for i,n in enumerate(names): s.chip(xs[i]+0.65,3.35,z,'%d  %s'%(i+1,n),size=24,dy=34)
s.save('img/p_pipeline.png',pad=10)
# ---- B layers
s=Scene(1400,1500,'FFFFFF',700,150,66)
G=2.5
def slab(i): return i*G
for i in range(5): s.box(0,0,6,4,0.3,PLINTH,i*G,key=i*30)
Z=lambda i:i*G+0.3
# top 0: console
screen_panel(s,1.2,0.8,Z(0),3.4,2.2)
s.box(4.1,2.6,0.6,0.5,0.25,TEAL,Z(0),key=40)
# 1 orchestrator
s.box(2.0,1.0,2.0,2.0,0.4,'E3DCD5',Z(1),key=30+3); s.box(2.3,1.3,1.4,1.4,0.4,'D3CAC1',Z(1)+0.4,key=30+4); s.box(2.6,1.6,0.8,0.8,0.5,TEAL,Z(1)+0.8,key=30+5)
# 2 queues
for k in range(5): s.box(0.6+k*1.0,1.2,0.8,1.6,0.25,[TEAL,AMBER,CORAL,SLATE,TEAL][k],Z(2),key=60+k*0.1)
for k in range(5): s.box(0.8+k*1.0,1.5,0.4,0.4,0.25,'FFFFFF',Z(2)+0.25,key=70+k*0.1)
# 3 workers
for k,c in enumerate([TEAL,AMBER,CORAL,SLATE]):
    s.box(0.5+k*1.4,1.1,1.0,1.0,0.7,c,Z(3),key=90+k*0.1); s.ball(1.0+k*1.4,1.6,Z(3)+1.0,0.25,'FFFFFF')
s.box(0.5,2.5,5.0,0.4,0.15,'E8C9BF',Z(3),key=95)
# 4 database
database(s,1.9,2.0,TEAL,z0=Z(4),r=0.8); s.box(3.4,1.2,1.6,1.6,0.5,'D8D0C8',Z(4),key=125); s.box(3.6,1.4,1.2,0.12,0.05,'FFFFFF',Z(4)+0.5,key=126)
labels=['Console','Orchestrator','Queues','Workers and gates','Database']
for i,l in enumerate(labels): s.chip(6.0,3.6,Z(i)-0.1,l,size=26,dx=130)
s.save('img/p_layers.png',pad=10)
# ---- C console
s=Scene(1500,1000,'FFFFFF',750,160,90)
s.box(0,0,9,6,0.35,PLINTH,0,key=-100)
z=0.35
s.box(1.0,0.8,6.0,3.6,0.14,'FFFFFF',z,key=1)
for r in range(5):
    y=1.25+r*0.62
    s.box(1.3,y,2.6,0.2,0.04,'D8D0C8',z+0.14,key=2); s.box(4.1,y,0.9,0.2,0.04,[TEAL,AMBER,TEAL,CORAL,TEAL][r],z+0.14,key=2); s.box(5.2,y,1.3,0.2,0.04,'EDE7E1',z+0.14,key=2)
s.box(6.0,5.0,1.2,0.9,0.3,TEAL,z,key=20); s.box(4.4,5.0,1.2,0.9,0.3,CORAL,z,key=20)
person(s,2.3,5.4,SLATE,z0=z)
s.chip(4.0,0.8,z+0.14,'Queue',size=24,dy=-40)
s.chip(6.6,5.4,z+0.3,'Approve',size=22,dx=60,dy=50)
s.chip(5.0,5.4,z+0.3,'Reject',size=22,dx=-70,dy=50)
s.chip(4.0,4.6,z+0.14,'Audit log',size=22,dy=20)
s.save('img/p_console.png',pad=10)
# ---- D demo steps
s=Scene(1800,900,'FFFFFF',140,150,90)
s.box(0,0,13,4.2,0.3,PLINTH,0,key=-100)
H=[0.5,1.0,1.5]
for i in range(3):
    x=0.6+i*4.2
    s.box(x,0.7,3.0,2.8,H[i],'E3DCD5',0.3,key=i*4+3)
z=lambda i:0.3+H[i]
shop(s,0.9,1.0,BEIGE,TEAL,1.0,z0=z(0),sx=1.2,sy=1.0); magnifier(s,2.4,2.3,z(0)+1.7)
envelope(s,5.2,1.3,AMBER,z0=z(1),sx=1.9,sy=1.3); s.ball(6.1,1.9,z(1)+1.3,0.28,AMBER)
person(s,9.9,1.6,SLATE,z0=z(2)); s.box(10.4,1.2,1.2,1.6,0.1,'FFFFFF',z(2)); tick(s,10.55,1.5,z(2)+0.1)
for i,t in enumerate(['1  Find top 10','2  Draft','3  Approve']):
    s.chip(0.6+i*4.2+1.5,3.7,z(i)-0.2,t,size=26,dy=22)
s.save('img/p_demo.png',pad=10)
# ---- E roadmap
s=Scene(1800,1000,'FFFFFF',140,150,86)
s.box(0,0,13,4.2,0.3,PLINTH,0,key=-100)
H=[0.5,1.3,2.1]
for i in range(3): s.box(0.5+i*4.2,0.6,3.4,3.0,H[i],['BFD8D0','93BBAF','5E9484'][i],0.3,key=i*4+3)
z=lambda i:0.3+H[i]
database(s,1.8,1.6,TEAL,z0=z(0),r=0.6); s.box(2.7,1.3,1.0,0.9,0.3,'FFFFFF',z(0))
envelope(s,5.0,1.0,AMBER,z0=z(1),sx=1.3,sy=1.0); envelope(s,5.4,2.3,'DDD5CE',z0=z(1),sx=1.3,sy=1.0); arcarrow(s,6.7,2.0,z(1)+0.3,0.7,CORAL,40,330)
shop(s,9.5,0.9,BEIGE,TEAL,0.9,z0=z(2),sx=0.9,sy=0.8); shop(s,10.7,1.3,BEIGE,AMBER,1.1,z0=z(2),sx=0.9,sy=0.8); shop(s,9.7,2.3,BEIGE,CORAL,0.8,z0=z(2),sx=0.9,sy=0.8)
flag(s,11.4,2.6,z(2),CORAL)
for i,t in enumerate(['Now','Next','Then']): s.chip(0.5+i*4.2+1.7,3.8,z(i)-0.2,t,size=30,dy=24)
s.save('img/p_roadmap.png',pad=10)
# ---- F decision
s=Scene(1300,1000,'FFFFFF',650,150,86)
s.box(0,0,8,7,0.35,PLINTH,0,key=-100)
z=0.35
s.box(2.5,2.0,2.6,2.6,1.2,'E3DCD5',z,key=10); s.box(2.8,2.3,2.0,2.0,0.3,TEAL,z+1.2,key=11)
flag(s,3.6,3.0,z+1.5,CORAL)
shop(s,0.6,0.7,BEIGE,TEAL,0.9,z0=z,sx=1.0,sy=0.9); shop(s,5.6,0.8,BEIGE,AMBER,1.1,z0=z,sx=1.0,sy=0.9); shop(s,0.8,5.0,BEIGE,CORAL,0.8,z0=z,sx=1.0,sy=0.9)
person(s,6.2,5.6,SLATE,z0=z); s.box(5.3,4.3,0.9,1.1,0.1,'FFFFFF',z); tick(s,5.4,4.5,z+0.1)
envelope(s,2.8,5.4,AMBER,z0=z,sx=1.5,sy=1.0)
s.chip(3.8,4.8,z+0.2,'Pilot',size=28,dy=10)
s.save('img/p_decision.png',pad=10)
