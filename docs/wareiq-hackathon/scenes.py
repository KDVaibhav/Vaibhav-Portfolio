from iso2 import *
import random
random.seed(7)
# title
s=Scene(900,760,SAND,450,150,70)
plinth(s,0,0,6,6)
shop(s,0.7,0.8,BEIGE,TEAL,1.0,sx=1.4,sy=1.1); database(s,4.3,1.3,TEAL,r=0.55); envelope(s,0.8,3.6,AMBER,sx=1.6,sy=1.1); boom(s,4.2,3.2); person(s,2.9,3.0)
s.save('img/title.png')
# city of shops
s=Scene(1300,900,'FFFFFF',650,100,66)
plinth(s,0,0,9,7)
hl={(1,4),(3,5),(5,3),(6,5),(2,1)}
for i in range(5):
    for j in range(4):
        pass
for j in range(4):
    for i in range(5):
        x=0.5+i*1.7; y=0.5+j*1.6
        shop(s,x,y,BEIGE,TEAL if (i,j) in {(1,3),(3,2),(4,1),(0,2),(2,0)} else 'B9AFA5',random.choice([0.7,0.9,1.1]),sx=1.1,sy=0.9)
s.save('img/city.png')
# loop
s=Scene(1900,1200,'FFFFFF',900,200,80)
plinth(s,0,0,11,8)
for x in range(2,9):
    s.box(x+0.6,1.7,0.6,0.6,0.06,'EFE9E3',0.35); s.box(x+0.6,6.2,0.6,0.6,0.06,'EFE9E3',0.35)
for y in range(2,6):
    s.box(2.0,y+0.7,0.6,0.6,0.06,'EFE9E3',0.35); s.box(8.6,y+0.7,0.6,0.6,0.06,'EFE9E3',0.35)
shop(s,0.4,0.4,BEIGE,TEAL,0.8,sx=0.9,sy=0.8); shop(s,1.5,0.9,BEIGE,TEAL,1.0,sx=0.9,sy=0.8); magnifier(s,1.3,1.1,2.4)
bars(s,8.6,0.5,TEAL)
envelope(s,8.5,6.0,AMBER)
arcarrow(s,1.5,6.7,0.5,1.0); shop(s,1.1,6.3,'DDD5CE','B9AFA5',0.5,sx=0.8,sy=0.7)
s.chip(1.3,1.0,2.3,'1  Find',size=34,dy=-30)
s.chip(9.2,1.2,2.9,'2  Decide',size=34,dy=-20)
s.chip(9.4,7.0,0.8,'3  Reach',size=34,dy=45)
s.chip(1.3,7.0,0.9,'4  Learn',size=34,dy=48)
s.save('img/loop.png')
# components
s=Scene(1900,1200,'FFFFFF',900,200,80)
plinth(s,0,0,12,8)
pos=[(1.0,0.9),(4.8,0.9),(8.6,0.9),(1.0,4.6),(4.8,4.6),(8.6,4.6)]
x,y=pos[0]; shop(s,x,y,BEIGE,TEAL,1.0,sx=1.5,sy=1.2); 
x,y=pos[1]; bars(s,x,y,TEAL)
x,y=pos[2]; database(s,x+0.8,y+0.8,TEAL)
x,y=pos[3]; envelope(s,x,y,AMBER,sx=1.7,sy=1.2)
x,y=pos[4]; boom(s,x+0.3,y)
x,y=pos[5]; person(s,x+0.4,y+0.6); s.box(x+1.0,y+0.2,1.0,1.3,0.12,'FFFFFF',0.35); s.box(x+1.1,y+0.3,1.0,1.3,0.12,'FFFFFF',0.47); tick(s,x+1.2,y+0.5,0.62)
names=['Store fetcher','Scoring engine','State store','Outreach drafter','Compliance gate','Approval queue']
for (x,y),n in zip(pos,names): s.chip(x+0.75,y+1.5,0.2,n,size=32,dy=44)
s.save('img/components.png')
# roadmap
s=Scene(1500,700,'FFFFFF',750,160,64)
plinth(s,0,0,12,4)
for i,(h,c) in enumerate([(0.8,'BFD8D0'),(1.6,'93BBAF'),(2.4,'5E9484')]):
    s.box(0.4+i*3.8,0.6,3.4,2.8,h,c,0.35)
    s.chip(0.4+i*3.8+1.7,2.0,0.35+h,['NOW','NEXT','LATER'][i],size=30)
flag(s,0.4+2*3.8+2.6,1.0,0.35+2.4)
s.save('img/roadmap.png')
# guardrail icons
def icon(name,fn):
    s=Scene(500,420,'FFFFFF',250,70,70); plinth(s,0,0,4,4); fn(s); s.save('img/'+name+'.png',pad=10)
def g1(s):
    person(s,1.2,2.0); s.box(2.0,1.2,1.4,1.7,0.12,'FFFFFF',0.35); tick(s,2.2,1.5,0.5)
def g2(s):
    s.ball(2.0,2.0,0.9,0.9,TEAL)
    def f():
        x,y=s.P(2.0,2.0,0.9); a=1.1*s.u*1.2; b=0.4*s.u
        s.d.ellipse([x-a*0.85,y-b,x+a*0.85,y+b],outline=shade(TEAL,0.6),width=3*S)
    add(s,2+2+3.5,f)
def g3(s):
    for k in range(3): s.box(0.9+k*0.2,0.7+k*0.2,2.0,2.4,0.12,'FFFFFF',0.35+k*0.14)
    s.box(1.7,1.5,1.0,0.12,0.04,'B5ABA1',0.9,key=100); s.box(1.7,1.8,1.0,0.12,0.04,'B5ABA1',0.9,key=100); s.box(1.7,2.1,0.6,0.12,0.04,'B5ABA1',0.9,key=100)
    cyl(s,3.0,2.6,0.35,0.1,CORAL,0.9,key=100)
icon('g1',g1);icon('g2',g2);icon('g3',g3)
