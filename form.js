// Level-test form: sends the sign-up to the League system (a private Google Sheet + email to info@), then shows /thanks.html.
// The address below takes new sign-ups and never hands them back. The same League system also checks website logins (see auth.js).
(()=>{const URL='https://script.google.com/macros/s/AKfycbyCFccKyhMqy3imAqDTblyk3GAGq4ZfjJscbj63bU5svRXgvLJdhxXNrF6QrLVmbz-caw/exec',K='league.apply';
const f=document.querySelector('form[name="level-test"]');if(!f)return;f.noValidate=true;
const $=i=>document.getElementById(i),days=[...f.querySelectorAll('[data-day]')],ids=['f-student','f-grade','f-phone','f-cls','f-when'],bad=$('f-bad');
const tel=v=>{const d=v.replace(/\D/g,'').slice(0,11);if(/^02/.test(d))return d.length<3?d:d.length<6?d.replace(/(..)(.*)/,'$1-$2'):d.length<10?d.replace(/(..)(...)(.*)/,'$1-$2-$3'):d.slice(0,10).replace(/(..)(....)(.*)/,'$1-$2-$3');
  return d.length<4?d:d.length<7?d.replace(/(...)(.*)/,'$1-$2'):d.length<11?d.replace(/(...)(...)(.*)/,'$1-$2-$3'):d.replace(/(...)(....)(.*)/,'$1-$2-$3')};
$('f-phone').addEventListener('input',e=>{const i=e.target;if(i.selectionStart===i.value.length)i.value=tel(i.value)});
// what was typed survives a reload or a look at another page, in this tab only, and is cleared once sent
const keep=()=>{try{sessionStorage.setItem(K,JSON.stringify({v:ids.map(i=>$(i).value),d:days.map(x=>x.checked)}))}catch(_){}};
try{const s=JSON.parse(sessionStorage.getItem(K)||'null');if(s){ids.forEach((i,k)=>{if(s.v[k])$(i).value=s.v[k]});days.forEach((x,k)=>x.checked=!!s.d[k])}}catch(_){}
f.addEventListener('input',()=>{keep();bad.hidden=true});f.addEventListener('change',keep);
document.querySelectorAll('.ask').forEach(a=>a.addEventListener('click',()=>{$('f-cls').value=a.dataset.cls;keep()}));
const fail=(el,t)=>{bad.textContent=t;bad.hidden=false;f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));el.setAttribute('aria-invalid','true');el.focus()};
f.addEventListener('submit',async e=>{e.preventDefault();
  if(!$('f-student').value.trim())return fail($('f-student'),'학생 이름을 입력해 주세요.');
  if(!$('f-grade').value)return fail($('f-grade'),'학년을 선택해 주세요.');
  if(!/^0\d{8,10}$/.test($('f-phone').value.replace(/\D/g,'')))return fail($('f-phone'),'연락처를 확인해 주세요. 예: 010-0000-0000');
  if(!$('f-privacy').checked)return fail($('f-privacy'),'개인정보 수집·이용에 동의해 주세요.');
  const b=f.querySelector('[type=submit]'),d=new FormData(f),on=days.filter(x=>x.checked).map(x=>x.dataset.day).join(',');
  d.set('when',[$('f-cls').value,on,$('f-when').value.trim()].filter(Boolean).join(' · '));
  b.disabled=true;const t=b.textContent;b.textContent='보내는 중…';
  try{await fetch(URL,{method:'POST',mode:'no-cors',body:new URLSearchParams(d)});try{sessionStorage.removeItem(K)}catch(_){}location.href='/thanks.html'}
  catch(_){b.disabled=false;b.textContent=t;bad.textContent='전송이 되지 않았습니다. 입력하신 내용은 그대로 있습니다. 잠시 후 다시 눌러 주세요.';bad.hidden=false}
})})();
