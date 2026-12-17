// League practice world: 100 made-up people using the academy from 1 Feb to 30 Apr 2027.
// Everything is generated from a fixed seed, so every visitor sees the same world. What people do here
// (attendance taken, notices posted, bills paid) is kept in this browser only (localStorage), never sent anywhere.
window.SIM=(()=>{
const KEY='league.practice.v1',START='2027-02-01',END='2027-04-30';
const seedRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const hash=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const R=key=>seedRng(hash(key))();            // stable random number for any key
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const D=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return ds(d)};
const wd=s=>D(s).getDay();
const days=(a,b)=>{const o=[];for(let s=a;s<=b;s=add(s,1))o.push(s);return o};
const HOLI={'2027-02-06':'설 연휴','2027-02-07':'설날','2027-02-08':'설 연휴','2027-02-09':'대체공휴일','2027-03-01':'삼일절','2027-03-03':'개학 준비 휴원'};
const HOLIEN={'설 연휴':'Seollal','설날':'Seollal','대체공휴일':'Substitute holiday','삼일절':'Independence Movement Day','개학 준비 휴원':'Closed'};
const isOpen=s=>s>=START&&s<=END&&!HOLI[s]&&wd(s)!==0;

// ---------- people ----------
const r=seedRng(20270201);
const SUR='김이박최정강조윤장임한오서신권황안송전홍'.split('');
const BOY='민준 서준 도윤 예준 시우 하준 주원 지호 지후 준우 건우 우진 선우 서진 유준 연우 은우 정우 시윤 이준'.split(' ');
const GIRL='서연 서윤 지우 서현 하은 하윤 민서 지유 윤서 채원 수아 지아 지윤 은서 다은 예은 수빈 소율 예린 하린'.split(' ');
const WOMAN='영희 미경 지현 수진 은정 혜진 민정 수정 소영 유진 나영 보람 지은 선영'.split(' '),MAN='성호 재훈 동현 상우 정민 현우 태준 지훈 경민 준호 승민 대현'.split(' ');
const OLDW='순자 영자 정숙 옥순 말순 춘자'.split(' '),OLDM='영수 영철 상철 광수 병철'.split(' ');
const people=[],students=[],classes=[];
const P=o=>{o.id=o.id||'u'+pad(people.length+1);people.push(o);return o};

// Real staff are named; part-time teachers and every family are made up.
P({id:'claire',role:'director',name:'Claire',kname:'원장님',age:null,device:'pc',comfort:4,lang:'ko',note:'원장 (full-time director)'});
P({id:'rnd',role:'admin',name:'Charlie Park',kname:'박찰리',age:null,device:'pc',comfort:5,lang:'en',note:'R&D, website, books'});
P({id:'desk1',role:'desk',name:'정수아',age:27,device:'pc',comfort:4,lang:'ko',note:'Front desk, weekdays 1-9 PM'});
P({id:'desk2',role:'desk',name:'최민아',age:45,device:'tablet',comfort:2,lang:'ko',note:'Front desk, part-time, Sat'});
const TEACH=[['t1','Emma Kim',29,'pc',5,'en'],['t2','Daniel Lee',34,'pc',4,'en'],['t3','Grace Yoon',26,'phone',5,'en'],['t4','Sophie Han',41,'tablet',3,'en'],['t5','Ryan Cho',24,'phone',4,'en']];
TEACH.forEach(([id,name,age,device,comfort,lang])=>P({id,role:'teacher',name,age,device,comfort,lang,note:'Part-time teacher'}));

// Classes: 3 정규반 (8 students, 3 hours, twice a week) + 12 Prep (2 hours, family picks 1-3 a week).
const REG=[['R1','정규반 A','Level 3–4',[1,3],'15:00','18:00','101','t1'],['R2','정규반 B','Level 5–6',[2,4],'15:00','18:00','101','t2'],['R3','정규반 C','Level 7–8',[1,3],'18:00','21:00','102','t1']];
REG.forEach(([id,name,lv,dws,s,e,room,t])=>classes.push({id,name,en:'Regular '+name.slice(-1),type:'정규반',level:lv,days:dws,start:s,end:e,room,teacher:t,cap:8}));
const PREP=[[1,'16:00','18:00'],[1,'18:00','20:00'],[2,'16:00','18:00'],[2,'18:00','20:00'],[3,'16:00','18:00'],[3,'18:00','20:00'],[4,'16:00','18:00'],[4,'18:00','20:00'],[5,'16:00','18:00'],[5,'18:00','20:00'],[6,'10:00','12:00'],[6,'13:00','15:00']];
const WDK='일월화수목금토',WDE=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
PREP.forEach(([d,s,e],i)=>classes.push({id:'P'+pad(i+1),name:'Prep '+WDK[d]+' '+s,en:'Prep '+WDE[d]+' '+s,type:'Prep',level:i%2?'Level 5–8':'Level 1–4',days:[d],start:s,end:e,room:['103','104'][i%2],teacher:['t3','t4','t5','t2'][i%4],cap:8}));

// Students: 72 children, 3 to 13 years old.
const GR=['7세','초1','초2','초3','초4','초5','초6','중1'],GRE={'7세':'Age 7','초1':'Grade 1','초2':'Grade 2','초3':'Grade 3','초4':'Grade 4','초5':'Grade 5','초6':'Grade 6','중1':'Grade 7'};
for(let i=0;i<72;i++){
  const boy=r()<.5,sur=pick(r,SUR),gi=Math.min(7,Math.floor(r()*8));
  const lvl=Math.max(1,Math.min(8,gi+(r()<.3?1:0)+(r()<.2?-1:0)));
  students.push({id:'s'+pad(i+1),pin:String(2000+((i*7919)%7000)),name:sur+(boy?pick(r,BOY):pick(r,GIRL)),sur,grade:GR[gi],level:lvl,classes:[],guardians:[],
    diligence:.55+r()*.43,base:38+lvl*3+Math.floor(r()*14),growth:.8+r()*2.2});
}
// placement: 24 in 정규반 by level, Prep for the rest (some do both)
const reg=[[],[],[]];
[...students].sort((a,b)=>R('reg'+a.id)-R('reg'+b.id)).forEach(s=>{const k=s.level<=4?0:s.level<=6?1:2;if(reg[k].length<8)reg[k].push(s)});
reg.forEach((l,k)=>l.forEach(s=>s.classes.push(classes[k].id)));
const preps=classes.filter(c=>c.type==='Prep');
students.forEach(s=>{
  const want=s.classes.length?(R('pp'+s.id)<.3?1:0):1+Math.floor(R('pw'+s.id)*2.2);
  const pool=preps.filter(c=>(c.level==='Level 1–4')===(s.level<=4));
  for(let n=0,t=0;n<want&&t<20;t++){const c=pool[Math.floor(R('pc'+s.id+t)*pool.length)];
    if(!s.classes.includes(c.id)&&students.filter(x=>x.classes.includes(c.id)).length<c.cap){s.classes.push(c.id);n++}}
  if(!s.classes.length)s.classes.push([...pool].sort((a,b)=>students.filter(x=>x.classes.includes(a.id)).length-students.filter(x=>x.classes.includes(b.id)).length)[0].id);
});

// Families: 91 guardians for 72 children (siblings, two parents, grandparents, one English-speaking dad).
const fam=[];let si=0;
while(si<students.length){const n=R('sib'+si)<.12&&si<students.length-1?2:1;const kids=students.slice(si,si+n);si+=n;
  kids.forEach(k=>k.sur=kids[0].sur);kids.forEach(k=>k.name=kids[0].sur+k.name.slice(1));fam.push(kids)}

let made=0;
fam.forEach((kids,fi)=>{
  const extra=made<91-fam.length?(R('two'+fi)<.36?1:0):0;
  const x=R('rel'+fi);const rels=[x<.68?'엄마':x<.78?'아빠':x<.9?'할머니':x<.95?'할아버지':'이모'];if(extra)rels.push(rels[0]==='엄마'?(R('r2'+fi)<.55?'아빠':'할머니'):'엄마');
  rels.forEach((rel,j)=>{made++;
    const old=rel==='할머니'||rel==='할아버지';const rr=seedRng(hash('p'+fi+j));
    const age=old?60+Math.floor(rr()*21):28+Math.floor(rr()*24);const fem=rel==='엄마'||rel==='이모'||rel==='할머니';
    const name=(fem?pick(rr,SUR):kids[0].sur)+(old?pick(rr,fem?OLDW:OLDM):pick(rr,fem?WOMAN:MAN));
    const en=fi===7&&rel==='아빠';
    const device=old?(rr()<.75?'phone':'tablet'):rr()<.85?'phone':rr()<.5?'pc':'tablet';
    const comfort=old?1+Math.floor(rr()*2):en?4:2+Math.floor(rr()*4);
    const p=P({role:'parent',name:en?'Mark '+['Wilson','Taylor'][fi%2]:name,age,device,comfort,lang:en?'en':'ko',big:old||age>55,rel,children:kids.map(k=>k.id),
      note:(old?'Grandparent, '+(comfort<2?'rarely uses apps':'uses KakaoTalk'):en?'English only':'')||''});
    kids.forEach(k=>k.guardians.push(p.id));
  })});
while(people.length<100){const k=students[people.length%students.length];const rr=seedRng(people.length);
  const p=P({role:'parent',name:k.sur+pick(rr,MAN),age:35+Math.floor(rr()*10),device:'phone',comfort:3,lang:'ko',rel:'아빠',children:[k.id],note:''});k.guardians.push(p.id)}

const byId=Object.fromEntries(people.map(p=>[p.id,p]));
const stu=Object.fromEntries(students.map(s=>[s.id,s]));
const cls=Object.fromEntries(classes.map(c=>[c.id,c]));
const studentsIn=cid=>students.filter(s=>s.classes.includes(cid));

// ---------- saved actions (this browser only) ----------
let S;
const blank=()=>({clock:'2027-02-01',att:{},hw:{},hwPosts:[],notices:[],reads:{},pays:{},reminders:{},consults:[],comments:{},approved:{},scores:{},moves:[],logins:{},tests:{},log:[]});
const load=()=>{try{S=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(_){S=blank()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}};
load();
const today=()=>S.clock;
const log=(who,what)=>{S.log.push({at:today(),who,what});if(S.log.length>2000)S.log.shift();save()};

// moved students (원장 placement)
const classesOf=sid=>{let c=[...stu[sid].classes];S.moves.filter(m=>m.sid===sid).forEach(m=>{c=c.filter(x=>x!==m.from);if(m.to&&!c.includes(m.to))c.push(m.to)});return c};
const roster=cid=>students.filter(s=>classesOf(s.id).includes(cid));

// ---------- schedule ----------
const sessions=date=>!isOpen(date)?[]:classes.filter(c=>c.days.includes(wd(date))).map(c=>({cid:c.id,date,key:c.id+'|'+date}));
const sessionsOf=(sid,a=START,b=END)=>{const cs=classesOf(sid).map(id=>cls[id]);const o=[];days(a,b).forEach(d=>{if(isOpen(d))cs.forEach(c=>{if(c.days.includes(wd(d)))o.push({cid:c.id,date:d,key:c.id+'|'+d})})});return o};
const t2m=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const m2t=m=>pad(Math.floor(m/60))+':'+pad(m%60);

// attendance: generated, unless someone took it in the practice
const attendance=(sid,ses)=>{
  const k=sid+'|'+ses.key;if(S.att[k])return S.att[k];
  if(ses.date>=today())return null; // today's is taken live by staff
  const s=stu[sid],x=R('a'+k),c=cls[ses.cid];
  const st=x<.045?'absent':x<.11?'late':'present';
  if(st==='absent')return {s:st,auto:1};
  const tin=t2m(c.start)+(st==='late'?6+Math.floor(R('l'+k)*20):-12+Math.floor(R('i'+k)*12));
  return {s:st,in:m2t(tin),out:m2t(t2m(c.end)+Math.floor(R('o'+k)*8)),auto:1};
};

// homework: one per class per week (Mon of week), unless a teacher posted their own
const HWT=['Vocabulary Unit {u}: 20 words + fill-in-the-blank test prep','Brainstorm page for Essay {u} (3 main ideas, thesis, hook)','Reading: 4 passages, answer questions, mark unknown words','Final draft of Essay {u} in the notebook','Prep words: write one sentence with each of the 5 words'];
const weekOf=s=>add(s,-((wd(s)+6)%7));
const homework=(cid,week)=>{
  const own=S.hwPosts.filter(h=>h.cid===cid&&h.week===week);if(own.length)return own;
  if(week<weekOf(START)||week>END)return [];
  const n=Math.round((D(week)-D(START))/864e5/7)+1;const t=HWT[(n+hash(cid))%HWT.length].replace('{u}',n);
  return [{id:'hw'+cid+week,cid,week,title:t,due:add(week,5),by:cls[cid].teacher}];
};
const hwStatus=(sid,h)=>{const k=sid+'|'+h.id;if(S.hw[k])return S.hw[k];if(h.due>=today())return null;
  const x=R(k);const d=stu[sid].diligence;return x<d?'done':x<d+.12?'late':'missing'};

// essays: one every two weeks per student, first and final draft, scored out of 100 (League rubric)
const RUB=[['hook','Hook',10],['bridge','Bridge',4],['thesis','Thesis',22],['body','Body',30],['concl','Conclusion',12],['lang','Language',22]];
const TOPIC=['My Favorite Place','A Day I Will Never Forget','Should Kids Have Phones?','The Best Pet','Why Reading Matters','My Hero','School Uniforms: Yes or No?','If I Could Fly'];
const split=(tot,key)=>{const o={};let left=tot;RUB.forEach(([k,,max],i)=>{const share=i===RUB.length-1?left:Math.max(0,Math.min(max,Math.round(max*tot/100+(R(key+k)-.5)*max*.35)));o[k]=Math.min(max,share);left-=o[k]});
  let sum=Object.values(o).reduce((a,b)=>a+b,0);for(const [k,,max] of RUB){while(sum<tot&&o[k]<max){o[k]++;sum++}while(sum>tot&&o[k]>0){o[k]--;sum--}}return o};
const essays=sid=>{
  const s=stu[sid],ses=sessionsOf(sid).filter((_,i,a)=>true);const out=[];
  // one essay every 14 days starting from the student's first class
  const first=ses[0];if(!first)return out;
  for(let i=0,d=first.date;d<=END;i++,d=add(d,14)){
    const sesAfter=ses.find(x=>x.date>=d);if(!sesAfter)break;const dt=sesAfter.date;
    const k=sid+'e'+i;const f=Math.max(20,Math.min(96,Math.round(s.base+i*s.growth*1.6+(R(k)-.5)*10)));
    const fin=Math.min(100,f+6+Math.floor(R(k+'f')*12));
    const own=S.scores[k]||{};
    out.push({id:k,n:i+1,title:TOPIC[(i+hash(sid))%TOPIC.length],date:dt,finalDate:add(dt,7),cid:sesAfter.cid,
      first:own.first??f,final:own.final??fin,parts:split(own.first??f,k),fparts:split(own.final??fin,k+'z'),teacher:cls[sesAfter.cid].teacher});
  }
  return out;
};
const essaysSeen=sid=>essays(sid).filter(e=>e.date<today()).map(e=>Object.assign({},e,{final:e.finalDate<today()?e.final:null}));

// vocab tests (Prep, every session, out of 20); under 16 = retest next session, 30 minutes before class
const vocab=(sid,ses)=>{const k=sid+'|'+ses.key;if(S.tests[k]!=null)return S.tests[k];if(ses.date>=today())return null;const a=attendance(sid,ses);if(!a||a.s==='absent')return null;
  const s=stu[sid];return Math.max(6,Math.min(20,Math.round(12+s.diligence*8+(R('v'+k)-.5)*7)))};
const retests=sid=>{const o=[];sessionsOf(sid).forEach((ses,i,a)=>{if(cls[ses.cid].type!=='Prep')return;const v=vocab(sid,ses);if(v!=null&&v<16){const nx=a.slice(i+1).find(x=>x.cid===ses.cid);if(nx)o.push({date:nx.date,time:m2t(t2m(cls[ses.cid].start)-30),cid:ses.cid,from:ses.date,score:v})}});return o};
const makeups=sid=>sessionsOf(sid,START,add(today(),-1)).filter(ses=>{const a=attendance(sid,ses);return a&&a.s==='absent'}).map(ses=>{let d=add(ses.date,1);while(wd(d)===0||!isOpen(d)||wd(d)===6&&false)d=add(d,1);while(wd(d)!==6)d=add(d,1);return{date:d,time:'13:00',cid:ses.cid,from:ses.date}});

// bills: monthly, issued on the 25th for next month, due on the 5th. Prices are the planning figures (not yet registered).
const PRICE={'정규반':430560,'Prep':35880};
const MONTHS=['2027-02','2027-03','2027-04'];
const bills=sid=>MONTHS.map(m=>{
  const cs=classesOf(sid).map(id=>cls[id]);const [y,mo]=m.split('-').map(Number);
  const nSes=c=>days(m+'-01',ds(new Date(y,mo,0))).filter(d=>isOpen(d)&&c.days.includes(wd(d))).length;
  const lines=cs.map(c=>({name:c.name,en:c.en,amt:c.type==='정규반'?PRICE['정규반']:PRICE.Prep*nSes(c),detail:c.type==='Prep'?nSes(c)+'회':'월',detailEn:c.type==='Prep'?nSes(c)+' classes':'monthly'}));
  const issued=add(m+'-01',-7+ (mo===2?0:0)),due=m+'-05';const id='b'+sid+m;
  let paid=S.pays[id]||null;
  if(!paid){const x=R('pay'+id);const late=x>.9?14+Math.floor(R('pl'+id)*12):x>.8?4+Math.floor(R('pk'+id)*5):-Math.floor(R('pe'+id)*8);const pd=add(due,late);
    if(pd<today()&&!(x>.975))paid={on:pd,how:R('h'+id)<.7?'카드':'계좌이체',auto:1}}
  return{id,sid,month:m,issued,due,lines,total:lines.reduce((a,l)=>a+l.amt,0),paid,reminded:S.reminders[id]||[]};
}).filter(b=>b.issued<=today());

// notices: seeded ones + what the 원장 posts in the practice
const NOTICE=[
 ['n1','2027-01-26','all','2월 개원 안내','2월 1일(월) 첫 수업입니다. 수업 10분 전까지 와 주세요. 첫 주에는 교재와 노트를 나눠 드립니다.'],
 ['n2','2027-02-02','all','설 연휴 휴원','2월 6일(토)부터 9일(화)까지 쉽니다. 빠진 수업은 보강 일정으로 알려 드립니다.'],
 ['n3','2027-02-15','all','레벨테스트 일정','3월 반 편성 레벨테스트는 2월 22일부터 27일까지입니다. 시간은 상담 메뉴에서 고를 수 있습니다.'],
 ['n4','2027-02-24','all','삼일절 휴원 및 3월 3일 휴원','3월 1일(월)과 3월 3일(수)은 쉽니다.'],
 ['n5','2027-03-08','R2','정규반 B 교실 변경','3월 9일부터 정규반 B는 102호에서 수업합니다.'],
 ['n6','2027-03-22','all','학부모 상담 주간','3월 29일부터 4월 3일까지 상담 주간입니다. 상담 메뉴에서 원하는 시간을 신청해 주세요.'],
 ['n7','2027-04-05','all','4월 에세이 대회','4월 24일(토) 교내 에세이 대회가 있습니다. 모든 레벨이 참가합니다.'],
 ['n8','2027-04-19','all','중간고사 기간 수업','4월 19일부터 30일까지 중학생은 시험 범위 위주로 수업합니다.'],
];
const NEN={n1:['Opening in February','First class is Monday 1 February. Please arrive 10 minutes early. Books and notebooks are handed out in the first week.'],n2:['Closed for Seollal','Closed Saturday 6 to Tuesday 9 February. Make-up classes will be announced.'],n3:['Level test dates','Level tests for March classes run 22 to 27 February. Pick a time under Consult.'],n4:['Closed 1 and 3 March','Closed Monday 1 March and Wednesday 3 March.'],n5:['Regular B moves room','From 9 March, Regular B is in room 102.'],n6:['Parent consultation week','29 March to 3 April. Ask for a time under Consult.'],n7:['April essay contest','Saturday 24 April. All levels take part.'],n8:['Exam period classes','19 to 30 April: middle-school students work on their exam range.']};
const notices=()=>[...NOTICE.map(([id,date,to,title,body])=>({id,date,to,title,body,en:NEN[id][0],bodyEn:NEN[id][1],by:'claire'})),...S.notices].filter(n=>n.date<=today()).sort((a,b)=>a.date<b.date?1:-1);
const noticeFor=p=>notices().filter(n=>n.to==='all'||(p.role!=='parent')||p.children.some(c=>classesOf(c).includes(n.to)));
const readAt=(nid,pid)=>{const k=nid+'|'+pid;if(S.reads[k])return S.reads[k];const p=byId[pid],n=notices().find(x=>x.id===nid);if(!n||n.by!=='claire'||S.notices.find(x=>x.id===nid))return null;
  const lag=Math.floor(R('rd'+k)*(7-p.comfort))+(p.comfort<2&&R('nr'+k)<.5?99:0);const d=add(n.date,lag);return d<today()?d:null};
const markRead=(nid,pid)=>{const k=nid+'|'+pid;if(!S.reads[k]){S.reads[k]=today();save()}};

// consults: a few seeded requests + new ones from the practice
const consults=()=>{const seed=[];people.filter(p=>p.role==='parent').forEach((p,i)=>{if(R('cs'+p.id)<.14){const d=add('2027-02-03',Math.floor(R('cd'+p.id)*80));if(d<=today())seed.push({id:'c'+p.id,pid:p.id,sid:p.children[0],date:d,topic:pick(seedRng(hash(p.id)),['반 이동 문의','숙제 양','에세이 점수','결석 보강','레벨 문의']),want:'평일 오후',state:add(d,3)<today()?'done':'new',auto:1})}});
  const mine=S.consults.map(c=>Object.assign({},c));const all=[...seed.filter(s=>!mine.find(m=>m.id===s.id)),...mine];return all.sort((a,b)=>a.date<b.date?1:-1)};

// monthly report: drafted from the data on the last day; 원장 approves; parents see approved ones
const COM={hook:'Work on the hook: start with a picture, a question or a surprising fact, never the prompt.',bridge:'The bridge needs one more sentence to lead from the hook to the thesis.',thesis:'The thesis should name all three main ideas clearly.',body:'Body paragraphs need a clear example for each reason.',concl:'The conclusion should end with a call to action.',lang:'Circle the Prep words and check spelling and capitals.'};
const report=(sid,m)=>{const end=ds(new Date(+m.slice(0,4),+m.slice(5,7),0));if(today()<=end&&!(S.approved[sid+m]))return null;
  const ses=sessionsOf(sid,m+'-01',end).filter(s=>s.date<today());const at=ses.map(x=>attendance(sid,x)).filter(Boolean);
  const es=essays(sid).filter(e=>e.date.startsWith(m));
  const hws=classesOf(sid).flatMap(c=>days(m+'-01',end).filter(d=>wd(d)===1).flatMap(w=>homework(c,w))).map(h=>hwStatus(sid,h)).filter(Boolean);
  const weak=es.length?RUB.map(([k,,max])=>[k,es.reduce((a,e)=>a+e.parts[k]/max,0)/es.length]).sort((a,b)=>a[1]-b[1])[0][0]:'lang';
  const s=stu[sid];const own=S.comments[sid+m];
  const text=own||(s.name.slice(1)+' '+(es.length>1&&es[es.length-1].first>es[0].first?'raised the first-draft score from '+es[0].first+' to '+es[es.length-1].first+' this month. ':'kept steady work this month. ')+COM[weak]);
  const approved=S.approved[sid+m]||(m<today().slice(0,7)&&today()>add(end,3)?add(end,3):null);
  return{sid,month:m,present:at.filter(a=>a.s==='present').length,late:at.filter(a=>a.s==='late').length,absent:at.filter(a=>a.s==='absent').length,
    essays:es,avg:es.length?Math.round(es.reduce((a,e)=>a+e.first,0)/es.length):null,hwDone:hws.filter(x=>x==='done').length,hwAll:hws.length,weak,text,teacher:cls[classesOf(sid)[0]].teacher,approved,edited:!!own};
};

// level-test sign-ups from the website
const levelTests=()=>{const o=[];for(let i=0;i<18;i++){const d=add('2027-02-02',Math.floor(R('lt'+i)*85));if(d<=today()){const rr=seedRng(i+77);o.push({id:'lt'+i,date:d,child:pick(rr,SUR)+pick(rr,R('g'+i)<.5?BOY:GIRL),grade:pick(rr,GR),slot:add(d,3+Math.floor(rr()*4))+' 14:00',state:S.tests['lt'+i]||(add(d,7)<today()?(R('lts'+i)<.6?'enrolled':'tested'):'new')})}}return o.sort((a,b)=>a.date<b.date?1:-1)};

// alerts a parent would get on the phone (like KakaoTalk 알림톡)
const alerts=p=>{const o=[];const from=add(today(),-21);
  p.children.forEach(sid=>{const s=stu[sid];
    sessionsOf(sid,from,today()).forEach(ses=>{const a=attendance(sid,ses);if(!a)return;const c=cls[ses.cid];
      if(a.s==='absent')o.push({at:ses.date+' '+c.start,kind:'att',text:s.name+' 학생이 '+c.name+' 수업에 오지 않았습니다.',en:s.name+' did not come to '+c.en+'.'});
      else{o.push({at:ses.date+' '+a.in,kind:'att',text:s.name+' 학생 등원 '+a.in+(a.s==='late'?' (지각)':''),en:s.name+' arrived '+a.in+(a.s==='late'?' (late)':'')});if(a.out)o.push({at:ses.date+' '+a.out,kind:'att',text:s.name+' 학생 하원 '+a.out,en:s.name+' left '+a.out})}});
    essaysSeen(sid).filter(e=>e.date>=from).forEach(e=>o.push({at:add(e.date,1)+' 20:00',kind:'essay',text:s.name+' 에세이 '+e.n+' 초안 점수 '+e.first+'점',en:s.name+': essay '+e.n+' first draft scored '+e.first}));
    bills(sid).filter(b=>b.issued>=from).forEach(b=>o.push({at:b.issued+' 10:00',kind:'bill',text:(+b.month.slice(5))+'월 수강료 '+b.total.toLocaleString()+'원 청구',en:'Tuition bill for '+['Jan','Feb','Mar','Apr'][+b.month.slice(5)-1]+': ₩'+b.total.toLocaleString('en')}));
  });
  noticeFor(p).filter(n=>n.date>=from).forEach(n=>o.push({at:n.date+' 09:00',kind:'notice',text:'공지: '+n.title,en:'Notice: '+(n.en||n.title)}));
  return o.filter(x=>x.at.slice(0,10)<=today()).sort((a,b)=>a.at<b.at?1:-1)};

// last sign-in for each person (generated, plus practice logins)
const lastLogin=pid=>{if(S.logins[pid])return S.logins[pid];const p=byId[pid];if(p.role!=='parent')return add(today(),-Math.floor(R('ll'+pid)*2));
  const gap=p.comfort<2?30:p.comfort<3?9:4;const d=add(today(),-Math.floor(R('ll'+pid+today().slice(0,7))*gap)-1);return d<START?null:d};

return{START,END,HOLI,HOLIEN,GRE,people,students,classes,byId,stu,cls,PRICE,RUB,COM,MONTHS,
  get state(){return S},save,load,reset(){S=blank();save()},today,setToday(d){S.clock=d<START?START:d>END?END:d;save()},add,wd,days,isOpen,D,ds,log,
  classesOf,roster,sessions,sessionsOf,attendance,homework,hwStatus,weekOf,essays,essaysSeen,vocab,retests,makeups,bills,notices,noticeFor,readAt,markRead,consults,report,levelTests,alerts,lastLogin,t2m,m2t,
  studentsIn};
})();
