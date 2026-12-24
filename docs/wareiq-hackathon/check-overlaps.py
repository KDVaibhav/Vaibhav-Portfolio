import sys,io
from pptx import Presentation
from pptx.util import Pt
from PIL import Image, ImageFont, ImageFilter
import numpy as np
FR='/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
FB='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
K=1.10; E=96/914400
fc={}
def font(sz,b):
    k=(round(sz*4),b)
    if k not in fc: fc[k]=ImageFont.truetype(FB if b else FR,max(1,int(round(sz*96/72*4))))
    return fc[k]
def tw(t,sz,b): return font(sz,b).getlength(t)/4*K
def wrap(t,sz,b,maxw,nowrap):
    if nowrap: return [t]
    words=t.split(' ');lines=[];cur=''
    for w in words:
        c=(cur+' '+w).strip()
        if tw(c,sz,b)<=maxw or not cur: cur=c
        else: lines.append(cur);cur=w
    lines.append(cur);return lines
def textrect(sh):
    tf=sh.text_frame
    bx,by,bw,bh=[v*E for v in (sh.left,sh.top,sh.width,sh.height)]
    ml,mr,mt,mb=[(getattr(tf,'margin_'+a) or 0)*E for a in ('left','right','top','bottom')]
    nowrap = tf.word_wrap is False
    aw=bw-ml-mr
    L=[]  # (text,size,bold,align)
    for p in tf.paragraphs:
        runs=p.runs
        if not runs: 
            L.append(('',12,False,p.alignment));continue
        txt=''.join(r.text for r in runs); r0=runs[0]
        sz=r0.font.size.pt if r0.font.size else 18; b=bool(r0.font.bold)
        # per-run sizes: use max
        sz=max((r.font.size.pt if r.font.size else sz) for r in runs)
        b=any(r.font.bold for r in runs)
        for ln in txt.split('\n'):
            for w in wrap(ln,sz,b,aw,nowrap): L.append((w,sz,b,p.alignment))
    lh=[sz*96/72*1.2 for _,sz,_,_ in L]; H=sum(lh)
    from pptx.enum.text import MSO_ANCHOR
    va=tf.vertical_anchor
    top=by+mt if va in (None,MSO_ANCHOR.TOP) else (by+(bh-H)/2 if va==MSO_ANCHOR.MIDDLE else by+bh-mb-H)
    x0=1e9;x1=-1e9
    for (w,sz,b,al),h in zip(L,lh):
        wd=tw(w,sz,b)
        a=int(al) if al is not None else 1
        if a==2: lx=bx+ml+(aw-wd)/2   # center
        elif a==3: lx=bx+ml+aw-wd
        else: lx=bx+ml
        x0=min(x0,lx);x1=max(x1,lx+wd)
    return (x0,top,x1,top+H),H>bh-mt-mb+2,(bx,by,bx+bw,by+bh)
def inkmask(sh):
    im=Image.open(io.BytesIO(sh.image.blob)).convert('RGB')
    a=np.asarray(im).astype(int); bg=a[0,0]
    ink=(np.abs(a-bg).sum(2)>36)
    lum=a.mean(2)
    from scipy import ndimage
    obj=ndimage.binary_opening(lum<175,structure=np.ones((5,5)))
    return ink,obj
def run(path,verbose=True):
    P=Presentation(path);W=P.slide_width*E;Hh=P.slide_height*E
    res={}
    for n,s in enumerate(P.slides,1):
        texts=[];pics=[];conts=[];hits=[]
        for sh in s.shapes:
            x,y,w,h=[v*E for v in (sh.left,sh.top,sh.width,sh.height)]
            if sh.shape_type==13:
                ink,obj=inkmask(sh)
                sx=w/ink.shape[1]; sy=h/ink.shape[0]
                ys,xs=np.where(ink)
                r=(x+xs.min()*sx,y+ys.min()*sy,x+(xs.max()+1)*sx,y+(ys.max()+1)*sy)
                pics.append(dict(r=r,ink=ink,obj=obj,box=(x,y,w,h),name=sh.name))
            elif sh.has_text_frame and sh.text_frame.text.strip():
                r,ovf,box=textrect(sh)
                chip=(sh.shape_type==1 and h<40 and w<400 and sh.fill.type==1) 
                t=sh.text_frame.text.strip().replace('\n',' ')[:26]
                texts.append(dict(r=r,t=t,chip=chip,box=box))
                if ovf: hits.append(f'OVERFLOW text box "{t}" needs more height at +10% width')
            else:
                if sh.has_text_frame: continue
                if w>8 and h>8 and not (w>W*0.95): conts.append(dict(r=(x,y,x+w,y+h),name=sh.name+'@%.0f,%.0f,%.0f,%.0f'%(x,y,x+w,y+h)))
        def inter(a,b):
            return min(a[2],b[2])-max(a[0],b[0]),min(a[3],b[3])-max(a[1],b[1])
        # edges
        for t in texts:
            r=t['r']
            if r[0]<12 or r[1]<12 or r[2]>W-12 or r[3]>Hh-12: hits.append(f'EDGE text "{t["t"]}" {r[0]:.0f},{r[1]:.0f},{r[2]:.0f},{r[3]:.0f}')
        for p in pics:
            r=p['r']
            if r[0]<12 or r[1]<12 or r[2]>W-12 or r[3]>Hh-12: hits.append(f'EDGE picture ink {r[0]:.0f},{r[1]:.0f},{r[2]:.0f},{r[3]:.0f}')
        # text-text
        for i in range(len(texts)):
            for j in range(i+1,len(texts)):
                a,b=texts[i],texts[j]
                ix,iy=inter(a['r'],b['r'])
                if ix>0 and iy>0: hits.append(f'OVERLAP text "{a["t"]}" x "{b["t"]}" ({ix:.0f}x{iy:.0f}px)')
                elif max(-ix,-iy)<5 and ix>-5 and iy>-5 and (ix>0 or iy>0) : hits.append(f'NEAR text "{a["t"]}" / "{b["t"]}" gap {max(-ix,-iy):.0f}px')
        # text-picture
        from scipy import ndimage
        for t in texts:
            for p in pics:
                ix,iy=inter(t['r'],p['r'])
                if ix<=-6 or iy<=-6: continue
                bx,by,bw,bh=p['box'];H_,W_=p['ink'].shape
                m=p['obj'] if t['chip'] else p['ink']
                m=ndimage.binary_dilation(m,iterations=2) if not t['chip'] else m
                x0=int((t['r'][0]-bx)/bw*W_)-0;x1=int((t['r'][2]-bx)/bw*W_)+1
                y0=int((t['r'][1]-by)/bh*H_);y1=int((t['r'][3]-by)/bh*H_)+1
                if t['chip']:
                    x0=int((t['box'][0]-bx)/bw*W_);x1=int((t['box'][2]-bx)/bw*W_)+1;y0=int((t['box'][1]-by)/bh*H_);y1=int((t['box'][3]-by)/bh*H_)+1
                x0=max(0,x0);y0=max(0,y0);x1=min(W_,x1);y1=min(H_,y1)
                if x1<=x0 or y1<=y0: continue
                cnt=int(m[y0:y1,x0:x1].sum())
                thr=25 if not t['chip'] else 40
                if cnt>thr: hits.append(f'{"CHIP over object" if t["chip"] else "TEXT over picture"} "{t["t"]}" ({cnt}px)')
        # pic-pic
        for i in range(len(pics)):
            for j in range(i+1,len(pics)):
                ix,iy=inter(pics[i]['r'],pics[j]['r'])
                if ix>0 and iy>0: hits.append(f'OVERLAP picture ink {i} x {j}')
        # containers: partial crossing
        for c in conts:
            cr=c['r']
            for t in texts:
                r=t['r'];ix,iy=inter(r,cr)
                if ix>0 and iy>0:
                    inside=r[0]>=cr[0]-1 and r[1]>=cr[1]-1 and r[2]<=cr[2]+1 and r[3]<=cr[3]+1
                    if not inside: hits.append(f'CROSS text "{t["t"]}" {r[0]:.0f},{r[1]:.0f},{r[2]:.0f},{r[3]:.0f} over edge of {c["name"]}')
            for p in pics:
                r=p['r'];ix,iy=inter(r,cr)
                if ix>0 and iy>0:
                    inside=r[0]>=cr[0]-1 and r[1]>=cr[1]-1 and r[2]<=cr[2]+1 and r[3]<=cr[3]+1
                    if not inside: hits.append(f'CROSS picture over edge of {c["name"]}')
        res[n]=hits
        if verbose:
            print(f'--- slide {n}: {len(hits)}')
            for h in hits: print('   ',h)
    return res
if __name__=='__main__': run(sys.argv[1])
