const R=[['lounge','Lounge','Say hello and meet anyone','a'],['study','Study group','Notes, doubts and exam prep','b'],['clubs','Clubs and events','Fests, clubs and meetups','c'],['games','Gaming','Find a squad for tonight','d']];
const $=id=>document.getElementById(id),el=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
let db=null,cur='lounge',stop=null,local={},mine=new Set();
try{$('nick').value=localStorage.getItem('nick')||''}catch(e){}
function draw(list){const log=$('log');log.textContent='';
 if(!list.length)log.append(el('p','No messages yet. Be the first to say hi.'));
 for(const m of list){const d=el('div','','m'+(mine.has(m.key)?' me':''));d.append(el('small',String(m.name)),el('span',String(m.text)));log.append(d)}
 log.scrollTop=log.scrollHeight;
 $('people').textContent='';new Set(list.map(m=>String(m.name))).forEach(n=>$('people').append(el('div',n)))}
function open(id){cur=id;if(stop)stop();stop=null;
 $('title').textContent=R.find(r=>r[0]===id)[1];
 [...$('nav').children].forEach(b=>b.setAttribute('aria-current',b.dataset.id===id));
 draw(local[id]||[]);
 if(db)stop=db.collection('rooms/'+id+'/messages').orderBy('ts','desc').limit(80).onSnapshot(s=>draw(s.docs.map(d=>d.data()).reverse()),()=>$('status').textContent='Couldn’t load messages. Refresh the page to try again.')}
for(const [id,n,t,c] of R){const n2=el('button',n);n2.dataset.id=id;n2.onclick=()=>open(id);$('nav').append(n2);
 const k=el('button','','room hide');k.style.background='var(--'+c+')';k.append(el('b',n),el('span',t));k.onclick=()=>{open(id);$('chat').scrollIntoView()};$('rooms').append(k)}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('hide');io.unobserve(e.target)}}));
document.querySelectorAll('.room').forEach(e=>io.observe(e));
$('f').onsubmit=async e=>{e.preventDefault();const name=$('nick').value.trim(),text=$('text').value.trim();if(!name||!text)return;
 try{localStorage.setItem('nick',name)}catch(x){}
 const m={name,text,ts:Date.now(),key:Math.random().toString(36).slice(2)},room=cur;mine.add(m.key);$('text').value='';
 if(db){try{await db.collection('rooms/'+room+'/messages').add(m)}catch(x){$('status').textContent='Message not sent. You may only have view access.';$('text').value=text}}
 else{(local[room]=local[room]||[]).push(m);draw(local[room])}};
open(cur);
(async()=>{try{db=window.claude?await claude.use('db'):null}catch(e){}
 $('status').textContent=db?'Live chat: everyone with access to this page sees these messages.':'Preview mode: messages stay on this screen only.';if(db)open(cur)})();