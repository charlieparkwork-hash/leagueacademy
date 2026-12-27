// Level-test form: sends the sign-up to the League system (a private Google Sheet + email to info@), then shows /thanks.html.
// The address below takes new sign-ups and never hands them back; it only answers "ok" when one was saved, and /thanks.html opens only then. The same League system also checks website logins (see auth.js).
// With ?times=1 the same address tells which times are open: the day, the start, how long it takes and whether it is full, nothing else. The time a parent picks goes along as "slot".
// The League system looks once more before it says "ok", so one place is never given to two children.
// When no time is open, or the times do not come, the form asks which days and times suit, and the academy calls.
(()=>{const URL='https://script.google.com/macros/s/AKfycbyCFccKyhMqy3imAqDTblyk3GAGq4ZfjJscbj63bU5svRXgvLJdhxXNrF6QrLVmbz-caw/exec',K='league.apply',DONE='league.booked',MAIL='info@leagueacademy.co.kr';
const f=document.querySelector('form[name="level-test"]');if(!f)return;f.noValidate=true;
const $=i=>document.getElementById(i),days=[...f.querySelectorAll('[data-day]')],ids=['f-student','f-grade','f-phone','f-cls','f-when'],bad=$('f-bad'),b=f.querySelector('[type=submit]');
// a phone fills its own number in as +82 10-0000-0000: the same number, written the way the form asks for it
const tel=v=>{const d=v.replace(/\D/g,'').replace(/^(00)?820?/,'0').slice(0,11);if(/^02/.test(d))return d.length<3?d:d.length<6?d.replace(/(..)(.*)/,'$1-$2'):d.length<10?d.replace(/(..)(...)(.*)/,'$1-$2-$3'):d.slice(0,10).replace(/(..)(....)(.*)/,'$1-$2-$3');
  return d.length<4?d:d.length<7?d.replace(/(...)(.*)/,'$1-$2'):d.length<11?d.replace(/(...)(...)(.*)/,'$1-$2-$3'):d.replace(/(...)(....)(.*)/,'$1-$2-$3')};
$('f-phone').addEventListener('input',e=>{const i=e.target;if(i.selectionStart===i.value.length)i.value=tel(i.value)});

// ---- picking a time ----
// how: 'wait' while the times load, 'pick' to choose one, 'ask' for a wish without a time. wish: the parent went for the wish. slot: the time picked, as the League system knows it.
let T=[],day='',slot='',how='wait',wish=false,all=false,why='';
const WD='일월화수목금토',wd=d=>WD[new Date(d+'T12:00:00Z').getUTCDay()],dt=d=>+d.slice(5,7)+'월 '+ +d.slice(8)+'일',half=t=>+t.slice(0,2)<12?'오전':'오후',hour=t=>+t.slice(0,2)%12||12;
const words=t=>dt(t.d)+'('+wd(t.d)+') '+half(t.t)+' '+hour(t.t)+'시'+(+t.t.slice(3)?' '+ +t.t.slice(3)+'분':''),long=m=>[m>59?(m/60|0)+'시간':'',m%60?m%60+'분':''].filter(Boolean).join(' ');
const picked=()=>how==='pick'?T.find(t=>t.key===slot):null,young=()=>/^[67]세$/.test($('f-grade').value);
const cell=(name,value,on,off,top,main,read)=>{const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span'),m=document.createElement('small');i.type='radio';i.name=name;i.value=value;i.checked=on;i.disabled=off;i.setAttribute('aria-label',read);m.textContent=top;s.append(m,main);l.append(i,s);return l};
const drawTimes=()=>$('f-times').replaceChildren(...T.filter(t=>t.d===day).map(t=>cell('time',t.key,t.key===slot,t.full,t.full?'마감':half(t.t),hour(t.t)+':'+t.t.slice(3),words(t)+(t.full?', 마감':''))));
const drawDays=()=>{const D=[...new Set(T.map(t=>t.d))];if(D.length<14||D.indexOf(day)>11)all=true;
  $('f-days').replaceChildren(...(all?D:D.slice(0,12)).map(d=>{const off=T.every(t=>t.d!==d||t.full);return cell('day',d,d===day,off,off?'마감':wd(d)+'요일',dt(d),dt(d)+' '+wd(d)+'요일'+(off?', 마감':''))}));
  $('f-more').hidden=all;$('f-more').textContent='날짜 '+(D.length-12)+'일 더 보기'};
// what the button is about to send, right above it
const last=()=>{const t=picked(),y=young();$('f-kid').hidden=!y;$('f-sum').hidden=!t;
  if(t){$('f-sum').querySelector('b').textContent=words(t);$('f-sum').querySelector('small').textContent=y?'학부모 상담 (시험 없음)':'레벨테스트 + 인터뷰 · 약 '+long(t.m)}
  if(!b.disabled)b.textContent=how==='ask'?(y?'상담 신청하기':'신청하기'):y?'상담 예약하기':'예약하기'};
const show=h=>{how=h;$('f-wait').hidden=h!=='wait';$('f-pick').hidden=h!=='pick';$('f-ask').hidden=h!=='ask';
  $('f-say').textContent=h==='ask'?why+'원하시는 요일과 시간을 남겨 주시면 영업일 기준 2일 안에 전화로 일정을 알려 드립니다.':'날짜와 시간을 고르시면 바로 예약됩니다. 장소는 문자로 알려 드립니다.';
  $('f-back').hidden=!why&&!T.length;$('f-back').textContent=why?'예약할 수 있는 시간 다시 불러오기':'날짜와 시간을 골라 바로 예약하기';last()};
const load=async()=>{show('wait');const c=new AbortController(),w=setTimeout(()=>c.abort(),12000);let L=null;
  try{const x=(await(await fetch(URL+'?times=1',{signal:c.signal,cache:'no-store'})).text()).trim();L=x==='ok'?[]:JSON.parse(x).times.filter(t=>/^\d{4}-\d\d-\d\d$/.test(t.d)&&/^\d\d:\d\d$/.test(t.t)).map(t=>({key:t.id+' '+t.d+' '+t.t,d:t.d,t:t.t,m:+t.m||60,full:!!t.full}))}catch(_){}finally{clearTimeout(w)}
  T=L||[];all=false;const free=T.filter(t=>!t.full),mine=free.find(t=>t.key===slot);
  if(mine)day=mine.d;else{slot='';if(!free.some(t=>t.d===day))day=free.length?free[0].d:''}
  why=!L?'지금은 예약할 수 있는 시간을 불러오지 못했습니다. ':T.length&&!free.length?'지금 열려 있는 시간은 모두 마감되었습니다. ':'';
  drawDays();drawTimes();show(!free.length||wish?'ask':'pick')};
const first=()=>{const n=$('f-pick').querySelector('#f-times input:checked,#f-days input:checked')||$('f-pick').querySelector('input:not(:disabled)');if(n&&how==='pick')n.focus()};

// what was typed survives a reload or a look at another page, in this tab only, and is cleared once sent
const keep=()=>{try{sessionStorage.setItem(K,JSON.stringify({v:ids.map(i=>$(i).value),d:days.map(x=>x.checked),s:slot,w:wish}))}catch(_){}};
try{const s=JSON.parse(sessionStorage.getItem(K)||'null');if(s){ids.forEach((i,k)=>{if(s.v[k])$(i).value=s.v[k]});days.forEach((x,k)=>x.checked=!!s.d[k]);slot=String(s.s||'');wish=!!s.w}}catch(_){}
const calm=()=>{bad.hidden=true;$('f-tbad').hidden=true};
f.addEventListener('input',()=>{keep();calm()});
f.addEventListener('change',e=>{const i=e.target;if(i.name==='day'){day=i.value;slot='';drawTimes()}if(i.name==='time')slot=i.value;last();keep()});
$('f-more').addEventListener('click',()=>{all=true;drawDays();$('f-days').querySelectorAll('input')[12].focus()});
$('f-none').addEventListener('click',()=>{wish=true;calm();show('ask');keep();days[0].focus()});
$('f-back').addEventListener('click',async()=>{wish=false;calm();keep();if(why)await load();else show('pick');first()});
document.querySelectorAll('.ask').forEach(a=>a.addEventListener('click',()=>{$('f-cls').value=a.dataset.cls;keep()}));
// Back from /thanks.html: many browsers bring this page back exactly as it was left, button and all. Make it ready for another child and keep the parent's number.
let sent=false;addEventListener('pageshow',()=>{if(!sent)return;sent=false;const p=$('f-phone').value;f.reset();$('f-phone').value=p;b.disabled=false;slot='';wish=false;load()});
load();

// a bare 17:00 or 3-4 would turn into a date in the list it lands in, so it gets a word in front
const time=v=>/^[\d\s.:~\/-]+$/.test(v)?'희망 시간 '+v:v;
const fail=(el,t)=>{calm();bad.textContent=t;bad.hidden=false;f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));el.setAttribute('aria-invalid','true');el.focus()};
// something about the time itself is said right above the days, and that is where the page goes
const other=t=>{calm();first();$('f-tbad').textContent=t;$('f-tbad').hidden=false;$('f-tbad').scrollIntoView({block:'center'})};
f.addEventListener('submit',async e=>{e.preventDefault();$('f-phone').value=tel($('f-phone').value);const t=picked();
  if(how==='wait')return other('예약할 수 있는 시간을 불러오는 중입니다. 잠시만 기다려 주세요.');
  if(how==='pick'&&!t)return other('시간을 골라 주세요.');
  if(!$('f-student').value.trim())return fail($('f-student'),'학생 이름을 입력해 주세요.');
  if(!$('f-grade').value)return fail($('f-grade'),'학년을 선택해 주세요.');
  if(!/^0\d{8,10}$/.test($('f-phone').value.replace(/\D/g,'')))return fail($('f-phone'),'연락처를 확인해 주세요. 예: 010-0000-0000');
  if(!$('f-privacy').checked)return fail($('f-privacy'),'개인정보 수집·이용에 동의해 주세요.');
  const d=new URLSearchParams({student:$('f-student').value,grade:$('f-grade').value,phone:$('f-phone').value,privacy:'동의'}),on=days.filter(x=>x.checked).map(x=>x.dataset.day).join(',');
  if(t){d.set('slot',t.key);d.set('when',$('f-cls').value)}
  else d.set('when',[young()?'학부모 상담(시험 없음)':'',$('f-cls').value,on,time($('f-when').value.trim())].filter(Boolean).join(' · '));
  calm();b.disabled=true;b.textContent='보내는 중…';
  const c=new AbortController(),w=setTimeout(()=>c.abort(),30000);let r='';
  try{r=(await(await fetch(URL,{method:'POST',body:d,signal:c.signal})).text()).trim()}catch(_){}finally{clearTimeout(w)}
  if(r==='ok'){try{sessionStorage.removeItem(K);if(t)sessionStorage.setItem(DONE,JSON.stringify({w:words(t),y:young()}));else sessionStorage.removeItem(DONE)}catch(_){}sent=true;location.href='/thanks.html';return}
  b.disabled=false;last();
  if(r==='taken'||r==='gone'){const is=words(t)+(/시$/.test(words(t))?'는 ':'은 ')+(r==='taken'?'방금 다른 분이 예약하셨습니다.':'예약할 수 없게 되었습니다.');slot='';keep();await load();return other(is+(how==='pick'?' 다른 시간을 골라 주세요.':''))}
  bad.textContent=r==='again'?'이 학생은 이미 예약된 시간이 있습니다. 시간을 바꾸시려면 '+MAIL+'로 알려 주세요.':r==='many'?'한 연락처로는 세 번까지 예약할 수 있습니다. 더 필요하시면 '+MAIL+'로 알려 주세요.':r==='busy'?'지금 신청이 몰려 있습니다. 입력하신 내용은 그대로 있습니다. 잠시 후 다시 눌러 주세요.':'접수가 확인되지 않았습니다. 입력하신 내용은 그대로 있습니다. 잠시 후 다시 눌러 주시거나 '+MAIL+'로 알려 주세요.';bad.hidden=false
})})();
