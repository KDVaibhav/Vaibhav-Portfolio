from iso5 import *
s=Scene(2000,1500,'FFFFFF',1000,160,48)
g=0.12; C=4.0; H=4.2
hx=C+g
cells={'email':(hx,0),'call':(0,hx),'sms':(hx+H+g,hx),'web':(hx,hx+H+g),'content':(hx+H+g,hx+H+g)}
hub=(hx,hx)
def mid(c,w=C): return (c[0]+w/2,c[1]+w/2)
hc=(hx+H/2,hx+H/2)
rk={'email':1,'call':2,'sms':4,'web':5,'content':6}
# routes
def route_cell(k):
    c=cells[k]; cc=mid(c,C if k not in () else C)
    return cc
sz={'email':(C,C),'call':(C,C),'sms':(C,C),'web':(C,C),'content':(C,C)}
# cells are C x C; hub H x H placed centre; use cell origin so they touch hub edges
cells={'email':(hx+(H-C)/2,0),'call':(0,hx+(H-C)/2),'sms':(hx+H+g,hx+(H-C)/2),'web':(hx+(H-C)/2,hx+H+g),'content':(hx+H+g,hx+H+g)}
cen={k:(v[0]+C/2,v[1]+C/2) for k,v in cells.items()}
edge={'email':(hc[0],hx),'call':(hx,hc[1]),'sms':(hx+H,hc[1]),'web':(hc[0],hx+H)}
K={}
for k,v in cells.items():
    seg=[[cen[k],edge[k]]] if k in edge else [[cen[k],(hx+H+g,hx+H+g*0)]]
    if k=='content': seg=[[cen[k],(cen['web'][0]+C/2+g/2,cen[k][1])] ,[cen[k],(cen[k][0],cen['sms'][1]+C/2+g/2)]]
    seg=[[cen[k],(edge[k][0],edge[k][1])]] if k in edge else seg
    K[k]=plat2(s,v[0],v[1],C,C,0.5,rk[k],route=seg)
hubseg=[[hc,edge[k]] for k in edge]
kh,zh=plat2(s,hx,hx,H,H,0.85,3,route=hubseg)
kb,z=K['email']; envelope(s,kb,cen['email'][0]-1.5,cen['email'][1]-1.0,z,3.0,2.0)
kb,z=K['call']; phone2(s,kb,cen['call'][0]-0.8,cen['call'][1]-0.2,z,'call')
kb,z=K['sms']; phone2(s,kb,cen['sms'][0]-0.8,cen['sms'][1]-0.2,z,'msg')
kb,z=K['web']; browser(s,kb,cen['web'][0]-1.35,cen['web'][1]-0.2,z)
kb,z=K['content']; phone2(s,kb,cen['content'][0]-0.8,cen['content'][1]-0.2,z,'post')
rack2(s,kh,hx+0.7,hx+0.7,zh); db2(s,kh,hx+3.2,hx+1.4,zh); desk2(s,kh,hx+0.9,hx+2.5,zh)
def tg(k,t,st,dx,dy,fx,fy): tag(s,cells[k][0]+fx*C,cells[k][1]+fy*C,0.5,t,st,size=17,dx=dx,dy=dy)
tg('email','Email  In demo','In demo',60,-44,0.5,0)
tg('call','Call  Planned','Planned',-70,-2,0,0.5)
tg('sms','SMS / WhatsApp  Planned','Planned',90,2,1,0.5)
tg('web','Web visit  Planned','Planned',0,26,0.5,1)
tg('content','Content / social  In demo','In demo',0,26,0.5,1)
s.save('img/s_system2.png',pad=14)
