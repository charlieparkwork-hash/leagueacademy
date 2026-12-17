// Draws a monthly report from window.CHILD + window.RUBRIC (see /p/data.js for the shape). Used by /p/ (sample) and /my/ (signed-in parents).
(()=>{const h=document.querySelector('header'),b=h.querySelector('.mb');const set=o=>{h.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};b.onclick=()=>set(!h.classList.contains('open'));h.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>set(false)))})();

(()=>{
const C=window.CHILD,R=window.RUBRIC;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const WD='일월화수목금토';
const mOf=s=>s.slice(0,7);
const mNum=m=>+m.slice(5,7);
const mLong=m=>m.slice(0,4)+'년 '+mNum(m)+'월';
const dShort=s=>{const d=D(s);return (d.getMonth()+1)+'월 '+d.getDate()+'일 ('+WD[d.getDay()]+')'};
const dLong=s=>{const d=D(s);return d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일'};
const essays=[...(C.essays||[])].sort((a,b)=>a.date<b.date?-1:1);
const att=C.attendance||[],coms=C.comments||[];
const months=[...new Set([...essays.map(e=>mOf(e.date)),...att.map(a=>mOf(a.date)),...coms.map(c=>c.month)])].sort();
const withC=coms.map(c=>c.month).filter(m=>months.includes(m)).sort();
const isPh=sc=>!!(window.PLACEHOLDER_SCANS&&window.PLACEHOLDER_SCANS.has(sc.id));
const pagesOf=e=>(e.scans||[]).slice().sort((a,b)=>a.page-b.page);
const isReal=e=>pagesOf(e).some(sc=>!isPh(sc));
const realM=essays.filter(isReal).map(e=>mOf(e.date));
const DEF=realM.length?realM[realM.length-1]:withC.length?withC[withC.length-1]:months[months.length-1];
const inM=m=>essays.filter(e=>mOf(e.date)===m);
const avg=m=>{const l=inM(m);return l.length?Math.round(l.reduce((s,e)=>s+e.total,0)/l.length):null};
const img=s=>window.scanUrl(s.id);
const first=essays[0];
const S=C.student||{};

document.getElementById('ptName').textContent=(S.name||'')+' 학생 월간 리포트';
const teacher=(coms[coms.length-1]||{}).teacher;
document.getElementById('ptWho').innerHTML='<b>'+esc(S.className||'')+'</b>'+(teacher?' · 담임 '+esc(teacher):'');

const LINES='<i></i>'.repeat(9);
const tile=(cls)=>'<div class="ptile'+(cls?' '+cls:'')+'" role="img" aria-label="원고 사진 준비 중">'+LINES+'<span>원고 사진 준비 중</span></div>';
const sheet=(e,p,n,big)=>{
  const cap=p.label?'<figcaption><span>'+esc(p.label)+'</span>'+(big&&!isPh(p)?'<a href="'+esc(img(p))+'" target="_blank" rel="noopener">원본 보기</a>':'')+'</figcaption>':'';
  const body=isPh(p)?tile():'<a class="paper" href="'+esc(img(p))+'" target="_blank" rel="noopener"><img src="'+esc(img(p))+'" alt="'+esc(e.title)+(p.label?' · '+esc(p.label):n>1?' · '+p.page+'쪽':'')+'" loading="lazy"></a>';
  return '<figure class="sheet">'+(big?cap+body:body+cap)+'</figure>'};
const paper=(e,big)=>{const s=pagesOf(e);return s.length?'<div class="sheets">'+s.map(p=>sheet(e,p,s.length,big)).join('')+'</div>':tile()};

function cover(m){
  const c=coms.find(x=>x.month===m);
  const i=months.indexOf(m),pm=months.slice(0,i).reverse().find(x=>avg(x)!=null);
  const a=avg(m),pa=pm?avg(pm):null,n=inM(m).length;
  const am=att.filter(x=>mOf(x.date)===m);
  const cnt=k=>am.filter(x=>x.status===k).length;
  let delta='';
  if(a!=null&&pa!=null){const d=a-pa;delta='<p class="delta">'+(d>0?'<b>▲ '+d+'점</b>':d<0?'<b>▼ '+(-d)+'점</b>':'<b>변동 없음</b>')+' · '+mNum(pm)+'월 평균 '+pa+'점</p>'}
  else if(a!=null)delta='<p class="delta">첫 달 평균</p>';
  const L=c?'<p class="kick">선생님 코멘트</p><div class="rule"></div><blockquote lang="en">'+esc(c.text)+'</blockquote>'+
     '<div class="sig"><img class="cr" src="/img/shield-gold.svg" alt=""><div><b>'+esc(c.teacher)+'</b><span>'+mLong(m)+' · '+esc(S.className||'')+'</span></div></div>'
    :'<p class="kick">선생님 코멘트</p><div class="rule"></div><p class="wait">'+mNum(m)+'월 코멘트는 월말에 올라옵니다.</p>'+(()=>{const pc=coms.filter(x=>x.month<m).pop();return pc?'<p style="margin-top:22px"><a class="step" style="padding:0;justify-content:flex-start" href="#m-'+pc.month+'">'+mNum(pc.month)+'월 코멘트 보기 →</a></p>':''})();
  return '<section class="rsec"><div class="wrap cover"><div class="letter">'+L+'</div><div class="figs">'+
    '<div class="fig"><p class="kick">이달 평균 점수</p>'+(a!=null?'<div class="big"><b>'+a+'</b><span>/ 100</span></div>'+delta:'<p class="delta">이달 에세이가 없습니다.</p>')+'</div>'+
    '<div class="fig"><p class="kick">이달 에세이</p><div class="mid"><b>'+n+'</b><span>편</span></div></div>'+
    '<div class="fig"><p class="kick">이달 출석 · 수업 '+am.length+'회</p><div class="att3"><div><b>'+cnt('present')+'</b><span>출석</span></div><div><b>'+cnt('late')+'</b><span>지각</span></div><div><b>'+cnt('absent')+'</b><span>결석</span></div></div></div>'+
    '</div></div></section>';
}

function partsTable(e){
  return '<table class="parts"><tbody>'+R.map(r=>'<tr><td>'+esc(r.ko)+' <span class="en">'+esc(r.en)+'</span></td><td>'+esc((e.scores||{})[r.k])+' <small>/ '+r.max+'</small></td></tr>').join('')+'</tbody></table>';
}

function monthEssays(m){
  const l=inM(m);if(!l.length)return '';
  const n=l.length,ft=l.filter(isReal),rest=l.filter(e=>!isReal(e)),rn=rest.length,cols=rn===4?2:Math.min(rn,3);
  const feat=e=>{const pg=pagesOf(e);
    return '<article class="es feat" id="e-'+esc(e.id)+'"><div class="fh"><p class="kick">'+(first&&e.id===first.id?'첫 에세이':esc(e.week||'에세이'))+(pg.length>1?' · 초안과 완성본':'')+'</p>'+
    '<h3 lang="en">'+esc(e.title)+'</h3><p class="meta"><span>'+dLong(e.date)+' ('+WD[D(e.date).getDay()]+')</span><span>'+esc(e.week||'')+'</span></p></div>'+
    paper(e,true)+'<div class="fsc"><div><p class="kick">루브릭 점수</p><div class="tot"><b>'+esc(e.total)+'</b><span>/ 100</span></div>'+
    (e.note?'<p class="tnote" lang="en">“'+esc(e.note)+'”</p>':'')+'</div>'+partsTable(e)+'</div></article>'};
  return '<section class="rsec"><div class="wrap"><div class="sh"><h2>이달의 에세이<span class="en">Essays</span></h2><p><b>'+n+'편</b> · 평균 '+avg(m)+'점</p></div>'+
   ft.map(feat).join('')+
   (rn?'<div class="eg'+(rn===1?' n1':'')+'" style="--n:'+cols+'">'+rest.map(e=>'<article class="es" id="e-'+esc(e.id)+'">'+paper(e)+
   '<p class="meta"><span>'+dShort(e.date)+'</span><span>'+esc(e.week||'')+'</span></p><h3 lang="en">'+esc(e.title)+'</h3>'+
   '<div class="tot"><b>'+esc(e.total)+'</b><span>/ 100</span></div>'+partsTable(e)+
   (e.note?'<p class="tnote" lang="en">“'+esc(e.note)+'”</p>':'')+'</article>').join('')+'</div>':'')+'</div></section>';
}

function firstNow(m){
  const l=inM(m);if(!l.length||!first)return '';
  const last=l[l.length-1];if(last.id===first.id)return '';
  const g=last.total-first.total;
  const one=e=>{const p=pagesOf(e)[0];return !p||isPh(p)?tile('fit'):'<a class="paper" href="'+esc(img(p))+'" target="_blank" rel="noopener"><img src="'+esc(img(p))+'" alt="'+esc(e.title)+(p.label?' · '+esc(p.label):'')+'"></a>'};
  const f=(e,k)=>'<figure>'+one(e)+'<figcaption><span><b>'+k+'</b>'+dLong(e.date)+'</span><strong>'+esc(e.total)+'<small> / 100</small></strong></figcaption></figure>';
  return '<section class="rsec"><div class="wrap"><div class="sh"><h2>처음과 지금<span class="en">First &amp; Now</span></h2><p>'+dLong(first.date).slice(6)+' → '+dLong(last.date).slice(6)+'</p></div>'+
   '<div class="fn">'+f(first,'첫 에세이')+'<div class="gain"><i></i><b>'+(g>0?'+':'')+g+'</b><span>점 '+(g>=0?'상승':'변화')+'</span></div>'+f(last,mNum(m)+'월 마지막 에세이')+'</div></div></section>';
}

function chartSec(m){
  if(!essays.length)return '';
  return '<section class="rsec"><div class="wrap"><div class="sh"><h2>점수 흐름<span class="en">Progress</span></h2><p>전체 에세이 <b>'+essays.length+'편</b> · '+first.total+'점 → '+essays[essays.length-1].total+'점</p></div>'+
   '<div class="chart" id="chart"></div><div class="ckey"><span><i></i>'+mNum(m)+'월 에세이</span><span><i class="o"></i>다른 달</span></div></div></section>';
}

function drawChart(m){
  const box=document.getElementById('chart');if(!box)return;
  const W=Math.max(300,box.clientWidth),ph=W<600,H=ph?260:340;
  const pl=ph?34:44,pr=ph?16:24,pt=30,pb=40;
  const t0=D(months[0]+'-01').getTime(),lm=months[months.length-1],t1=new Date(+lm.slice(0,4),mNum(lm),1).getTime();
  const x=t=>pl+(t-t0)/(t1-t0)*(W-pl-pr);
  const lo=Math.min(50,Math.floor((Math.min(...essays.map(e=>e.total))-5)/10)*10),hi=100;
  const y=v=>pt+(hi-v)/(hi-lo)*(H-pt-pb);
  let s='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="에세이 점수 흐름">';
  months.forEach(mm=>{const a=x(D(mm+'-01').getTime()),b=x(new Date(+mm.slice(0,4),mNum(mm),1).getTime());
    if(mm===m)s+='<rect x="'+a+'" y="'+(pt-14)+'" width="'+(b-a)+'" height="'+(H-pt-pb+14)+'" fill="#EEF2F8"/>';
    s+='<line x1="'+a+'" x2="'+a+'" y1="'+(H-pb)+'" y2="'+(H-pb+6)+'" stroke="#C9CFDA"/>';
    s+='<text x="'+((a+b)/2)+'" y="'+(H-pb+24)+'" text-anchor="middle" font-size="13" font-weight="'+(mm===m?700:500)+'" fill="'+(mm===m?'#002366':'#6E6A60')+'">'+mNum(mm)+'월</text>'});
  for(let v=lo;v<=hi;v+=10){s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+(v===lo?'#B9BFCB':'#ECEEF2')+'"/><text x="'+(pl-10)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="13" fill="#8A8578">'+v+'</text>'}
  const P=essays.map(e=>({e,X:x(D(e.date).getTime()+43200000),Y:y(e.total),on:mOf(e.date)===m}));
  s+='<polyline fill="none" stroke="#002366" stroke-width="2" stroke-linejoin="round" points="'+P.map(p=>p.X+','+p.Y).join(' ')+'"/>';
  P.forEach((p,i)=>{
    s+='<circle cx="'+p.X+'" cy="'+p.Y+'" r="'+(p.on?6:4.5)+'" fill="'+(p.on?'#002366':'#fff')+'" stroke="'+(p.on?'#fff':'#002366')+'" stroke-width="2"/>';
    if(p.on)s+='<circle cx="'+p.X+'" cy="'+p.Y+'" r="8" fill="none" stroke="#002366" stroke-width="1.5"/>';
    if((ph?(p.on&&!(P[i+1]&&P[i+1].on)):p.on)||i===0||i===P.length-1)s+='<text x="'+p.X+'" y="'+(p.Y-15)+'" text-anchor="middle" font-size="'+(p.on?15:13)+'" font-weight="'+(p.on?700:500)+'" fill="'+(p.on?'#1E1A17':'#6E6A60')+'">'+p.e.total+'</text>';
  });
  P.forEach((p,i)=>{s+='<circle class="hit" data-i="'+i+'" cx="'+p.X+'" cy="'+p.Y+'" r="18" fill="none" pointer-events="all" style="cursor:pointer"></circle>'});
  s+='</svg><div class="tip" id="tip"></div>';
  box.innerHTML=s;
  const tip=box.querySelector('#tip');
  box.querySelectorAll('.hit').forEach(c=>{
    const p=P[+c.dataset.i];
    const show=()=>{tip.innerHTML='<b>'+p.e.total+'</b>'+dShort(p.e.date)+'<br><span lang="en">'+esc(p.e.title)+'</span>';tip.style.display='block';
      const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(W-tw,p.X-tw/2))+'px';tip.style.top=(p.Y-tip.offsetHeight-20)+'px'};
    c.addEventListener('mouseenter',show);c.addEventListener('mouseleave',()=>tip.style.display='none');
    c.addEventListener('click',()=>{location.hash='#m-'+mOf(p.e.date)});
  });
}

function calSec(m){
  const am=att.filter(x=>mOf(x.date)===m);const by={};am.forEach(a=>by[a.date]=a.status);
  const y=+m.slice(0,4),mo=mNum(m),days=new Date(y,mo,0).getDate(),lead=(new Date(y,mo-1,1).getDay()+6)%7;
  const lab={present:'출석',late:'지각',absent:'결석'},cls={present:'p',late:'l',absent:'a'};
  let g='월화수목금토일'.split('').map(d=>'<div class="dh">'+d+'</div>').join('');
  for(let i=0;i<lead;i++)g+='<div class="x"></div>';
  for(let d=1;d<=days;d++){const k=m+'-'+String(d).padStart(2,'0'),st=by[k];
    g+='<div'+(st?' class="'+cls[st]+'"':'')+'><span>'+d+'</span>'+(st?'<em>'+lab[st]+'</em>':'')+'</div>'}
  const tail=(7-(lead+days)%7)%7;for(let i=0;i<tail;i++)g+='<div class="x"></div>';
  const cnt=k=>am.filter(x=>x.status===k).length;
  return '<section class="rsec"><div class="wrap"><div class="sh"><h2>출석<span class="en">Attendance</span></h2><p>'+esc(S.className||'')+'</p></div>'+
   '<div class="attw"><div class="cal" role="table" aria-label="'+mLong(m)+' 출석">'+g+'</div><div class="alist">'+
   '<div><span>수업</span><b>'+am.length+'</b></div><div><span>출석</span><b>'+cnt('present')+'</b></div><div><span>지각</span><b>'+cnt('late')+'</b></div><div><span>결석</span><b>'+cnt('absent')+'</b></div></div></div></div></section>';
}

function othersSec(m){
  const o=months.filter(x=>x!==m);if(!o.length)return '';
  return '<section class="rsec"><div class="wrap"><div class="sh"><h2>다른 달 리포트<span class="en">Reports</span></h2></div><div class="others">'+
   o.map(mm=>{const l=inM(mm),a=avg(mm),e=l.find(isReal)||l[l.length-1],sc=e&&pagesOf(e)[0];
    return '<a class="rc" href="#m-'+mm+'">'+(sc?'<div class="th'+(isPh(sc)?' ph':'')+'">'+(isPh(sc)?tile('fill'):'<img src="'+esc(img(sc))+'" alt="" loading="lazy">')+'</div>':'')+
    '<div class="b"><small>'+mm.slice(0,4)+'</small><h3>'+mNum(mm)+'월 리포트</h3><p>'+(a!=null?'평균 <b>'+a+'</b>점 · 에세이 '+l.length+'편':'에세이 없음')+'</p><span class="go">리포트 보기 →</span></div></a>'}).join('')+
   '</div></div></section>';
}

let cur=null;
function route(scroll){
  const h=location.hash.match(/^#m-(\d{4}-\d{2})$/);
  const m=h&&months.includes(h[1])?h[1]:DEF;
  cur=m;
  document.title=mLong(m)+' 리포트 · '+(S.name||'')+' | League Academy';
  document.getElementById('mTitle').textContent=mLong(m)+' 리포트';
  document.getElementById('mLinks').innerHTML=months.map(mm=>'<a href="#m-'+mm+'"'+(mm===m?' aria-current="page"':'')+'>'+mNum(mm)+'월</a>').join('');
  const i=months.indexOf(m),pv=months[i-1],nx=months[i+1];
  document.getElementById('mSteps').innerHTML=(pv?'<a class="step" href="#m-'+pv+'" aria-label="이전 달">‹ '+mNum(pv)+'월</a>':'<span class="step off">‹</span>')+'<i></i>'+(nx?'<a class="step" href="#m-'+nx+'" aria-label="다음 달">'+mNum(nx)+'월 ›</a>':'<span class="step off">›</span>');
  document.getElementById('report').innerHTML=(inM(m).some(isReal)?monthEssays(m)+cover(m):cover(m)+monthEssays(m))+firstNow(m)+chartSec(m)+calSec(m)+othersSec(m);
  drawChart(m);
  const fn=document.querySelector('.fn');if(fn){const im=fn.querySelector('img');if(im){const a=()=>{if(im.naturalWidth)fn.style.setProperty('--ar',im.naturalWidth+'/'+im.naturalHeight)};a();im.addEventListener('load',a)}}
  if(scroll){const b=document.getElementById('mbar'),hd=document.querySelector('header').offsetHeight;window.scrollTo({top:b.getBoundingClientRect().top+scrollY-hd,behavior:'auto'})}
}
addEventListener('hashchange',()=>route(true));
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;drawChart(cur)}});
route(false);
})();
