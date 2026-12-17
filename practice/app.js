// League practice app: one page, every role. Reads the practice world from sim.js.
(()=>{
const S=SIM,$=id=>document.getElementById(id),app=$('app');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null,lang='ko',kid=0,pinBuf='',kmsg='';
const L=(ko,en)=>lang==='en'&&en!=null?en:ko;
const WK='일월화수목금토',WE=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],ME=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dt=s=>{const d=S.D(s);return lang==='en'?WE[d.getDay()]+' '+d.getDate()+' '+ME[d.getMonth()]:(d.getMonth()+1)+'월 '+d.getDate()+'일 ('+WK[d.getDay()]+')'};
const mon=m=>lang==='en'?ME[+m.slice(5)-1]+' '+m.slice(0,4):(+m.slice(5))+'월';
const won=n=>lang==='en'?'₩'+n.toLocaleString('en'):n.toLocaleString('ko-KR')+'원';
const today=()=>S.today();
const C=id=>S.cls[id],P=id=>S.byId[id],ST=id=>S.stu[id];
const tName=id=>P(id)?P(id).name:'';
const cn=c=>esc(L(c.name,c.en));const gr=s=>L(s.grade,S.GRE[s.grade]);
const ROLE={director:['원장','Director'],admin:['관리자','Admin'],desk:['데스크','Front desk'],teacher:['선생님','Teacher'],parent:['학부모','Parent']};
const toast=t=>{const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)};
const pill=(t,k)=>'<span class="pill '+(k||'')+'">'+esc(t)+'</span>';
const attPill=a=>!a?pill(L('기록 전','Not taken')):a.s==='present'?pill(L('출석','Present'),'ok'):a.s==='late'?pill(L('지각','Late'),'warn'):pill(L('결석','Absent'),'bad');
const go=h=>{location.hash=h};
const isStaff=()=>me&&me.role!=='parent';
const sesTime=c=>c.start+'–'+c.end;
const clsLine=c=>cn(c)+' · '+c.days.map(d=>lang==='en'?WE[d]:WK[d]).join('/')+' '+sesTime(c)+' · '+L(c.room+'호','Room '+c.room);

// ---------- band (clock) ----------
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{S.setToday(S.add(today(),+b.dataset.go));render()});
const band=()=>{$('day').textContent=dt(today())+(S.HOLI[today()]?' · '+L(S.HOLI[today()],S.HOLIEN[S.HOLI[today()]]):S.wd(today())===0?' · '+L('휴일','closed'):'')};

// ---------- landing ----------
let filt='all',q='';
function landing(){
  me=null;lang='ko';document.documentElement.classList.remove('big');document.title='연습 모드 | League Academy';
  const F=[['all','전체'],['staff','원장·직원'],['teacher','선생님'],['parent','학부모'],['old','60세 이상'],['low','앱이 서툰 분'],['en','English']];
  const ok=p=>(filt==='all'||filt==='staff'&&['director','admin','desk'].includes(p.role)||filt===p.role||filt==='old'&&p.age>=60||filt==='low'&&p.comfort<=2||filt==='en'&&p.lang==='en')&&(!q||(p.name+(p.children||[]).map(c=>ST(c).name).join(' ')).includes(q));
  const list=S.people.filter(ok);
  app.innerHTML='<header class="top"><div class="in"><img src="/img/shield-gold.svg" alt=""><div class="who"><b>League Academy 연습 모드</b><span>2027년 2월 1일 ~ 4월 30일 · 100명</span></div></div></header>'+
  '<main><h1>누구로 들어갈까요?</h1><p class="sub">한 사람을 고르면 그 사람의 화면이 열립니다. 위 노란 줄에서 날짜를 넘기면 3개월이 흘러갑니다.</p>'+
  '<div class="filters" role="group" aria-label="고르기">'+F.map(([k,t])=>'<button type="button" data-f="'+k+'" aria-pressed="'+(filt===k)+'">'+t+'</button>').join('')+'</div>'+
  '<label class="f">이름이나 학생 이름으로 찾기<input id="q" value="'+esc(q)+'" placeholder="예: 김서연"></label>'+
  '<p class="sub small" style="margin-top:12px">'+list.length+'명</p><div class="pick">'+list.map(p=>'<a href="#/as/'+p.id+'"><b>'+esc(p.name)+'</b> '+pill(ROLE[p.role][0]+(p.rel?' · '+p.rel:''))+
    '<span>'+(p.children?p.children.map(c=>esc(ST(c).name)+' '+ST(c).grade).join(', ')+' · ':'')+(p.age?p.age+'세 · ':'')+{phone:'휴대폰',tablet:'태블릿',pc:'PC'}[p.device]+(p.note?' · '+esc(p.note):'')+'</span></a>').join('')+'</div>'+
  '<h2>연습 기록</h2><p class="muted">여기서 한 일(출석, 공지, 결제 등)은 이 브라우저에만 남습니다. '+S.state.log.length+'건</p>'+
  '<p style="margin-top:12px" class="row"><a class="btn ghost sm" href="report.html">자동 시뮬레이션 결과 보기</a><a class="btn ghost sm" href="/guide/">운영 안내</a><button class="btn ghost sm" type="button" id="reset">처음부터 다시</button></p></main>';
  app.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filt=b.dataset.f;landing()});
  $('q').oninput=e=>{q=e.target.value.trim();const pos=e.target.selectionStart;landing();$('q').focus();$('q').setSelectionRange(pos,pos)};
  $('reset').onclick=e=>{if(e.target.dataset.sure){S.reset();toast('처음 상태로 돌렸습니다');landing()}else{e.target.dataset.sure=1;e.target.textContent='정말 지울까요? 한 번 더 누르세요'}};
}

// ---------- shell ----------
const TABS={
 parent:[['home','홈','Home'],['alerts','알림','Alerts'],['essays','에세이','Essays'],['homework','숙제','Homework'],['schedule','일정','Schedule'],['notices','공지','Notices'],['bills','수납','Tuition'],['consult','상담','Consult'],['report','월간 리포트','Monthly report']],
 teacher:[['today','오늘 수업','Today'],['homework','숙제 내기','Homework'],['essays','에세이 점수','Essay scores'],['comments','월간 코멘트','Monthly comments'],['retests','재시험·보강','Retests'],['notices','공지','Notices']],
 desk:[['kiosk','학생 체크인','Student check-in'],['checkin','등·하원','Check-in'],['today','출결 현황','Attendance'],['bills','수납','Tuition'],['consults','상담','Consults'],['tests','레벨테스트','Level tests'],['notices','공지','Notices']],
 director:[['overview','한눈에','Overview'],['today','출결 현황','Attendance'],['class','수업 출결','Take attendance'],['notices','공지','Notices'],['bills','수납','Tuition'],['reports','리포트 승인','Reports'],['consults','상담','Consults'],['tests','레벨테스트','Level tests'],['classes','반 편성','Classes'],['people','사용자','People']],
};
TABS.admin=TABS.director;
function badge(tab){if(me.role==='parent'){const kids=me.children;
    if(tab==='notices')return S.noticeFor(me).filter(n=>!S.readAt(n.id,me.id)).length;
    if(tab==='bills')return kids.flatMap(S.bills).filter(b=>!b.paid).length;}
  if(tab==='consults')return S.consults().filter(c=>c.state==='new').length;
  if(tab==='tests')return S.levelTests().filter(t=>t.state==='new').length;
  return 0}
function shell(tab,body){
  const kids=me.children||[];
  const big=document.documentElement.classList.contains('big');
  app.innerHTML='<header class="top"><div class="in"><img src="/img/shield-gold.svg" alt=""><div class="who"><b>'+esc(me.name)+(me.role==='parent'?' '+L('님',''):'')+'</b><span>'+L(ROLE[me.role][0],ROLE[me.role][1])+(me.rel?' · '+me.rel:'')+'</span></div>'+
  '<div class="tools"><button type="button" id="big" aria-pressed="'+big+'" title="'+L('글자 크게','Larger text')+'">'+L('글자 크게','Text +')+'</button><button type="button" id="lang" aria-label="'+L('English로 보기','한국어로 보기')+'">'+(lang==='en'?'한국어':'EN')+'</button></div></div>'+
  (kids.length>1?'<div class="kids" role="group" aria-label="'+L('자녀','Child')+'">'+kids.map((c,i)=>'<button type="button" data-kid="'+i+'" aria-current="'+(i===kid)+'">'+esc(ST(c).name)+'</button>').join('')+'</div>':'')+'</header>'+
  '<nav class="tabs" aria-label="'+L('메뉴','Menu')+'"><div class="in">'+TABS[me.role].map(([k,ko,en])=>{const n=badge(k);return '<a href="#/as/'+me.id+'/'+k+'"'+(k===tab?' aria-current="page"':'')+'>'+L(ko,en)+(n?'<span class="dot" aria-label="'+n+'">'+n+'</span>':'')+'</a>'}).join('')+'</div></nav><main id="main">'+body+'</main>';
  $('big').onclick=()=>{const on=!document.documentElement.classList.contains('big');document.documentElement.classList.toggle('big',on);try{localStorage.setItem('league.practice.big.'+me.id,on?'1':'0')}catch(_){}render()};
  $('lang').onclick=()=>{lang=lang==='en'?'ko':'en';try{localStorage.setItem('league.practice.lang.'+me.id,lang)}catch(_){}render()};
  app.querySelectorAll('[data-kid]').forEach(b=>b.onclick=()=>{kid=+b.dataset.kid;render()});
  const cur=app.querySelector('.tabs a[aria-current]');if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:'nearest',inline:'nearest'});
}

// ---------- parent ----------
const nextSes=sid=>S.sessionsOf(sid,today(),S.END)[0];
const scoreChart=es=>{if(!es.length)return '';const W=640,H=220,pl=34,pr=12,pt=14,pb=30;const n=es.length;const x=i=>pl+(n===1?(W-pl-pr)/2:i*(W-pl-pr)/(n-1)),y=v=>pt+(100-v)*(H-pt-pb)/100;
  const line=(k,c)=>{const pts=es.map((e,i)=>e[k]!=null?[x(i),y(e[k]),e[k]]:null).filter(Boolean);return pts.length?'<polyline fill="none" stroke="'+c+'" stroke-width="3" points="'+pts.map(p=>p[0]+','+p[1]).join(' ')+'"/>'+pts.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="'+c+'"/><text x="'+p[0]+'" y="'+(p[1]-10)+'" text-anchor="middle" font-size="13" font-weight="700" fill="'+c+'">'+p[2]+'</text>').join(''):''};
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+L('에세이 점수 변화','Essay scores over time')+': '+es.map(e=>e.first).join(', ')+'">'+[0,50,100].map(v=>'<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#E1E5EC"/><text x="'+(pl-6)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="12" fill="#5F5B55">'+v+'</text>').join('')+
  es.map((e,i)=>'<text x="'+x(i)+'" y="'+(H-8)+'" text-anchor="middle" font-size="12" fill="#5F5B55">'+(+e.date.slice(5,7))+'/'+(+e.date.slice(8))+'</text>').join('')+line('final','#C9A13B')+line('first','#002366')+'</svg>'+
  '<p class="small muted row"><span style="color:#002366">● '+L('초안','First draft')+'</span><span style="color:#846018">● '+L('최종본','Final draft')+'</span></p>'};
const partsHTML=p=>'<div class="parts">'+S.RUB.map(([k,n,max])=>'<div><span class="small muted">'+n+'</span><b>'+p[k]+' <small class="muted">/ '+max+'</small></b><div class="bar"><i style="width:'+Math.round(p[k]/max*100)+'%"></i></div></div>').join('')+'</div>';

const parent={
 home(sid){const s=ST(sid);const ses=S.sessionsOf(sid,today(),today());const nx=nextSes(sid);const es=S.essaysSeen(sid);const last=es[es.length-1],prev=es[es.length-2];
  const unpaid=S.bills(sid).filter(b=>!b.paid);const unread=S.noticeFor(me).filter(n=>!S.readAt(n.id,me.id));
  const wk=S.weekOf(today());const hws=S.classesOf(sid).flatMap(c=>S.homework(c,wk));
  return '<h1>'+esc(s.name)+L(' 학생',"")+'</h1><p class="sub">'+gr(s)+' · Level '+s.level+' · '+S.classesOf(sid).map(c=>cn(C(c))).join(', ')+'</p><div class="grid">'+
  '<div class="card hl"><h3>'+L('오늘','Today')+'</h3>'+(ses.length?ses.map(x=>{const a=S.attendance(sid,x);const c=C(x.cid);return '<p style="margin-top:8px"><b>'+cn(c)+'</b> '+sesTime(c)+'</p><p>'+(a?attPill(a)+(a.in?' '+L('등원','In')+' '+a.in:'')+(a.out?' · '+L('하원','Out')+' '+a.out:''):L('아직 등원 전입니다.','Not arrived yet.'))+'</p>'}).join(''):'<p style="margin-top:8px">'+L('오늘은 수업이 없습니다.','No class today.')+'</p>'+(nx?'<p class="muted small">'+L('다음 수업','Next class')+': '+dt(nx.date)+' '+C(nx.cid).start+'</p>':''))+'</div>'+
  '<div class="card"><h3>'+L('최근 에세이','Latest essay')+'</h3>'+(last?'<p class="big">'+last.first+'<small>/ 100</small></p><p class="small">'+esc(last.title)+' · '+dt(last.date)+'</p>'+(prev?'<p class="small" style="margin-top:4px">'+(last.first>=prev.first?'▲ ':'▼ ')+Math.abs(last.first-prev.first)+L('점 (지난번 대비)',' vs last time')+'</p>':'')+'<p style="margin-top:12px"><a class="btn ghost sm" href="#/as/'+me.id+'/essays">'+L('모든 에세이 보기','See all essays')+'</a></p>':'<p class="muted" style="margin-top:8px">'+L('아직 채점된 에세이가 없습니다.','No scored essays yet.')+'</p>')+'</div>'+
  '<div class="card"><h3>'+L('이번 주 숙제','This week’s homework')+'</h3>'+(hws.length?hws.map(h=>'<p style="margin-top:8px">'+esc(h.title)+'</p><p class="small muted">'+L('마감','Due')+' '+dt(h.due)+'</p>').join(''):'<p class="muted" style="margin-top:8px">'+L('없음','None')+'</p>')+'</div>'+
  '<div class="card"><h3>'+L('수납','Tuition')+'</h3>'+(unpaid.length?unpaid.map(b=>'<p style="margin-top:8px"><b>'+mon(b.month)+'</b> '+won(b.total)+' '+pill(b.due<today()?L('기한 지남','Overdue'):L('결제 대기','To pay'),b.due<today()?'bad':'warn')+'</p>').join('')+'<p style="margin-top:10px"><a class="btn sm" href="#/as/'+me.id+'/bills">'+L('결제하기','Pay now')+'</a></p>':'<p style="margin-top:8px">'+pill(L('모두 결제됨','All paid'),'ok')+'</p>')+'</div>'+
  '<div class="card"><h3>'+L('공지','Notices')+'</h3>'+(unread.length?'<p style="margin-top:8px"><b>'+unread.length+L('개 새 공지',' new')+'</b></p><p class="small">'+esc(L(unread[0].title,unread[0].en))+'</p><p style="margin-top:10px"><a href="#/as/'+me.id+'/notices">'+L('공지 보기','Read notices')+'</a></p>':'<p class="muted" style="margin-top:8px">'+L('새 공지가 없습니다.','Nothing new.')+'</p>')+'</div>'+
  '</div>'},
 alerts(){const a=S.alerts(me);return '<h1>'+L('알림','Alerts')+'</h1><p class="sub">'+L('카카오톡 알림톡으로 받는 내용과 같습니다. 최근 3주.','Same as the KakaoTalk messages you get. Last 3 weeks.')+'</p>'+
  (a.length?'<ul class="list">'+a.slice(0,80).map(x=>'<li><span class="when">'+dt(x.at.slice(0,10))+'<br>'+x.at.slice(11)+'</span><span class="t">'+esc(L(x.text,x.en))+'</span></li>').join('')+'</ul>':'<p class="note">'+L('알림이 아직 없습니다.','No alerts yet.')+'</p>')},
 essays(sid){const es=S.essaysSeen(sid);const s=ST(sid);
  return '<h1>'+L(esc(s.name)+' 에세이','Essays: '+esc(s.name))+'</h1><p class="sub">'+L('초안과 최종본 모두 100점 만점으로 채점합니다.','Both drafts are scored out of 100.')+'</p>'+
  (es.length?'<div class="card" style="margin-top:16px">'+scoreChart(es)+'</div>'+es.slice().reverse().map(e=>'<details class="essay"><summary><span class="score">'+e.first+'</span><span style="flex:1"><b>'+esc(e.title)+'</b><br><span class="small muted">'+L('에세이','Essay')+' '+e.n+' · '+dt(e.date)+' · '+esc(tName(e.teacher))+'</span></span>'+(e.final!=null?pill(L('최종본','Final')+' '+e.final,'ok'):pill(L('최종본 작성 중','Final in progress')))+'</summary><div class="b"><p class="small muted">'+L('초안 점수','First-draft parts')+'</p>'+partsHTML(e.parts)+(e.final!=null?'<p class="small muted" style="margin-top:12px">'+L('최종본 점수','Final-draft parts')+'</p>'+partsHTML(e.fparts):'')+
    '<div class="scans"><figure style="margin:0"><img src="/p/scans/e01-draft.jpg" alt="'+L('초안 사진 (샘플)','First draft photo (sample)')+'" loading="lazy"><figcaption class="small muted">'+L('초안 · 샘플 사진','First draft · sample photo')+'</figcaption></figure>'+(e.final!=null?'<figure style="margin:0"><img src="/p/scans/e01-final.jpg" alt="'+L('최종본 사진 (샘플)','Final draft photo (sample)')+'" loading="lazy"><figcaption class="small muted">'+L('최종본 · 샘플 사진','Final draft · sample photo')+'</figcaption></figure>':'')+'</div></div></details>').join(''):'<p class="note">'+L('첫 에세이는 첫 수업 다음 날 올라옵니다.','The first essay appears the day after the first class.')+'</p>')},
 homework(sid){const wk=S.weekOf(today());const weeks=[0,-7,-14,-21].map(n=>S.add(wk,n)).filter(w=>w>=S.weekOf(S.START));
  return '<h1>'+L('숙제','Homework')+'</h1>'+weeks.map((w,i)=>{const hs=S.classesOf(sid).flatMap(c=>S.homework(c,w));return '<h2>'+(i===0?L('이번 주','This week'):dt(w)+L(' 주',' week'))+'</h2>'+(hs.length?'<ul class="list">'+hs.map(h=>{const st=S.hwStatus(sid,h);return '<li><span class="t"><b>'+esc(h.title)+'</b><br><span class="small muted">'+cn(C(h.cid))+' · '+L('마감','Due')+' '+dt(h.due)+'</span></span>'+(st==='done'?pill(L('완료','Done'),'ok'):st==='late'?pill(L('늦게 냄','Late'),'warn'):st==='missing'?pill(L('안 냄','Missing'),'bad'):pill(L('진행 중','Open')))+'</li>'}).join('')+'</ul>':'<p class="muted">'+L('없음','None')+'</p>')}).join('')},
 schedule(sid){const up=S.sessionsOf(sid,today(),S.add(today(),13));const rt=S.retests(sid).filter(r=>r.date>=today());const mk=S.makeups(sid).filter(r=>r.date>=today());const holi=Object.entries(S.HOLI).filter(([d])=>d>=today());
  return '<h1>'+L('일정','Schedule')+'</h1><h2>'+L('수업','Classes')+'</h2><ul class="list">'+S.classesOf(sid).map(c=>'<li><span class="t"><b>'+clsLine(C(c))+'</b><br><span class="small muted">'+L('담당','Teacher')+' '+esc(tName(C(c).teacher))+'</span></span></li>').join('')+'</ul>'+
  (rt.length||mk.length?'<h2>'+L('재시험 · 보강','Retests and make-ups')+'</h2><ul class="list">'+rt.map(r=>'<li><span class="when">'+dt(r.date)+'<br>'+r.time+'</span><span class="t"><b>'+L('단어 재시험','Vocabulary retest')+'</b><br><span class="small muted">'+dt(r.from)+' '+L('시험','test')+' '+r.score+'/20</span></span></li>').join('')+mk.map(r=>'<li><span class="when">'+dt(r.date)+'<br>'+r.time+'</span><span class="t"><b>'+L('보강','Make-up class')+'</b><br><span class="small muted">'+dt(r.from)+' '+L('결석','absence')+'</span></span></li>').join('')+'</ul>':'')+
  '<p class="note gold" style="margin-top:16px">'+L('체크인 번호','Check-in number')+' <b style="font-size:1.3em;letter-spacing:.1em">'+ST(sid).pin+'</b> · '+L('학원 입구 태블릿에 누르면 등·하원 알림이 옵니다.','Type it on the tablet at the door; you get an alert.')+'</p><h2>'+L('앞으로 2주','Next 2 weeks')+'</h2><ul class="list">'+up.map(x=>'<li><span class="when">'+dt(x.date)+'</span><span class="t">'+cn(C(x.cid))+' '+sesTime(C(x.cid))+'</span></li>').join('')+'</ul>'+
  (holi.length?'<h2>'+L('휴원','Closed')+'</h2><ul class="list">'+holi.map(([d,n])=>'<li><span class="when">'+dt(d)+'</span><span class="t">'+L(n,S.HOLIEN[n])+'</span></li>').join('')+'</ul>':'')},
 report(sid){const ms=S.MONTHS.filter(m=>m<=today().slice(0,7));const rs=ms.map(m=>S.report(sid,m)).filter(r=>r&&r.approved).reverse();
  const cur=today().slice(0,7);const end=S.ds(new Date(+cur.slice(0,4),+cur.slice(5),0));
  return '<h1>'+L('월간 리포트','Monthly report')+'</h1>'+(rs.length?'':'<p class="note">'+L(mon(cur)+' 리포트는 '+dt(S.add(end,3))+'에 올라옵니다.',mon(cur)+' report arrives on '+dt(S.add(end,3))+'.')+'</p>')+
  rs.map(r=>'<div class="card" style="margin-top:16px"><h3>'+mon(r.month)+' · '+esc(ST(sid).name)+'</h3><div class="grid">'+
   '<div><p class="small muted">'+L('에세이 평균','Essay average')+'</p><p class="big">'+(r.avg??'–')+'<small>/ 100</small></p></div>'+
   '<div><p class="small muted">'+L('출석','Attendance')+'</p><p>'+pill(L('출석','Present')+' '+r.present,'ok')+' '+pill(L('지각','Late')+' '+r.late,'warn')+' '+pill(L('결석','Absent')+' '+r.absent,'bad')+'</p></div>'+
   '<div><p class="small muted">'+L('숙제','Homework')+'</p><p class="big">'+r.hwDone+'<small>/ '+r.hwAll+'</small></p></div></div>'+
   '<p class="small muted" style="margin-top:14px">'+L('선생님 코멘트','Teacher’s comment')+' · '+esc(tName(r.teacher))+'</p><p lang="en" style="margin-top:4px">'+esc(r.text)+'</p></div>').join('')},
};
function parentView(tab){const sid=me.children[Math.min(kid,me.children.length-1)];
  if(tab==='notices')return noticesView();if(tab==='bills')return billsParent();if(tab==='consult')return consultParent(sid);
  return (parent[tab]||parent.home)(sid)}
function noticesView(){const ns=me.role==='parent'?S.noticeFor(me):S.notices();
  return '<h1>'+L('공지','Notices')+'</h1>'+(ns.length?ns.map(n=>{const read=me.role==='parent'&&S.readAt(n.id,me.id);return '<details class="essay" data-n="'+n.id+'"><summary>'+(me.role==='parent'&&!read?'<span class="dot" style="width:10px;height:10px;border-radius:5px;background:var(--bad);display:inline-block" aria-label="'+L('안 읽음','unread')+'"></span>':'')+'<span style="flex:1"><b>'+esc(L(n.title,n.en))+'</b><br><span class="small muted">'+dt(n.date)+(n.to!=='all'?' · '+esc(C(n.to)?C(n.to).name:n.to):'')+'</span></span></summary><div class="b"><p>'+esc(L(n.body,n.bodyEn))+'</p></div></details>'}).join(''):'<p class="note">'+L('공지가 없습니다.','No notices.')+'</p>')}
function billsParent(){const kids=me.children;const bs=kids.flatMap(S.bills).sort((a,b)=>a.month<b.month?1:-1);
  return '<h1>'+L('수납','Tuition')+'</h1><p class="sub">'+L('매달 25일쯤 청구되고 5일까지 냅니다. 연습 모드의 결제는 실제로 돈이 나가지 않습니다.','Bills come around the 25th and are due on the 5th. Payments in practice mode are not real.')+'</p>'+
  (bs.length?bs.map(b=>'<div class="card" style="margin-top:14px"><div class="row"><h3 style="flex:1">'+mon(b.month)+(kids.length>1?' · '+esc(ST(b.sid).name):'')+'</h3>'+(b.paid?pill(L('결제 완료','Paid')+' '+dt(b.paid.on),'ok'):pill(b.due<today()?L('기한 지남','Overdue'):L('결제 대기','To pay'),b.due<today()?'bad':'warn'))+'</div>'+
   '<table style="margin-top:8px"><tbody>'+b.lines.map(l=>'<tr><td>'+esc(L(l.name,l.en))+' <span class="muted small">'+esc(L(l.detail,l.detailEn))+'</span></td><td style="text-align:right">'+won(l.amt)+'</td></tr>').join('')+'<tr><td><b>'+L('합계','Total')+'</b></td><td style="text-align:right"><b>'+won(b.total)+'</b></td></tr></tbody></table>'+
   '<p class="small muted" style="margin-top:6px">'+L('마감','Due')+' '+dt(b.due)+'</p>'+(b.paid?'':'<p style="margin-top:12px"><button class="btn gold" type="button" data-pay="'+b.id+'">'+won(b.total)+' '+L('결제하기','Pay')+'</button></p>')+'</div>').join(''):'<p class="note">'+L('아직 청구서가 없습니다.','No bills yet.')+'</p>')}
function consultParent(sid){const mine=S.consults().filter(c=>c.pid===me.id);const T=[['반 이동 문의','Change class'],['숙제 양','Homework amount'],['에세이 점수','Essay scores'],['결석 보강','Make-up class'],['레벨 문의','Level'],['기타','Other']];
  return '<h1>'+L('상담 신청','Ask for a consultation')+'</h1><form id="cf" class="card" style="margin-top:16px">'+
  (me.children.length>1?'<label class="f">'+L('자녀','Child')+'<select id="cs">'+me.children.map(c=>'<option value="'+c+'">'+esc(ST(c).name)+'</option>').join('')+'</select></label>':'')+
  '<label class="f">'+L('무엇에 대해','Topic')+'<select id="ct">'+T.map(([k,e])=>'<option value="'+k+'">'+L(k,e)+'</option>').join('')+'</select></label>'+
  '<label class="f">'+L('편한 시간','Best time')+'<select id="cw"><option value="평일 오후">'+L('평일 오후','Weekday afternoon')+'</option><option value="평일 저녁">'+L('평일 저녁','Weekday evening')+'</option><option value="토요일">'+L('토요일','Saturday')+'</option><option value="전화">'+L('전화로','By phone')+'</option></select></label>'+
  '<label class="f">'+L('남길 말 (선택)','Message (optional)')+'<textarea id="cm"></textarea></label><p style="margin-top:14px"><button class="btn" type="submit">'+L('신청하기','Send request')+'</button></p></form>'+
  (mine.length?'<h2>'+L('신청 내역','My requests')+'</h2><ul class="list">'+mine.map(c=>'<li><span class="when">'+dt(c.date)+'</span><span class="t"><b>'+esc(c.topic)+'</b> · '+esc(ST(c.sid).name)+(c.slot?'<br><span class="small">'+L('상담 시간','Time')+': '+esc(c.slot)+'</span>':'')+'</span>'+consultPill(c)+'</li>').join('')+'</ul>':'')}
const consultPill=c=>c.state==='new'?pill(L('접수','Received'),'warn'):c.state==='booked'?pill(L('시간 확정','Booked'),'ok'):pill(L('완료','Done'));

// ---------- staff ----------
const myClasses=()=>me.role==='teacher'?S.classes.filter(c=>c.teacher===me.id):S.classes;
function classAttendance(sesList,title){
  if(!sesList.length){let d=today(),n=0;while(n<14){d=S.add(d,1);n++;if(S.sessions(d).some(x=>myClasses().find(c=>c.id===x.cid)))break}
    return '<h1>'+title+'</h1><p class="note">'+L('오늘은 수업이 없습니다.','No classes today.')+'</p><p style="margin-top:12px"><button class="btn ghost" type="button" data-day="'+d+'">'+dt(d)+L('로 가기',' →')+'</button></p>'}
  const wk=S.weekOf(today());
  return '<h1>'+title+'</h1><p class="sub">'+dt(today())+'</p>'+sesList.map(x=>{const c=C(x.cid);const ros=S.roster(c.id);const hw=S.homework(c.id,S.add(wk,-7))[0];
    return '<div class="card" style="margin-top:16px"><h3>'+cn(c)+' · '+sesTime(c)+' · '+L(c.room+'호','Room '+c.room)+'</h3><p class="small muted">'+ros.length+L('명',' students')+' · '+esc(tName(c.teacher))+'</p><div class="tw"><table><thead><tr><th>'+L('학생','Student')+'</th><th>'+L('출결','Attendance')+'</th>'+(c.type==='Prep'?'<th>'+L('단어 시험','Vocab /20')+'</th>':'')+(hw?'<th>'+L('지난주 숙제','Last week’s HW')+'</th>':'')+'</tr></thead><tbody>'+
    ros.map(s=>{const a=S.attendance(s.id,x);const v=S.vocab(s.id,x);const h=hw?S.hwStatus(s.id,hw):null;
      return '<tr><td><b>'+esc(s.name)+'</b><br><span class="small muted">'+gr(s)+'</span></td><td><div class="seg" role="group" aria-label="'+esc(s.name)+'">'+[['present','p',L('출석','Present')],['late','l',L('지각','Late')],['absent','a',L('결석','Absent')]].map(([k,cl,t])=>'<button type="button" class="'+cl+'" data-att="'+s.id+'|'+x.key+'|'+k+'" aria-pressed="'+(a&&a.s===k)+'">'+t+'</button>').join('')+'</div>'+(a&&a.in?'<div class="small muted">'+L('등원','In')+' '+a.in+(a.out?' · '+L('하원','Out')+' '+a.out:'')+'</div>':'')+'</td>'+
      (c.type==='Prep'?'<td><input class="in" style="width:84px" type="number" inputmode="numeric" min="0" max="20" value="'+(v??'')+'" data-vocab="'+s.id+'|'+x.key+'" aria-label="'+esc(s.name)+' '+L('단어 시험 점수','vocab score')+'"></td>':'')+
      (hw?'<td><div class="seg">'+[['done',L('냄','Done')],['late',L('늦음','Late')],['missing',L('안 냄','Missing')]].map(([k,t])=>'<button type="button" data-hw="'+s.id+'|'+hw.id+'|'+k+'" aria-pressed="'+(h===k)+'">'+t+'</button>').join('')+'</div></td>':'')+'</tr>'}).join('')+'</tbody></table></div></div>'}).join('')}
const staff={
 today(){const ses=S.sessions(today()).filter(x=>myClasses().find(c=>c.id===x.cid));
  if(me.role==='teacher')return classAttendance(ses,L('오늘 수업','Today’s classes'));
  const rows=ses.map(x=>{const ros=S.roster(x.cid);const at=ros.map(s=>S.attendance(s.id,x));return{x,ros,p:at.filter(a=>a&&a.s==='present').length,l:at.filter(a=>a&&a.s==='late').length,a:at.filter(a=>a&&a.s==='absent').length,n:at.filter(a=>!a).length}});
  return '<h1>'+L('오늘 출결','Attendance today')+'</h1><p class="sub">'+dt(today())+'</p>'+(rows.length?'<div class="tw"><table><thead><tr><th>'+L('수업','Class')+'</th><th>'+L('시간','Time')+'</th><th>'+L('출석','Present')+'</th><th>'+L('지각','Late')+'</th><th>'+L('결석','Absent')+'</th><th>'+L('기록 전','Not taken')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><b>'+cn(C(r.x.cid))+'</b><br><span class="small muted">'+esc(tName(C(r.x.cid).teacher))+'</span></td><td>'+sesTime(C(r.x.cid))+'</td><td>'+r.p+'</td><td>'+r.l+'</td><td>'+(r.a?'<b style="color:var(--bad)">'+r.a+'</b>':0)+'</td><td>'+r.n+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">'+L('오늘은 수업이 없습니다.','No classes today.')+'</p>')},
 class(){const ses=S.sessions(today());return classAttendance(ses,L('수업 출결','Take attendance'))},
 homework(){const wk=S.weekOf(today());const mc=myClasses();
  return '<h1>'+L('숙제 내기','Set homework')+'</h1><form id="hf" class="card" style="margin-top:16px"><label class="f">'+L('반','Class')+'<select id="hc">'+mc.map(c=>'<option value="'+c.id+'">'+cn(c)+'</option>').join('')+'</select></label><label class="f">'+L('숙제','Homework')+'<input id="ht" required placeholder="'+L('예: Unit 5 단어 20개','e.g. Unit 5: 20 words')+'"></label><label class="f">'+L('마감','Due')+'<input id="hd" type="date" value="'+S.add(wk,5)+'" min="'+today()+'"></label><p style="margin-top:14px"><button class="btn" type="submit">'+L('올리기 (학부모에게 보임)','Post (parents can see it)')+'</button></p></form>'+
  '<h2>'+L('이번 주','This week')+'</h2><ul class="list">'+mc.flatMap(c=>S.homework(c.id,wk)).map(h=>'<li><span class="t"><b>'+cn(C(h.cid))+'</b><br>'+esc(h.title)+'</span><span class="when">'+L('마감','Due')+' '+dt(h.due)+'</span></li>').join('')+'</ul>'},
 essays(){const mc=myClasses();const cid=staff._cid&&mc.find(c=>c.id===staff._cid)?staff._cid:mc[0].id;const ros=S.roster(cid);
  return '<h1>'+L('에세이 점수','Essay scores')+'</h1><label class="f">'+L('반','Class')+'<select id="ec">'+mc.map(c=>'<option value="'+c.id+'"'+(c.id===cid?' selected':'')+'>'+cn(c)+'</option>').join('')+'</select></label>'+
  '<div class="tw"><table><thead><tr><th>'+L('학생','Student')+'</th><th>'+L('에세이','Essay')+'</th><th>'+L('초안','First')+'</th><th>'+L('최종본','Final')+'</th></tr></thead><tbody>'+ros.map(s=>{const es=S.essays(s.id).filter(e=>e.date<=today());const e=es[es.length-1];if(!e)return '<tr><td><b>'+esc(s.name)+'</b></td><td colspan="3" class="muted">'+L('아직 없음','None yet')+'</td></tr>';
   return '<tr><td><b>'+esc(s.name)+'</b></td><td>'+e.n+'. '+esc(e.title)+'<br><span class="small muted">'+dt(e.date)+'</span></td><td><input class="in" style="width:84px" type="number" min="0" max="100" inputmode="numeric" value="'+e.first+'" data-score="'+e.id+'|first" aria-label="'+esc(s.name)+' '+L('초안 점수','first draft')+'"></td><td><input class="in" style="width:84px" type="number" min="0" max="100" inputmode="numeric" value="'+(e.finalDate<=today()?e.final:'')+'" data-score="'+e.id+'|final" aria-label="'+esc(s.name)+' '+L('최종본 점수','final draft')+'"></td></tr>'}).join('')+'</tbody></table></div><p class="small muted" style="margin-top:8px">'+L('숫자를 바꾸면 바로 저장되고 학부모 화면에 보입니다. 원고 사진은 League Desk에서 올립니다.','Changes save at once and show on the parent page. Photos are uploaded in League Desk.')+'</p>'},
 comments(){const m=staff._m||(today().slice(8)>='25'?today().slice(0,7):S.add(today().slice(0,7)+'-01',-1).slice(0,7));const ms=S.MONTHS.filter(x=>x<=today().slice(0,7));
  const studs=[...new Set(myClasses().flatMap(c=>S.roster(c.id)))];
  return '<h1>'+L('월간 코멘트','Monthly comments')+'</h1><p class="sub">'+L('자동으로 쓴 초안을 고치면 원장님 승인 후 학부모에게 갑니다.','Edit the auto-draft; it goes to parents after the director approves.')+'</p><label class="f">'+L('달','Month')+'<select id="cmo">'+ms.map(x=>'<option value="'+x+'"'+(x===m?' selected':'')+'>'+mon(x)+'</option>').join('')+'</select></label>'+
  studs.map(s=>{const r=S.report(s.id,m);const text=S.state.comments[s.id+m]||(r?r.text:'');
   return '<div class="card" style="margin-top:12px"><div class="row"><h3 style="flex:1">'+esc(s.name)+' <span class="small muted">'+gr(s)+'</span></h3>'+(r&&r.approved?pill(L('보냄','Sent'),'ok'):pill(L('승인 대기','Waiting'),'warn'))+'</div><label class="f"><span class="sr">'+esc(s.name)+'</span><textarea data-com="'+s.id+'|'+m+'" lang="en" placeholder="'+L('달이 끝나면 초안이 생깁니다.','A draft appears when the month ends.')+'">'+esc(text)+'</textarea></label></div>'}).join('')},
 retests(){const studs=[...new Set(myClasses().flatMap(c=>S.roster(c.id)))];const end=S.add(today(),13);
  const items=studs.flatMap(s=>[...S.retests(s.id).map(r=>Object.assign({k:L('단어 재시험','Vocab retest'),s},r)),...S.makeups(s.id).map(r=>Object.assign({k:L('보강','Make-up'),s},r))]).filter(r=>r.date>=today()&&r.date<=end).sort((a,b)=>a.date<b.date?-1:1);
  return '<h1>'+L('재시험 · 보강','Retests and make-ups')+'</h1><p class="sub">'+L('앞으로 2주','Next 2 weeks')+'</p>'+(items.length?'<ul class="list">'+items.map(r=>'<li><span class="when">'+dt(r.date)+'<br>'+r.time+'</span><span class="t"><b>'+esc(r.s.name)+'</b> · '+r.k+'<br><span class="small muted">'+cn(C(r.cid))+(r.score!=null?' · '+r.score+'/20':'')+'</span></span></li>').join('')+'</ul>':'<p class="note">'+L('없습니다.','None.')+'</p>')},
 kiosk(){return '<h1 style="text-align:center">'+L('체크인 번호를 누르세요','Type your check-in number')+'</h1><p class="sub" style="text-align:center">'+L('들어올 때 한 번, 나갈 때 한 번','Once in, once out')+'</p><div class="pinout" id="pin" aria-live="polite">'+pinBuf.replace(/./g,'●')+'</div><div class="kres" id="kres" role="status">'+esc(kmsg)+'</div><div class="keypad">'+[1,2,3,4,5,6,7,8,9].map(n=>'<button type="button" data-k="'+n+'">'+n+'</button>').join('')+'<button type="button" data-k="del" aria-label="'+L('지우기','Delete')+'">⌫</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">'+L('확인','OK')+'</button></div>'},
 checkin(){const ses=S.sessions(today());const studs=[];ses.forEach(x=>S.roster(x.cid).forEach(s=>studs.push({s,x})));
  return '<h1>'+L('등·하원','Check-in')+'</h1><p class="sub">'+L('학생 이름을 누르면 등원, 한 번 더 누르면 하원. 학부모에게 바로 알림이 갑니다.','Tap a name to check in, tap again to check out. Parents get an alert.')+'</p>'+
  (studs.length?ses.map(x=>{const c=C(x.cid);return '<h2>'+cn(c)+' · '+sesTime(c)+'</h2><div class="kiosk">'+S.roster(x.cid).map(s=>{const a=S.attendance(s.id,x);const cl=a&&a.out?'out':a&&a.s!=='absent'?'in':'';return '<button type="button" class="'+cl+'" data-kio="'+s.id+'|'+x.key+'">'+esc(s.name)+'<span>'+(a&&a.out?L('하원','Out')+' '+a.out:a&&a.s==='absent'?L('결석','Absent'):a?L('등원','In')+' '+a.in:L('아직','Not in'))+'</span></button>'}).join('')+'</div>'}).join(''):'<p class="note">'+L('오늘은 수업이 없습니다.','No classes today.')+'</p>')},
 bills(){const m=staff._bm||(today().slice(8)>='25'?S.add(today().slice(0,7)+'-28',7).slice(0,7):today().slice(0,7));const ms=S.MONTHS.filter(x=>S.add(x+'-01',-7)<=today());const mm=ms.includes(m)?m:ms[ms.length-1];
  if(!mm)return '<h1>'+L('수납','Tuition')+'</h1><p class="note">'+L('청구서가 아직 없습니다.','No bills yet.')+'</p>';
  const bs=S.students.flatMap(s=>S.bills(s.id)).filter(b=>b.month===mm);const paid=bs.filter(b=>b.paid);const due=bs.filter(b=>!b.paid);
  return '<h1>'+L('수납','Tuition')+'</h1><label class="f">'+L('달','Month')+'<select id="bmo">'+ms.map(x=>'<option value="'+x+'"'+(x===mm?' selected':'')+'>'+mon(x)+'</option>').join('')+'</select></label><div class="grid">'+
  '<div class="card"><h3>'+L('청구','Billed')+'</h3><p class="big">'+won(bs.reduce((a,b)=>a+b.total,0))+'</p><p class="small muted">'+bs.length+L('건',' bills')+'</p></div><div class="card"><h3>'+L('결제됨','Paid')+'</h3><p class="big">'+won(paid.reduce((a,b)=>a+b.total,0))+'</p><p class="small muted">'+paid.length+L('건',' bills')+'</p></div><div class="card hl"><h3>'+L('미납','Unpaid')+'</h3><p class="big" style="color:var(--bad)">'+won(due.reduce((a,b)=>a+b.total,0))+'</p><p class="small muted">'+due.length+L('건',' bills')+'</p></div></div>'+
  (due.length?'<h2>'+L('미납','Unpaid')+'</h2><div class="tw"><table><thead><tr><th>'+L('학생','Student')+'</th><th>'+L('보호자','Guardian')+'</th><th>'+L('금액','Amount')+'</th><th>'+L('마감','Due')+'</th><th>'+L('알림','Reminders')+'</th><th></th></tr></thead><tbody>'+due.map(b=>'<tr><td><b>'+esc(ST(b.sid).name)+'</b></td><td>'+ST(b.sid).guardians.map(g=>esc(P(g).name)).join(', ')+'</td><td>'+won(b.total)+'</td><td>'+dt(b.due)+(b.due<today()?' '+pill(L('지남','Late'),'bad'):'')+'</td><td>'+(b.reminded.length?b.reminded.map(dt).join(', '):'–')+'</td><td><button class="btn sm ghost" type="button" data-rem="'+b.id+'"'+(b.reminded.includes(today())?' disabled':'')+'>'+L('알림 보내기','Send reminder')+'</button></td></tr>').join('')+'</tbody></table></div>':'')},
 consults(){const cs=S.consults();
  return '<h1>'+L('상담','Consultations')+'</h1>'+(cs.length?'<ul class="list">'+cs.map(c=>'<li><span class="when">'+dt(c.date)+'</span><span class="t"><b>'+esc(P(c.pid).name)+'</b> ('+esc(ST(c.sid).name)+') · '+esc(c.topic)+'<br><span class="small muted">'+esc(c.want)+(c.memo?' · '+esc(c.memo):'')+(c.slot?' · '+L('확정','Booked')+' '+esc(c.slot):'')+'</span></span>'+consultPill(c)+(c.state==='new'?'<button class="btn sm" type="button" data-book="'+c.id+'">'+L('시간 잡기','Book')+'</button>':c.state==='booked'?'<button class="btn sm ghost" type="button" data-done="'+c.id+'">'+L('완료','Done')+'</button>':'')+'</li>').join('')+'</ul>':'<p class="note">'+L('상담 신청이 없습니다.','No requests.')+'</p>')},
 tests(){const ts=S.levelTests();const ST2={new:[L('새 신청','New'),'warn'],tested:[L('테스트 완료','Tested'),''],enrolled:[L('등록','Enrolled'),'ok']};
  return '<h1>'+L('레벨테스트','Level tests')+'</h1><p class="sub">'+L('홈페이지에서 들어온 신청','Sign-ups from the website')+'</p><ul class="list">'+ts.map(t=>'<li><span class="when">'+dt(t.date)+'</span><span class="t"><b>'+esc(t.child)+'</b> '+t.grade+'<br><span class="small muted">'+L('테스트','Test')+' '+dt(t.slot.slice(0,10))+' '+t.slot.slice(11)+'</span></span>'+pill(ST2[t.state][0],ST2[t.state][1])+(t.state==='new'?'<button class="btn sm ghost" type="button" data-lt="'+t.id+'|tested">'+L('테스트함','Tested')+'</button>':t.state==='tested'?'<button class="btn sm" type="button" data-lt="'+t.id+'|enrolled">'+L('등록함','Enrolled')+'</button>':'')+'</li>').join('')+'</ul>'},
 overview(){const ses=S.sessions(today());const at=ses.flatMap(x=>S.roster(x.cid).map(s=>S.attendance(s.id,x)));const bs=S.students.flatMap(s=>S.bills(s.id)).filter(b=>!b.paid&&b.due<today());
  const ns=S.notices();const n0=ns[0];const aud=n0?S.people.filter(p=>p.role==='parent'&&(n0.to==='all'||p.children.some(c=>S.classesOf(c).includes(n0.to)))):[];const rd=n0?aud.filter(p=>S.readAt(n0.id,p.id)).length:0;
  const lm=S.add(today().slice(0,7)+'-01',-1).slice(0,7);const wait=S.MONTHS.includes(lm)?S.students.filter(s=>{const r=S.report(s.id,lm);return r&&!r.approved}).length:0;
  return '<h1>'+L('한눈에','Overview')+'</h1><p class="sub">'+dt(today())+'</p><div class="grid">'+
  '<a class="card hl" style="text-decoration:none" href="#/as/'+me.id+'/today"><h3>'+L('오늘 출결','Attendance today')+'</h3><p class="big">'+at.filter(a=>a&&a.s!=='absent').length+'<small>/ '+at.length+'</small></p><p class="small muted">'+L('결석','Absent')+' '+at.filter(a=>a&&a.s==='absent').length+' · '+L('기록 전','Not taken')+' '+at.filter(a=>!a).length+'</p></a>'+
  '<a class="card" style="text-decoration:none" href="#/as/'+me.id+'/bills"><h3>'+L('기한 지난 미납','Overdue tuition')+'</h3><p class="big" style="color:'+(bs.length?'var(--bad)':'var(--ok)')+'">'+bs.length+'<small>'+L('건','')+'</small></p><p class="small muted">'+won(bs.reduce((a,b)=>a+b.total,0))+'</p></a>'+
  '<a class="card" style="text-decoration:none" href="#/as/'+me.id+'/consults"><h3>'+L('새 상담 신청','New consult requests')+'</h3><p class="big">'+S.consults().filter(c=>c.state==='new').length+'</p></a>'+
  '<a class="card" style="text-decoration:none" href="#/as/'+me.id+'/notices"><h3>'+L('최근 공지 읽음','Latest notice read')+'</h3><p class="big">'+rd+'<small>/ '+aud.length+'</small></p><p class="small muted">'+(n0?esc(n0.title):'')+'</p></a>'+
  '<a class="card" style="text-decoration:none" href="#/as/'+me.id+'/reports"><h3>'+L('승인 기다리는 리포트','Reports to approve')+'</h3><p class="big">'+wait+'</p><p class="small muted">'+(S.MONTHS.includes(lm)?mon(lm):'')+'</p></a>'+
  '<a class="card" style="text-decoration:none" href="#/as/'+me.id+'/tests"><h3>'+L('새 레벨테스트 신청','New level-test sign-ups')+'</h3><p class="big">'+S.levelTests().filter(t=>t.state==='new').length+'</p></a></div>'},
 notices(){if(!['director','admin'].includes(me.role))return noticesView();const ns=S.notices();
  return '<h1>'+L('공지','Notices')+'</h1><form id="nf" class="card" style="margin-top:16px"><label class="f">'+L('제목','Title')+'<input id="nt" required maxlength="60"></label><label class="f">'+L('내용','Text')+'<textarea id="nb" required></textarea></label><label class="f">'+L('받는 사람','Send to')+'<select id="nto"><option value="all">'+L('모든 학부모','All parents')+'</option>'+S.classes.map(c=>'<option value="'+c.id+'">'+cn(c)+' '+L('학부모','parents')+'</option>').join('')+'</select></label><p style="margin-top:14px"><button class="btn" type="submit">'+L('올리기 (홈페이지 + 알림톡)','Post (website + KakaoTalk alert)')+'</button></p></form>'+
  '<h2>'+L('읽음 현황','Who has read them')+'</h2><div class="tw"><table><thead><tr><th>'+L('날짜','Date')+'</th><th>'+L('공지','Notice')+'</th><th>'+L('읽음','Read')+'</th></tr></thead><tbody>'+ns.map(n=>{const aud=S.people.filter(p=>p.role==='parent'&&(n.to==='all'||p.children.some(c=>S.classesOf(c).includes(n.to))));const rd=aud.filter(p=>S.readAt(n.id,p.id)).length;
   return '<tr><td>'+dt(n.date)+'</td><td><b>'+esc(n.title)+'</b>'+(n.to!=='all'?'<br><span class="small muted">'+cn(C(n.to))+'</span>':'')+'</td><td>'+rd+' / '+aud.length+'<div class="bar"><i style="width:'+(aud.length?Math.round(rd/aud.length*100):0)+'%"></i></div></td></tr>'}).join('')+'</tbody></table></div>'},
 reports(){const ms=S.MONTHS.filter(x=>S.ds(new Date(+x.slice(0,4),+x.slice(5),0))<today());
  if(!ms.length)return '<h1>'+L('리포트 승인','Approve reports')+'</h1><p class="note">'+L('2월이 끝나면 첫 리포트 초안이 생깁니다.','The first drafts appear when February ends.')+'</p>';
  const m=staff._rm&&ms.includes(staff._rm)?staff._rm:ms[ms.length-1];const rs=S.students.map(s=>S.report(s.id,m)).filter(Boolean);const w=rs.filter(r=>!r.approved);
  return '<h1>'+L('리포트 승인','Approve reports')+'</h1><label class="f">'+L('달','Month')+'<select id="rmo">'+ms.map(x=>'<option value="'+x+'"'+(x===m?' selected':'')+'>'+mon(x)+'</option>').join('')+'</select></label><p style="margin-top:12px" class="row"><b>'+w.length+L('개 대기',' waiting')+'</b>'+(w.length?'<button class="btn" type="button" id="apall">'+L('모두 승인하고 보내기','Approve and send all')+'</button>':'')+'</p>'+
  '<div class="tw"><table><thead><tr><th>'+L('학생','Student')+'</th><th>'+L('평균','Avg')+'</th><th>'+L('출석','Att.')+'</th><th>'+L('코멘트','Comment')+'</th><th></th></tr></thead><tbody>'+rs.map(r=>'<tr><td><b>'+esc(ST(r.sid).name)+'</b><br><span class="small muted">'+esc(tName(r.teacher))+'</span></td><td>'+(r.avg??'–')+'</td><td>'+r.present+'/'+(r.present+r.late+r.absent)+'</td><td class="small" lang="en">'+esc(r.text)+(r.edited?' '+pill(L('선생님 수정','Edited'),'ok'):'')+'</td><td>'+(r.approved?pill(L('보냄','Sent'),'ok'):'<button class="btn sm" type="button" data-ap="'+r.sid+'|'+m+'">'+L('승인','Approve')+'</button>')+'</td></tr>').join('')+'</tbody></table></div>'},
 classes(){return '<h1>'+L('반 편성','Classes')+'</h1><form id="mf" class="card" style="margin-top:16px"><h3>'+L('학생 반 옮기기','Move a student')+'</h3><label class="f">'+L('학생','Student')+'<select id="ms">'+S.students.map(s=>'<option value="'+s.id+'">'+esc(s.name)+' · '+s.grade+' · L'+s.level+'</option>').join('')+'</select></label><label class="f">'+L('지금 반','From')+'<select id="mfr"></select></label><label class="f">'+L('옮길 반','To')+'<select id="mto">'+S.classes.map(c=>'<option value="'+c.id+'">'+cn(c)+' ('+S.roster(c.id).length+'/'+c.cap+')</option>').join('')+'</select></label><p style="margin-top:14px"><button class="btn" type="submit">'+L('옮기기','Move')+'</button></p></form>'+
  '<div class="tw"><table><thead><tr><th>'+L('반','Class')+'</th><th>'+L('요일·시간','When')+'</th><th>'+L('선생님','Teacher')+'</th><th>'+L('인원','Students')+'</th></tr></thead><tbody>'+S.classes.map(c=>{const n=S.roster(c.id).length;return '<tr><td><b>'+cn(c)+'</b><br><span class="small muted">'+c.type+' · '+c.level+'</span></td><td>'+c.days.map(d=>lang==='en'?WE[d]:WK[d]).join('/')+' '+sesTime(c)+'</td><td>'+esc(tName(c.teacher))+'</td><td>'+n+'/'+c.cap+(n>c.cap?' '+pill(L('초과','Over'),'bad'):'')+'</td></tr>'}).join('')+'</tbody></table></div>'},
 people(){const R2={director:0,admin:1,desk:2,teacher:3,parent:4};const ps=[...S.people].sort((a,b)=>R2[a.role]-R2[b.role]);const ago=d=>d?Math.round((S.D(today())-S.D(d))/864e5):null;
  const quiet=ps.filter(p=>p.role==='parent'&&(ago(S.lastLogin(p.id))==null||ago(S.lastLogin(p.id))>14));
  return '<h1>'+L('사용자','People')+'</h1><p class="sub">'+S.people.length+L('명 · 2주 넘게 안 들어온 학부모 ',' people · parents away 2+ weeks: ')+quiet.length+'</p><div class="tw"><table><thead><tr><th>'+L('이름','Name')+'</th><th>'+L('역할','Role')+'</th><th>'+L('기기','Device')+'</th><th>'+L('마지막 접속','Last sign-in')+'</th><th></th></tr></thead><tbody>'+ps.map(p=>{const l=S.lastLogin(p.id),a=ago(l);
   return '<tr><td><b>'+esc(p.name)+'</b>'+(p.children?'<br><span class="small muted">'+p.children.map(c=>esc(ST(c).name)).join(', ')+'</span>':'')+'</td><td>'+L(ROLE[p.role][0],ROLE[p.role][1])+(p.rel?' · '+p.rel:'')+'</td><td>'+{phone:L('휴대폰','Phone'),tablet:L('태블릿','Tablet'),pc:'PC'}[p.device]+(p.age?' · '+p.age:'')+'</td><td>'+(l?dt(l):L('없음','Never'))+(a!=null&&a>14&&p.role==='parent'?' '+pill(a+L('일','d'),'warn'):'')+'</td><td><button class="btn sm ghost" type="button" data-link="'+p.id+'">'+L('새 링크','New link')+'</button></td></tr>'}).join('')+'</tbody></table></div>'},
};

// ---------- render ----------
function render(){const h=location.hash.replace(/^#\/?/,'').split('/');
  if(h[0]!=='as'||!S.byId[h[1]]){landing();band();return}
  const p=S.byId[h[1]];if(me!==p){me=p;kid=0;let lg=null,bg=null;try{lg=localStorage.getItem('league.practice.lang.'+p.id);bg=localStorage.getItem('league.practice.big.'+p.id)}catch(_){}
    lang=lg||p.lang||'ko';document.documentElement.classList.toggle('big',bg?bg==='1':!!p.big);S.state.logins[p.id]=today();S.log(p.id,'sign-in');}
  document.documentElement.lang=lang;band();
  const tabs=TABS[me.role];const tab=tabs.find(t=>t[0]===h[2])?h[2]:tabs[0][0];
  document.title=L(tabs.find(t=>t[0]===tab)[1],tabs.find(t=>t[0]===tab)[2])+' · '+me.name+' | League 연습';
  shell(tab,me.role==='parent'?parentView(tab):(staff[tab]||staff.today)());
  wire();}
addEventListener('hashchange',render);

// ---------- actions ----------
const st=()=>S.state;
function wire(){const m=$('main');if(!m)return;
  m.onclick=e=>{const b=e.target.closest('button,[data-n] summary');if(!b)return;const d=b.dataset;
    if(b.tagName==='SUMMARY'){const n=b.parentElement.dataset.n;if(me.role==='parent'&&!S.readAt(n,me.id)){S.markRead(n,me.id);setTimeout(()=>{const open=b.parentElement.open;render();const el=app.querySelector('[data-n="'+n+'"]');if(el)el.open=open},0)}return}
    if(d.day){S.setToday(d.day);render();return}
    if(d.k){if(d.k==='del')pinBuf=pinBuf.slice(0,-1);else if(d.k!=='ok'){if(pinBuf.length<4)pinBuf+=d.k;kmsg=''}
      else{const s=S.students.find(x=>x.pin===pinBuf);pinBuf='';const ses=s?S.sessions(today()).filter(x=>S.classesOf(s.id).includes(x.cid)):[];
        if(!s)kmsg=L('없는 번호예요. 다시 눌러 주세요.','Unknown number. Try again.');else if(!ses.length)kmsg=s.name+L(' 학생은 오늘 수업이 없어요.',': no class today.');
        else{const x=ses.find(x=>{const a=S.attendance(s.id,x);return !a||!a.out})||ses[ses.length-1];const key=s.id+'|'+x.key;const c=C(x.cid);const a=st().att[key]||S.attendance(s.id,x);
          if(!a||a.s==='absent'){st().att[key]={s:'present',in:S.m2t(S.t2m(c.start)-5),out:null};kmsg=s.name+' '+L('등원','in')+' '+st().att[key].in}
          else if(!a.out){st().att[key]=Object.assign({},a,{out:c.end});kmsg=s.name+' '+L('하원','out')+' '+c.end}
          else kmsg=s.name+L(' 학생은 이미 하원했어요.',' already checked out.');S.save();S.log(s.id,'self check-in '+key)}}
      render();return}
    if(d.att){const [sid,cid,date,k]=d.att.split('|');const c=C(cid);const key=sid+'|'+cid+'|'+date;const old=st().att[key]||S.attendance(sid,{cid,date,key:cid+'|'+date});
      st().att[key]=k==='absent'?{s:'absent'}:{s:k,in:old&&old.in&&old.s!=='absent'?old.in:S.m2t(S.t2m(c.start)+(k==='late'?12:-5)),out:old&&old.out||null};S.save();S.log(me.id,'attendance '+key+' '+k);toast(L('저장했습니다. 학부모에게 알림이 갑니다.','Saved. Parents get an alert.'));render();return}
    if(d.hw){const [sid,hid,k]=d.hw.split('|');st().hw[sid+'|'+hid]=k;S.save();S.log(me.id,'homework '+sid+' '+k);render();return}
    if(d.kio){const [sid,cid,date]=d.kio.split('|');const key=sid+'|'+cid+'|'+date;const c=C(cid);const a=st().att[key]||S.attendance(sid,{cid,date,key:cid+'|'+date});
      if(!a||a.s==='absent'){st().att[key]={s:'present',in:S.m2t(S.t2m(c.start)-5),out:null};toast(ST(sid).name+' '+L('등원. 학부모 알림 보냄','checked in. Parent alerted'))}
      else if(!a.out){st().att[key]=Object.assign({},a,{out:c.end});toast(ST(sid).name+' '+L('하원. 학부모 알림 보냄','checked out. Parent alerted'))}
      else{st().att[key]=Object.assign({},a,{out:null})}S.save();S.log(me.id,'kiosk '+key);render();return}
    if(d.pay){if(!d.sure){d.sure=1;b.textContent=L('결제 확인 (연습이라 돈이 나가지 않습니다)','Confirm payment (practice: no money moves)');b.classList.remove('gold');return}
      st().pays[d.pay]={on:today(),how:L('카드 (연습)','Card (practice)')};S.save();S.log(me.id,'paid '+d.pay);toast(L('결제됐습니다. 영수증이 문자로 갑니다.','Paid. A receipt is on its way.'));render();return}
    if(d.rem){(st().reminders[d.rem]=st().reminders[d.rem]||[]).push(today());S.save();S.log(me.id,'reminder '+d.rem);toast(L('미납 알림을 보냈습니다.','Reminder sent.'));render();return}
    if(d.book){const c=S.consults().find(x=>x.id===d.book);const slot=dt(S.add(today(),2))+' 14:00';const i=st().consults.findIndex(x=>x.id===c.id);const nc=Object.assign({},c,{state:'booked',slot});if(i>=0)st().consults[i]=nc;else st().consults.push(nc);S.save();S.log(me.id,'consult booked '+c.id);toast(L('시간을 잡고 학부모에게 알렸습니다.','Booked and parent told.'));render();return}
    if(d.done){const c=S.consults().find(x=>x.id===d.done);const i=st().consults.findIndex(x=>x.id===c.id);const nc=Object.assign({},c,{state:'done'});if(i>=0)st().consults[i]=nc;else st().consults.push(nc);S.save();render();return}
    if(d.lt){const [id,k]=d.lt.split('|');st().tests[id]=k;S.save();S.log(me.id,'level test '+id+' '+k);render();return}
    if(d.ap){st().approved[d.ap.replace('|','')]=today();S.save();S.log(me.id,'report approved '+d.ap);render();return}
    if(d.link){toast(L('새 링크를 만들었습니다 (연습).','New link made (practice).'));S.log(me.id,'new link '+d.link);return}
    if(b.id==='apall'){const m2=$('rmo').value;S.students.forEach(s=>{const r=S.report(s.id,m2);if(r&&!r.approved)st().approved[s.id+m2]=today()});S.save();S.log(me.id,'reports approved all '+m2);toast(L('모두 보냈습니다.','All sent.'));render();return}
  };
  m.onchange=e=>{const t=e.target,d=t.dataset;
    if(d.vocab){const v=t.value===''?null:Math.max(0,Math.min(20,+t.value));const [sid,cid,date]=d.vocab.split('|');if(v==null)delete st().tests[sid+'|'+cid+'|'+date];else st().tests[sid+'|'+cid+'|'+date]=v;S.save();S.log(me.id,'vocab '+d.vocab+' '+v);toast(L('저장','Saved'));return}
    if(d.score){const [eid,k]=d.score.split('|');const v=Math.max(0,Math.min(100,+t.value));(st().scores[eid]=st().scores[eid]||{})[k]=v;S.save();S.log(me.id,'score '+eid+' '+k+' '+v);toast(L('저장. 학부모 화면에 보입니다.','Saved. Parents can see it.'));return}
    if(d.com){const [sid,m2]=d.com.split('|');st().comments[sid+m2]=t.value;S.save();S.log(me.id,'comment '+sid+m2);toast(L('저장','Saved'));return}
    if(t.id==='ec'){staff._cid=t.value;render();return}
    if(t.id==='cmo'){staff._m=t.value;render();return}
    if(t.id==='bmo'){staff._bm=t.value;render();return}
    if(t.id==='rmo'){staff._rm=t.value;render();return}
    if(t.id==='ms')fillFrom();
  };
  m.onsubmit=e=>{e.preventDefault();const f=e.target;
    if(f.id==='cf'){const sid=$('cs')?$('cs').value:me.children[0];st().consults.push({id:'m'+Date.now(),pid:me.id,sid,date:today(),topic:$('ct').value,want:$('cw').value,memo:$('cm').value.trim(),state:'new'});S.save();S.log(me.id,'consult request');toast(L('신청했습니다. 시간이 정해지면 알려 드립니다.','Sent. We will tell you the time.'));render();return}
    if(f.id==='hf'){const cid=$('hc').value,title=$('ht').value.trim();if(!title)return;const due=$('hd').value||S.add(today(),6);st().hwPosts.push({id:'hwm'+Date.now(),cid,week:S.weekOf(today()),title,due,by:me.id});S.save();S.log(me.id,'homework posted '+cid);toast(L('올렸습니다.','Posted.'));render();return}
    if(f.id==='nf'){const title=$('nt').value.trim(),body=$('nb').value.trim();if(!title||!body)return;st().notices.push({id:'nm'+Date.now(),date:today(),to:$('nto').value,title,body,by:me.id});S.save();S.log(me.id,'notice posted');toast(L('올렸습니다. 학부모에게 알림이 갑니다.','Posted. Parents are alerted.'));render();return}
    if(f.id==='mf'){const sid=$('ms').value,from=$('mfr').value,to=$('mto').value;if(from===to)return;st().moves.push({sid,from,to,on:today()});S.save();S.log(me.id,'move '+sid+' '+from+'>'+to);toast(ST(sid).name+' '+L('옮겼습니다.','moved.'));render();return}
  };
  if($('ms'))fillFrom();
}
function fillFrom(){$('mfr').innerHTML=S.classesOf($('ms').value).map(c=>'<option value="'+c+'">'+cn(C(c))+'</option>').join('')}
render();
})();
