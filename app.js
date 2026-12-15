// Matematik Macerası — oyun kodu
/* ---------- ayarlar (config.js) ---------- */
const AYAR=window.OYUN_AYAR||{};
// aiKey tek bir anahtar ya da anahtar listesi olabilir: ["gsk_...", "sk-or-...", "AIza..."]
// Biri sınırına ulaşınca oyun sıradakine geçer.
const KEYS=[].concat(AYAR.aiKey||[],AYAR.aiKeys||[]).map(k=>String(k).trim()).filter(Boolean);
const AI_KEY=KEYS[0]||(AYAR.aiProxy?'proxy':'');
function provider(key){
  if(key.startsWith('sk-or-'))return{name:'OpenRouter',kind:'oai',key,url:'https://openrouter.ai/api/v1/chat/completions',
    models:['qwen/qwen2.5-vl-72b-instruct:free','meta-llama/llama-4-maverick:free','google/gemma-3-27b-it:free','mistralai/mistral-small-3.2-24b-instruct:free']};
  if(key.startsWith('AIza')||key.startsWith('AQ.'))return{name:'Gemini',kind:'gemini',key,
    models:['gemini-flash-lite-latest','gemini-3.5-flash-lite','gemini-flash-latest','gemini-3.5-flash']};
  return{name:'Groq',kind:'oai',key,url:'https://api.groq.com/openai/v1/chat/completions',list:'https://api.groq.com/openai/v1/models',
    models:['qwen/qwen3.8-27b','qwen/qwen3.6-27b','meta-llama/llama-4-scout-17b-16e-instruct','meta-llama/llama-4-maverick-17b-128e-instruct']};
}
// aiProxy: Gemini anahtarını gizli tutan Cloudflare aracısı (cloudflare/worker.js). Varsa önce o denenir.
const PROXY=String(AYAR.aiProxy||'').trim().replace(/\/+$/,'');
const PROVS=[...(PROXY?[{name:'Gemini',kind:'proxy',url:PROXY,models:['proxy']}]:[]),...KEYS.map(provider)];
PROVS.forEach(p=>{p.models=[AYAR.aiModel,...p.models].filter((m,i,a)=>m&&a.indexOf(m)===i);p.until=0;p.list2=null});
const PROV=PROVS[0]||provider('');
const FB=AYAR.firebase&&AYAR.firebase.apiKey?AYAR.firebase:null;
// Yöneticiler (config.js > ogretmenler): bütün sınıfları ve öğrencileri görür
const ADMINS=(AYAR.ogretmenler||[]).map(String).filter(Boolean);
const BANK=window.SORU_BANKASI;
// Dersler: matematik soruları questions.js'te üretilir, diğer derslerin soruları yapay zekâ ile
BANK.konular.forEach(t=>t.ders='mat');
const DERS=[{id:'mat',ad:'Matematik'},...(window.DERSLER||[])];
const AI_TOPICS=(window.DERSLER||[]).flatMap(d=>Object.entries(d.konular).flatMap(([g,list])=>list.map((ad,i)=>({sinif:+g,id:`${d.id}-${g}-${i+1}`,ad,ders:d.id,ai:true,gens:[],ozet:[]}))));
const TOPICS=[...BANK.konular,...AI_TOPICS],MATH=BANK.konular,byId=id=>TOPICS.find(t=>t.id===id);
const dersAd=t=>(DERS.find(d=>d.id===(t&&t.ders))||DERS[0]).ad;
const DUEL_MS=(+AYAR.duelSaniye||120)*1000,DUEL_Q=25;

/* ---------- durum ---------- */
const AV=['A','B','C','D','E','★','♦','♣','♥','♠','☼','☾'];
const blank=()=>({ders:'mat',nick:'',av:'★',role:'ogrenci',cls:'',clsName:'',score:0,right:0,wrong:0,streak:0,best:0,perfect:0,duelWins:0,prog:{},stats:{},seen:[],grade:6,hw:{},mist:[],daily:{last:'',streak:0,best:0},fixed:0,hints:0});
let me=blank();
let mode='normal',topic=null,qs=[],qi=0,tries=0,solved=[false,false],firstTry=[false,false];
let fb=null,uid=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const local={get:()=>store.get('asal-me',null),set:v=>store.set('asal-me',v)};
const normCls=s=>String(s||'').toLocaleUpperCase('tr-TR').replace(/\s+/g,'').replace(/[^0-9A-ZÇĞİÖŞÜ]/g,'').slice(0,12);
// Eski kayıtlar yeni biçime taşınır
function fix(d){
  const m={...blank(),...(d||{})};
  for(const k of ['prog','stats','hw'])if(!m[k]||typeof m[k]!=='object')m[k]={};
  if(!Array.isArray(m.mist))m.mist=[];
  if(!m.daily||typeof m.daily!=='object')m.daily={last:'',streak:0,best:0};
  if(!Array.isArray(m.seen))m.seen=[];
  if(!Object.keys(m.prog).length&&(d&&d.level>1))m.prog={'6-asal':d.level|0};
  m.best=Math.max(m.best|0,m.streak|0);
  return m;
}
const lvl=id=>Math.max(1,(me.prog[id]|0)||1);
const doneOf=m=>Object.values(m.prog||{}).reduce((s,v)=>s+Math.max(0,(v|0)-1),0);
// Admin: config.js'teki kimlikler ya da "admin" kullanıcı adıyla giriş yapan hesap
const ADMIN_MAIL='admin@oyuncu.asal-oyunu.app';
let myEmail='',myProv=[];
const isAdmin=()=>!!uid&&(ADMINS.includes(uid)||myEmail===ADMIN_MAIL);
const isTeacher=()=>isAdmin()||(!!uid&&me.role==='ogretmen');

const missing=[];if(!AI_KEY)missing.push('yapay zekâ anahtarı (aiKey)');if(!FB)missing.push('Firebase ayarları');
if(missing.length){$('setup').hidden=false;$('setup').textContent=`Kurulum eksik: ${missing.join(' ve ')} config.js dosyasına yazılmamış. Kurulum adımları KURULUM.md dosyasında.`}

/* ---------- ses, konfeti, bildirim ---------- */
let soundOn=store.get('asal-ses',true),actx=null;
function beep(kind){
  if(!soundOn)return;
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    const notes={ok:[660,880],bad:[300,220],win:[523,659,784,1046],badge:[784,988,1175]}[kind]||[600];
    notes.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='triangle';o.frequency.value=f;
      const t=actx.currentTime+i*.11;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.22);
      o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.25)});
  }catch(e){}
}
function renderSound(){$('btnSound').textContent=soundOn?'♪':'✕';$('btnSound').setAttribute('aria-label',soundOn?'Sesi kapat':'Sesi aç')}
$('btnSound').onclick=()=>{soundOn=!soundOn;store.set('asal-ses',soundOn);renderSound();beep('ok')};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function confetti(n=90){
  if(reduce)return;
  const c=$('fx'),x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight;
  const cols=['#ffc928','#16a34a','#e11d48','#1f4fd8','#ffffff'];
  const ps=Array.from({length:n},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*12,vy:-Math.random()*12-4,r:Math.random()*6+4,c:pick(cols),a:Math.random()*6}));
  let f=0;(function step(){x.clearRect(0,0,W,H);ps.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.a+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});
    if(++f<110)requestAnimationFrame(step);else x.clearRect(0,0,W,H)})();
}
let toastT=0;
function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3500)}

/* ---------- rozetler ---------- */
const gradeDone=g=>MATH.filter(t=>t.sinif===g).every(t=>(me.prog[t.id]|0)>1);
const BADGES=[
  {id:'ilk',ic:'✓',ad:'İlk adım',ac:'İlk doğru cevabını ver.',ok:m=>m.right>=1},
  {id:'d25',ic:'25',ad:'Çalışkan',ac:'25 soruyu doğru çöz.',ok:m=>m.right>=25},
  {id:'d100',ic:'100',ad:'Yüzlük',ac:'100 soruyu doğru çöz.',ok:m=>m.right>=100},
  {id:'s5',ic:'5×',ad:'Seri 5',ac:'Art arda 5 doğru yap.',ok:m=>m.best>=5},
  {id:'s10',ic:'10×',ad:'Durdurulamaz',ac:'Art arda 10 doğru yap.',ok:m=>m.best>=10},
  {id:'kus',ic:'★',ad:'Kusursuz',ac:'Bir bölümün iki sorusunu da ilk denemede çöz.',ok:m=>m.perfect>=1},
  {id:'b10',ic:'B10',ad:'Bölüm avcısı',ac:'Toplam 10 bölüm bitir.',ok:m=>doneOf(m)>=10},
  {id:'p500',ic:'500',ad:'500 puan',ac:'500 puana ulaş.',ok:m=>m.score>=500},
  {id:'p2000',ic:'2K',ad:'2000 puan',ac:'2000 puana ulaş.',ok:m=>m.score>=2000},
  {id:'g5',ic:'5.',ad:'5. sınıf kâşifi',ac:'5. sınıfın her konusunda en az bir bölüm bitir.',ok:()=>gradeDone(5)},
  {id:'g6',ic:'6.',ad:'6. sınıf kâşifi',ac:'6. sınıfın her konusunda en az bir bölüm bitir.',ok:()=>gradeDone(6)},
  {id:'g7',ic:'7.',ad:'7. sınıf kâşifi',ac:'7. sınıfın her konusunda en az bir bölüm bitir.',ok:()=>gradeDone(7)},
  {id:'g8',ic:'8.',ad:'8. sınıf kâşifi',ac:'8. sınıfın her konusunda en az bir bölüm bitir.',ok:()=>gradeDone(8)},
  {id:'gun3',ic:'3g',ad:'3 gün seri',ac:'Günün sorusunu 3 gün üst üste çöz.',ok:m=>(m.daily.best|0)>=3},
  {id:'gun7',ic:'7g',ad:'Haftalık seri',ac:'Günün sorusunu 7 gün üst üste çöz.',ok:m=>(m.daily.best|0)>=7},
  {id:'odev',ic:'Ö',ad:'Ödevini yaptı',ac:'Bir ödevi bitir.',ok:m=>Object.values(m.hw||{}).some(x=>x&&x.done)},
  {id:'mist10',ic:'↺',ad:'Hatadan ders',ac:'Yanlış defterinden 10 soruyu düzelt.',ok:m=>(m.fixed|0)>=10},
  {id:'du1',ic:'⚔',ad:'Düellocu',ac:'Bir düello kazan.',ok:m=>m.duelWins>=1},
  {id:'du5',ic:'♛',ad:'Şampiyon',ac:'5 düello kazan.',ok:m=>m.duelWins>=5},
];
function checkBadges(){
  const fresh=BADGES.filter(b=>b.ok(me)&&!me.seen.includes(b.id));
  if(!fresh.length)return;
  me.seen=[...me.seen,...fresh.map(b=>b.id)];
  toast(`Yeni rozet: ${fresh.map(b=>b.ad).join(', ')}!`);beep('badge');confetti(140);
}
function renderBadges(){
  const got=new Set(me.seen);
  $('badges').innerHTML=BADGES.map(b=>`<span class="bdg ${got.has(b.id)?'on':''}" title="${esc(b.ad)}">${b.ic}</span>`).join('');
  $('badgeList').innerHTML=BADGES.map(b=>`<div class="bdgrow"><span class="bdg ${got.has(b.id)?'on':''}">${b.ic}</span><div><b>${esc(b.ad)}</b><small>${got.has(b.id)?'Kazanıldı':esc(b.ac)}</small></div></div>`).join('');
}
$('badges').onclick=()=>{renderBadges();$('ovBadges').hidden=false};
$('bdgClose').onclick=()=>{$('ovBadges').hidden=true};

function renderStats(){
  $('hScore').textContent=me.score+' puan';
  $('sLevel').textContent=doneOf(me);$('sScore').textContent=me.score;$('sRight').textContent=me.right;$('sStreak').textContent=me.streak;
  $('btnProfile').textContent=uid&&me.nick?(me.av+' '+me.nick):'Giriş yap';
  $('btnTeacher').hidden=!isTeacher();$('btnAdmin').hidden=!isAdmin();
  $('lbCls').hidden=!me.cls;$('lbCls').textContent=me.cls?`Sınıfım (${me.clsName||me.cls})`:'Sınıfım';
  if(!me.cls&&lbKind==='cls')setLb('all');
  renderBadges();
}

/* ---------- görünümler ---------- */
function view(v){
  for(const id of ['pickView','gameView','duelView','teacherView','mistView','adminView'])$(id).hidden=id!==v;
  $('btnTopics').hidden=v==='pickView';
  window.scrollTo(0,0);
}
function renderPick(){
  renderHome();
  $('grades').innerHTML=BANK.siniflar.map(g=>`<button role="tab" data-g="${g}" class="${g===me.grade?'sel':''}" aria-selected="${g===me.grade}">${g}. sınıf</button>`).join('');
  const dersler=DERS.filter(d=>TOPICS.some(t=>t.ders===d.id&&t.sinif===me.grade));
  if(!dersler.some(d=>d.id===me.ders))me.ders='mat';
  $('dersTabs').innerHTML=dersler.map(d=>`<button role="tab" data-d="${d.id}" class="${d.id===me.ders?'sel':''}" aria-selected="${d.id===me.ders}">${esc(d.ad)}</button>`).join('');
  $('topics').innerHTML=TOPICS.filter(t=>t.sinif===me.grade&&t.ders===me.ders).map(t=>{const L=lvl(t.id),done=L-1;
    return `<button class="topic" data-t="${t.id}"><b>${esc(t.ad)}</b><small>${done?`${done} bölüm bitti · sıradaki: Bölüm ${L}`:'Başla: Bölüm 1'}</small><span class="bar"><i style="width:${Math.min(100,done*10)}%"></i></span></button>`}).join('');
}
$('dersTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;me.ders=b.dataset.d;local.set(me);renderPick()};
$('grades').onclick=e=>{const b=e.target.closest('button');if(!b)return;me.grade=+b.dataset.g;local.set(me);renderPick()};
$('topics').onclick=e=>{const b=e.target.closest('.topic');if(b)startTopic(b.dataset.t)};
let hwAt=0;
function showPick(){leaveDuel();mode='normal';view('pickView');renderPick();if(Date.now()-hwAt>60000){hwAt=Date.now();loadHw()}}
$('btnTopics').onclick=showPick;
function startTopic(id){
  topic=byId(id);if(!topic)return;mode='normal';$('duelBar').hidden=true;$('dots').hidden=false;me.last=id;
  view('gameView');newLevel();fit();
}
function newLevel(){
  qi=0;solved=[false,false];firstTry=[false,false];
  if(!topic.ai){qs=BANK.makeLevel(topic,lvl(topic.id));renderQ();return}
  const t=topic;$('qText').textContent='Sorular hazırlanıyor…';$('btnCheck').disabled=true;$('verdict').className='verdict';
  aiQuestions(t,2,lvl(t.id)).then(list=>{if(topic!==t||mode!=='normal')return;qs=list;renderQ()})
    .catch(e=>{if(topic!==t)return;$('qText').textContent='Sorular hazırlanamadı.';show('bad','Yapay zekâ şu an soru üretemedi',e&&e.code==='rate'?'Ücretsiz sınır doldu, biraz sonra tekrar dene.':'İnternet bağlantını kontrol edip konuyu yeniden aç.')});
}
/* ---------- yapay zekâ ile soru üretimi (matematik dışı dersler) ---------- */
const trNorm=s=>String(s==null?'':s).toLocaleLowerCase('tr-TR').replace(/^\s*(cevap|answer)\s*[:=]\s*/,'').replace(/[.,;:!?'"’“”()\[\]]/g,' ').replace(/\s+/g,' ').trim();
// Metin cevaplar: büyük/küçük harf ve noktalama fark etmez; sayılar matematiksel karşılaştırılır
function textCheck(list){
  const L=list.map(trNorm).filter(Boolean);
  return s=>{const x=trNorm(s);if(!x)return false;
    if(L.some(a=>x===a||(a.length>=4&&(x.endsWith(' '+a)||x.startsWith(a+' ')))))return true;
    return list.some(a=>/\d/.test(a)&&BANK.genericCheck(a)(s));};
}
const aiPool={};
const aiHist={get:id=>store.get('asal-ai-gecmis',{})[id]||[],add(id,qq){const h=store.get('asal-ai-gecmis',{});h[id]=[...(h[id]||[]),...qq].slice(-40);store.set('asal-ai-gecmis',h)}};
const toQ=x=>{const ans=String(x.cevap||x.ans||''),kabul=(x.kabul||[]).map(String);return{q:String(x.soru||x.q||''),ans,kabul,how:'Öğrencinin cevabı anlamca doğru cevapla aynı olmalı; küçük yazım hataları ve eş anlamlı ifadeler kabul edilir.',check:textCheck([ans,...kabul])}};
async function genAI(t,n,L){
  const prev=[...aiHist.get(t.id),...(aiPool[t.id]||[]).map(q=>q.q)].slice(-25);
  const prompt=`Sen MEB müfredatına göre ${t.sinif}. sınıf ${dersAd(t)} öğretmenisin. Konu: "${t.ad}". Zorluk: ${Math.min(L,10)} / 10.
Öğrencinin kâğıda elle KISA yazarak cevaplayabileceği ${n} adet açık uçlu soru yaz. Cevap tek kelime, kısa bir ifade, sayı ya da en fazla bir kısa cümle olsun. Çoktan seçmeli YAZMA.
Sorular birbirinden ve aşağıda daha önce sorulanlardan farklı olsun; ${t.sinif}. sınıf seviyesine uygun ve bilgisi kesin doğru olsun. Tek doğru cevabı olmayan, tartışmalı ya da yoruma açık soru yazma.${t.ders==='ingilizce'?' İngilizce dersi: kelime anlamı, boşluk doldurma ya da kısa cevaplı sorular yaz; cevap İngilizce olsun.':''}
Daha önce sorulanlar: ${prev.length?prev.join(' | '):'yok'}
Sadece şu JSON'u döndür: {"sorular":[{"soru":"...","cevap":"...","kabul":["kabul edilebilecek diğer yazımlar"]}]}`;
  const r=await askAI(prompt,null);
  const list=(r&&Array.isArray(r.sorular)?r.sorular:[]).map(toQ).filter(q=>q.q&&q.ans&&!prev.includes(q.q));
  if(!list.length)throw{code:'net'};
  return list;
}
// n soru döndürür; yapay zekâ çağrısı sayısını azaltmak için 6'şar üretip saklar
async function aiQuestions(t,n,L){
  const pool=aiPool[t.id]||(aiPool[t.id]=[]);
  for(let i=0;pool.length<n&&i<4;i++)pool.push(...await genAI(t,Math.max(6,n-pool.length),L));
  if(pool.length<n)throw{code:'net'};
  const out=pool.splice(0,n);aiHist.add(t.id,out.map(q=>q.q));return out;
}
const SPECIAL=['hw','daily','mist'];
function renderQ(){
  const q=qs[qi],tp=`${topic.sinif}. sınıf · ${topic.ad}`;
  $('topicLine').textContent=mode==='duel'?`${tp} · Düello sorusu ${qi+1}`:mode==='hw'?`Ödev · ${tp}`:mode==='daily'?`Günün sorusu · ${tp}`:mode==='mist'?`Yanlış defteri · ${tp}`:`${tp} · Bölüm ${lvl(topic.id)}`;
  $('qTitle').textContent=mode==='duel'?`Soru ${qi+1}`:mode==='hw'?`Soru ${qi+1} / ${qs.length}`:mode==='daily'?'Günün sorusu':mode==='mist'?'Tekrar çöz':`Soru ${qi+1} / 2`;
  $('dots').hidden=mode!=='normal';$('btnHint').hidden=mode==='duel';$('hintBox').hidden=true;hinted=false;curOk=false;
  $('qText').textContent=q.q;
  [...$('dots').children].forEach((d,i)=>d.className=solved[i]?'done':i===qi?'on':'');
  $('verdict').className='verdict';$('btnCheck').disabled=false;
  $('btnNext').hidden=mode!=='duel';if(mode==='duel')$('btnNext').textContent='Geç →';
  tries=0;clearBoard();
}

/* ---------- çizim ---------- */
const cv=$('cv'),cx=cv.getContext('2d');
let strokes=[],cur=null,tool='pen',color='#14183a';
function fit(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0);redraw()}
function paint(c,w,h,bg){
  c.clearRect(0,0,w,h);
  if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}else{c.strokeStyle='rgba(31,79,216,.12)';c.lineWidth=1;for(let y=32;y<h;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}}
  c.lineCap='round';c.lineJoin='round';
  const paper=bg||getComputedStyle(cv.parentNode).backgroundColor;
  for(const s of strokes){if(!s.p.length)continue;c.strokeStyle=s.er?paper:s.c;c.lineWidth=s.er?26:3.2;
    c.beginPath();c.moveTo(s.p[0][0],s.p[0][1]);for(const [x,y] of s.p)c.lineTo(x,y);if(s.p.length===1)c.lineTo(s.p[0][0]+.1,s.p[0][1]);c.stroke()}
}
function redraw(){const r=cv.getBoundingClientRect();paint(cx,r.width,r.height)}
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);cur={c:color,er:tool==='er',p:[pos(e)]};strokes.push(cur);redraw()});
cv.addEventListener('pointermove',e=>{if(!cur)return;cur.p.push(pos(e));redraw()});
const end=()=>{cur=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function clearBoard(){strokes=[];redraw()}
const setTool=t=>{tool=t;$('tPen').classList.toggle('sel',t==='pen');$('tEraser').classList.toggle('sel',t==='er')};
$('tPen').onclick=()=>setTool('pen');$('tEraser').onclick=()=>setTool('er');
$('tUndo').onclick=()=>{strokes.pop();redraw()};$('tClear').onclick=clearBoard;
document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{color=b.dataset.c;setTool('pen')});
const ro=new ResizeObserver(fit);ro.observe(cv);
// Çizimi beyaz zeminli PNG olarak base64 verir (yapay zekâya gönderilecek)
function snapshotB64(){
  // Sadece yazı olan bölgeyi kırp, en uzun kenarı 768 piksel olacak şekilde küçült: daha az veri, daha az limit
  const pts=strokes.filter(t=>!t.er).flatMap(t=>t.p);
  const r=cv.getBoundingClientRect();
  let x0=Math.min(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),x1=Math.max(...pts.map(p=>p[0])),y1=Math.max(...pts.map(p=>p[1]));
  x0=Math.max(0,x0-24);y0=Math.max(0,y0-24);x1=Math.min(r.width,x1+24);y1=Math.min(r.height,y1+24);
  const w=Math.max(40,x1-x0),h=Math.max(40,y1-y0),k=Math.min(2,768/Math.max(w,h));
  const o=document.createElement('canvas');o.width=Math.round(w*k);o.height=Math.round(h*k);
  const c=o.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,o.width,o.height);c.scale(k,k);c.translate(-x0,-y0);
  c.lineCap='round';c.lineJoin='round';
  for(const st of strokes){if(!st.p.length)continue;c.strokeStyle=st.er?'#fff':'#000';c.lineWidth=st.er?26:Math.max(3.2,3/k);
    c.beginPath();c.moveTo(st.p[0][0],st.p[0][1]);for(const [x,y] of st.p)c.lineTo(x,y);if(st.p.length===1)c.lineTo(st.p[0][0]+.1,st.p[0][1]);c.stroke()}
  return o.toDataURL('image/jpeg',.85).split(',')[1];
}

/* ---------- yapay zekâ ile kontrol (Groq, OpenRouter, Gemini) ---------- */
// Groq'un o anki model listesinden görsel okuyabilecek olanları bulur (modeller değişse de oyun çalışsın)
async function candidates(p){
  if(p.kind==='proxy')return['proxy'];
  if(p.list2)return p.list2;
  let ids=[];
  if(p.list){try{const r=await fetch(p.list,{headers:{'Authorization':'Bearer '+p.key}});
    if(r.ok){const j=await r.json();ids=(j.data||[]).filter(m=>m.active!==false).map(m=>String(m.id))}}catch(e){}}
  if(p.kind==='gemini'){try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',{headers:{'x-goog-api-key':p.key}});
    if(r.ok){const j=await r.json();const g=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>String(m.name).replace('models/',''))
      .filter(id=>/^gemini-.*flash/.test(id)&&!/image|tts|live|audio|embed|thinking|exp|preview|omni|2\.5|2\.0|1\.5/.test(id));
      // en yeni "lite" modeller önce: ücretsiz limitleri daha yüksek
      return p.list2=[...p.models.filter(m=>g.includes(m)),...g.sort().reverse().sort((x,y)=>(/lite/.test(y)?1:0)-(/lite/.test(x)?1:0))].filter((m,i,a)=>a.indexOf(m)===i).concat(g.length?[]:p.models)}}catch(e){}}
  const vis=/vision|vl|scout|maverick|qwen3\.\d+-\d+b|qwen3-vl|gemma-3|llava|pixtral/i;
  const live=ids.filter(id=>vis.test(id)&&!/guard|whisper|tts|orpheus/i.test(id));
  const known=p.models.filter(m=>!ids.length||ids.includes(m));
  p.list2=[...known,...live.sort().reverse()].filter((m,i,a)=>a.indexOf(m)===i);
  if(!p.list2.length)p.list2=p.models.slice();
  return p.list2;
}
const parseJson=txt=>{txt=String(txt||'').replace(/<think>[\s\S]*?<\/think>/g,'');const a=txt.indexOf('{'),b=txt.lastIndexOf('}');if(a<0||b<a)throw 0;return JSON.parse(txt.slice(a,b+1))};
// Tek bir sağlayıcıyla dener. Dönüş: sonuç | {limit:saniye} | atılan hata
async function tryProv(p,prompt,b64){
  let last={code:'model'};
  for(const m of await candidates(p)){
    let res;
    try{
      if(p.kind==='proxy'){
        res=await fetch(p.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,image:b64||null})});
      }else
      if(p.kind==='gemini'){
        const parts=[{text:prompt}];if(b64)parts.push({inline_data:{mime_type:'image/jpeg',data:b64}});
        res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',
          headers:{'Content-Type':'application/json','x-goog-api-key':p.key},
          body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{temperature:0,maxOutputTokens:600,responseMimeType:'application/json'}})});
      }else{
        res=await fetch(p.url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+p.key},
          body:JSON.stringify({model:m,temperature:0,max_tokens:600,messages:[{role:'user',content:b64?[
            {type:'text',text:prompt},{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+b64}}]:prompt}]})});
      }
    }catch(e){last={code:'net'};continue}
    if(p.kind==='proxy'){
      let j={};try{j=await res.json()}catch(e){}
      if(res.ok&&j&&j.sonuc)return j.sonuc;
      if(res.status===429){const ra=+res.headers.get('retry-after');return{limit:ra>0?Math.min(ra,120):20}}
      if(res.status===401||j.hata==='anahtar')throw{code:'key',message:j.mesaj||'Aracıdaki GEMINI_KEY çalışmadı.',prov:'Gemini aracısı'};
      last={code:j.hata==='model'?'model':'net'};continue;
    }
    if(res.status===401||res.status===403){let t='';try{t=(await res.json()).error.message}catch(e){}throw{code:'key',message:t,prov:p.name}}
    if(res.status===429){const ra=+res.headers.get('retry-after');return{limit:ra>0?Math.min(ra,120):20}}
    if(!res.ok){
      if(p.kind==='gemini'&&res.status===400){let t='';try{t=(await res.json()).error.message}catch(e){}if(/api key/i.test(t))throw{code:'key',message:t,prov:p.name}}
      last={code:res.status===404||res.status===400?'model':'net'};p.list2=(p.list2||[]).filter(x=>x!==m);continue}
    if(p.list2&&p.list2[0]!==m)p.list2=[m,...p.list2.filter(x=>x!==m)]; // çalışanı başa al
    const j=await res.json();
    const txt=p.kind==='gemini'?(j.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join(''):j.choices?.[0]?.message?.content;
    try{return parseJson(txt)}catch(e){last={code:'net'};continue}
  }
  throw last;
}
// Sağlayıcıları sırayla dener; hepsi limitteyse kısa süre bekleyip yeniden dener
async function askAI(prompt,b64,onWait){
  let lastErr={code:'model'};
  for(let round=0;round<4;round++){
    for(const p of PROVS){
      if(p.until>Date.now())continue;
      try{const r=await tryProv(p,prompt,b64);if(r&&r.limit){p.until=Date.now()+r.limit*1000;continue}return r}
      catch(e){lastErr=e;if(e.code==='key'&&PROVS.length>1){p.until=Date.now()+3600e3;continue}if(e.code==='key')throw e}
    }
    const soon=Math.min(...PROVS.map(p=>p.until))-Date.now();
    if(soon<=0)break;
    if(soon>30000)throw{code:'rate',wait:Math.ceil(soon/1000)};
    for(let left=Math.ceil(soon/1000);left>0;left--){onWait&&onWait(left);await new Promise(r=>setTimeout(r,1000))}
  }
  throw lastErr;
}
function show(cls,title,body,small){const v=$('verdict');v.className='verdict show '+cls;v.innerHTML=`<b>${esc(title)}</b>${body?`<div>${esc(body)}</div>`:''}${small?`<small>${esc(small)}</small>`:''}`}
function stat(k){const s=me.stats[topic.id]||{r:0,w:0};s[k]=(s[k]|0)+1;me.stats={...me.stats,[topic.id]:s}}

$('btnCheck').onclick=async()=>{
  if(!strokes.some(s=>!s.er&&s.p.length>1)){show('bad','Çözüm alanı boş','Önce çözümünü kalemle yaz.');return}
  if(!AI_KEY){show('bad','Yapay zekâ ayarlanmamış','Öğretmenin config.js dosyasına yapay zekâ anahtarını (aiKey) eklemeli.');return}
  const q=qs[qi],at=qi,m0=mode;$('btnCheck').disabled=true;show('wait','Yapay zekâ çözümünü okuyor…');
  const prompt=`Sen ${topic.sinif}. sınıf ${dersAd(topic)} öğretmenisin (konu: ${topic.ad}). Bir öğrenci aşağıdaki açık uçlu soruyu bir çizim alanına elle (parmak, kalem ya da fare ile) yazarak çözdü. Görseldeki el yazısını oku ve öğrencinin vardığı SONUCU değerlendir.
SORU: ${q.q}
DOĞRU CEVAP: ${q.ans}
DEĞERLENDİRME ÖLÇÜTÜ: ${q.how||'Öğrencinin son sonucu doğru cevapla matematiksel olarak aynı olmalı.'}
Kurallar: El yazısı düzensiz olabilir, iyi niyetle oku. Öğrencinin sonucu doğru cevapla matematiksel olarak aynıysa doğru say (farklı yazım, sıra, "x" ya da "." çarpma işareti, ondalık için virgül ya da nokta, birim yazılmaması fark etmez). Görselde sonuç yoksa veya okunamıyorsa doğru sayma. Doğru cevabı açıklamada AÇIK ETME; yanlışsa nerede hata olduğunu bir ipucuyla söyle.
Sadece şu JSON'u döndür: {"okunan":"öğrencinin yazdığı son sonuç, kısaca, rakamlarla","dogru":true veya false,"aciklama":"öğrenciye 1-2 cümlelik Türkçe, cesaretlendirici geri bildirim"}`;
  try{
    const r=await askAI(prompt,snapshotB64(),left=>{if(qs[qi]===q)show('wait','Yapay zekâ çok yoğun, sıra bekleniyor…',`${left} saniye sonra otomatik olarak tekrar denenecek.`)});
    if(mode!==m0||qi!==at||qs[qi]!==q)return; // bu arada soru değişti (düello süresi bitti vb.)
    tries++;
    // Yapay zekânın kararı ya da okunan sonucun oyunun kendi kontrolünden geçmesi yeterli
    const ok=r&&(r.dogru===true||(typeof r.okunan==='string'&&q.check(r.okunan)));
    const seenTxt=r&&r.okunan?`Okunan: ${r.okunan}`:'';
    if(ok){
      me.right++;me.streak++;me.best=Math.max(me.best,me.streak);stat('r');beep('ok');
      if(mode==='duel'){show('ok','Doğru!',r.aciklama||'',seenTxt);duelCorrect();save();return}
      if(SPECIAL.includes(mode)){
        curOk=true;$('btnCheck').disabled=true;
        const pts=mode==='daily'?20:mode==='mist'?5:tries===1?10:tries===2?6:3;me.score+=pts;
        show('ok',`Doğru! +${pts} puan`,r.aciklama||pick(['Harika iş!','Aynen böyle devam!','Süper çözüm!']),seenTxt);
        if(mode==='daily')dailyDone();
        $('btnNext').hidden=false;$('btnNext').textContent=mode==='hw'&&qi<qs.length-1?'Sonraki soru →':'Bitir →';
        checkBadges();save();return;
      }
      const pts=tries===1?10:tries===2?6:3;me.score+=pts;solved[qi]=true;firstTry[qi]=tries===1;
      show('ok',`Doğru! +${pts} puan`,r.aciklama||pick(['Harika iş!','Aynen böyle devam!','Süper çözüm!']),seenTxt);
      if(me.streak>0&&me.streak%5===0){toast(`${me.streak} doğru üst üste!`);confetti()}
      $('btnNext').hidden=false;$('btnNext').textContent=solved.every(Boolean)?'Bölümü bitir →':'Sonraki soru →';
      [...$('dots').children][qi].className='done';
    }else{
      me.streak=0;me.wrong++;stat('w');beep('bad');
      $('btnCheck').disabled=false;
      if(tries===1&&(mode==='normal'||mode==='hw'))addMist(q);
      if(mode==='duel'){show('bad','Yanlış',(r&&r.aciklama)||'Tekrar dene ya da soruyu geç.',seenTxt);save();return}
      show('bad','Yanlış, tekrar dene',(r&&r.aciklama)||'Sonucunu kontrol et.',(seenTxt?seenTxt+'. ':'')+(tries>=3?`Doğru cevap: ${q.ans}`:'Çözümünü düzeltip yeniden kontrol ettirebilirsin.'));
      if(tries>=3){$('btnNext').hidden=false;$('btnNext').textContent='Geç →'}
    }
    checkBadges();save();
  }catch(e){
    $('btnCheck').disabled=false;
    const c=e&&e.code;
    if(c==='rate')show('bad','Biraz bekle',`Ücretsiz kullanım sınırı doldu. Yaklaşık ${e.wait||30} saniye sonra tekrar dene.`,'Öğretmen config.js dosyasına başka bir ücretsiz yapay zekâ anahtarı eklerse bu daha az olur.');
    else if(c==='key')show('bad','API anahtarı çalışmadı',`config.js içindeki ${e.prov||PROV.name} anahtarını kontrol et.`,e.message||'');
    else if(c==='model')show('bad','Model bulunamadı','Görsel okuyan bir yapay zekâ modeli bulunamadı; config.js içindeki aiModel adını güncelle.');
    else show('bad','Kontrol yapılamadı','İnternet bağlantını kontrol edip tekrar dene.');
  }
};
$('btnNext').onclick=()=>{
  if(mode==='duel'){nextDuelQ();return}
  if(SPECIAL.includes(mode)){nextSpecial();return}
  solved[qi]=true;
  if(qi===0){qi=1;renderQ();return}
  const L=lvl(topic.id);me.prog={...me.prog,[topic.id]:L+1};me.score+=5;
  const perfect=firstTry.every(Boolean);if(perfect)me.perfect++;
  $('lvTitle').textContent=perfect?`Kusursuz! Bölüm ${L} tamam`:`Bölüm ${L} tamam!`;
  $('lvText').textContent=`${topic.ad}: +5 bonus puan. Toplam puanın: ${me.score}. Bölüm ${L+1} daha zor sorularla seni bekliyor.`;
  $('ovLevel').hidden=false;$('lvGo').focus();beep('win');confetti(perfect?160:90);
  checkBadges();save();
};
$('lvGo').onclick=()=>{$('ovLevel').hidden=true;newLevel();renderStats()};
$('lvBack').onclick=()=>{$('ovLevel').hidden=true;showPick()};

/* ---------- ipucu ve konu özeti ---------- */
let hinted=false,curOk=false;
$('btnHint').onclick=async()=>{
  const q=qs[qi],box=$('hintBox');
  if(hinted){box.hidden=false;return}
  if(!AI_KEY){box.textContent=topic.ozet[0]||'';box.hidden=false;return}
  $('btnHint').disabled=true;box.hidden=false;box.textContent='İpucu hazırlanıyor…';
  const prompt=`Sen ${topic.sinif}. sınıf ${dersAd(topic)} öğretmenisin. Öğrenci şu soruda takıldı: "${q.q}". Doğru cevap: ${q.ans}.
Öğrenciye 2-3 kısa cümlelik, adım adım bir İPUCU ver: hangi kuralı ya da bilgiyi hatırlaması gerektiğini ve ilk adımı söyle. Son cevabı ASLA söyleme, sonucu hesaplama.
Sadece şu JSON'u döndür: {"ipucu":"..."}`;
  try{
    const r=await askAI(prompt,null);
    if(qs[qi]!==q)return;
    box.textContent='İpucu: '+String(r&&r.ipucu||topic.ozet[0]||'');
    hinted=true;me.hints++;me.score=Math.max(0,me.score-3);save();
  }catch(e){box.textContent='İpucu alınamadı. Konu özeti: '+(topic.ozet[0]||'')}
  finally{$('btnHint').disabled=false}
};
async function openOzet(t){
  if(t.ai&&!t.ozet.length){
    const c=store.get('asal-ozet',{});
    if(c[t.id])t.ozet=c[t.id];
    else if(AI_KEY){
      $('ozTitle').textContent=`${t.sinif}. sınıf · ${t.ad}`;$('ozList').innerHTML='<li>Özet hazırlanıyor…</li>';$('ovOzet').hidden=false;
      try{const r=await askAI(`MEB ${t.sinif}. sınıf ${dersAd(t)} dersi, "${t.ad}" konusunun en önemli 4-5 bilgisini, öğrencinin anlayacağı dilde, her biri tek kısa cümle olacak şekilde yaz. Bilgiler kesin doğru olsun. Sadece JSON: {"ozet":["...","..."]}`,null);
        t.ozet=(r&&r.ozet||[]).map(String).slice(0,6);c[t.id]=t.ozet;store.set('asal-ozet',c)}catch(e){t.ozet=['Özet şu an hazırlanamadı. Biraz sonra tekrar dene.']}
    }
  }
  $('ozTitle').textContent=`${t.sinif}. sınıf · ${t.ad}`;
  $('ozList').innerHTML=t.ozet.map(x=>`<li>${esc(x)}</li>`).join('');
  $('ozVideo').href='https://www.youtube.com/results?search_query='+encodeURIComponent(`${t.sinif}. sınıf ${dersAd(t)} ${t.ad} konu anlatımı`);
  $('ovOzet').hidden=false;
}
$('btnOzet').onclick=()=>openOzet(topic);$('ozClose').onclick=()=>{$('ovOzet').hidden=true};

/* ---------- özel modlar: ödev, günün sorusu, yanlış defteri ---------- */
let special=null; // {kind, id?}
function startSpecial(kind,t,list,start,extra){
  leaveDuel();topic=t;mode=kind;special={kind,...extra};qs=list;qi=start||0;
  $('duelBar').hidden=true;view('gameView');fit();renderQ();
}
function nextSpecial(){
  const sp=special,ok=curOk;
  if(sp.kind==='daily'){showPick();return}
  if(sp.kind==='mist'){
    if(ok){me.mist=me.mist.filter(m=>m.q!==qs[qi].q);me.fixed++;checkBadges();save()}
    if(ok&&me.mist.length){toast('Defterden silindi. Sıradaki yanlışına geçebilirsin.')}
    openMist();return;
  }
  // ödev
  const h=sp.hw,rec={i:0,r:0,w:0,...(me.hw[h.id]||{}),n:h.n};
  rec.i=qi+1;if(ok)rec.r++;else rec.w++;rec.done=rec.i>=h.n;rec.t=Date.now();
  me.hw={...me.hw,[h.id]:rec};
  if(rec.done){me.score+=10;checkBadges();save();beep('win');confetti(140);toast(`Ödev bitti! ${rec.r}/${h.n} doğru, +10 bonus puan`);showPick();return}
  save();qi++;renderQ();
}
const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return localDate(d)};
function dailyQ(){
  const today=localDate(),seed=+today.replace(/-/g,'');
  const list=MATH.filter(t=>t.sinif===me.grade),t=list[seed%list.length];
  return{today,t,q:BANK.makeSet(t,seed*7+me.grade,1)[0]};
}
function dailyStreak(){const d=me.daily;return d.last===localDate()||d.last===yesterday()?d.streak|0:0}
function dailyDone(){
  const d={...me.daily},today=localDate();if(d.last===today)return;
  d.streak=d.last===yesterday()?(d.streak|0)+1:1;d.last=today;d.best=Math.max(d.best|0,d.streak);me.daily=d;
  confetti(120);toast(`Günlük seri: ${d.streak} gün! Yarın yine gel.`);
}
function addMist(q){
  if(me.mist.some(m=>m.q===q.q))return;
  me.mist=[...me.mist,{tid:topic.id,q:q.q,ans:q.ans,kabul:q.kabul||[],how:q.how||'',t:Date.now()}].slice(-40);
}
function openMist(){
  leaveDuel();mode='normal';view('mistView');
  const L=me.mist.slice().reverse();
  $('mistList').innerHTML=L.length?L.map((m,i)=>{const t=byId(m.tid);return `<div class="mitem"><small>${t?`${t.sinif}. sınıf · ${esc(t.ad)}`:''}</small><b>${esc(m.q)}</b><div class="row"><button data-mi="${esc(m.q)}">Tekrar çöz</button><button class="soft" data-md="${esc(m.q)}">Sil</button></div></div>`}).join('')
    :'<p>Yanlış defterin boş. Harika! Yanlış yaptığın sorular buraya kendiliğinden eklenir.</p>';
}
$('mistList').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const m=me.mist.find(x=>x.q===(b.dataset.mi||b.dataset.md));if(!m)return;
  if(b.dataset.md){me.mist=me.mist.filter(x=>x!==m);save();openMist();return}
  const t=byId(m.tid);if(!t)return;
  startSpecial('mist',t,[{q:m.q,ans:m.ans,how:m.how,check:t.ai?textCheck([m.ans,...(m.kabul||[])]):BANK.genericCheck(m.ans)}],0,{});
};
// Öğrencinin sınıfına verilen ödevler
let hwItems=[];
async function loadHw(){
  hwItems=[];
  if(fb&&uid&&me.cls&&me.role!=='ogretmen'){
    try{const s=await fb.getDocs(fb.query(fb.collection(fb.db,'homework'),fb.where('cls','==',me.cls),fb.limit(50)));
      hwItems=s.docs.map(d=>({id:d.id,...d.data()})).filter(h=>byId(h.topic)).sort((a,b)=>(a.due||0)-(b.due||0))}catch(e){}
  }
  if(!$('pickView').hidden)renderHome();
}
const fmtDay=ms=>new Date(ms).toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
function renderHome(){
  const D=dailyQ(),done=me.daily.last===D.today,st=dailyStreak();
  const open=hwItems.filter(h=>!(me.hw[h.id]||{}).done),fin=hwItems.length-open.length;
  $('home').innerHTML=
    `<div class="hcard"><h3>Günün sorusu</h3><p>${esc(D.t.sinif+'. sınıf · '+D.t.ad)} · çözene +20 puan</p><p>Günlük seri: <b>${st} gün</b>${me.daily.best?` · en iyi ${me.daily.best|0}`:''}</p>${done?'<p><b>Bugünkü soruyu çözdün. Yarın yine gel!</b></p>':'<button id="hDaily">Günün sorusunu çöz</button>'}</div>`+
    (me.cls&&me.role!=='ogretmen'?`<div class="hcard"><h3>Ödevlerim</h3>${open.length?open.map(h=>{const r=me.hw[h.id]||{},t=byId(h.topic),late=Date.now()>h.due;
      return `<div class="hw"><b>${esc(t.ad)}</b><small>${t.sinif}. sınıf · ${h.n} soru · <span class="${late?'late':''}">${late?'süresi geçti':'son gün '+fmtDay(h.due)}</span>${r.i?` · ${r.i}/${h.n} çözüldü`:''}</small><button data-hw="${esc(h.id)}">${r.i?'Devam et':'Başla'}</button></div>`}).join(''):'<p>Bekleyen ödevin yok.</p>'}${fin?`<p>${fin} ödev bitti.</p>`:''}</div>`:'')+
    `<div class="hcard"><h3>Yanlış defterim</h3><p>${me.mist.length?`${me.mist.length} soru seni bekliyor. Doğru yaparsan defterden silinir, +5 puan.`:'Defterin boş. Yanlış yaptığın sorular buraya eklenir.'}</p>${me.mist.length?'<button id="hMist">Yanlışlarıma bak</button>':''}</div>`;
}
$('home').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='hDaily'){const D=dailyQ();startSpecial('daily',D.t,[D.q],0,{});return}
  if(b.id==='hMist'){openMist();return}
  const h=hwItems.find(x=>x.id===b.dataset.hw);if(!h)return;
  const r=me.hw[h.id]||{},ht=byId(h.topic),list=Array.isArray(h.qs)&&h.qs.length?h.qs.map(toQ):BANK.makeSet(ht,h.seed,h.n);startSpecial('hw',ht,list,Math.min(r.i|0,list.length-1),{hw:{...h,n:list.length}});
};

/* ---------- hesap: Google ya da kullanıcı adı + şifre (Firebase) ---------- */
let avSel='★',reg=false,busy=false;
const avHtml=AV.map(a=>`<button type="button" data-a="${a}">${a}</button>`).join('');
$('avatars').innerHTML=avHtml;$('pavatars').innerHTML=avHtml;
const markAv=()=>document.querySelectorAll('.avatars button').forEach(b=>b.classList.toggle('sel',b.dataset.a===avSel));
document.querySelectorAll('.avatars').forEach(el=>el.onclick=e=>{const b=e.target.closest('button');if(b){avSel=b.dataset.a;markAv()}});
function setMode(r){reg=r;roleSel='ogrenci';markRole();$('tabLogin').classList.toggle('sel',!r);$('tabReg').classList.toggle('sel',r);$('regOnly').hidden=!r;
  $('accTitle').textContent=$('accGo').textContent=r?'Hesap aç':'Giriş yap';$('pass').autocomplete=r?'new-password':'current-password';$('accErr').textContent='';markAv()}
$('tabLogin').onclick=()=>setMode(false);$('tabReg').onclick=()=>setMode(true);
function openAcc(r){setMode(!!r);$('ovAcc').hidden=false}
$('accClose').onclick=()=>{$('ovAcc').hidden=true};
/* rol: öğrenci ya da öğretmen */
let roleSel='ogrenci';
function markRole(){
  document.querySelectorAll('.role button').forEach(b=>b.classList.toggle('sel',b.dataset.r===roleSel));
  $('uClsBox').hidden=$('pClsBox').hidden=roleSel==='ogretmen';
}
document.querySelectorAll('.role').forEach(el=>el.onclick=e=>{const b=e.target.closest('button');if(b){roleSel=b.dataset.r;markRole()}});
// Sınıf kodunu kontrol eder: {ok, code, name}
async function checkCls(raw){
  const code=normCls(raw);if(!code)return{ok:true,code:'',name:''};
  if(code===me.cls&&me.clsName)return{ok:true,code,name:me.clsName};
  try{const s=await fb.getDoc(fb.doc(fb.db,'classes',code));return s.exists()?{ok:true,code,name:String(s.data().name||code)}:{ok:false,code}}
  catch(e){return{ok:false,code,net:true}}
}
const clsErr=c=>c.net?'Sınıf kodu kontrol edilemedi, internetini kontrol et.':`“${c.code}” kodlu bir sınıf yok. Kodu öğretmenine sor.`;
function openProfile(first){
  $('profTitle').textContent=first?'Profilini tamamla':'Hesabım';
  $('pnick').value=me.nick;$('pcls').value=me.cls||'';avSel=me.av||'★';markAv();$('profErr').textContent='';
  roleSel=me.role||'ogrenci';markRole();
  const pw=!first&&myProv.includes('password');$('pwBox').hidden=!pw;$('pwGoogle').hidden=first||pw||!myProv.includes('google.com');
  for(const id of ['pwOld','pwNew','pwNew2'])$(id).value='';$('pwErr').textContent='';$('pClsName').textContent=me.clsName?`Sınıfın: ${me.clsName}`:'';
  $('btnLogout').hidden=first;$('ovProf').hidden=false;
}
$('btnProfile').onclick=()=>{
  if(!fb){openAcc(false);$('accErr').textContent='Hesaplar henüz ayarlanmamış (Firebase). Hesapsız oynayabilirsin; puanın sadece bu cihazda kalır.';return}
  if(uid)openProfile(false);else openAcc(false);
};
$('btnLogout').onclick=async()=>{$('ovProf').hidden=true;await fb.signOut(fb.auth)};

const authErr=c=>c.includes('email-already-in-use')?'Bu kullanıcı adı alınmış, başka bir tane dene.'
  :c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')?'Kullanıcı adı ya da şifre yanlış.'
  :c.includes('too-many-requests')?'Çok fazla deneme oldu, biraz bekle.'
  :c.includes('operation-not-allowed')?'Bu giriş yöntemi Firebase’de açılmamış (KURULUM.md).'
  :c.includes('unauthorized-domain')?'Bu site Firebase’de yetkili alan adı olarak eklenmemiş (KURULUM.md).'
  :c.includes('network')?'İnternet bağlantını kontrol et.'
  :'Bir sorun oldu, tekrar dene.';

$('btnGoogle').onclick=async()=>{
  const err=$('accErr');if(!fb){err.textContent='Hesaplar henüz ayarlanmamış.';return}
  err.textContent='';
  const pr=new fb.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
  try{await fb.signInWithPopup(fb.auth,pr);$('ovAcc').hidden=true}
  catch(x){const c=x&&x.code||'';
    if(c.includes('popup-blocked')||c.includes('operation-not-supported')){try{await fb.signInWithRedirect(fb.auth,pr)}catch(y){err.textContent=authErr(y&&y.code||'')}}
    else if(!c.includes('popup-closed')&&!c.includes('cancelled-popup'))err.textContent=authErr(c);}
};

// Türkçe harfleri sadeleştirip Firebase için sahte bir e-posta adresi oluşturur
const trm={'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u'};
const slug=s=>s.toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g,c=>trm[c]).replace(/[^a-z0-9_]/g,'');
const mail=n=>slug(n)+'@oyuncu.asal-oyunu.app';
// Misafirken kazanılan puan, ilk açılan hesaba taşınır
const newProfile=(nick,av,role,c)=>({...(me.nick?blank():me),nick:nick.slice(0,18),av,role,cls:role==='ogretmen'?'':c.code,clsName:role==='ogretmen'?'':c.name});
// Öğretmen ilk kez kaydolunca doğrudan paneline gider
const afterProfile=first=>{if(first&&me.role==='ogretmen'){openTeacher();toast('Hoş geldin! Önce bir sınıf oluştur.')}};
$('accForm').addEventListener('submit',async e=>{
  e.preventDefault();const n=$('uname').value.trim(),p=$('pass').value,err=$('accErr');
  if(!fb){err.textContent='Hesaplar henüz ayarlanmamış.';return}
  if(slug(n).length<3){err.textContent='Kullanıcı adı en az 3 harf ya da rakam olmalı.';return}
  if(p.length<6){err.textContent='Şifre en az 6 karakter olmalı.';return}
  err.textContent='Bekle…';$('accGo').disabled=true;
  try{
    if(reg){
      const cc=roleSel==='ogretmen'?{ok:true,code:'',name:''}:await checkCls($('ucls').value);
      if(!cc.ok){err.textContent=clsErr(cc);return}
      busy=true;
      const c=await fb.createUserWithEmailAndPassword(fb.auth,mail(n),p);
      me=newProfile(n,avSel,roleSel,cc);uid=c.user.uid;
      await fb.setDoc(fb.doc(fb.db,'players',uid),pub(me));renderStats();renderPick();watchLb();afterProfile(true);
    }else await fb.signInWithEmailAndPassword(fb.auth,mail(n),p);
    $('ovAcc').hidden=true;$('pass').value='';err.textContent='';
  }catch(x){err.textContent=authErr(x&&x.code||'')}
  finally{$('accGo').disabled=false;busy=false}
});
$('profForm').addEventListener('submit',async e=>{
  e.preventDefault();const n=$('pnick').value.trim().replace(/\s+/g,' ');
  if(n.length<3){$('profErr').textContent='Takma ad en az 3 harf olmalı.';return}
  const cc=roleSel==='ogretmen'?{ok:true,code:'',name:''}:await checkCls($('pcls').value);
  if(!cc.ok){$('profErr').textContent=clsErr(cc);return}
  const first=!me.nick;
  if(me.nick)me={...me,nick:n.slice(0,18),av:avSel,role:roleSel,cls:cc.code,clsName:cc.name};
  else me=newProfile(n,avSel,roleSel,cc);
  $('ovProf').hidden=true;await save();renderPick();watchLb();loadHw();afterProfile(first);
});

// Şifre değiştirme (kullanıcı adı + şifre hesapları)
$('btnPw').onclick=async()=>{
  const o=$('pwOld').value,n=$('pwNew').value,n2=$('pwNew2').value,err=$('pwErr');
  if(!o){err.textContent='Şu anki şifreni yaz.';return}
  if(n.length<6){err.textContent='Yeni şifre en az 6 karakter olmalı.';return}
  if(n!==n2){err.textContent='Yeni şifreler aynı değil.';return}
  if(n===o){err.textContent='Yeni şifre eskisiyle aynı olamaz.';return}
  $('btnPw').disabled=true;err.textContent='Bekle…';
  try{
    const u=fb.auth.currentUser;
    await fb.reauthenticateWithCredential(u,fb.EmailAuthProvider.credential(u.email,o));
    await fb.updatePassword(u,n);
    err.textContent='';for(const id of ['pwOld','pwNew','pwNew2'])$(id).value='';toast('Şifren değiştirildi');
  }catch(x){const c=x&&x.code||'';err.textContent=c.includes('wrong-password')||c.includes('invalid-credential')?'Şu anki şifren yanlış.':c.includes('weak-password')?'Yeni şifre çok zayıf.':c.includes('too-many-requests')?'Çok fazla deneme oldu, biraz bekle.':'Şifre değiştirilemedi, tekrar dene.'}
  finally{$('btnPw').disabled=false}
};
$('banOk').onclick=()=>{$('ovBan').hidden=true};

/* ---------- kayıt ve liderlik ---------- */
const pub=m=>({nick:String(m.nick).slice(0,18),av:m.av,role:m.role==='ogretmen'||myEmail===ADMIN_MAIL?'ogretmen':'ogrenci',cls:normCls(m.cls),clsName:String(m.clsName||'').slice(0,30),level:1+doneOf(m),score:m.score|0,right:m.right|0,wrong:m.wrong|0,
  streak:m.streak|0,best:m.best|0,perfect:m.perfect|0,duelWins:m.duelWins|0,prog:m.prog||{},stats:m.stats||{},seen:m.seen||[],grade:m.grade|0,hw:m.hw||{},mist:(m.mist||[]).slice(-40),daily:m.daily||{},fixed:m.fixed|0,hints:m.hints|0,adminAt:Number(m.adminAt)||0,t:Date.now()});
let saveT=0;
async function save(){
  renderStats();local.set(me);
  if(!fb||!uid||!me.nick)return;
  try{await fb.setDoc(fb.doc(fb.db,'players',uid),pub(me),{merge:true});$('lbNote').textContent='Puan: ilk denemede doğru 10, ikinci denemede 6, sonra 3. Bölüm bitince +5 bonus.'}
  catch(e){$('lbNote').textContent='Puanın şu an kaydedilemedi; bir sonraki doğruda tekrar denenecek.'}
}
let lbKind='all',lbUnsub=null,lbRows=[];
function renderLb(){
  const ol=$('lb'),rows=lbRows;
  if(!rows.length){ol.innerHTML=`<li><span class="nm">${lbKind==='cls'?'Sınıfında henüz kimse yok.':'Henüz kimse yok. İlk sen ol!'}</span></li>`;return}
  ol.innerHTML=rows.map((r,i)=>`<li class="${r.id===uid?'me':''}"><span class="rk">${i+1}</span><span class="av">${esc(r.av||'★')}</span><span class="nm">${esc(r.nick||'Oyuncu')}${lbKind==='all'&&r.clsName?` <small style="color:var(--muted)">${esc(r.clsName)}</small>`:''}</span><span class="pt">${Number(r.score)||0} p</span></li>`).join('');
}
function watchLb(){
  if(!fb)return;
  if(lbUnsub){lbUnsub();lbUnsub=null}
  const col=fb.collection(fb.db,'players');
  // Sınıf tablosu: indeks gerektirmesin diye sınıfın hepsi okunup tarayıcıda sıralanır
  const q=lbKind==='cls'&&me.cls?fb.query(col,fb.where('cls','==',me.cls),fb.limit(300)):fb.query(col,fb.orderBy('score','desc'),fb.limit(40));
  const t=setTimeout(()=>{$('lb').innerHTML='<li><span class="nm">Tablo yüklenemedi.</span></li>'},10000);
  lbUnsub=fb.onSnapshot(q,s=>{clearTimeout(t);lbRows=s.docs.map(d=>({id:d.id,...d.data()})).filter(r=>r.role!=='ogretmen'&&!r.banned).sort((a,b)=>(b.score|0)-(a.score|0)).slice(0,20);renderLb()},
    ()=>{clearTimeout(t);$('lbNote').textContent='Liderlik tablosu okunamadı (Firestore kurallarını kontrol et).'});
}
function setLb(k){lbKind=k;[...$('lbTabs').children].forEach(b=>b.classList.toggle('sel',b.dataset.k===k));watchLb()}
$('lbTabs').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.k!==lbKind)setLb(b.dataset.k)};

/* ---------- düello ---------- */
let duel=null; // {id, role:'h'|'g', unsub, timer, endAt, my, opp, oppNick, finished}
function duelTopics(){
  $('duelTopic').innerHTML=BANK.siniflar.map(g=>`<optgroup label="${g}. sınıf">${MATH.filter(t=>t.sinif===g).map(t=>`<option value="${t.id}" ${t.id===(me.last||'')?'selected':''}>${esc(t.ad)}</option>`).join('')}</optgroup>`).join('');
  if(!byId(me.last)||byId(me.last).ai){const f=MATH.find(t=>t.sinif===me.grade);if(f)$('duelTopic').value=f.id}
}
function openDuel(){
  leaveDuel();$('duelMin').textContent=DUEL_MS%60000?`${DUEL_MS/1000} saniyede`:`${DUEL_MS/60000} dakikada`;view('duelView');$('duelErr').textContent='';$('duelLobby').hidden=false;$('duelWait').hidden=true;duelTopics();
  if(!fb||!uid)$('duelErr').textContent='Düello için önce giriş yapmalısın (Google ya da kullanıcı adıyla).';
}
$('btnDuel').onclick=openDuel;
const dref=id=>fb.doc(fb.db,'duels',id);
$('btnHost').onclick=async()=>{
  if(!fb||!uid){$('duelErr').textContent='Düello için önce giriş yapmalısın.';openAcc(false);return}
  if(!me.nick){openProfile(true);return}
  $('btnHost').disabled=true;$('duelErr').textContent='';
  try{
    let id='';for(let i=0;i<8;i++){const c=String(1000+Math.floor(Math.random()*9000));const s=await fb.getDoc(dref(c));
      if(!s.exists()||(Number(s.data().t)||0)<Date.now()-3600e3){id=c;break}}
    if(!id)throw 0;
    const tp=$('duelTopic').value;
    await fb.setDoc(dref(id),{host:uid,hn:me.nick,ha:me.av,guest:null,gn:'',ga:'',topic:tp,seed:Math.floor(Math.random()*2**31),state:'waiting',hs:0,gs:0,hd:false,gd:false,t:Date.now()});
    duel={id,role:'h'};$('duelShow').textContent=id;$('duelWaitTopic').textContent=`Konu: ${byId(tp).sinif}. sınıf · ${byId(tp).ad}`;
    $('duelLobby').hidden=true;$('duelWait').hidden=false;listenDuel();
  }catch(e){$('duelErr').textContent='Oda kurulamadı. Firestore kurallarını güncelledin mi? (KURULUM.md)'}
  finally{$('btnHost').disabled=false}
};
$('btnJoin').onclick=async()=>{
  const id=$('duelCode').value.replace(/\D/g,'');
  if(!fb||!uid){$('duelErr').textContent='Düello için önce giriş yapmalısın.';openAcc(false);return}
  if(!me.nick){openProfile(true);return}
  if(id.length!==4){$('duelErr').textContent='4 haneli oda kodunu yaz.';return}
  $('btnJoin').disabled=true;$('duelErr').textContent='';
  try{
    const s=await fb.getDoc(dref(id));
    if(!s.exists())$('duelErr').textContent='Bu kodla bir oda yok.';
    else if(s.data().host===uid)$('duelErr').textContent='Kendi odana katılamazsın; kodu arkadaşına söyle.';
    else if(s.data().state!=='waiting')$('duelErr').textContent='Bu oda dolu ya da düello bitmiş.';
    else{await fb.updateDoc(dref(id),{guest:uid,gn:me.nick,ga:me.av,state:'playing',start:Date.now()});duel={id,role:'g'};listenDuel()}
  }catch(e){$('duelErr').textContent='Odaya katılamadın. Tekrar dene.'}
  finally{$('btnJoin').disabled=false}
};
$('btnCancelDuel').onclick=async()=>{const d=duel;leaveDuel();if(d&&d.role==='h')try{await fb.deleteDoc(dref(d.id))}catch(e){}openDuel()};
function listenDuel(){
  const d=duel;
  d.unsub=fb.onSnapshot(dref(d.id),s=>{
    if(duel!==d)return;
    if(!s.exists()){if(!d.endAt){leaveDuel();openDuel();$('duelErr').textContent='Oda kapatıldı.'}return}
    const x=s.data();d.data=x;
    d.opp=d.role==='h'?x.gs|0:x.hs|0;d.oppNick=(d.role==='h'?x.gn:x.hn)||'Rakip';
    if(x.state==='playing'&&!d.endAt)startDuelPlay(x);
    renderDuelBar();
    if(d.finished&&x.hd&&x.gd)duelResult();
  });
}
function startDuelPlay(x){
  const d=duel;topic=byId(x.topic);mode='duel';d.my=0;d.endAt=Date.now()+DUEL_MS;
  qs=BANK.makeSet(topic,x.seed,DUEL_Q);qi=0;
  $('duelBar').hidden=false;$('dots').hidden=true;view('gameView');fit();renderQ();beep('win');
  d.timer=setInterval(renderDuelBar,250);renderDuelBar();
}
function renderDuelBar(){
  const d=duel;if(!d||!d.endAt)return;
  const left=Math.max(0,d.endAt-Date.now()),s=Math.ceil(left/1000);
  $('dClock').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  $('dMe').textContent=`Sen: ${d.my}`;$('dOpp').textContent=`${d.oppNick||'Rakip'}: ${d.opp|0}`;
  if(!left&&!d.finished)finishDuel();
}
function duelCorrect(){
  const d=duel;if(!d)return;d.my++;renderDuelBar();
  fb.updateDoc(dref(d.id),{[d.role==='h'?'hs':'gs']:d.my}).catch(()=>{});
  setTimeout(()=>{if(duel===d&&!d.finished)nextDuelQ()},900);
}
function nextDuelQ(){if(qi<qs.length-1){qi++;renderQ()}else{qs=qs.concat(BANK.makeSet(topic,(duel.data.seed+qs.length)|0,DUEL_Q));qi++;renderQ()}}
async function finishDuel(){
  const d=duel;d.finished=true;clearInterval(d.timer);
  $('btnCheck').disabled=true;$('btnNext').hidden=true;show('wait','Süre doldu!','Rakibin sonucu bekleniyor…');
  try{await fb.updateDoc(dref(d.id),{[d.role==='h'?'hs':'gs']:d.my,[d.role==='h'?'hd':'gd']:true})}catch(e){}
  setTimeout(()=>{if(duel===d)duelResult()},6000); // rakip bağlantıyı kaybettiyse de bitir
}
function duelResult(){
  const d=duel;if(!d||d.shown)return;d.shown=true;
  const my=d.my,op=d.opp|0;
  let title,text;
  if(my>op){title='Kazandın!';text='+20 puan kazandın. Tebrikler!';me.score+=20;me.duelWins++;beep('win');confetti(180)}
  else if(my===op){title='Berabere!';text='İkiniz de +10 puan aldınız.';me.score+=10;beep('ok')}
  else{title='Bu sefer rakibin kazandı';text='Pes etmek yok, bir düello daha!';beep('bad')}
  $('deTitle').textContent=title;$('deText').textContent=text;$('deMe').textContent=my;$('deOpp').textContent=op;$('deOppN').textContent=d.oppNick||'Rakip';
  $('ovDuelEnd').hidden=false;checkBadges();save();
  if(d.role==='h')setTimeout(()=>fb.deleteDoc(dref(d.id)).catch(()=>{}),15000);
}
function leaveDuel(){
  const d=duel;if(!d)return;duel=null;
  if(d.unsub)d.unsub();clearInterval(d.timer);
  if(d.endAt&&!d.finished)fb.updateDoc(dref(d.id),{[d.role==='h'?'hd':'gd']:true}).catch(()=>{});
  $('duelBar').hidden=true;$('dots').hidden=false;mode='normal';
}
$('deAgain').onclick=()=>{$('ovDuelEnd').hidden=true;openDuel()};
$('deBack').onclick=()=>{$('ovDuelEnd').hidden=true;showPick()};

/* ---------- öğretmen paneli ---------- */
// Her öğretmen kendi sınıflarını kurar; yönetici (config.js) hepsini görür
let tRows=[],tClasses=[],tHw=[];
const clsName=c=>(tClasses.find(k=>k.id===c)||{}).name||c||'Sınıfsız';
async function openTeacher(){
  leaveDuel();view('teacherView');
  const yes=isTeacher();$('tYes').hidden=!yes;$('tNo').hidden=yes;
  if(!yes){
    $('tNoText').textContent=uid?'Öğretmensen sağ üstteki hesap düğmesine bas ve “Öğretmenim” seçeneğini seçip kaydet. Sonra bu sayfada sınıflarını kurabilirsin.':'Önce Google ya da kullanıcı adıyla giriş yap; sonra bu sayfaya tekrar gel.';
    $('tUid').value=uid||'';$('tUid').parentNode.hidden=true;return;
  }
  $('tSub').textContent=isAdmin()?'Yönetici görünümü: bütün sınıflar ve öğrenciler.':'Sınıflarını kur, öğrencilerinin hangi konuda ne kadar doğru ve yanlış yaptığını gör.';
  await loadTeacher();
}
$('btnTeacher').onclick=openTeacher;$('btnTeacherLink').onclick=openTeacher;
$('btnCopyUid').onclick=async()=>{try{await navigator.clipboard.writeText($('tUid').value);toast('Kopyalandı')}catch(e){$('tUid').select()}};
async function loadTeacher(){
  $('tTable').innerHTML='<tr><td>Yükleniyor…</td></tr>';
  try{
    const cc=fb.collection(fb.db,'classes'),pc=fb.collection(fb.db,'players');
    const cs=await fb.getDocs(isAdmin()?fb.query(cc,fb.limit(500)):fb.query(cc,fb.where('owner','==',uid),fb.limit(100)));
    tClasses=cs.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(a.name).localeCompare(String(b.name),'tr'));
    const mine=tClasses.filter(c=>c.owner===uid).map(c=>c.id);
    let docs=[];
    if(isAdmin())docs=(await fb.getDocs(fb.query(pc,fb.limit(3000)))).docs;
    else for(let i=0;i<mine.length;i+=30)docs=docs.concat((await fb.getDocs(fb.query(pc,fb.where('cls','in',mine.slice(i,i+30)),fb.limit(1000)))).docs);
    tRows=docs.map(d=>({id:d.id,...d.data()})).filter(r=>r.role!=='ogretmen');
  }catch(e){$('tTable').innerHTML='<tr><td>Veriler okunamadı. Firestore kurallarını güncelledin mi? (KURULUM.md)</td></tr>';return}
  try{
    const hc=fb.collection(fb.db,'homework');
    const hs=await fb.getDocs(isAdmin()?fb.query(hc,fb.limit(300)):fb.query(hc,fb.where('owner','==',uid),fb.limit(200)));
    tHw=hs.docs.map(d=>({id:d.id,...d.data()})).filter(h=>byId(h.topic)).sort((a,b)=>(b.t||0)-(a.t||0));
  }catch(e){tHw=[]}
  renderClasses();renderHwTeacher();
  const cur=$('tClass').value;
  const codes=isAdmin()?[...new Set([...tClasses.map(c=>c.id),...tRows.map(r=>r.cls||'')])]:tClasses.filter(c=>c.owner===uid).map(c=>c.id);
  const cnt=c=>tRows.filter(r=>(r.cls||'')===c).length;
  $('tClass').innerHTML=`<option value="*">${isAdmin()?'Tüm öğrenciler':'Tüm sınıflarım'} (${tRows.length})</option>`+codes.map(c=>`<option value="${esc(c)}">${esc(clsName(c))}${c?` · ${esc(c)}`:''} (${cnt(c)})</option>`).join('');
  if([...$('tClass').options].some(o=>o.value===cur))$('tClass').value=cur;
  renderTeacher();
}
function renderClasses(){
  const mine=tClasses.filter(c=>c.owner===uid);
  $('clsList').innerHTML=mine.length?mine.map(c=>`<div class="clsc"><b>${esc(c.name)}</b><small>Sınıf kodu</small><span class="cc">${esc(c.id)}</span><small>${tRows.filter(r=>r.cls===c.id).length} öğrenci</small><button class="soft" data-delcls="${esc(c.id)}">Sınıfı sil</button></div>`).join('')
    :'<p class="note" style="margin:0">Henüz sınıfın yok. Aşağıya sınıfın adını yazıp “Sınıf oluştur”a bas.</p>';
}
// Ödevler (öğretmen)
function renderHwTeacher(){
  const cls=isAdmin()?tClasses:tClasses.filter(c=>c.owner===uid);
  const cur=$('hwCls').value;
  $('hwCls').innerHTML=cls.length?cls.map(c=>`<option value="${esc(c.id)}">${esc(c.name)} · ${esc(c.id)}</option>`).join(''):'<option value="">Önce bir sınıf oluştur</option>';
  if(cls.some(c=>c.id===cur))$('hwCls').value=cur;
  if(!$('hwTopic').options.length)$('hwTopic').innerHTML=BANK.siniflar.flatMap(g=>DERS.map(d=>[g,d])).filter(([g,d])=>TOPICS.some(t=>t.sinif===g&&t.ders===d.id)).map(([g,d])=>`<optgroup label="${g}. sınıf · ${esc(d.ad)}">${TOPICS.filter(t=>t.sinif===g&&t.ders===d.id).map(t=>`<option value="${t.id}">${esc(t.ad)}</option>`).join('')}</optgroup>`).join('');
  if(!$('hwDue').value){const d=new Date();d.setDate(d.getDate()+7);$('hwDue').value=localDate(d)}
  $('hwList').innerHTML=tHw.length?tHw.map(h=>{
    const t=byId(h.topic),st=tRows.filter(r=>r.cls===h.cls),recs=st.map(r=>({r,x:(r.hw||{})[h.id]||null}));
    const fin=recs.filter(o=>o.x&&o.x.done),avg=fin.length?Math.round(100*fin.reduce((a,o)=>a+(o.x.r|0),0)/(fin.length*h.n)):null;
    const det=recs.map(o=>`<li>${esc(o.r.nick||'Öğrenci')}: ${o.x?`${o.x.r|0}/${h.n} doğru${o.x.done?' · bitti':` · ${o.x.i|0}/${h.n} soruda`}`:'başlamadı'}</li>`).join('');
    return `<div class="hwi"><b>${esc(clsName(h.cls))} · ${t.sinif}. sınıf ${esc(t.ad)}</b><small>${h.n} soru · son gün ${fmtDay(h.due)}${Date.now()>h.due?' (geçti)':''}</small>
      <small>${fin.length}/${st.length} öğrenci bitirdi${avg!=null?` · ortalama başarı %${avg}`:''}</small>
      ${det?`<details><summary>Öğrenciler</summary><ul>${det}</ul></details>`:''}
      <div class="row"><button class="soft" data-delhw="${esc(h.id)}">Ödevi sil</button></div></div>`}).join('')
    :'<p class="note" style="margin:0">Henüz ödev vermedin.</p>';
}
$('btnHw').onclick=async()=>{
  const cls=$('hwCls').value,tp=$('hwTopic').value,n=+$('hwN').value,dv=$('hwDue').value;
  if(!cls){toast('Önce bir sınıf oluştur');return}
  if(!dv){toast('Son günü seç');return}
  const [y,m,d]=dv.split('-').map(Number),due=new Date(y,m-1,d,23,59).getTime();
  if(due<Date.now()){toast('Son gün bugünden önce olamaz');return}
  $('btnHw').disabled=true;
  try{
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    const doc={owner:uid,cls,topic:tp,n,due,seed:Math.floor(Math.random()*2**31),t:Date.now()};
    const ht=byId(tp);
    if(ht.ai){ // matematik dışı: soruları şimdi üret, herkese aynısı gitsin
      toast('Sorular yapay zekâ ile hazırlanıyor…');
      const list=[];for(let i=0;list.length<n&&i<5;i++)list.push(...(await genAI(ht,Math.min(10,n-list.length+1),3)).filter(q=>!list.some(o=>o.q===q.q)));
      if(list.length<n)throw{code:'gen'};
      doc.qs=list.slice(0,n).map(q=>({q:q.q,ans:q.ans,kabul:q.kabul}));
    }
    await fb.setDoc(fb.doc(fb.db,'homework',id),doc);
    toast(`Ödev verildi: ${clsName(cls)} · ${byId(tp).ad}`);await loadTeacher();
  }catch(e){toast(e&&e.code==='gen'||e&&e.code==='rate'||e&&e.code==='net'?'Sorular yapay zekâ ile hazırlanamadı, biraz sonra tekrar dene.':'Ödev verilemedi. Firestore kurallarını güncelledin mi?')}
  finally{$('btnHw').disabled=false}
};
$('hwList').onclick=e=>{const b=e.target.closest('button[data-delhw]');if(!b)return;
  confirmBtn(b,async()=>{try{await fb.deleteDoc(fb.doc(fb.db,'homework',b.dataset.delhw));toast('Ödev silindi');await loadTeacher()}catch(x){toast('Ödev silinemedi')}})};
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
$('btnNewCls').onclick=async()=>{
  const name=$('newCls').value.trim().replace(/\s+/g,' ').slice(0,30);
  if(!name){toast('Önce sınıfın adını yaz (ör. 6-A)');$('newCls').focus();return}
  $('btnNewCls').disabled=true;
  try{
    let code='';
    for(let i=0;i<10&&!code;i++){const c=Array.from({length:6},()=>CODE_CH[Math.floor(Math.random()*CODE_CH.length)]).join('');if(!(await fb.getDoc(fb.doc(fb.db,'classes',c))).exists())code=c}
    if(!code)throw 0;
    await fb.setDoc(fb.doc(fb.db,'classes',code),{name,owner:uid,t:Date.now()});
    $('newCls').value='';toast(`“${name}” oluşturuldu. Sınıf kodu: ${code}`);await loadTeacher();
  }catch(e){toast('Sınıf oluşturulamadı. Firestore kurallarını güncelledin mi?')}
  finally{$('btnNewCls').disabled=false}
};
$('clsList').onclick=e=>{const b=e.target.closest('button[data-delcls]');if(!b)return;
  confirmBtn(b,async()=>{try{await fb.deleteDoc(fb.doc(fb.db,'classes',b.dataset.delcls));toast('Sınıf silindi');await loadTeacher()}catch(x){toast('Sınıf silinemedi')}})};
$('btnTRefresh').onclick=loadTeacher;$('tClass').onchange=renderTeacher;
const tSel=()=>{const c=$('tClass').value;return tRows.filter(r=>c==='*'||(r.cls||'')===c)};
const ago=t=>{if(!t)return'-';const m=Math.round((Date.now()-t)/60000);return m<1?'şimdi':m<60?`${m} dk önce`:m<1440?`${Math.round(m/60)} sa önce`:`${Math.round(m/1440)} gün önce`};
function renderTeacher(){
  const rows=tSel().sort((a,b)=>(b.score|0)-(a.score|0));
  const R=rows.reduce((s,r)=>s+(r.right|0),0),W=rows.reduce((s,r)=>s+(r.wrong|0),0);
  const week=rows.filter(r=>(Number(r.t)||0)>Date.now()-7*864e5).length;
  $('tKpis').innerHTML=[[rows.length,'öğrenci'],[week,'son 7 günde oynayan'],[R,'doğru cevap'],[R+W?Math.round(100*R/(R+W))+'%':'-','başarı oranı']]
    .map(([v,l])=>`<div><strong>${v}</strong><span>${l}</span></div>`).join('');
  // konu bazında zorluk: yanlış oranı en yüksek konular
  const agg={};for(const r of rows)for(const [id,s] of Object.entries(r.stats||{})){const a=agg[id]||(agg[id]={r:0,w:0});a.r+=s.r|0;a.w+=s.w|0}
  const hard=Object.entries(agg).filter(([id,a])=>byId(id)&&a.r+a.w>=3).map(([id,a])=>({t:byId(id),p:Math.round(100*a.w/(a.r+a.w)),n:a.r+a.w})).sort((a,b)=>b.p-a.p).slice(0,5);
  $('tHard').innerHTML=hard.length?hard.map(h=>`<li><span>${h.t.sinif}. sınıf · ${esc(h.t.ad)} <small style="color:var(--muted)">(${h.n} cevap)</small></span><b>%${h.p}</b><span class="bar"><i style="width:${h.p}%"></i></span></li>`).join(''):'<li>Henüz yeterli veri yok.</li>';
  $('tTable').innerHTML='<thead><tr><th>Öğrenci</th><th>Sınıf</th><th>Puan</th><th>Doğru</th><th>Yanlış</th><th>Başarı</th><th>Bölüm</th><th>Son oyun</th><th></th></tr></thead><tbody>'+
    rows.map(r=>{const ok=r.right|0,bad=r.wrong|0;
      const det=Object.entries(r.stats||{}).filter(([id])=>byId(id)).map(([id,s])=>`<li>${byId(id).sinif}. ${esc(byId(id).ad)}: ${s.r|0} doğru, ${s.w|0} yanlış</li>`).join('');
      return `<tr><td><b>${esc(r.av||'★')} ${esc(r.nick||'Oyuncu')}</b>${det?`<details><summary>Konular</summary><ul>${det}</ul></details>`:''}</td><td>${esc(r.cls?clsName(r.cls):'-')}</td><td>${r.score|0}</td><td>${ok}</td><td>${bad}</td><td>${ok+bad?Math.round(100*ok/(ok+bad))+'%':'-'}</td><td>${Math.max(0,(r.level|0)-1)}</td><td>${ago(r.t)}</td><td><button class="soft" data-reset="${esc(r.id)}">Sıfırla</button></td></tr>`}).join('')+'</tbody>';
}
const RESET={score:0,right:0,wrong:0,streak:0,best:0,perfect:0,duelWins:0,level:1,prog:{},stats:{},seen:[]};
// İki adımlı onay: ilk tıklamada "Emin misin?" yazar
function confirmBtn(b,run){if(b.dataset.sure){run();return}b.dataset.sure='1';const old=b.textContent;b.textContent='Emin misin? Tekrar bas';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=old}},4000)}
$('tTable').onclick=e=>{const b=e.target.closest('button[data-reset]');if(!b)return;
  confirmBtn(b,async()=>{b.disabled=true;try{await fb.updateDoc(fb.doc(fb.db,'players',b.dataset.reset),{...RESET,adminAt:Date.now(),t:Date.now()});toast('Öğrencinin puanı sıfırlandı');await loadTeacher()}catch(x){toast('Sıfırlanamadı: Firestore kurallarında öğretmen kimliğin var mı?');b.disabled=false}})};
$('btnResetClass').onclick=e=>confirmBtn(e.currentTarget,async()=>{
  const rows=tSel();let n=0;
  for(const r of rows){try{await fb.updateDoc(fb.doc(fb.db,'players',r.id),{...RESET,adminAt:Date.now(),t:Date.now()});n++}catch(x){}}
  toast(`${n} öğrencinin puanı sıfırlandı`);await loadTeacher();
});

// Kendi kaydını canlı izle: öğretmen/admin puanı sıfırlar, rolü değiştirir ya da engellerse hemen uygulanır
let meUnsub=null;
function watchMe(){
  if(meUnsub){meUnsub();meUnsub=null}
  if(!fb||!uid)return;
  const my=uid;
  meUnsub=fb.onSnapshot(fb.doc(fb.db,'players',my),async d=>{
    if(uid!==my||!d.exists())return;const x=d.data();
    if(x.banned&&!isAdmin()){me=blank();local.set(me);$('ovBan').hidden=false;await fb.signOut(fb.auth);return}
    if((Number(x.adminAt)||0)>(Number(me.adminAt)||0)){me=fix(x);local.set(me);renderStats();if(!$('pickView').hidden)renderPick();toast('Hesabın öğretmen ya da yönetici tarafından güncellendi')}
  },()=>{});
}

/* ---------- admin paneli ---------- */
let aRows=[],aCls=[],aHwN=0;
async function openAdmin(){
  leaveDuel();
  if(!isAdmin()){
    if(uid){toast('Admin paneli için "admin" kullanıcı adıyla giriş yapmalısın');return}
    openAcc(false);$('uname').value='admin';$('pass').focus();return;
  }
  view('adminView');await loadAdmin();
}
$('btnAdmin').onclick=openAdmin;$('btnAdminLink').onclick=openAdmin;
async function loadAdmin(){
  $('aTable').innerHTML='<tr><td>Yükleniyor…</td></tr>';
  try{
    const [p,c,h]=await Promise.all([fb.getDocs(fb.query(fb.collection(fb.db,'players'),fb.limit(5000))),fb.getDocs(fb.query(fb.collection(fb.db,'classes'),fb.limit(1000))),fb.getDocs(fb.query(fb.collection(fb.db,'homework'),fb.limit(2000)))]);
    aRows=p.docs.map(d=>({id:d.id,...d.data()}));aCls=c.docs.map(d=>({id:d.id,...d.data()}));aHwN=h.docs.length;
  }catch(e){$('aTable').innerHTML='<tr><td>Veriler okunamadı. Firestore kurallarını güncelledin mi? (KURULUM.md)</td></tr>';return}
  renderAdmin();
}
$('btnARefresh').onclick=loadAdmin;$('aSearch').oninput=()=>renderAdmin();$('aFilter').onchange=()=>renderAdmin();
function renderAdmin(){
  const nick=id=>(aRows.find(r=>r.id===id)||{}).nick||'?';
  const T=aRows.filter(r=>r.role==='ogretmen').length,B=aRows.filter(r=>r.banned).length;
  $('aKpis').innerHTML=[[aRows.length,'kullanıcı'],[aRows.length-T,'öğrenci'],[T,'öğretmen'],[B,'engelli'],[aCls.length,'sınıf'],[aHwN,'ödev']].map(([v,l])=>`<div><strong>${v}</strong><span>${l}</span></div>`).join('');
  const q=trNorm($('aSearch').value),f=$('aFilter').value;
  const rows=aRows.filter(r=>(f==='*'||(f==='ban'?r.banned:(r.role||'ogrenci')===f))&&(!q||trNorm(r.nick).includes(q)||trNorm(r.cls).includes(q)||trNorm(r.clsName).includes(q)))
    .sort((a,b)=>(Number(b.t)||0)-(Number(a.t)||0)).slice(0,300);
  $('aTable').innerHTML='<thead><tr><th>Kullanıcı</th><th>Rol</th><th>Sınıf</th><th>Puan</th><th>Son giriş</th><th>İşlemler</th></tr></thead><tbody>'+
    (rows.length?rows.map(r=>{const t=r.role==='ogretmen',me2=r.id===uid;
      return `<tr><td><b>${esc(r.av||'★')} ${esc(r.nick||'Oyuncu')}</b>${r.banned?' <span class="tag ban">Engelli</span>':''}</td><td>${t?'<span class="tag tch">Öğretmen</span>':'Öğrenci'}</td><td>${esc(r.clsName||r.cls||'-')}</td><td>${r.score|0}</td><td>${ago(r.t)}</td>
      <td><div class="acts">${me2?'<small>Bu sensin</small>':`<button class="${r.banned?'soft':'danger'}" data-a="ban" data-id="${esc(r.id)}">${r.banned?'Engeli kaldır':'Engelle'}</button>
      <button class="soft" data-a="role" data-id="${esc(r.id)}">${t?'Öğrenci yap':'Öğretmen yap'}</button>
      <button class="soft" data-a="reset" data-id="${esc(r.id)}">Puanı sıfırla</button>
      <button class="soft" data-a="del" data-id="${esc(r.id)}">Sil</button>`}</div></td></tr>`}).join(''):'<tr><td>Kimse bulunamadı.</td></tr>')+'</tbody>';
  $('aClasses').innerHTML='<thead><tr><th>Sınıf</th><th>Kod</th><th>Öğretmen</th><th>Öğrenci</th><th></th></tr></thead><tbody>'+
    (aCls.length?aCls.sort((a,b)=>String(a.name).localeCompare(String(b.name),'tr')).map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.id)}</td><td>${esc(nick(c.owner))}</td><td>${aRows.filter(r=>r.cls===c.id).length}</td><td><button class="soft" data-a="delcls" data-id="${esc(c.id)}">Sınıfı sil</button></td></tr>`).join(''):'<tr><td>Henüz sınıf yok.</td></tr>')+'</tbody>';
}
async function adminDo(a,id){
  const ref=fb.doc(fb.db,'players',id),r=aRows.find(x=>x.id===id)||{};
  if(a==='ban'){await fb.updateDoc(ref,{banned:!r.banned,adminAt:Date.now(),t:Number(r.t)||Date.now()});toast(r.banned?'Engel kaldırıldı':'Kullanıcı engellendi')}
  if(a==='role'){await fb.updateDoc(ref,{role:r.role==='ogretmen'?'ogrenci':'ogretmen',adminAt:Date.now()});toast('Rol değiştirildi')}
  if(a==='reset'){await fb.updateDoc(ref,{...RESET,adminAt:Date.now(),t:Date.now()});toast('Puan sıfırlandı')}
  if(a==='del'){await fb.deleteDoc(ref);toast('Kullanıcı kaydı silindi')}
  if(a==='delcls'){await fb.deleteDoc(fb.doc(fb.db,'classes',id));toast('Sınıf silindi')}
  await loadAdmin();
}
const aClick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;
  const go=()=>{b.disabled=true;adminDo(b.dataset.a,b.dataset.id).catch(()=>{toast('İşlem yapılamadı. Firestore kurallarını güncelledin mi?');b.disabled=false})};
  if(b.dataset.a==='ban'||b.dataset.a==='role')go();else confirmBtn(b,go)};
$('aTable').onclick=aClick;$('aClasses').onclick=aClick;

/* ---------- uygulama olarak yükleme (PWA) ---------- */
let instEvt=null;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e;$('btnInstall').hidden=false});
addEventListener('appinstalled',()=>{instEvt=null;$('btnInstall').hidden=true;toast('Uygulama yüklendi!')});
async function install(){
  if(instEvt){instEvt.prompt();try{await instEvt.userChoice}catch(e){}instEvt=null;$('btnInstall').hidden=true;return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches;
  $('instText').textContent=standalone?'Oyun zaten uygulama olarak açık.'
    :ios?'iPhone / iPad: Safari’de alttaki Paylaş düğmesine bas, sonra “Ana Ekrana Ekle”yi seç.'
    :'Chrome ya da Edge: adres çubuğunun sağındaki “Yükle” simgesine ya da menüdeki “Uygulamayı yükle / Ana ekrana ekle” seçeneğine bas. Bilgisayarda masaüstü programı, telefonda uygulama olarak açılır.';
  $('ovInstall').hidden=false;
}
$('btnInstall').onclick=install;$('btnInstallLink').onclick=install;$('instOk').onclick=()=>{$('ovInstall').hidden=true};

/* ---------- başlangıç ---------- */
(async()=>{
  me=fix(local.get());renderSound();renderStats();showPick();
  if(!FB){lbRows=[];renderLb();$('lbNote').textContent='Liderlik tablosu için öğretmenin Firebase ayarlarını config.js dosyasına eklemeli.';return}
  try{
    const V='10.14.1',B=`https://www.gstatic.com/firebasejs/${V}/`;
    const [app,auth,fs]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
    const a=app.initializeApp(FB);
    fb={auth:auth.getAuth(a),db:fs.getFirestore(a),...auth,...fs};
  }catch(e){lbRows=[];renderLb();$('lbNote').textContent='Liderlik tablosu yüklenemedi. İnternet bağlantını kontrol et.';return}
  fb.getRedirectResult(fb.auth).catch(x=>{openAcc(false);$('accErr').textContent=authErr(x&&x.code||'')});
  watchLb();
  fb.onAuthStateChanged(fb.auth,async u=>{
    uid=u?u.uid:null;myEmail=u&&u.email||'';myProv=u?(u.providerData||[]).map(p=>p.providerId):[];
    if(!u){if(meUnsub){meUnsub();meUnsub=null}me=blank();local.set(me);if(lbKind==='cls')setLb('all');renderStats();showPick();openAcc(false);return}
    if(busy){renderStats();return} // hesap açılıyor; profil kaydı oradan yapılıyor
    try{
      const d=await fb.getDoc(fb.doc(fb.db,'players',u.uid));
      if(d.exists()&&d.data().banned&&!isAdmin()){me=blank();local.set(me);$('ovProf').hidden=true;$('ovAcc').hidden=true;$('ovBan').hidden=false;await fb.signOut(fb.auth);return}
      if(d.exists()){me=fix(d.data());local.set(me)}
      else{$('ovAcc').hidden=true;me={...me,nick:''};openProfile(true);$('pnick').value=(u.displayName||'').split(' ')[0].slice(0,18)}
    }catch(e){}
    watchMe();renderStats();watchLb();loadHw();if(!$('teacherView').hidden)openTeacher();else if($('gameView').hidden)renderPick();
  });
})();
