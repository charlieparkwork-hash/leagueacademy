// Level-test form: sends the sign-up to the League system (a private Google Sheet + email to the office), then shows /thanks.html.
// Two pages have it: /apply/ and /qr/, the page behind the QR code on the poster. There the form says data-from="poster" (the address of the first poster says ?from=poster), and the office sees that the family came from the poster.
// The address below takes new sign-ups and never hands them back; it only answers "ok" when one was saved, and /thanks.html opens only then. The same League system also checks website logins (see auth.js).
// With ?times=1 the same address tells which times are open: the day, the start, how long it takes and whether it is full, nothing else. They stand in a calendar: a parent presses a day and sees all its times. The time picked goes along as "slot".
// The name of the school goes along twice: by itself ("school"), and in the line that League Desk shows ("when").
// The League system looks once more before it says "ok", so one place is never given to two children.
// The boxes are there at once and the calendar comes in under them. When no time is open, or the times do not come, there is no calendar and nothing more is asked: the academy calls.
(()=>{const URL='https://script.google.com/macros/s/AKfycbyCFccKyhMqy3imAqDTblyk3GAGq4ZfjJscbj63bU5svRXgvLJdhxXNrF6QrLVmbz-caw/exec',K='league.apply',DONE='league.booked',FAM='league.family',MAIL='info@leagueacademy.co.kr';
const f=document.querySelector('form[name="level-test"]');if(!f)return;f.noValidate=true;
const $=i=>document.getElementById(i),ids=['f-student','f-grade','f-school','f-phone','f-cls'].filter(i=>$(i)),bad=$('f-bad'),b=f.querySelector('[type=submit]'),val=i=>$(i)?$(i).value:'',still=matchMedia('(prefers-reduced-motion:reduce)').matches,from=f.dataset.from||(/[?&]from=([a-z]{1,12})\b/.exec(location.search)||[])[1]||'';
// a phone fills its own number in as +82 10-0000-0000: the same number, written the way the form asks for it
const tel=v=>{const d=v.replace(/\D/g,'').replace(/^(00)?820?/,'0').slice(0,11);if(/^02/.test(d))return d.length<3?d:d.length<6?d.replace(/(..)(.*)/,'$1-$2'):d.length<10?d.replace(/(..)(...)(.*)/,'$1-$2-$3'):d.slice(0,10).replace(/(..)(....)(.*)/,'$1-$2-$3');
  return d.length<4?d:d.length<7?d.replace(/(...)(.*)/,'$1-$2'):d.length<11?d.replace(/(...)(...)(.*)/,'$1-$2-$3'):d.replace(/(...)(....)(.*)/,'$1-$2-$3')};
$('f-phone').addEventListener('input',e=>{const i=e.target;if(i.selectionStart===i.value.length)i.value=tel(i.value)});

// ---- picking a time ----
// how: 'wait' while the times load, 'pick' to choose one, 'ask' without a time (the academy calls). wish: the parent said that none of the times suits. slot: the time picked, as the League system knows it. mon: the month the calendar shows.
let T=[],day='',slot='',mon='',how='wait',wish=false,why='',coming=null;
const WD='일월화수목금토',wd=d=>WD[new Date(d+'T12:00:00Z').getUTCDay()],dt=d=>+d.slice(5,7)+'월 '+ +d.slice(8)+'일',half=t=>+t.slice(0,2)<12?'오전':'오후',hour=t=>+t.slice(0,2)%12||12;
const words=t=>dt(t.d)+'('+wd(t.d)+') '+half(t.t)+' '+hour(t.t)+'시'+(+t.t.slice(3)?' '+ +t.t.slice(3)+'분':''),long=m=>[m>59?(m/60|0)+'시간':'',m%60?m%60+'분':''].filter(Boolean).join(' ');
const picked=()=>how==='pick'?T.find(t=>t.key===slot):null,grade=()=>$('f-grade').value,young=()=>/세$|^예비/.test(grade()),months=()=>[...new Set(T.map(t=>t.d.slice(0,7)))];
const tiny=t=>{const m=document.createElement('small');m.textContent=t;return m},cell=(name,value,on,off,read,...inside)=>{const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');i.type='radio';i.name=name;i.value=value;i.checked=on;i.disabled=off;i.setAttribute('aria-label',read+(off?', 마감':''));s.append(...inside);l.append(i,s);return l};
const drawTimes=()=>{$('f-hours').hidden=!day;$('f-on').textContent=day?dt(day)+'('+wd(day)+')':'';$('f-times').replaceChildren(...T.filter(t=>t.d===day).map(t=>cell('time',t.key,t.key===slot,t.full,words(t),tiny(t.full?'마감':half(t.t)),hour(t.t)+':'+t.t.slice(3))))};
// a whole month, Sunday first. A day with an open time is a button; a day whose times are all taken says so; on the other days there is nothing to press.
const drawDays=()=>{if(!mon)return;const L=months(),k=L.indexOf(mon),[y,m]=mon.split('-').map(Number),n=new Date(Date.UTC(y,m,0)).getUTCDate(),C=[];
  for(let i=1;i<=n;i++){const d=mon+'-'+String(i).padStart(2,'0'),its=T.filter(t=>t.d===d),off=its.every(t=>t.full);let e;if(its.length)e=cell('day',d,d===day,off,dt(d)+' '+wd(d)+'요일',String(i),...(off?[tiny('마감')]:[]));else{e=document.createElement('i');e.textContent=i;e.setAttribute('aria-hidden','true')}C.push(e)}
  C[0].style.gridColumnStart=new Date(Date.UTC(y,m-1,1)).getUTCDay()+1;$('f-days').replaceChildren(...C);$('f-month').textContent=y+'년 '+m+'월';
  [['f-prev',L[k-1],'이전 달, '],['f-later',L[k+1],'다음 달, ']].forEach(([i,x,t])=>{const b=$(i);b.hidden=!x;b.value=x||'';b.textContent=x?+x.slice(5)+'월':'';b.setAttribute('aria-label',x?t+ +x.slice(5)+'월':'')})};
// the button says what it is about to send, with the day and the time in it. It is written again only when its words change: leaving the last box is part of pressing it, and a button that changes under the finger loses the press.
const last=()=>{const t=picked(),y=young(),m=[...new Set(T.filter(x=>x.d===day).map(x=>x.m))];$('f-kid').hidden=!y;$('f-place').textContent=y?'유치원 이름':'학교 이름';$('f-long').textContent=y||m.length!==1?'':'약 '+long(m[0]);
  if(b.disabled)return;const w=how==='pick'?(y?'상담 예약하기':'예약하기'):y?'상담 신청하기':'신청하기',part=x=>{const s=document.createElement('span');s.textContent=x;return s},o=part('');o.append(...(t?[part(words(t)),' ']:[]),part(w));if(b.textContent!==o.textContent)b.replaceChildren(o)};
// the grey dots stand where the calendar is about to stand; when no time is open, the place closes gently
const gone=()=>{const w=$('f-wait'),h=w.offsetHeight;if(w.hidden)return;if(still||!h){w.hidden=true;return}w.animate([{height:h+'px',opacity:1},{height:0,marginTop:0,opacity:0}],{duration:260,easing:'ease'}).onfinish=()=>{if(how!=='wait')w.hidden=true}};
const show=h=>{const was=how;how=h;if(h==='wait')$('f-wait').hidden=false;else if(h==='pick'||wish||why)$('f-wait').hidden=true;else gone();
  $('f-pick').hidden=h!=='pick';$('f-pick').classList.toggle('new',h==='pick'&&was==='wait');
  const t=h!=='ask'?'':why||(wish?'이대로 신청해 주시면 전화로 시간을 잡아 드립니다.':'');$('f-why').textContent=t;$('f-why').hidden=!t;$('f-back').hidden=!t;$('f-back').textContent=why?'다시 불러오기':'예약 가능한 시간 보기';
  $('f-next').textContent=h==='wait'?'':h==='pick'?'장소는 문자로 안내해 드립니다.':'영업일 기준 2일 이내에 전화드립니다.';last()};
const load=async()=>{show('wait');const c=new AbortController(),w=setTimeout(()=>c.abort(),12000);let L=null;
  try{const x=(await(await fetch(URL+'?times=1',{signal:c.signal,cache:'no-store'})).text()).trim();L=x==='ok'?[]:JSON.parse(x).times.filter(t=>/^\d{4}-\d\d-\d\d$/.test(t.d)&&/^\d\d:\d\d$/.test(t.t)).map(t=>({key:t.id+' '+t.d+' '+t.t,d:t.d,t:t.t,m:+t.m||60,full:!!t.full})).sort((a,b)=>a.d+a.t<b.d+b.t?-1:1)}catch(_){}finally{clearTimeout(w)}
  T=L||[];const free=T.filter(t=>!t.full),mine=free.find(t=>t.key===slot);
  if(mine)day=mine.d;else{slot='';if(!free.some(t=>t.d===day))day=free.length?free[0].d:''}
  mon=day.slice(0,7);
  why=!L?'예약 시간을 불러오지 못했습니다. 신청해 주시면 전화로 시간을 잡아 드립니다.':T.length&&!free.length?'예약이 모두 마감되었습니다. 신청해 주시면 전화로 시간을 잡아 드립니다.':'';
  drawDays();drawTimes();show(!free.length||wish?'ask':'pick')};
const start=()=>coming=load();
const first=()=>{const n=$('f-pick').querySelector('#f-days input:checked')||$('f-pick').querySelector('input:not(:disabled)');if(n&&how==='pick')n.focus({preventScroll:true})};

// what was typed survives a reload or a look at another page, in this tab only, and is cleared once sent; then the number and the grade stay for the other form (seminar.js), and the number for a second child. The tick for the consent comes back only on the page where it was given.
const keep=()=>{try{sessionStorage.setItem(K,JSON.stringify({v:Object.fromEntries(ids.map(i=>[i,$(i).value])),s:slot,w:wish,p:$('f-privacy').checked?location.pathname:''}))}catch(_){}};
try{const s=JSON.parse(sessionStorage.getItem(K)||'null');if(s){ids.forEach(i=>{if(s.v[i])$(i).value=s.v[i]});slot=String(s.s||'');wish=!!s.w;$('f-privacy').checked=s.p===location.pathname}else{const m=JSON.parse(sessionStorage.getItem(FAM)||'null');if(m){$('f-phone').value=m.p;if(m.s)$('f-grade').value=m.g}}}catch(_){}
const calm=()=>{bad.hidden=true;$('f-tbad').hidden=true;f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'))};
f.addEventListener('input',()=>{keep();calm()});
f.addEventListener('change',e=>{const i=e.target;if(i.name==='day'){day=i.value;slot='';drawTimes()}if(i.name==='time')slot=i.value;last();keep();if(i.name==='day')$('f-hours').scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})});   // on a phone the times of that day can lie under the button at the bottom
// another month: its first open day is pressed already, so what the calendar shows and what the times belong to is always the same day
['f-prev','f-later'].forEach(i=>$(i).addEventListener('click',e=>{mon=e.currentTarget.value;const t=T.find(t=>t.d.startsWith(mon)&&!t.full);day=t?t.d:'';slot='';calm();drawDays();drawTimes();last();keep();if(e.currentTarget.hidden)first()}));
$('f-pick').addEventListener('animationend',e=>e.currentTarget.classList.remove('new'));
$('f-none').addEventListener('click',()=>{wish=true;calm();show('ask');keep();$('f-back').focus({preventScroll:true})});
$('f-back').addEventListener('click',async()=>{const again=!!why;wish=false;calm();keep();if(again){start();await coming}else show('pick');first()});
document.querySelectorAll('.ask').forEach(a=>a.addEventListener('click',()=>{$('f-cls').value=a.dataset.cls;keep()}));
// Back from /thanks.html: many browsers bring this page back exactly as it was left, button and all. Make it ready for another child and keep the parent's number.
let sent=false;addEventListener('pageshow',()=>{if(!sent)return;sent=false;const p=$('f-phone').value;f.reset();$('f-phone').value=p;busy(false);slot='';wish=false;start()});
start();

// what is wrong is said right under the field it is about; what has to do with the sending stands above the button
const say=(t,el)=>{const l=el&&el.closest('.g label'),c=el&&el.closest('.ck');l?l.append(bad):c?c.after(bad):b.before(bad);bad.textContent=t;bad.hidden=false;bad.scrollIntoView({block:'nearest'})};
const fail=(el,t)=>{calm();say(t,el);el.setAttribute('aria-invalid','true');el.focus({preventScroll:true})};
const busy=x=>{b.disabled=x;x?b.setAttribute('aria-busy','true'):b.removeAttribute('aria-busy')};
// something about the time itself is said right above the calendar, or right above the times when only the time is missing, and that is where the page goes
const other=(t,low)=>{const m=$('f-tbad');calm();$(low?'f-hours':'f-pick').before(m);low?$('f-times').querySelector('input:not(:disabled)').focus({preventScroll:true}):first();m.textContent=t;m.hidden=false;m.scrollIntoView({block:'center'})};
f.addEventListener('submit',async e=>{e.preventDefault();$('f-phone').value=tel($('f-phone').value);
  if(!$('f-student').value.trim())return fail($('f-student'),'학생 이름을 입력해 주세요.');
  if(!$('f-grade').value)return fail($('f-grade'),'학년을 선택해 주세요.');
  if(!$('f-school').value.trim())return fail($('f-school'),$('f-place').textContent+'을 입력해 주세요.');
  const n=$('f-phone').value.replace(/\D/g,'');
  if(!n)return fail($('f-phone'),'연락처를 입력해 주세요.');
  if(/^010/.test(n)&&n.length<11)return fail($('f-phone'),'휴대폰 번호 11자리를 모두 입력해 주세요.');
  if(!/^0\d{8,10}$/.test(n))return fail($('f-phone'),'연락처를 다시 확인해 주세요.');
  if(how==='wait'){calm();busy(true);b.textContent='잠시만 기다려 주세요…';await coming;busy(false);last()}   // pressed before the open times were there: the press counts, it only waits for them
  const t=picked();
  if(how==='pick'&&!t)return day?other('시간을 선택해 주세요.',true):other('날짜와 시간을 선택해 주세요.');
  if(!$('f-privacy').checked)return fail($('f-privacy'),'개인정보 수집·이용에 동의해 주세요.');
  // a child who has not started school comes without a test. The League system knows those as 6세 and 7세: 예비 초1 goes along as 7세, with "예비 초1" in the line beside it
  const g=grade(),sc=val('f-school').trim(),d=new URLSearchParams({student:val('f-student'),grade:/^예비/.test(g)?'7세':g,school:sc,phone:val('f-phone'),privacy:'동의'}),by=from==='poster'?'포스터 QR':'';
  if(from)d.set('from',from);
  if(t)d.set('slot',t.key);
  d.set('when',[(young()?'유치원 ':'학교 ')+sc,/예비/.test(g)?g:'',!t&&young()?'학부모 상담(시험 없음)':'',val('f-cls'),wish?'맞는 시간 없음':'',by].filter(Boolean).join(' · '));
  calm();busy(true);b.textContent='신청 중입니다…';
  const c=new AbortController(),w=setTimeout(()=>c.abort(),30000);let r='';
  try{r=(await(await fetch(URL,{method:'POST',body:d,signal:c.signal})).text()).trim()}catch(_){}finally{clearTimeout(w)}
  if(r==='ok'){try{sessionStorage.setItem(FAM,JSON.stringify({p:val('f-phone'),g}));sessionStorage.removeItem(K);if(t)sessionStorage.setItem(DONE,JSON.stringify({w:words(t),y:young()}));else sessionStorage.removeItem(DONE)}catch(_){}sent=true;location.href='/thanks.html';return}
  busy(false);last();
  if(r==='taken'||r==='gone'){slot='';keep();start();await coming;return other('방금 마감된 시간입니다.'+(how==='pick'?' 다른 시간을 선택해 주세요.':''))}
  b.focus({preventScroll:true});say(r==='again'?'이미 예약된 학생입니다. 시간을 바꾸시려면 '+MAIL+'로 연락해 주세요.':r==='many'?'한 번호로 3건까지 예약하실 수 있습니다. 추가 예약은 '+MAIL+'로 연락해 주세요.':r==='busy'?'지금 신청이 많습니다. 잠시 후 다시 시도해 주세요.':'접수가 확인되지 않았습니다. 잠시 후 다시 시도해 주세요. 계속되면 '+MAIL+'로 연락해 주세요.')
})})();
