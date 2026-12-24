const P=require('pptxgenjs');const fs=require('fs');
const p=new P(); p.layout='LAYOUT_WIDE';
// WareIQ public site palette: navy 034D83, cyan 46C1D4, greys F2F2F2 / EFF3F4 / 5A5A5A. Font: Arial (site uses Titillium Web / Inter).
const INK='0B2A45',INK2='5A5A5A',TEAL='034D83',SAND='EFF3F4',RULE='E3E8EB',W='FFFFFF',AMBER='46C1D4',CORAL='D9826B',SLATE='8FA3B5',CY='46C1D4';
const H='Arial',B='Arial';
function base(title,kicker,n){const s=p.addSlide();s.background={color:W};
 s.addText(kicker.toUpperCase(),{x:0.7,y:0.4,w:9,h:0.3,fontFace:B,fontSize:12,color:CY,bold:true,charSpacing:2});
 s.addText(title,{x:0.7,y:0.72,w:11.9,h:0.9,fontFace:H,fontSize:30,bold:true,color:TEAL,valign:'top'});
 s.addShape(p.ShapeType.line,{x:0.7,y:6.9,w:11.9,h:0,line:{color:RULE,width:1}});
 s.addText('Agentic GTM for WareIQ',{x:0.7,y:6.95,w:6,h:0.3,fontFace:B,fontSize:10,color:INK2});
 s.addText(String(n),{x:11.9,y:6.95,w:0.7,h:0.3,fontFace:B,fontSize:10,color:INK2,align:'right'});
 return s;}
function imgA(s,f,x,y,w,maxh){const b=fs.readFileSync('img/'+f);const iw=b.readUInt32BE(16),ih=b.readUInt32BE(20);let h=w*ih/iw,ww=w;if(maxh&&h>maxh){h=maxh;ww=h*iw/ih;x+=(w-ww)/2;}s.addImage({path:'img/'+f,x,y,w:ww,h});
 const cj='img/'+f.replace('.png','.chips.json');
 if(fs.existsSync(cj)){const J=JSON.parse(fs.readFileSync(cj));const k=ww/iw;
  J.chips.forEach(c=>{const wpx=(c.w-20)*1.14+24;const cw=wpx*k,ch=c.h*k;const fsz=Math.max(6,c.size*k*72*0.98);
   s.addText(c.text,{x:x+c.cx*k-cw/2,y:y+c.cy*k-ch/2,w:cw,h:ch,shape:p.ShapeType.roundRect,rectRadius:ch/2,fill:{color:c.fill},line:{color:'DCD6D0',width:0.5},fontFace:B,fontSize:fsz,bold:true,color:c.fg,align:'center',valign:'middle',margin:0,wrap:false});});}
 return h;}
// main slide: big headline left, one scene
function hero(n,head,sub,wide){const s=p.addSlide();s.background={color:W};
 s.addShape(p.ShapeType.rect,{x:0.7,y:0.75,w:0.7,h:0.08,fill:{color:CY},line:{color:CY}});
 s.addText(head,{x:0.7,y:1.0,w:wide?11.5:4.7,h:2.0,fontFace:H,fontSize:wide?36:34,bold:true,color:TEAL,valign:'top',margin:0});
 if(sub) s.addText(sub,{x:0.7,y:3.3,w:4.4,h:1.6,fontFace:B,fontSize:17,color:INK2,valign:'top',margin:0});
 s.addText('Agentic GTM for WareIQ',{x:0.7,y:7.0,w:6,h:0.3,fontFace:B,fontSize:10,color:INK2});
 s.addText(String(n),{x:11.9,y:7.0,w:0.7,h:0.3,fontFace:B,fontSize:10,color:INK2,align:'right'});
 return s;}
function legend(s,x,y,full){const L=[['In demo',TEAL,'Built for the hackathon run'],['Next',CY,'After the demo'],['Planned','8FA3B5','Needs consent, legal or setup first']];
 L.forEach((l,i)=>{const yy=y+i*0.42;s.addShape(p.ShapeType.roundRect,{x,y:yy,w:0.95,h:0.28,fill:{color:l[1]},line:{color:l[1]},rectRadius:0.08});
 s.addText(l[0],{x,y:yy,w:0.95,h:0.28,fontFace:B,fontSize:10,bold:true,color:W,align:'center',valign:'middle',margin:0});
 s.addText(l[2],{x:x+1.1,y:yy,w:3.6,h:0.28,fontFace:B,fontSize:11.5,color:INK2,valign:'middle',margin:0});});}
let n=1,s;
// 1 title
s=p.addSlide(); s.background={color:W};
s.addShape(p.ShapeType.rect,{x:0.8,y:1.55,w:0.7,h:0.08,fill:{color:CY},line:{color:CY}});
s.addText('WAREIQ HACKATHON',{x:0.8,y:1.75,w:6,h:0.4,fontFace:B,fontSize:14,color:CY,bold:true,charSpacing:3,margin:0});
s.addText('Agentic GTM',{x:0.8,y:2.25,w:6.2,h:1.2,fontFace:H,fontSize:54,bold:true,color:TEAL,margin:0});
s.addText('Find sellers who need a shipping partner and bring them to WareIQ. Decide who to reach. Draft the outreach. A human approves.',{x:0.8,y:3.7,w:5.6,h:1.4,fontFace:B,fontSize:18,color:INK2,valign:'top',margin:0});
s.addText('Public data only. Nothing is sent without human approval.',{x:0.8,y:6.6,w:7,h:0.4,fontFace:B,fontSize:12,color:INK2,margin:0});
imgA(s,'v_title.png',6.6,1.3,6.3,5.0);
// 2 problem
s=hero(++n,'Sellers pick whoever reaches them first','');
s.addText('~125k',{x:0.7,y:3.0,w:5,h:1.3,fontFace:H,fontSize:72,bold:true,color:CY,margin:0});
s.addText('live Indian Shopify stores, mostly small',{x:0.7,y:4.45,w:4.8,h:0.8,fontFace:B,fontSize:18,color:INK,valign:'top',margin:0});
s.addText('Third-party estimate (Store Leads, Installmap). Each shop is a store. Blue awnings are illustrative: stores a partner reaches first.',{x:0.7,y:5.5,w:4.6,h:1,fontFace:B,fontSize:11,color:INK2,valign:'top',margin:0});
imgA(s,'v_city.png',5.4,1.3,7.6,5.2);
// 3 journey
s=hero(++n,'Where a seller meets WareIQ','');
s.addText('A seller signs up. WareIQ stores and ships the orders. The buyer gets the parcel.',{x:0.7,y:3.0,w:4.4,h:1.1,fontFace:B,fontSize:16,color:INK,valign:'top',margin:0});
s.addText('Per WareIQ\'s public site: a 3PL network of 20+ fulfilment centres, reaching 27,000+ pincodes in India.',{x:0.7,y:4.2,w:4.4,h:0.9,fontFace:B,fontSize:12.5,color:INK2,valign:'top',margin:0});
s.addShape(p.ShapeType.roundRect,{x:0.7,y:5.25,w:4.5,h:1.0,fill:{color:'EAF7FA'},line:{color:CY,width:1.25},rectRadius:0.1});
s.addText('Agentic GTM works before step 1. It finds sellers who need a shipping partner and brings them to sign-up.',{x:0.85,y:5.3,w:4.2,h:0.9,fontFace:B,fontSize:12.5,bold:true,color:TEAL,valign:'middle',margin:0});
imgA(s,'v_journey.png',5.4,1.4,7.6,5.0);
s.addText('Source: wareiq.com (public pages). Illustrative scene, not WareIQ artwork.',{x:5.4,y:6.5,w:7.4,h:0.3,fontFace:B,fontSize:10.5,color:INK2,margin:0});
// 4 system
s=hero(++n,'Two systems, one hub','');
imgA(s,'v_system.png',4.4,1.6,8.8,4.4);
s.addText([{text:'Content is one to many. Outbound is one to one. Both share the company brain and your approval.',options:{breakLine:true}},{text:' ',options:{breakLine:true}},{text:'Content system (inbound)',options:{bold:true,color:TEAL,breakLine:true}},{text:'In: what the market and competitors talk about. Out: reach and clicks.',options:{breakLine:true}},{text:' ',options:{breakLine:true}},{text:'Outbound system',options:{bold:true,color:TEAL,breakLine:true}},{text:'In: a seller list and buying signals. Out: replies and meetings.'}],{x:0.7,y:2.3,w:3.7,h:2.6,fontFace:B,fontSize:12,color:INK2,valign:'top',margin:0});
legend(s,0.7,5.0,true);
s.addText('Illustrative. Radar, scheduling, attribution (PostHog), SMS, calls and web visits are not in the demo. Demo runs on one machine.',{x:0.7,y:6.2,w:11.9,h:0.4,fontFace:B,fontSize:10.5,color:INK2,margin:0});
// 4 pipeline
s=hero(++n,'One loop. Email and posts ride the same flow.','Find, make, check, approve, send. The hub keeps the facts and the rules. Sending is a dry run.');
imgA(s,'v_loop.png',5.2,1.0,7.4,5.4);
legend(s,0.7,5.0,true);
s.addText('Next: signals, contact check, sequences, reply loop, competitor radar (public sources). Planned: UTM attribution via PostHog, deliverability setup, Postiz posting (WareIQ-hosted).',{x:0.7,y:6.2,w:4.5,h:0.7,fontFace:B,fontSize:10,color:INK2,valign:'top',margin:0});
// 5 trust
s=hero(++n,'Every claim is checked. A person decides.','',1);
[['v_t1','Company brain','Every claim traces to a source.'],['v_t2','Critic','A second pass checks each draft.'],['v_t3','You approve','Nothing leaves without a person.']].forEach((c,i)=>{const x=0.7+i*4.1;
 s.addShape(p.ShapeType.roundRect,{x,y:2.1,w:3.8,h:4.1,fill:{color:W},line:{color:RULE,width:1.25},rectRadius:0.12});
 imgA(s,c[0]+'.png',x+0.2,2.25,3.4,2.04);
 s.addText(c[1],{x:x+0.3,y:4.55,w:3.2,h:0.45,fontFace:H,fontSize:20,bold:true,color:TEAL,margin:0});
 s.addText(c[2],{x:x+0.3,y:5.1,w:3.3,h:0.7,fontFace:B,fontSize:14,color:INK2,valign:'top',margin:0});});
s.addText('Public data only. Legal review before any live send.',{x:0.7,y:6.55,w:8,h:0.3,fontFace:B,fontSize:12,color:INK2,margin:0});
// 6 architecture
s=hero(++n,'Real software, in five layers','Console, orchestrator, queues, workers with a gate, one database and the company brain. Radar and attribution sit beside it, not built yet. Stack proposed, to confirm.');
imgA(s,'v_layers.png',5.3,1.45,7.3,4.88);
// 7 console
s=hero(++n,'One console to review and approve','Each draft shows its source facts. Approve or reject. Every action is logged.');
imgA(s,'v_console.png',5.4,1.0,7.5,5.6);
// 8 demo
s=hero(++n,'The demo: one live run, about five minutes','Seed list in. Top 10 with reasons. Drafts for review. Approve three. Sending and posting are dry runs.');
imgA(s,'v_demo.png',5.4,1.1,7.6,5.5);
legend(s,0.7,5.2,false);
// 9 roadmap
s=hero(++n,'From demo to full system','');
[['Now','Platform, Find, drafts. Dry run only.'],['Next','Licensed list, signals, replies, competitor radar, UTM links. Planned: PostHog, WareIQ-hosted Postiz.'],['Then','More agents and channels.']].forEach((r,i)=>{const y=2.7+i*1.3;
 s.addText(r[0],{x:0.7,y,w:1.2,h:0.4,fontFace:H,fontSize:20,bold:true,color:[TEAL,TEAL,TEAL][i],margin:0});
 s.addText(r[1],{x:0.7,y:y+0.45,w:4.4,h:0.8,fontFace:B,fontSize:14,color:INK2,valign:'top',margin:0});});
imgA(s,'v_roadmap.png',5.2,1.5,7.9,4.9);
// value model 1: time across limbs
s=hero(++n,'Time saved across every limb',' ',true);
const PH='8FA3B5';
function card(x,y,w,h,col,dash){s.addShape(p.ShapeType.roundRect,{x,y,w,h,fill:{color:col},line:{color:dash?PH:col,dashType:dash?'dash':'solid',width:1},rectRadius:0.08});}
function stat(x,y,w,big,small,col,h,tight){h=h||1.25;card(x,y,w,h,'F2F2F2',true);s.addText(big,{x:x-0.05,y:y+0.08,w:w+0.1,h:0.55,fontFace:H,fontSize:tight?17:20,bold:true,color:col||TEAL,align:'center',valign:'middle',margin:0});s.addText(small,{x:x+0.05,y:y+0.65,w:w-0.1,h:h-0.7,fontFace:B,fontSize:10,color:INK2,align:'center',valign:'top',margin:0});}
s.addText('Hours a week to bring sellers to WareIQ: by hand versus with the system (illustrative)',{x:0.5,y:1.68,w:9.5,h:0.3,fontFace:B,fontSize:13,bold:true,color:INK2,margin:0});
s.addText('Grey = by hand. Blue = with the system, people only review. Bars are scaled within each row.',{x:0.5,y:1.97,w:9.5,h:0.25,fontFace:B,fontSize:10.5,italic:true,color:INK2,margin:0});
const LIMBS=[['Market research','Weekly briefs on stores and categories',10,3,'10 h to 3 h'],
['Competitor radar and signals','Watch public pages, flag changes',6,2,'6 h to 2 h'],
['Content','10 posts and pages: 90 min by hand, 30 min review',15,5,'15 h to 5 h'],
['Outbound','2,500 sellers a week: 20 min by hand, 3 min review',833,125,'833 h to 125 h'],
['Follow-up','500 open conversations: 4 min by hand, 1 min review',33,8,'33 h to 8 h'],
['Reporting','Weekly summary of what ran and what worked',5,1,'5 h to 1 h']];
LIMBS.forEach((l,i)=>{const y=2.32+i*0.67;
 card(0.5,y,9.5,0.6,i%2?'FFFFFF':'EFF3F4',false);
 s.addText(l[0],{x:0.6,y:y+0.03,w:3.5,h:0.3,fontFace:H,fontSize:12.5,bold:true,color:TEAL,margin:0,valign:'middle'});
 s.addText(l[1],{x:0.6,y:y+0.31,w:3.55,h:0.28,fontFace:B,fontSize:9,color:INK2,margin:0,valign:'middle'});
 const bw=3.0,w1=bw,w2=Math.max(0.06,bw*l[3]/l[2]);
 s.addShape(p.ShapeType.rect,{x:4.2,y:y+0.1,w:w1,h:0.17,fill:{color:'A9B4BD'},line:{color:'A9B4BD'}});
 s.addShape(p.ShapeType.rect,{x:4.2,y:y+0.34,w:w2,h:0.17,fill:{color:TEAL},line:{color:TEAL}});
 s.addText(l[4],{x:7.4,y:y+0.05,w:1.45,h:0.52,fontFace:B,fontSize:11,bold:true,color:INK,margin:0,valign:'middle'});
 s.addText('saves '+(l[2]-l[3])+' h',{x:8.85,y:y+0.05,w:1.1,h:0.52,fontFace:B,fontSize:11,bold:true,color:TEAL,margin:0,valign:'middle',align:'right'});
});
imgA(s,'v_time.png',10.35,1.75,2.4,1.75);
stat(10.35,3.6,2.4,'~760 h','saved a week in total. About 900 h by hand, 144 h with the system.',TEAL,1.45);
stat(10.35,5.15,2.4,'~50 h','saved a week without outbound. Outbound is 90% of the hours.','5A5A5A',1.25);
s.addText('Formula: hours saved = items a week x (minutes by hand minus minutes to review) / 60. Outbound uses the 10,000 a month target (about 2,500 a week).',{x:0.5,y:6.42,w:12.3,h:0.25,fontFace:B,fontSize:10,color:INK2,valign:'top',margin:0});
s.addText('Assumptions, not results. Minutes and counts are our placeholders; WareIQ replaces them. Limbs beyond the demo are Next or Planned.',{x:0.5,y:6.68,w:12.3,h:0.25,fontFace:B,fontSize:10,bold:true,color:INK2,valign:'top',margin:0});
// value model 2: revenue range
s=hero(++n,'What it could add: a range',' ',true);
s.addText('Target volume',{x:0.5,y:1.68,w:3,h:0.25,fontFace:B,fontSize:11,bold:true,color:INK2,margin:0});
card(0.5,1.95,3.3,1.25,'F2F2F2',true);
s.addText('10,000',{x:0.5,y:1.98,w:3.3,h:0.55,fontFace:H,fontSize:28,bold:true,color:TEAL,align:'center',valign:'middle',margin:0});
s.addText('sellers a month. Shopify first, Amazon sellers later.',{x:0.6,y:2.55,w:3.1,h:0.6,fontFace:B,fontSize:10.5,color:INK2,align:'center',valign:'top',margin:0});
s.addText('Value per seller (WareIQ figure to confirm)',{x:4.05,y:1.68,w:5.5,h:0.25,fontFace:B,fontSize:11,bold:true,color:INK2,margin:0});
[['~500','orders a month (about 20 a day)'],['Rs 15','margin per order'],['Rs 7,500','a month'],['Rs 90k','a year per seller']].forEach((r,i)=>{const w=1.3,x=4.05+i*1.38;stat(x,1.95,w,r[0],r[1],i==3?TEAL:'5A5A5A',1.25,true);});
s.addText('Assumption, to be confirmed by WareIQ.',{x:4.05,y:3.23,w:5.5,h:0.22,fontFace:B,fontSize:10,italic:true,color:INK2,margin:0});
imgA(s,'v_journey_s.png',10.15,1.6,2.7,1.55);
s.addText('Seller signs up, warehouse, shipping, delivery: won sellers ship through WareIQ',{x:9.75,y:3.15,w:3.2,h:0.36,fontFace:B,fontSize:8.5,color:INK2,align:'center',valign:'top',margin:0});
const CASES=[['Low',2,15,15,'200','30','4.5','Rs 4 lakh','A8B4BE'],['Base',4,25,20,'400','100','20','Rs 18 lakh',CY],['High',6,35,25,'600','210','52.5','Rs 47 lakh',TEAL]];
CASES.forEach((c,i)=>{const x=0.5+i*4.15,y=3.55,w=4.0;
 card(x,y,w,2.75,'FFFFFF',true);
 s.addShape(p.ShapeType.roundRect,{x:x+0.15,y:y+0.12,w:1.0,h:0.3,fill:{color:c[8]},line:{color:c[8]},rectRadius:0.08});
 s.addText(c[0]+' case',{x:x+0.15,y:y+0.12,w:1.0,h:0.3,fontFace:B,fontSize:10.5,bold:true,color:W,align:'center',valign:'middle',margin:0});
 const rows=[['10,000 reached','x '+c[1]+'% reply = '+c[4]+' replies'],['x '+c[2]+'% meeting','= '+c[5]+' meetings'],['x '+c[3]+'% win','= '+c[6]+' customers'],['x Rs 90k a year','each']];
 rows.forEach((r,j)=>{s.addText(r[0]+'  '+r[1],{x:x+0.2,y:y+0.55+j*0.38,w:w-0.4,h:0.34,fontFace:B,fontSize:11.5,color:INK,margin:0,valign:'middle'});});
 s.addText(c[7],{x:x+0.15,y:y+2.03,w:w-0.3,h:0.4,fontFace:H,fontSize:22,bold:true,color:TEAL,align:'center',valign:'middle',margin:0});
 s.addText('margin a year from one month of outreach',{x:x+0.15,y:y+2.44,w:w-0.3,h:0.24,fontFace:B,fontSize:9,color:INK2,align:'center',margin:0});
});
s.addText('Formula: sellers x reply rate x meeting rate x win rate x margin per seller a year. Ignores ramp-up, churn and cost.',{x:0.5,y:6.4,w:12.3,h:0.25,fontFace:B,fontSize:10.5,color:INK2,margin:0});
s.addText('Assumptions, not results. Reply, meeting and win rates are our round placeholders, with no source. WareIQ replaces every input with its own baseline.',{x:0.5,y:6.65,w:12.3,h:0.25,fontFace:B,fontSize:10.5,bold:true,color:INK2,margin:0});
// 10 decision
s=hero(++n,'The decision we need','Approve a small, legal-cleared reply pilot, with a named owner.');
s.addText('Needs: baseline data from WareIQ, a legal view on cold outreach, a named owner.',{x:0.7,y:5.0,w:4.7,h:1,fontFace:B,fontSize:13,color:INK2,valign:'top',margin:0});
imgA(s,'v_decision.png',5.6,1.3,7.2,5.2);
// 4 pipeline
s=base('Pipeline detail, with tags','Backup',++n);
const PL=[['Find','v_j1','Import + fetch worker','ICP and store list. Enrich: verified contact, role, one real fact. Contact check: Next','Public trends, saved with sources','Signals: hiring, launch, pain posts. Competitor radar, public news and social: Next'],
['Decide','v_j3','Score worker','Rank by fit, show the reasons','Rank ideas, offer 3 to 5. A person picks','Fit score tuned to the ICP'],
['Make','v_j4','Draft worker + harness','Personalized from graded real facts only. Sequence of 3 to 5 touches: email plus one social. Next','Script, copy, visuals for the picked type','Every claim traced to the company brain'],
['Check','v_j5','Critic + gate worker','Claims, consent, opt-out','Claims, platform rules','Opt-out honoured first'],
['Approve','v_j6','A person, in the console','One click per message','One click per post','No human, no send'],
['Send','v_j7','Send worker + Postiz','Dry run in the demo','Adapt per platform, then post via Postiz. Planned','Deliverability: own domain, warm-up, SPF/DKIM/DMARC, low volume. Planned'],
['Learn','v_a5','Learn worker','Reply loop: classify, route, book. Next','Results back to Decide','UTM tags per channel, PostHog. Planned. "No data" rule']];
['Email mode','Content mode','Guards, inputs'].forEach((t,i)=>{const y=[3.25,4.3,5.1][i],h=[1.0,0.75,0.85][i];
 s.addText(t,{x:0.35,y,w:0.95,h,fontFace:B,fontSize:10,bold:true,color:TEAL,valign:'middle'});});
PL.forEach((j,i)=>{const x=1.35+i*1.62,w=1.5;
 imgA(s,j[1]+'.png',x,1.45,w,0.9);
 s.addText(j[0],{x,y:2.35,w,h:0.35,fontFace:H,fontSize:16,color:INK,align:'center'});
 s.addText(j[2],{x,y:2.7,w,h:0.45,fontFace:B,fontSize:9.5,bold:true,color:TEAL,align:'center',valign:'top'});
 [[3.25,1.0,'FFFFFF','999999',j[3]],[4.3,0.75,SAND,SAND,j[4]],[5.1,0.85,'FFFFFF','999999',j[5]]].forEach((r,k)=>{
  s.addShape(p.ShapeType.rect,{x,y:r[0],w,h:r[1],fill:{color:r[2]},line:{color:r[3],width:0.75,dashType:k==2?'dash':'solid'}});
  s.addText(r[4],{x:x+0.08,y:r[0],w:w-0.16,h:r[1],margin:0,fontFace:B,fontSize:8.5,color:INK,align:'center',valign:'middle'});});
 if(i<6) s.addShape(p.ShapeType.line,{x:x+w,y:1.9,w:0.12,h:0,line:{color:TEAL,width:2,endArrowType:'triangle'}});});
s.addText('One orchestrator and one queue run both modes. A failed gate stops the item. Every step is logged and can be replayed. Items marked Next or Planned are not in the hackathon demo.',{x:0.35,y:6.1,w:12.6,h:0.6,fontFace:B,fontSize:11.5,color:INK2,valign:'top'});
s=base('Full architecture (proposed, to confirm)','Backup',++n);
imgA(s,'v_arch.png',0.3,1.5,7.6,4.9);
{const rows=[['Console, orchestrator','In demo','Web app, API, approvals, audit log. Planner, state machine, retries.'],['Queues, workers','In demo','Import, fetch, score, draft, send. Queue in PostgreSQL for the demo. LLM provider to pick.'],['Gate','In demo','Critic checks claims, consent, opt-out. A failed gate stops the item.'],['Company brain','In demo','Versioned facts with sources, and the rules.'],['Database','In demo','PostgreSQL system of record, snapshots, audit log. Metrics and traces: Planned.'],['External sources','Next','Public store pages: In demo. Signals feed: Next. Licensed store list: Planned, vendor not chosen.'],['Channels','In demo','Email and posts, dry run. SMS, calls, WhatsApp, web: Planned, same gate. Postiz (WareIQ-hosted): Planned.'],['Competitor radar','Next','Shipping and fulfilment competitors and aggregators. Public sources only. Feeds the company brain, content ideas, outreach angles.'],['Attribution','Planned','UTM source, medium, campaign per channel. Visits land on the web app. PostHog planned, not connected. Signal goes back to Learn.']];
 const col={'In demo':TEAL,'Next':CY,'Planned':'8FA3B5'};
 rows.forEach((r,i)=>{const y=1.35+i*0.55;
  s.addText(r[0],{x:8.3,y,w:1.3,h:0.5,fontFace:B,fontSize:9.5,bold:true,color:TEAL,valign:'top',margin:0});
  s.addShape(p.ShapeType.roundRect,{x:9.6,y:y+0.02,w:0.72,h:0.22,fill:{color:col[r[1]]},line:{color:col[r[1]]},rectRadius:0.06});
  s.addText(r[1],{x:9.6,y:y+0.02,w:0.72,h:0.22,fontFace:B,fontSize:8,bold:true,color:W,align:'center',valign:'middle',margin:0});
  s.addText(r[2],{x:10.4,y,w:2.75,h:0.54,fontFace:B,fontSize:8,color:INK2,valign:'top',margin:0});});}
s.addText('Demo runs on one machine. Stack proposed, to confirm. Store list is licensed; vendor and price not chosen. Legal reviews vendor, Shopify and cold email terms first. SMS and calls need consent and opt-out rules (DND in India).',{x:0.7,y:6.4,w:11.9,h:0.45,fontFace:B,fontSize:9.5,color:INK2,valign:'top',margin:0});
// 5 test
s=base('First test of Find on 93 Indian Shopify stores','Backup',++n);
[['93','Indian Shopify stores, from public brand lists'],['12 of 93','name a shipping partner on public pages'],['29 of 93','mention cash on delivery']].forEach((t,i)=>{
 s.addText(t[0],{x:0.9+i*4.1,y:1.9,w:3.9,h:1.3,fontFace:H,fontSize:56,color:TEAL});
 s.addText(t[1],{x:0.9+i*4.1,y:3.3,w:3.6,h:0.9,fontFace:B,fontSize:18,color:INK,valign:'top'});});
s.addText('Only 4 name an aggregator. WareIQ appears in none. So Find ranks on other signals, not on who they use today.',{x:0.9,y:4.7,w:11.2,h:0.8,fontFace:B,fontSize:17,color:INK,valign:'top'});
s.addText('129 brands from public MerchantData lists; 93 reachable and confirmed Shopify. Homepage and shipping-page text, Nov 25. Mostly well-known brands and a likely undercount: a first signal, not the small-seller segment.',{x:0.9,y:5.7,w:11.2,h:0.7,fontFace:B,fontSize:12,color:INK2,valign:'top'});
p.writeFile({fileName:'agentic-gtm-wareiq-pitch.pptx'}).then(()=>console.log('ok'));
