// Level-test form: sends the sign-up to the League system (a private Google Sheet + email to info@), then shows /thanks.html.
// The address below takes new sign-ups and never hands them back; it only answers "ok" when one was saved, and /thanks.html opens only then. The same League system also checks website logins (see auth.js).
(()=>{const URL='https://script.google.com/macros/s/AKfycbyCFccKyhMqy3imAqDTblyk3GAGq4ZfjJscbj63bU5svRXgvLJdhxXNrF6QrLVmbz-caw/exec',K='league.apply';
const f=document.querySelector('form[name="level-test"]');if(!f)return;f.noValidate=true;
const $=i=>document.getElementById(i),days=[...f.querySelectorAll('[data-day]')],ids=['f-student','f-grade','f-phone','f-cls','f-when'],bad=$('f-bad'),b=f.querySelector('[type=submit]');
// a phone fills its own number in as +82 10-0000-0000: the same number, written the way the form asks for it
const tel=v=>{const d=v.replace(/\D/g,'').replace(/^(00)?820?/,'0').slice(0,11);if(/^02/.test(d))return d.length<3?d:d.length<6?d.replace(/(..)(.*)/,'$1-$2'):d.length<10?d.replace(/(..)(...)(.*)/,'$1-$2-$3'):d.slice(0,10).replace(/(..)(....)(.*)/,'$1-$2-$3');
  return d.length<4?d:d.length<7?d.replace(/(...)(.*)/,'$1-$2'):d.length<11?d.replace(/(...)(...)(.*)/,'$1-$2-$3'):d.replace(/(...)(....)(.*)/,'$1-$2-$3')};
$('f-phone').addEventListener('input',e=>{const i=e.target;if(i.selectionStart===i.value.length)i.value=tel(i.value)});
// what was typed survives a reload or a look at another page, in this tab only, and is cleared once sent
const keep=()=>{try{sessionStorage.setItem(K,JSON.stringify({v:ids.map(i=>$(i).value),d:days.map(x=>x.checked)}))}catch(_){}};
try{const s=JSON.parse(sessionStorage.getItem(K)||'null');if(s){ids.forEach((i,k)=>{if(s.v[k])$(i).value=s.v[k]});days.forEach((x,k)=>x.checked=!!s.d[k])}}catch(_){}
f.addEventListener('input',()=>{keep();bad.hidden=true});f.addEventListener('change',keep);
document.querySelectorAll('.ask').forEach(a=>a.addEventListener('click',()=>{$('f-cls').value=a.dataset.cls;keep()}));
// children not yet in elementary school take no test: their sign-up goes in as a consultation with the parent
const young=()=>/^[67]세$/.test($('f-grade').value),kid=()=>{$('f-kid').hidden=!young();b.textContent=young()?'상담 신청하기':'신청하기'};
$('f-grade').addEventListener('change',kid);kid();
// Back from /thanks.html: many browsers bring this page back exactly as it was left, button and all. Make it ready for another child and keep the parent's number.
let sent=false;addEventListener('pageshow',()=>{if(sent){sent=false;const p=$('f-phone').value;f.reset();$('f-phone').value=p;b.disabled=false}kid()});
// a bare 17:00 or 3-4 would turn into a date in the list it lands in, so it gets a word in front
const time=v=>/^[\d\s.:~\/-]+$/.test(v)?'희망 시간 '+v:v;
const fail=(el,t)=>{bad.textContent=t;bad.hidden=false;f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));el.setAttribute('aria-invalid','true');el.focus()};
f.addEventListener('submit',async e=>{e.preventDefault();$('f-phone').value=tel($('f-phone').value);
  if(!$('f-student').value.trim())return fail($('f-student'),'학생 이름을 입력해 주세요.');
  if(!$('f-grade').value)return fail($('f-grade'),'학년을 선택해 주세요.');
  if(!/^0\d{8,10}$/.test($('f-phone').value.replace(/\D/g,'')))return fail($('f-phone'),'연락처를 확인해 주세요. 예: 010-0000-0000');
  if(!$('f-privacy').checked)return fail($('f-privacy'),'개인정보 수집·이용에 동의해 주세요.');
  const d=new FormData(f),on=days.filter(x=>x.checked).map(x=>x.dataset.day).join(',');
  d.set('when',[young()?'학부모 상담(시험 없음)':'',$('f-cls').value,on,time($('f-when').value.trim())].filter(Boolean).join(' · '));
  b.disabled=true;const t=b.textContent;b.textContent='보내는 중…';
  const c=new AbortController(),w=setTimeout(()=>c.abort(),30000);
  try{const r=await fetch(URL,{method:'POST',body:new URLSearchParams(d),signal:c.signal});if((await r.text()).trim()!=='ok')throw 0;try{sessionStorage.removeItem(K)}catch(_){}sent=true;location.href='/thanks.html'}
  catch(_){b.disabled=false;b.textContent=t;bad.textContent='접수가 확인되지 않았습니다. 입력하신 내용은 그대로 있습니다. 잠시 후 다시 눌러 주시거나 info@leagueacademy.co.kr로 알려 주세요.';bad.hidden=false}
  finally{clearTimeout(w)}
})})();
