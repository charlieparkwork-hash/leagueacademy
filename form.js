// Level-test form: sends the sign-up to the League system (a private Google Sheet + email to info@), then shows /thanks.html.
// The address below takes new sign-ups and never hands them back. The same League system also checks website logins (see auth.js).
(()=>{const URL='https://script.google.com/macros/s/AKfycbyCFccKyhMqy3imAqDTblyk3GAGq4ZfjJscbj63bU5svRXgvLJdhxXNrF6QrLVmbz-caw/exec';
document.querySelectorAll('form[name="level-test"]').forEach(f=>f.addEventListener('submit',async e=>{
  e.preventDefault();const b=f.querySelector('[type=submit]');if(b){b.disabled=true;b.dataset.t=b.textContent;b.textContent='보내는 중…'}
  try{await fetch(URL,{method:'POST',mode:'no-cors',body:new URLSearchParams(new FormData(f))});location.href='/thanks.html'}
  catch(_){if(b){b.disabled=false;b.textContent=b.dataset.t}alert('전송이 되지 않았습니다. 잠시 후 다시 시도해 주세요.')}
}))})();
