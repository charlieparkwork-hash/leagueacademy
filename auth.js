// League website sign-in. Talks to the League system (Google Apps Script, private sheet). No passwords or personal data live in this site's files.
window.League=(()=>{const API='https://script.google.com/macros/s/AKfycbyCFccKyhMqy3imAqDTblyk3GAGq4ZfjJscbj63bU5svRXgvLJdhxXNrF6QrLVmbz-caw/exec',K='league.session';
const call=async o=>(await fetch(API,{method:'POST',body:new URLSearchParams(o)})).json();
const token=()=>{try{const s=JSON.parse(localStorage.getItem(K)||'null');return s&&s.t&&s.x>Date.now()?s.t:''}catch(_){return ''}};
const keep=(t,days)=>{try{localStorage.setItem(K,JSON.stringify({t,x:Date.now()+(days?days*864e5:6*3600e3)}))}catch(_){}};
const drop=()=>{try{localStorage.removeItem(K)}catch(_){}};
return{call,token,keep,drop,home:me=>me.role==='parent'?'/my/':'/staff/',
 async me(){const t=token();if(!t)return null;const r=await call({action:'me',token:t});if(!r.ok){if(r.error==='signin')drop();return null}return r},
 async out(){const t=token();drop();if(t)try{await call({action:'logout',token:t})}catch(_){}location.href='/'}}})();
