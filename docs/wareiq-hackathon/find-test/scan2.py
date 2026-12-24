import subprocess,json,re,concurrent.futures as cf
def doms(f):
    t=open(f).read(); out=[]
    for m in re.finditer(r'favicons\?domain=([^&]+)&',t):
        d=m.group(1).lower()
        if d not in out: out.append(d)
    return out
seen={}
for src,f in [('shopify100','/tmp/lb.txt'),('d2c100','/tmp/L_top-100-d2c-brands-in-india.txt'),('fastgrow','/tmp/L_fastest-growing-d2c-brands-india.txt')]:
    for i,d in enumerate(doms(f),1):
        if d not in seen: seen[d]={'src':src,'rank':i}
bad=('shop.atherenergy.com','shop.tvsmotor.com','voltas.com','westside.com','myraymond.com','sabyasachi.com','manishmalhotra.in','nicobar.com')
for b in bad: seen.pop(b,None)
print(len(seen))
AGG={'shiprocket':'Shiprocket','shipway':'Shipway','nimbuspost':'NimbusPost','delhivery':'Delhivery','blue dart':'Blue Dart','bluedart':'Blue Dart','ecom express':'Ecom Express','xpressbees':'Xpressbees','shadowfax':'Shadowfax','ithink':'iThink','clickpost':'ClickPost','aftership':'AfterShip','shipyaari':'Shipyaari','dtdc':'DTDC','ekart':'Ekart','pickrr':'Pickrr','shipmozo':'Shipmozo','wareiq':'WareIQ','india post':'India Post','amazon shipping':'Amazon Shipping','ecomexpress':'Ecom Express'}
AGGR={'Shiprocket','Shipway','NimbusPost','iThink','Shipyaari','Pickrr','Shipmozo','ClickPost','AfterShip','WareIQ'}
def get(u):
    try: return subprocess.run(['tools','web_fetch','--url',u],capture_output=True,text=True,timeout=50).stdout
    except Exception: return ''
def scan(d):
    r={'domain':d,**seen[d]}
    h=get(f'https://{d}/'); sp=get(f'https://{d}/policies/shipping-policy'); pj=get(f'https://{d}/products.json?limit=1')
    r['reachable']=len(h)>800 and 'fetch failed' not in h[:300]
    r['shopify']='{"products"' in pj
    txt=(h+' '+sp).lower()
    r['carriers']=sorted({v for k,v in AGG.items() if k in txt})
    r['aggregator']=[c for c in r['carriers'] if c in AGGR]
    r['cod']=('cash on delivery' in txt) or (re.search(r'\bcod\b',txt) is not None)
    r['policy_ok']=len(sp)>600 and 'fetch failed' not in sp[:300]
    r['intl']=('international' in txt) or ('worldwide' in txt)
    return r
with cf.ThreadPoolExecutor(8) as ex: res=list(ex.map(scan,list(seen)))
json.dump(res,open('/tmp/scan2.json','w'))
print(len(res),sum(r['reachable'] for r in res),sum(r['shopify'] for r in res))
