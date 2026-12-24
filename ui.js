// Shared by every League page except the parent pages: the phone menu.
(()=>{const b=document.querySelector('.hd-menu'),m=document.getElementById('mnu');if(b&&m){
const set=o=>{m.hidden=!o;b.setAttribute('aria-expanded',o);document.documentElement.classList.toggle('mopen',o)};
b.onclick=()=>set(m.hidden);m.addEventListener('click',e=>{if(e.target.closest('a')||e.target===m)set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){set(false);b.focus()}});
matchMedia('(min-width:1001px)').addEventListener('change',e=>{if(e.matches)set(false)})}
// quick links inside a long page: mark the part being read
const j=document.querySelector('.jump');if(j){const a=[...j.querySelectorAll('a')],t=a.map(x=>document.getElementById(x.hash.slice(1)));let last=-1;
const f=()=>{let k=0;const y=j.getBoundingClientRect().bottom+90;t.forEach((e,i)=>{if(e&&e.getBoundingClientRect().top<y)k=i});if(k===last)return;last=k;a.forEach((x,i)=>i===k?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
const r=a[k],w=r.parentElement;w.scrollTo({left:r.offsetLeft-(w.clientWidth-r.clientWidth)/2})};
addEventListener('scroll',f,{passive:true});f()}})();
