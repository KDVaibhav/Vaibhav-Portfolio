from iso2 import *
import random
random.seed(3)
def line3(s,a,b,z=0.4,col=TEAL,w=0.05):
    def f():
        s.d.line([s.P(a[0],a[1],z),s.P(b[0],b[1],z)],fill=hexc(col)+(190,),width=int(w*s.u))
    add(s,-50,f)
# --- system in motion
s=Scene(1900,1250,'FFFFFF',930,170,80)
plinth(s,0,0,11,8)
for x in range(2,9):
    s.box(x+0.6,1.7,0.6,0.6,0.06,'EFE9E3',0.35); s.box(x+0.6,6.2,0.6,0.6,0.06,'EFE9E3',0.35)
for y in range(2,6):
    s.box(2.0,y+0.7,0.6,0.6,0.06,'EFE9E3',0.35); s.box(8.6,y+0.7,0.6,0.6,0.06,'EFE9E3',0.35)
tower=(5.5,4.0)
st={'find':(1.1,1.0),'score':(5.4,0.9),'draft':(9.4,1.0),'gate':(9.6,6.5),'approve':(5.3,6.9),'send':(1.0,6.5)}
for k,(x,y) in st.items(): line3(s,tower,(x+0.4,y+0.4),0.41,'B9D4CB',0.06)
shop(s,0.7,0.6,BEIGE,TEAL,0.8,sx=0.9,sy=0.8); shop(s,1.6,1.1,BEIGE,TEAL,1.0,sx=0.9,sy=0.8)
bars(s,st['score'][0],st['score'][1],TEAL)
envelope(s,9.0,0.7,AMBER,sx=1.4,sy=1.0); s.ball(9.7,1.2,1.5,0.28,AMBER)
boom(s,9.4,6.3)
person(s,5.0,6.8); s.box(5.8,6.5,0.9,1.1,0.1,'FFFFFF',0.35); tick(s,5.9,6.7,0.5)
envelope(s,0.6,6.3,'DDD5CE',sx=1.4,sy=1.0)
# tower
s.box(4.6,3.1,1.8,1.8,0.5,'E3DCD5',0.35,key=3); s.box(4.8,3.3,1.4,1.4,0.5,'D3CAC1',0.85,key=4); s.box(5.0,3.5,1.0,1.0,0.6,TEAL,1.35,key=5.5); s.box(5.45,3.9,0.08,0.08,1.0,INK,1.95,key=6)
s.box(5.53,3.9,0.6,0.06,0.4,CORAL,2.55,key=6)
database(s,8.0,3.9,TEAL,r=0.5)
for k in range(5): s.box(1.2+k*0.45,3.7,0.38,0.38,0.38,[TEAL,AMBER,CORAL,SLATE,TEAL][k],0.35)
for (x,y,c) in [(3.1,1.8,TEAL),(6.9,1.8,AMBER),(2.1,3.2,TEAL),(8.7,3.3,AMBER),(8.7,5.0,CORAL),(6.5,6.3,SLATE),(3.3,6.3,CORAL),(2.1,5.2,TEAL)]:
    s.box(x+0.1,y+0.1,0.4,0.4,0.38,c,0.41,key=5)
s.chip(0.9,1.6,1.2,'1  Find',size=30,dy=0)
s.chip(5.9,1.4,2.4,'2  Score',size=30,dy=-30)
s.chip(10.0,1.5,2.3,'3  Draft',size=30,dy=-45)
s.chip(10.0,7.0,1.8,'4  Gate',size=30,dy=40)
s.chip(5.7,7.6,0.8,'5  Approve',size=30,dy=45)
s.chip(1.4,7.0,0.8,'6  Send (dry run)',size=30,dy=48)
s.chip(5.5,4.6,0.5,'Orchestrator',size=30,fill='73A89A',fg='FFFFFF',dy=80)
s.chip(8.4,4.5,0.8,'State',size=24,dy=40)
s.chip(2.2,4.3,0.8,'Job queue',size=24,dy=40)
s.save('img/system.png')
# --- journey icons
def icon(name,fn,w=500,h=420):
    for suf,bg in (('','FFFFFF'),('s','F4EFEC')):
        s=Scene(w,h,bg,w/2,70,70); plinth(s,0,0,4,4); fn(s); s.save('img/'+name+suf+'.png',pad=10)
icon('j1',lambda s:(shop(s,0.8,1.0,BEIGE,TEAL,1.0,sx=1.8,sy=1.4)))
icon('j2',lambda s:(shop(s,0.7,1.0,BEIGE,TEAL,1.0,sx=1.4,sy=1.2),magnifier(s,1.7,1.7,2.0)))
icon('j3',lambda s:bars(s,1.0,1.2,TEAL))
icon('j4',lambda s:(envelope(s,1.0,1.2,AMBER,sx=1.9,sy=1.3),s.ball(1.9,1.8,1.5,0.3,AMBER)))
icon('j5',lambda s:(boom(s,1.4,1.0),s.box(2.5,1.3,1.0,1.3,0.1,'FFFFFF',0.35),tick(s,2.6,1.5,0.48)))
icon('j6',lambda s:(person(s,1.4,2.0),s.box(2.2,1.3,1.1,1.4,0.1,'FFFFFF',0.35),tick(s,2.4,1.6,0.48)))
icon('j7',lambda s:(database(s,2.0,2.0,TEAL,r=0.8)))
# --- trust icons
def t1(s):
    for k in range(3): s.box(1.0+k*0.2,0.9+k*0.2,2.0,2.4,0.12,'FFFFFF',0.35+k*0.14)
    s.box(1.8,1.7,1.0,0.1,0.04,'B5ABA1',0.9,key=100); s.box(1.8,2.0,0.8,0.1,0.04,'B5ABA1',0.9,key=100); tick(s,2.2,2.3,0.95)
def t2(s):
    s.box(1.0,1.0,1.8,2.2,0.12,'FFFFFF',0.35); s.box(1.5,1.6,1.0,0.1,0.04,'B5ABA1',0.5,key=100); s.box(1.5,1.9,0.7,0.1,0.04,'B5ABA1',0.5,key=100); magnifier(s,2.4,2.4,1.1)
def t3(s):
    for k in range(4): s.box(0.8+k*0.7,1.2,0.7,1.8,0.35+k*0.35,[ 'BFD8D0','93BBAF','5E9484',CORAL][k],0.35)
def t4(s):
    s.box(0.6,1.0,1.0,1.0,0.5,TEAL,0.35); s.box(2.4,2.2,1.0,1.0,0.5,AMBER,0.35); arcarrow(s,2.0,2.0,0.9,0.9,CORAL,200,380)
def t5(s):
    envelope(s,0.8,1.0,AMBER,sx=1.6,sy=1.1); person(s,3.0,2.7)
def t6(s):
    for k,h in enumerate([0.25,0.25,0.25]): s.box(1.0+k*0.6,1.5,0.45,0.9,h,'D8D0C8',0.35)
    s.ball(2.0,1.9,1.1,0.25,'E8E0D8')
for i,f in enumerate([t1,t2,t3,t4,t5,t6],1): icon('t%d'%i,f)
# --- agent icons
icon('a1',lambda s:(shop(s,0.7,1.0,BEIGE,TEAL,1.0,sx=1.4,sy=1.2),magnifier(s,1.7,1.7,2.0)))
icon('a2',lambda s:envelope(s,1.0,1.2,AMBER,sx=1.9,sy=1.3))
icon('a3',lambda s:(s.box(0.8,1.0,1.4,1.6,0.12,'FFFFFF',0.35),s.box(1.2,1.4,1.4,1.6,0.12,'FFFFFF',0.5),s.box(1.6,1.8,1.4,1.6,0.12,'FFFFFF',0.65),s.ball(2.3,2.5,1.1,0.25,CORAL)))
icon('a4',lambda s:bars(s,1.0,1.2,CORAL))
icon('a5',lambda s:(s.box(0.9,1.0,2.2,2.2,0.2,'F4EFEC',0.35),arcarrow(s,2.0,2.1,0.6,0.8,SLATE)))
# --- stairs
s=Scene(1500,1000,'FFFFFF',700,130,72)
plinth(s,0,0,10,5)
for i in range(5):
    s.box(0.6+(4-i)*1.7,0.6,1.6,3.8,0.5+i*0.55,['D8E6E0','BFD8D0','93BBAF','73A89A','5E9484'][i],0.35)
    s.chip(0.6+(4-i)*1.7+0.8,2.5,0.35+0.5+i*0.55,str(i+1),size=34)
flag(s,0.6+1.0,2.0,0.35+0.5+4*0.55)
s.save('img/stairs.png')
icon('c1',lambda s:(bars(s,1.0,1.2,AMBER),magnifier(s,2.2,1.9,1.9)))
icon('c2',lambda s:(s.box(0.8,1.4,0.9,0.9,0.5,TEAL,0.35),s.box(1.9,1.4,0.9,0.9,0.8,AMBER,0.35),s.box(3.0,1.4,0.9,0.9,0.4,CORAL,0.35),s.ball(2.3,2.9,1.1,0.25,SLATE)))
icon('c3',lambda s:(s.box(0.8,1.0,1.4,1.6,0.12,'FFFFFF',0.35),s.box(1.2,1.4,1.4,1.6,0.12,'FFFFFF',0.5),envelope(s,1.9,2.0,AMBER,sx=1.5,sy=1.1)))
icon('c4',lambda s:(s.box(0.7,1.2,1.6,0.9,0.5,TEAL,0.35),s.box(2.5,1.2,0.9,1.6,0.5,AMBER,0.35),s.box(0.8,2.5,1.2,1.2,0.5,CORAL,0.35)))
icon('c5',lambda s:(person(s,1.4,2.0),s.box(2.2,1.3,1.1,1.4,0.1,'FFFFFF',0.35),tick(s,2.4,1.6,0.48)))
icon('c6',lambda s:(s.box(0.8,1.5,1.2,1.2,0.6,SLATE,0.35),s.box(2.6,0.9,0.8,0.8,0.4,TEAL,0.35),s.box(2.6,2.0,0.8,0.8,0.4,AMBER,0.35),s.box(2.6,3.1,0.8,0.8,0.4,CORAL,0.35),line3(s,(1.4,2.1),(3.0,1.3),0.4),line3(s,(1.4,2.1),(3.0,2.4),0.4),line3(s,(1.4,2.1),(3.0,3.5),0.4)))
