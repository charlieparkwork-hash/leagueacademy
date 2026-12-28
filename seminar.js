// Sign-up for the information session for parents: sends the day, the parent's name and number, the child's grade and how many come to the League system
// (the same address as form.js: a private Google Sheet and an email to the office), and says on this page how it went.
// Two pages have it: /seminar/, the invitation, and /qr/, the page behind the QR code on the poster. After signing up, the invitation carries the parent's name; /qr/ shows what was signed up for.
// The League system answers with one word and never hands a sign-up back: ok (a seat), wait (saved, but the seats of that day are taken), full (no room for one more, the seat from before stays), gone (that day is over).
// A second sign-up with the same number takes the place of the first one, so a parent can change the day or how many come without calling.
(()=>{const URL='https://script.google.com/macros/s/AKfycbyCFccKyhMqy3imAqDTblyk3GAGq4ZfjJscbj63bU5svRXgvLJdhxXNrF6QrLVmbz-caw/exec',FAM='league.family',MAIL='info@leagueacademy.co.kr';
const f=document.querySelector('form[name="seminar"]');if(!f)return;f.noValidate=true;
const $=i=>document.getElementById(i),put=(i,t)=>{if($(i))$(i).textContent=t},bad=$('s-bad'),b=f.querySelector('[type=submit]'),go=b.textContent,day=()=>f.querySelector('[name=day]:checked');
// a day that has begun goes by itself; after the last one the form goes too
const now=new Date(Date.now()+324e5).toISOString().slice(0,16).replace('T',' ');f.querySelectorAll('[name=day]').forEach(x=>{if(x.value<=now)x.closest('label').remove()});
if(!f.querySelector('[name=day]')){f.hidden=true;if($('s-over'))$('s-over').hidden=false;document.documentElement.classList.add('over');return}
// a phone fills its own number in as +82 10-0000-0000: the same number, written the way the form asks for it (as in form.js)
const tel=v=>{const d=v.replace(/\D/g,'').replace(/^(00)?820?/,'0').slice(0,11);if(/^02/.test(d))return d.length<3?d:d.length<6?d.replace(/(..)(.*)/,'$1-$2'):d.length<10?d.replace(/(..)(...)(.*)/,'$1-$2-$3'):d.slice(0,10).replace(/(..)(....)(.*)/,'$1-$2-$3');
  return d.length<4?d:d.length<7?d.replace(/(...)(.*)/,'$1-$2'):d.length<11?d.replace(/(...)(...)(.*)/,'$1-$2-$3'):d.replace(/(...)(....)(.*)/,'$1-$2-$3')};
$('s-phone').addEventListener('input',e=>{const i=e.target;if(i.selectionStart===i.value.length)i.value=tel(i.value)});
// who has just signed a child up for the level test need not type the number again
try{const m=JSON.parse(sessionStorage.getItem(FAM)||'null');if(m){$('s-phone').value=m.p;$('s-grade').value=m.g}}catch(_){}
const calm=()=>{bad.hidden=true;f.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'))};
// what is wrong is said right under the field it is about, and above the button when it is about the sending
const say=(t,el)=>{const l=el&&el.closest('.g label'),c=el&&el.closest('.ck, .sd');l?l.append(bad):c?c.after(bad):b.before(bad);bad.textContent=t;bad.hidden=false;bad.scrollIntoView({block:'nearest'})},fail=(el,t)=>{calm();say(t,el);el.setAttribute('aria-invalid','true');el.focus({preventScroll:true});if(el.name==='day')$('s-days').scrollIntoView({block:'nearest'})};
// the button says the day it is about to send. It is written again only when its words change (see form.js).
const last=()=>{if(b.disabled)return;const d=day(),part=x=>{const s=document.createElement('span');s.textContent=x;return s},o=part('');o.append(...(d?[part(d.dataset.w),' ']:[]),part(go));if(b.textContent!==o.textContent)b.replaceChildren(o)};
const busy=x=>{b.disabled=x;x?b.setAttribute('aria-busy','true'):b.removeAttribute('aria-busy');if(x)b.textContent='신청 중입니다…';else last()};
f.addEventListener('input',calm);f.addEventListener('change',last);last();
f.addEventListener('submit',async e=>{e.preventDefault();$('s-phone').value=tel($('s-phone').value);
  const name=$('s-name').value.trim(),phone=$('s-phone').value,n=phone.replace(/\D/g,''),people=f.querySelector('[name=people]:checked').value,d=day();
  if(!d)return fail(f.querySelector('[name=day]'),'날짜를 선택해 주세요.');
  if(!name)return fail($('s-name'),'학부모 이름을 입력해 주세요.');
  if(!$('s-grade').value)return fail($('s-grade'),'학년을 선택해 주세요.');
  if(!n)return fail($('s-phone'),'연락처를 입력해 주세요.');
  if(/^010/.test(n)&&n.length<11)return fail($('s-phone'),'휴대폰 번호 11자리를 모두 입력해 주세요.');
  if(!/^0\d{8,10}$/.test(n))return fail($('s-phone'),'연락처를 다시 확인해 주세요.');
  if(!$('s-privacy').checked)return fail($('s-privacy'),'개인정보 수집·이용에 동의해 주세요.');
  calm();busy(true);
  const c=new AbortController(),w=setTimeout(()=>c.abort(),30000);let r='';
  try{r=(await(await fetch(URL,{method:'POST',body:new URLSearchParams({form:'seminar',day:d.value,name,phone,grade:$('s-grade').value,people,privacy:'동의'}),signal:c.signal})).text()).trim()}catch(_){}finally{clearTimeout(w)}
  busy(false);
  if(r==='ok'||r==='wait'){const seat=r==='ok',card=$('s-card');try{sessionStorage.setItem(FAM,JSON.stringify({p:phone,g:$('s-grade').value,s:1}))}catch(_){}
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches){f.classList.add('off');await new Promise(z=>setTimeout(z,360));f.classList.remove('off')}
    // on /seminar/ the reply slip goes and the card is now theirs: it carries the parent's own name (on the waiting list the name stands in the message instead)
    if(seat&&$('s-to')){$('s-to').replaceChildren(name+' 님을',document.createElement('br'),'초대합니다');put('s-seats',people+'명')}
    put('s-day',d.dataset.w);put('s-who',(seat?'':d.dataset.w+' · ')+name+' 님, '+people+'명');$('s-who').hidden=seat&&!!$('s-to');
    $('s-ok').hidden=!seat;$('s-wait').hidden=seat;f.hidden=true;$('s-done').hidden=false;card.classList.add('mine');$('s-done').focus({preventScroll:true});card.scrollIntoView({block:'start',behavior:'instant'});
    // on a very small screen the message counts more than the top of the card (the bar at the bottom is still coming back up now, so its height counts, not its place)
    const end=x=>x.getBoundingClientRect().bottom,bar=document.querySelector('.tab'),low=Math.min(end(card),end($('s-done'))+24)+(bar?bar.offsetHeight:0)-innerHeight;if(low>0)scrollBy({top:low,behavior:'instant'});return}
  b.focus({preventScroll:true});say(r==='full'?'남은 자리가 없어 변경하지 못했습니다. 기존 신청은 그대로 유지됩니다.':r==='gone'?'신청이 마감된 날짜입니다. 다른 날짜를 선택해 주세요.':r==='busy'?'지금 신청이 많습니다. 잠시 후 다시 시도해 주세요.':'접수가 확인되지 않았습니다. 잠시 후 다시 시도해 주세요. 계속되면 '+MAIL+'로 연락해 주세요.')
})})();
