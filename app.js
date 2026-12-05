(()=>{'use strict';
if(!window.HTMLDialogElement||typeof HTMLDialogElement.prototype.showModal!=='function'){document.querySelectorAll('dialog').forEach(d=>{d.showModal=()=>{d.setAttribute('open','');d.classList.add('modal-fallback');document.body.classList.add('modal-fallback-open')};d.close=()=>{d.removeAttribute('open');const e=document.createEvent('Event');e.initEvent('close',false,false);d.dispatchEvent(e);if(!document.querySelector('dialog.modal-fallback[open]'))document.body.classList.remove('modal-fallback-open')}});document.addEventListener('click',e=>{if(e.target===document.body&&document.body.classList.contains('modal-fallback-open')){const d=document.querySelector('dialog.modal-fallback[open]');if(d)d.close()}},true)}
const CFG=Object.assign({dbUrl:'',projectId:'',apiKey:'',adminEmail:'admin@vip.local'},window.CONFIG||{});
const NOCFG=!(CFG.dbUrl||CFG.projectId)||!CFG.apiKey,DEMO=NOCFG&&CFG.demo===true;let DB=String(CFG.dbUrl||'').replace(/\/+$/,'');
const $=s=>document.querySelector(s),on=(s,t,...a)=>{const e=document.querySelector(s);if(e)e.addEventListener(t,...a)},dialogOpen=id=>$(id).hasAttribute('open'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),cssEsc=s=>window.CSS&&CSS.escape?CSS.escape(String(s)):String(s).replace(/[^a-zA-Z0-9_-]/g,'\\$&');
const VER='9.9.30';
if(!window.__vipHeal)window.__vipHeal=why=>{try{const n=Date.now(),l=+localStorage.getItem('vip3-heal')||0;if(why!=='manual'&&n-l<6e5)return;localStorage.setItem('vip3-heal',String(n))}catch{}
fetch('manifest.webmanifest?vh='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;const P=[];try{if(navigator.serviceWorker)P.push(navigator.serviceWorker.getRegistrations().then(rs=>Promise.all(rs.map(x=>x.unregister()))))}catch{}try{if(window.caches)P.push(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))))}catch{}return Promise.all(P.map(p=>p.catch(()=>{})))}).then(()=>Promise.all(['./','app.js','styles.css','config.js'].map(f=>fetch(f,{cache:'reload'}).catch(()=>{})))).then(()=>location.reload(),()=>{if(why==='manual')location.reload()})};
try{const mv=document.querySelector('meta[name=vip-ver]'),cv=getComputedStyle(document.documentElement).getPropertyValue('--vip-ver').replace(/["'\s]/g,'');if((!mv||mv.content!==VER||cv!==VER)&&window.__vipHeal)window.__vipHeal('ver')}catch{}
// 9.9.17: никакого «открытого» демо на живом сайте. Нет настроек облака (config.js не загрузился или в кэше телефона старая пустая копия) → закрытый экран «Не удалось загрузить настройки», приложение и данные не запускаются; сама пытается починиться (чистит кэш и перезагружает)
if(NOCFG&&!DEMO){const R=()=>{document.documentElement.classList.add('locked');const f=document.getElementById('gf');if(f)f.hidden=true;const sb=document.querySelector('.gsub');if(sb)sb.textContent='Не удалось загрузить настройки';const ft=document.querySelector('.gfoot');
if(ft){ft.textContent='🔒 Данные закрыты. Нажмите «Обновить». Если не помогает — обратитесь к шефу.';const b=document.createElement('button');b.type='button';b.className='gbtn';b.textContent='↻ Обновить';b.addEventListener('click',()=>{try{window.__vipHeal('manual')}catch(e){location.reload()}});ft.parentNode.insertBefore(b,ft)}const v=document.getElementById('gv');if(v)v.textContent='Версия '+VER};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',R);else R();try{window.__vipHeal&&window.__vipHeal('cfg')}catch(e){}window.__vipBoot=1;return}
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
// 9.9.4: ВХОД ДЛЯ ВСЕХ. При первом запуске этой версии каждый телефон выходит из аккаунта и просит имя и пароль (прежние «открытые» сессии больше не действуют)
const GATE_V='2';
if(!DEMO&&LS.get('vip3-gate','')!==GATE_V){['vip3-rt','vip3-it','vip3-was','vip3-idk','vip3-aep','vip3-age'].forEach(k=>LS.set(k,''));LS.set('vip3-role','adm');LS.set('vip3-cache',{});{const lo=LS.get('vip3-local',{});if(lo&&typeof lo==='object'){lo.me=null;if(lo.draft&&typeof lo.draft==='object')lo.draft.cook=null;lo.hold=[];LS.set('vip3-local',lo)}}LS.set('vip3-gate',GATE_V)}
// 9.7: адрес базы известен сразу (сохранённый или стандартный) — запуск не ждёт сеть; проверка идёт в фоне и только по ответу самой Firebase
const DBRX=/^https:\/\/[a-z0-9-]+\.(firebaseio\.com|firebasedatabase\.app)$/,dbCanon=()=>`https://${CFG.projectId}-default-rtdb.firebaseio.com`;
let DBV=0,lastDet=0,netErr=0;
if(!DEMO){if(DB)DBV=1;else{const s0=LS.get('vip3-db','');DB=DBRX.test(String(s0))?s0:dbCanon();const m=LS.get('vip3-dbv',null);DBV=m&&m.u===DB&&Date.now()-m.t<6048e5?1:0}try{const l=document.createElement('link');l.rel='preconnect';l.href=DB;l.crossOrigin='anonymous';document.head.appendChild(l)}catch{}}
const BASE=[['meat','Мясо и птица','🥩'],['deli','Колбасы и деликатесы','🥓'],['seafood','Рыба и морепродукты','🐟'],['cheese','Сыры','🧀'],['dairy','Молочные продукты и мороженое','🥛'],['vegetables','Овощи и грибы','🥬'],['herbs','Зелень и травы','🌿'],['fruit','Фрукты','🍎'],['bakery','Хлеб','🍞'],['fry','Фритюр и полуфабрикаты','🍟'],['pasta','Макароны, крупы и рис','🍝'],['flour','Мука, выпечка и сладкое','🧁'],['nuts','Орехи и семена','🥜'],['sauces','Соусы и заправки','🥫'],['spices','Специи и приправы','🧂'],['oils','Масла','🛢️'],['preserves','Консервация и соленья','🥒']];
// ---------- тема оформления: Авто / Светлая / Тёмная (для всех телефонов) ----------
const THEMES={auto:['📱','Авто'],light:['☀️','Светлая'],dark:['🌙','Тёмная']};let TH=LS.get('vip3-theme','auto');if(!THEMES[TH])TH='auto';
const sysDark=()=>{try{return matchMedia('(prefers-color-scheme: dark)').matches}catch{return false}},isDark=()=>TH==='dark'||(TH==='auto'&&sysDark());
const applyTheme=()=>{const r=document.documentElement;if(TH==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',TH);
const so=document.querySelector('.logo source');if(so){so.srcset='logo.png';so.media=TH==='auto'?'(prefers-color-scheme: dark)':TH==='dark'?'all':'not all'}
const ms=document.querySelectorAll('meta[name=theme-color]');if(ms.length>1){ms[0].media=TH==='auto'?'(prefers-color-scheme: light)':TH==='light'?'all':'not all';ms[1].media=TH==='auto'?'(prefers-color-scheme: dark)':TH==='dark'?'all':'not all'}
document.querySelectorAll('.thopt').forEach(b=>{const on=b.dataset.id===TH;b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false')});
const bt=$('#thbtn');if(bt){bt.textContent=isDark()?'🌙':'☀️';bt.title='Тема: '+THEMES[TH][1]}};
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(TH==='auto')applyTheme()})}catch{}
applyTheme();
const UNITS=['кг','г','л','мл','шт','уп','кор','пак','бан','бут','пуч'];
const CAT={
meat:'Грудка утиная|кг;Ростбиф|кг;Буженина|кг;Крылья куриные|кг;Бедро куриное|кг;Грудка куриная|кг;Корейка свиная на кости|кг',
deli:'Колбасы копчёные без названия|кг;Сало|кг;Колбаски пепперони|кг;Вяленые куриные ломтики «Пепперони»|уп;Вяленые куриные ломтики «Хамон»|уп;Вяленые куриные ломтики «Утка по-пекински»|уп;Ветчина|кг;Бекон|кг',
seafood:'Креветка северная|кг;Анчоусы|кг;Сельдь слабосолёная|кг;Минтай|кг;Мидии|кг;Лосось|кг;Кальмар|кг',
cheese:'Брынза|кг;Фетакса|кг;Сыр чеддер|кг;Сыр пармезан|кг;Сыр дор блю|кг;Сыр моцарелла|кг;Сыр косичка копчёный|кг;Сыр чечил|кг;Сыр творожный «Креметте»|кг',
dairy:'Масло сливочное|кг;Сливки|л;Мороженое шоколадное|уп;Мороженое ванильное|уп',
vegetables:'Шампиньоны|кг;Салат айсберг|шт;Лук репчатый|кг;Чеснок свежий|кг;Томаты черри|кг;Перец болгарский|кг;Огурцы свежие|кг;Томаты розовые|кг;Баклажаны|кг;Цукини|кг;Картофель свежий|кг;Шпинат|кг;Фасоль стручковая|кг;Спаржа|кг;Перец чили|кг',
herbs:'Розмарин|пуч;Мята|пуч;Тимьян|пуч;Укроп|пуч;Петрушка|пуч',
fruit:'Апельсины|кг;Яблоки|кг;Виноград|кг;Груши|кг;Ананас|шт;Киви|кг;Лайм|кг;Лимоны|кг',
bakery:'Хлебные палочки солёные|уп;Хлеб ржаной (чёрный)|шт;Хлеб пшеничный: багет|шт;Хлеб пшеничный: чиабатта|шт;Хлеб для сэндвичей HARRY’S|уп',
fry:'Луковые кольца|кг;Картофель фри|кг;Картофель по-деревенски|кг;Сырные шарики П/Ф|кг',
pasta:'Спагетти|уп;Ньокки картофельные|кг;Рис длиннозёрный в пакетиках|уп;Крупа манная|кг',
flour:'Мука пшеничная для пиццы|кг;Мука ржаная обдирная хлебопекарная|кг;Крахмал картофельный|кг;Дрожжи|уп;Разрыхлитель|уп;Какао-порошок|уп;Сахар|кг;Мёд|кг;Кокосовая стружка|кг;Топинг шоколадный|бут;Топинг карамельный|бут;Топинг клубничный|бут',
nuts:'Миндаль|кг;Фисташки|кг;Семена подсолнечника|кг;Семена кунжута|кг;Семена тыквы|кг',
sauces:'Соус сладкий чили|бут;Соус устричный|бут;Соус ореховый|бут;Соус рыбный|бут;Соус вустерский|бут;Соус бальзамический|бут;Соус бальзамический с трюфелем|бут;Соус барбекю|бут;Соус терияки|бут;Соус сырный|бут;Соус кетчуп|бут;Соус томатный для пиццы|бан;Соус гранатовый|бут;Паста Том Ям|бан;Горчица французская|бан;Горчица русская|бан;Хрен|бан;Уксус столовый 9%|бут',
spices:'Перец чёрный|уп;Чеснок сублимированный сухой|уп;Соль нитритная|уп;Соль экстра|уп;Корица|уп;Приправа универсальная|уп;Сухой бульон со вкусом бекона|уп;Сухой бульон со вкусом рыбы|уп;Сухой бульон со вкусом курицы|уп;Приправа карри|уп;Прованские травы|уп;Паприка|уп;Глутамат натрия|уп;Приправа «Красный чили»|уп',
oils:'Масло кунжутное|бут;Масло оливковое|бут;Масло подсолнечное|бут',
preserves:'Каперсы|бан;Перец халапеньо|бан;Оливки|бан;Маслины|бан;Корнишоны|бан;Томаты черри маринованные|бан;Капуста квашеная|кг'};

const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
let BDAY_H=(v=>Number.isInteger(v)&&v>=0&&v<=8?v:6)(LS.get('vip3-ds',6));
const dAdd=(n,b)=>{const d=b?new Date(b+'T12:00'):new Date(Date.now()-BDAY_H*36e5);d.setDate(d.getDate()+n);return iso(d)};
const RXD=/^\d{4}-\d{2}-\d{2}$/,dDiff=(a,b)=>Math.round((Date.parse(a+'T12:00')-Date.parse(b+'T12:00'))/864e5);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const blank=cook=>({cook:cook||null,date:dAdd(1),man:false,note:'',items:{},editId:null});
// выбранный день подготовки хранится вместе с «сегодня» на момент выбора: в новый день приложение всегда открывается на сегодняшнем дне, а не на вчерашнем
const initPd=()=>{const t=dAdd(0),v=LS.get('vip3-prep-date','');if(typeof v==='string')return RXD.test(v)&&v>=t&&v<=dAdd(1)?v:t;return v&&RXD.test(v.d)&&v.t===t?v.d:t};
const L=Object.assign({draft:blank(),me:null,lu:{},out:[],mt:[],hold:[]},LS.get('vip3-local',{}));
if(!L.mt)L.mt=[];if(!Array.isArray(L.hold))L.hold=[];
if(!L.draft||!L.draft.items)L.draft=blank();
let DV=0,DATA=LS.get('vip3-cache',{}),PC=null,PCC=null,cat='all',qs='',edit=0,pd=initPd(),tab='order',qg='main',want='',sm=iso(new Date()).slice(0,7),sf=L.sf||(L.me?L.me.id:'all'),se=0,wd=dAdd(0),wcat='all',wq='',woDraft=null;const ssel=new Set();
let liveSoon=()=>{},wkPk=0,wkPoke=()=>{let w='';try{w=LS.get('vip3-pw','')}catch(e){}if(!w||!navigator.onLine||Date.now()-wkPk<1200)return;wkPk=Date.now();try{fetch(w+'/poke',{method:'POST',mode:'no-cors',keepalive:true,cache:'no-store'}).catch(()=>{})}catch(e){}};let obsDraftHook=null;const saveL=()=>{LS.set('vip3-local',L);liveSoon();if(obsDraftHook)obsDraftHook()};
const base=[];BASE.forEach(([id])=>CAT[id].split(';').forEach(e=>{const[n,u]=e.split('|');base.push({id:'b:'+id+':'+n,n,c:id,u})}));
const ek=s=>String(s).replace(/[.#$\[\]\/]/g,'_');
let ac,cp,mg;
// 9.9.6: звук больше не «умирает» после первого раза. iOS переводит AudioContext в suspended/interrupted
// (экран заблокирован, звонок, фон) — раньше его возобновляли только при создании. Теперь: на КАЖДОЕ касание
// контекст пробуждается; звук, вызванный не жестом (SSE/таймер), играет только если контекст уже работает;
// закрытый контекст пересоздаётся; «устаревшие» звуки после долгой паузы не проигрываются пачкой.
const mkAc=()=>{const AC=window.AudioContext||window.webkitAudioContext;ac=new AC();cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.knee.value=24;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.22;mg=ac.createGain();mg.gain.value=1.9;cp.connect(mg);mg.connect(ac.destination);try{ac.onstatechange=()=>{}}catch(e){}return ac};
const actx=()=>{if(ac&&ac.state==='closed')ac=null;return ac||mkAc()};
const audWake=()=>{try{const c=actx();if(c.state!=='running'){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}if(!audWake.u&&c.state==='running'){audWake.u=1;const b=c.createBuffer(1,1,22050),sr=c.createBufferSource();sr.buffer=b;sr.connect(c.destination);sr.start(0)}}catch(e){}};
try{['pointerdown','touchstart','touchend','click','keydown'].forEach(ev=>addEventListener(ev,audWake,{capture:true,passive:true}));document.addEventListener('visibilitychange',()=>{if(document.hidden){audWake.u=0}else audWake()});addEventListener('pageshow',()=>{audWake.u=0;audWake()})}catch(e){}
const voice=(f,t0,d,o)=>{const g=ac.createGain(),parts=o.p||[[1,1]],S=parts.reduce((a,b)=>a+b[1],0);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(o.v,t0+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,t0+d);g.connect(cp);
parts.forEach(([r,a])=>{const os=ac.createOscillator(),pg=ac.createGain();os.type=o.t||'sine';if(o.s){os.frequency.setValueAtTime(f*r*o.s,t0);os.frequency.exponentialRampToValueAtTime(f*r,t0+(o.sd||.05))}else os.frequency.setValueAtTime(f*r,t0);pg.gain.value=a/S;os.connect(pg);pg.connect(g);os.start(t0);os.stop(t0+d+.03)})};
const play=seq=>{try{const c=actx(),ts=Date.now(),go=()=>{try{const t=c.currentTime+.004;seq.forEach(([f,at,d,o])=>voice(f,t+at,d,o))}catch(e){}};
if(c.state==='running'){go();return}const p=c.resume();if(p&&p.then)p.then(()=>{if(c.state==='running'&&Date.now()-ts<1500)go()},()=>{})}catch(e){}};
const BELL=[[1,1],[2,.42],[3.01,.2],[4.17,.09]];
const snd={tap:()=>play([[1750,0,.08,{v:.5,p:[[1,1],[2.1,.2]],a:.002}]]),add:()=>play([[932,0,.16,{v:.7,p:BELL,a:.004}],[1397,.075,.24,{v:.7,p:BELL,a:.004}]]),ok:()=>play([[784,0,.26,{v:.8,p:BELL}],[1175,.12,.3,{v:.8,p:BELL}],[1568,.26,.6,{v:.78,p:BELL}]]),warn:()=>play([[360,0,.17,{v:.85,t:'triangle',s:1.14,sd:.06,a:.008}],[262,.18,.3,{v:.85,t:'triangle',s:1.12,sd:.07,a:.008}]]),ask:()=>play([[740,0,.2,{v:.72,p:BELL}],[932,.15,.34,{v:.72,p:BELL}]]),notif:()=>play([[988,0,.12,{v:.75,p:BELL}],[1319,.11,.14,{v:.75,p:BELL}],[1760,.22,.5,{v:.72,p:BELL}]]),alarm:()=>play([[880,0,.16,{v:.95,p:BELL}],[1175,.2,.16,{v:.95,p:BELL}],[880,.4,.16,{v:.95,p:BELL}],[1175,.6,.16,{v:.95,p:BELL}],[880,.8,.16,{v:.95,p:BELL}],[1175,1,.5,{v:.95,p:BELL}]]),fin:()=>play([[523,0,.2,{v:.8,p:BELL}],[659,.1,.2,{v:.8,p:BELL}],[784,.2,.2,{v:.8,p:BELL}],[1047,.3,.3,{v:.8,p:BELL}],[1319,.45,.8,{v:.78,p:BELL}]])};
const vib=n=>navigator.vibrate&&navigator.vibrate(n);
let tt;const toast=m=>{const e=$('#tg');e.textContent=m;e.className='tg on';clearTimeout(tt);tt=setTimeout(()=>e.className='tg',2400)};
const FN={t:0,busy:0,q:[],mv:undefined,p:null};// 9.9.23: уведомление повару о штрафе (см. fnNotify/fnCheck)

const fq=q=>{const v=parseFloat(String(q).replace(',','.'));return isFinite(v)&&v>0?Math.round(v*100)/100:0};
const fmtQ=q=>String(q).replace('.',',');
const COL=(()=>{try{return new Intl.Collator('ru')}catch(e){return{compare:(x,y)=>x<y?-1:x>y?1:0}}})();
const WDS=['вс','пн','вт','ср','чт','пт','сб'],DAYC=new Map();
const day=s=>{let r=DAYC.get(s);if(r!==undefined)return r;const[y,m,d]=String(s).split('-').map(Number);if(!(y>0&&m>0&&d>0))return String(s||'');r=WDS[new Date(y,m-1,d,12).getDay()]+', '+String(d).padStart(2,'0')+'.'+String(m).padStart(2,'0');if(DAYC.size>400)DAYC.clear();DAYC.set(s,r);return r};
const tm=ts=>{const d=new Date(ts);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
// ---------- русский выбор даты: системное поле даты показывает язык телефона (English), поэтому свой календарь ----------
const MONR=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],MONG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],WDR=['пн','вт','ср','чт','пт','сб','вс'];
const wdIdx=(y,m,d)=>(new Date(y,m-1,d,12).getDay()+6)%7;
const fmtLong=s=>{if(!RXD.test(s||''))return'';const[y,m,d]=s.split('-').map(Number);return `${WDR[wdIdx(y,m,d)]}, ${d} ${MONG[m-1]} ${y}`};
const dpBtn=(id,v,title,empty)=>`<button type="button" class="dp" id="${id}" data-dp${title?` data-title="${esc(title)}"`:''}${empty?` data-empty="${esc(empty)}"`:''} value="${esc(v||'')}" aria-haspopup="dialog">${esc(fmtLong(v)||empty||'Выберите дату')}</button>`;
const setDp=(el,v)=>{if(!el)return;el.value=v||'';el.textContent=fmtLong(v)||(el.dataset&&el.dataset.empty)||'Выберите дату'};
let dpk=null;
const rDpk=()=>{const y=dpk.y,m=dpk.m,first=wdIdx(y,m,1),dim=new Date(y,m,0).getDate(),t0=dAdd(0),pm=m===1?[y-1,12]:[y,m-1],pdim=new Date(pm[0],pm[1],0).getDate(),z=n=>String(n).padStart(2,'0');let h='';
for(let i=0;i<42;i++){let yy=y,mo=m,dd=i-first+1,out=0;if(dd<1){yy=pm[0];mo=pm[1];dd=pdim+dd;out=1}else if(dd>dim){if(m===12){yy=y+1;mo=1}else mo=m+1;dd=dd-dim;out=1}
const s=`${yy}-${z(mo)}-${z(dd)}`;h+=`<button type="button" class="dpd${out?' out':''}${s===dpk.sel?' sel':''}${s===t0?' now':''}${i%7>4?' we':''}" data-a="dppick" data-id="${s}" aria-label="${esc(fmtLong(s))}"${s===dpk.sel?' aria-pressed="true"':''}>${dd}</button>`}
$('#dpt').textContent=MONR[m-1]+' '+y;$('#dpg').innerHTML=h};
const openDp=el=>{const v=RXD.test(el.value||'')?el.value:'',b=v||dAdd(0),a=b.split('-').map(Number);dpk={el,y:a[0],m:a[1],sel:v};$('#dph').textContent=el.dataset.title||'Выберите дату';rDpk();snd.tap();$('#dpk').showModal()};
// ---------- облако ----------
function put(path,val,merge){DV++;JF=null;const k=path.split('/').filter(Boolean);
if(!k.length){if(merge){DATA=DATA||{};for(const[a,b]of Object.entries(val||{}))b===null?delete DATA[a]:DATA[a]=b}else DATA=val||{};return}
let o=DATA;for(let i=0;i<k.length-1;i++){if(!o[k[i]]||typeof o[k[i]]!=='object')o[k[i]]={};o=o[k[i]]}
const l=k[k.length-1];
if(merge){const t=o[l]&&typeof o[l]==='object'?o[l]:(o[l]={});for(const[a,b]of Object.entries(val||{}))b===null?delete t[a]:t[a]=b}
else if(val===null||val===undefined)delete o[l];else o[l]=val}
const D={},LIVE={msg:null};let raf=0,ct;
const dirty=k=>{D[k]=1;if(k==='catalog')PC=null;if(k==='prepCats')PCC=null;if(!raf)raf=requestAnimationFrame(render)};
const DEV=LS.get('vip3-dev','')||(()=>{const v=uid();LS.set('vip3-dev',v);return v})();
// ---- 9.4: счётчик трафика (оценка по размеру ответов, до сжатия)
const txDay=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
let TX=(()=>{const v=LS.get('vip3-tx',null);return v&&typeof v==='object'&&v.d===txDay()?v:{d:txDay(),b:0,n:0}})(),txT=0;
const txAdd=n=>{try{if(TX.d!==txDay())TX={d:txDay(),b:0,n:0};TX.b+=n|0;TX.n++;if(!txT)txT=setTimeout(()=>{txT=0;LS.set('vip3-tx',TX)},15000)}catch{}};
const txFmt=()=>{const b=TX.d===txDay()?TX.b:0;return b>=1048576?(b/1048576).toFixed(1)+' МБ':Math.max(0,Math.round(b/1024))+' КБ'};
// ---- 9.4: журнал ошибок этого телефона → errlog/<DEV> (редко, не через meta)
const ERRK='vip3-errs';let ERRS=(()=>{const v=LS.get(ERRK,[]);return Array.isArray(v)?v.filter(x=>x&&x.t>Date.now()-12096e5).slice(-30):[]})(),errTm=0,errBroken=0,errLast=0;
const errClean=x=>String(x==null?'':x).replace(/([?&]auth=)[^&\s"')]+/gi,'$1…').replace(/\beyJ[\w-]{10,}\.[\w-]+\.[\w-]+/g,'jwt…').replace(/\s+/g,' ').slice(0,300);
const errAdd=(m,src)=>{m=errClean(m);if(!m||/ResizeObserver|^Script error\.?$|Failed to fetch|Load failed|NetworkError|AbortError|aborted|service worker registration/i.test(m))return;
let k='',w='cook';try{k=String(tab)}catch{}try{w=isAdmin()?'chief':'cook'}catch{}
const now=Date.now(),sg=m+'|'+(src||''),p=ERRS.find(x=>x.g===sg&&now-x.t<6e4);
if(p){p.n=(p.n||1)+1;p.t=now}else{ERRS.push({t:now,m,s:errClean(src).slice(0,120),v:VER,k,g:sg,n:1,w});if(ERRS.length>30)ERRS.shift()}
LS.set(ERRK,ERRS);errSoon()};
const errSend=async()=>{errTm=0;if(errBroken||DEMO||!DB||!ERRS.length)return;if(!navigator.onLine||Date.now()-errLast<3e5){errTm=setTimeout(errSend,6e4);return}
const o={};ERRS.forEach((x,i)=>{o[x.t.toString(36)+i]={t:x.t,m:x.m,s:x.s||'',v:x.v,k:x.k||'',n:x.n||1,w:x.w||''}});
try{await api('PUT','errlog/'+DEV,o);errLast=Date.now();LS.set('vip3-errsent',errLast)}catch(e){if(e&&[400,401,403,404].includes(e.status))errBroken=1;else errTm=setTimeout(errSend,12e4)}};
const errSoon=()=>{if(!errTm&&!errBroken)errTm=setTimeout(errSend,20000)};
addEventListener('error',e=>{try{errAdd(e.message||(e.error&&e.error.message),String(e.filename||'').split('/').pop()+':'+(e.lineno||0)+':'+(e.colno||0))}catch{}});
addEventListener('unhandledrejection',e=>{try{const r=e.reason;errAdd(r&&r.message?r.message:r,'promise')}catch{}});

const ST={open:{},seen:{},err:'',lastErr:'',poll:0,okAt:0,wk:Date.now()};
const okMark=()=>{ST.okAt=ST.poll=Date.now();netErr=0};
const setSt=()=>{const s=$('#saved');if(DEMO){s.textContent='◌';s.title='Демо-режим';s.classList.remove('on','err','pend');return}
const n=L.out.length,h=(L.hold||[]).length,o=Object.values(ST.open).some(Boolean)||Date.now()-(ST.okAt||0)<20000,wk=!o&&Date.now()-(ST.wk||0)<8000;
s.textContent=!DB?'…':n?'↻'+n:h?'🔒'+h:ST.err?'⚠':o?'●':wk?'…':'○';s.title=!DB?'Подключение…':n?'Отправка: '+n:h?'Ждут входа руководителя: '+h:ST.err?'Ошибка — нажмите для диагностики':o?'Онлайн':wk?'Подключение…':'Нет связи';s.classList.toggle('on',!!(o&&!n&&!h&&!ST.err));s.classList.toggle('err',!!ST.err||!!h);s.classList.toggle('pend',!!n&&!ST.err);rSync()};
let pendSince=0;const rSync=()=>{const b=document.getElementById('syncbar');if(!b)return;const n=L.out.length,h=(L.hold||[]).length;if(n){if(!pendSince)pendSince=Date.now()}else pendSince=0;
const showN=n>0&&Date.now()-pendSince>4000,show=showN||h>0;if(b.hidden===!show&&b.dataset.k===n+'|'+h)return;b.dataset.k=n+'|'+h;b.hidden=!show;if(!show){b.innerHTML='';return}
b.innerHTML=(showN?`<span>⏳ Не отправлено другим: <b>${n}</b></span>`:`<span>🔒 Ждут входа руководителя: <b>${h}</b></span>`)+`<button class="g" data-a="syncnow">Отправить сейчас</button>`};
let AU={t:'',rt:LS.get('vip3-rt',''),exp:0,ok:false};
{const c=LS.get('vip3-it',null);if(AU.rt&&c&&typeof c.t==='string'&&c.t&&c.exp>Date.now()+6e4){AU.t=c.t;AU.exp=c.exp;AU.ok=true}}
// 9.8.0: роли. Шеф (admin@vip.local) — всё как раньше. Наблюдатель (viewer@vip.local) — смотрит; его правки уходят шефу на утверждение (proposals), сам он ничего не меняет
// 9.9.10: старый общий наблюдатель (viewer@vip.local) удалён навсегда: вход закрыт, права сняты в правилах. Остались только личные наблюдатели.
const LEGACY_VIEWER=/^viewer@vip\.local$/i;
let ROLE=(r=>r==='obs'||r==='cook'?r:'adm')(LS.get('vip3-role',''));
const jwtEmail=t=>{try{const p=String(t).split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return String(JSON.parse(decodeURIComponent(escape(atob(p+'='.repeat((4-p.length%4)%4))))).email||'').toLowerCase()}catch{return''}};
const jwtUid=t=>{try{const p=String(t).split('.')[1].replace(/-/g,'+').replace(/_/g,'/');const o=JSON.parse(decodeURIComponent(escape(atob(p+'='.repeat((4-p.length%4)%4)))));return String(o.user_id||o.sub||'')}catch{return''}};
const OBRE=/^o[a-z0-9]{13}@vip\.local$/;
const roleSet=t=>{const e=jwtEmail(t),nw=OBRE.test(e);ROLE=nw?'obs':(!e||e===String(CFG.adminEmail).toLowerCase())?'adm':'cook';LS.set('vip3-role',ROLE);OBS.nw=nw&&ROLE==='obs'?1:0;LS.set('vip3-obnw',OBS.nw);if(LEGACY_VIEWER.test(e))setTimeout(()=>{try{gateOut('Старый общий вход наблюдателя закрыт. Войдите со своим именем и паролем')}catch(x){}},0)};
const isObs=()=>AU.ok&&ROLE==='obs',isAdmin=()=>AU.ok&&ROLE==='adm',ed=()=>edit&&isAdmin();
const OBS_DIV=/^(?:prep|prepMeta|prepLibrary|prepPins|writeoffs|plan|orders|receipts|catalog|prepCats)\//,OBS_FREE=/^plan\/seen\//;
const OBS={cfg:(c=>c&&typeof c==='object'?c:{})(LS.get('vip3-obscfg',{})),ls:(a=>Array.isArray(a)?a:[])(LS.get('vip3-myprop',[])),t:0,busy:0,last:0,vt:0,nt:0,nw:LS.get('vip3-obnw',0)?1:0,uid:'',base:null,dt:0,sk:''};
// 9.9.5: наблюдатели — отдельный вход у каждого, разделы выбирает шеф; любое действие уходит шефу и вступает в силу только после «Утвердить»
const OBSEC=['ord','prep','bq','sched','wo','recv'],OBLAB={ord:'Заказ',prep:'Заготовки',bq:'Банкеты',sched:'График',wo:'Списание',recv:'Приёмка'};
const OBK={catalog:['ord','wo','recv'],orders:['ord','recv'],receipts:['ord','recv'],prep:['prep','bq'],prepPrev:['prep','bq'],prepTom:['prep','bq'],prepToday:['prep','bq'],prepT2:['prep','bq'],prepT3:['prep','bq'],prepLibrary:['prep','bq'],prepCats:['prep','bq'],prepMeta:['prep','bq'],prepMetaToday:['prep','bq'],prepMetaTom:['prep','bq'],prepMetaT2:['prep','bq'],prepMetaT3:['prep','bq'],prepMetaUp:['prep','bq'],prepUp:['prep','bq'],prepPins:['prep','bq','sched'],writeoffs:['wo'],woPrev:['wo'],sched:['sched'],shifts:['sched'],shiftsLast:['sched'],shiftsHide:['sched'],payroll:0};
const OBS_NOSEND=new Set(['copy','sendopen','save','review']);
const OBS_HIDE=['ttdone','ppopen','ppsave','ppinc','ppdec','ppset','add','urg','inc','dec','rm','pick','clear','wosave','wodel','addprod','saveprod','delp','delg','open','hdel','ptpin','pdel','shseen','bqlset','psrv','psrvall','xsave','xdel','rcxdel','rcentdel','rcdel','rcxx','rcclose','rcw','rcfact','rcfactall','rcfactgl','rcfin','rctol','sapply','sclear','usave','sfton','shhide','unhide','qaddg','qdelg','qadd','dsset','bqnew','bqdel','bkopen','bkclose','bktab','bkcat','bkinc','bkdec','bkrm','bkcustom','bkdef','bksave','mnmgr','mnclose','mncadd','mncdel','mniadd','mnidel','mnhid','mnimp','mnreset','svsave','svclr','qone','qall','qnone','qdel','libsave','libdelete','libadd','libnew','libedit','tksave','gstsave','rcbadd','rcball','rcnew','rcedit','rcxedit','xnew','woedit','newp','editp','newg','editg','addgrp','shsave','shdel','qpick','qtog','svopen','gstedit','bqmove','catadd','catdel','sdcook','whopick','obnew','wocopy','bqtab','bqsave','bqtcopy','pcopy','sedit','rcfull','rcall','rcsave','rcdec','rcinc','rccancel','mson','msoff','mssel','msall','msdel','msrest','msbox','ttkmgr','ttkauto','ttkseed','ttknew','ttkedit','ttld','ttadd','ttrm','ttdsave','ttkdel','ttkimp','ttiparse','ttisave','ttlink','ttpick','ttmk','ttgo','ttplan','ttplgo','ttpt','ttpall','ttsum','ttsumall','ttsumb','ttsc','tscopy','undo','unshow','unclose'];
const OBS_LOCK=['ptog','wodone','tkopen','dqopen','woopen','rctog','sday','shday'];
function myUid(){return OBS.uid||(OBS.uid=jwtUid(AU.t))}
function obsCan(k){if(!isObs()||!OBS.nw)return true;const v=OBS.cfg&&OBS.cfg.v;return!!(v&&(v[k]===1||v[k]===true))}
function obsRO(){return isObs()&&(OBS.cfg.mode||'view')!=='edit'}
function obsTabOK(t){if(!isObs()||!OBS.nw)return true;return t==='order'?obsCan('ord'):t==='prep'?(obsCan('prep')||obsCan('bq')):t==='sched'?obsCan('sched'):t==='writeoff'?obsCan('wo'):t==='recv'?obsCan('recv'):false}
function obsKeyOK(k){const n=OBK[k];return n===undefined?true:n===0?false:n.some(obsCan)}
function obsFilter(keys){for(const k of [...keys])if(!obsKeyOK(k))keys.delete(k);return keys}
let gestT=0,gG=null;
// 9.9.10: массовый выбор (MS) и режим «без Корзины» (TROFF)
let MS={k:'',sel:new Set()},TROFF=0;
// 9.9.10: ТТК — константы и состояние объявлены рано (до любого кода, который может их читать)
const fnv36=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(36)};
const TT_UN={'г':'г','гр':'г','грамм':'г','грамма':'г','граммов':'г','g':'г','кг':'кг','kg':'кг','килограмм':'кг','мл':'мл','ml':'мл','л':'л','литр':'л','литра':'л','литров':'л','шт':'шт','штук':'шт','штуки':'шт','штука':'шт','порц':'порц','порция':'порц','порции':'порц','ломтик':'шт','ломтика':'шт','ломтиков':'шт','кусок':'шт','куска':'шт','кусков':'шт'};
const TT_CATS=new Set(['холодные закуски','закуски к пиву','салаты','горячие блюда','паста','гарниры','пицца','десерты','супы','соусы','добавки к пицце','напитки','закуски','основные блюда','сеты','выпечка','завтраки']);
const TT_SG={'салаты':'салат','пицца':'пицца','паста':'паста','супы':'суп'};
// 9.9.11: ТТК ресторана из текста шефа (43 блюда). [раздел, блюдо, за сколько дней готовить, заметка, [[компонент, на 1 порцию, единица (по умолчанию г)]…]]
const TT_SEED=[["ХОЛОДНЫЕ ЗАКУСКИ","Мясной сет",0,"В ТТК без количества: орехи в ассортименте.",[["Буженина",60],["Ростбиф",60],["Ветчина (по 60 г)",3,"шт"],["Сырный мусс",48],["Горчица",20],["Хрен",20],["Розмарин",2],["Соус крем бальзамик",5]]],["ХОЛОДНЫЕ ЗАКУСКИ","Винный сет",0,"",[["Сыр чеддер",40],["Сыр фета",40],["Сыр дорблю",40],["Сыр пармезан",40],["Мёд",30],["Виноград",80],["Орехи в ассортименте",10],["Хлебные палочки",15],["Мята свежая",10]]],["ХОЛОДНЫЕ ЗАКУСКИ","Овощной сет",0,"",[["Огурцы",55],["Помидоры",55],["Перец болгарский",50],["Зелёное масло",10],["Соль",2],["Укроп и петрушка",10]]],["ХОЛОДНЫЕ ЗАКУСКИ","Ассорти из сырокопчёных колбас",2,"Готовится за 1–2 дня, хранится в холодильнике.",[["Колбасы, 3 вида (по 40 г)",120],["Маслины/оливки",2,"шт"],["Петрушка",2]]],["ХОЛОДНЫЕ ЗАКУСКИ","Водка сет",2,"Готовится за 1–2 дня, хранится в холодильнике.",[["Гренки",8,"шт"],["Горчица",15],["Сало",50],["Филе сельди",4,"шт"],["Анчоусы",4,"шт"],["Картофель по-деревенски",4,"шт"],["Помидоры черри маринованные",4,"шт"],["Корнишоны",4,"шт"],["Капуста квашеная",90],["Лук маринованный",12]]],["ХОЛОДНЫЕ ЗАКУСКИ","Слабосолёная форель",2,"Готовится за 1–2 дня, хранится в холодильнике. Сырный мусс: в ТТК указано «50» без единицы — принято 50 г.",[["Форель",100],["Сырный мусс",50],["Лимон",0.25,"шт"],["Зелёное масло",10],["Петрушка",2]]],["ХОЛОДНЫЕ ЗАКУСКИ","Ассорти брускет",0,"В ТТК без количества: перец чили.",[["Чиабатта",3,"шт"],["Сырный мусс",100],["Форель",30],["Каперсы",7],["Запечённый перец болгарский",30],["Масло растительное",10],["Филе куриное",35],["Соус барбекю",10],["Соус трюфельный",5],["Соус крем бальзамик",5]]],["ХОЛОДНЫЕ ЗАКУСКИ","Оливки/маслины",0,"",[["Оливки",45],["Маслины",45]]],["ЗАКУСКИ К ПИВУ","Пивной сет №1",0,"",[["Крылья",4,"шт"],["Шашлык",1,"шт"],["Гренки",12,"шт"],["Сырные шарики",4,"шт"],["Луковые кольца",4,"шт"],["Картофель фри",140],["Сырный соус",40],["Чесночный соус",40],["Соус терияки",5],["Соус барбекю",60],["Кунжут",1]]],["ЗАКУСКИ К ПИВУ","Пивной сет №2",0,"В ТТК без количества: сыр косичка.",[["Фисташки солёные",40],["Снеки в ассортименте (по 80 г)",80],["Зелёное масло",10],["Зелень",1]]],["ЗАКУСКИ К ПИВУ","Креветки жареные / отварные",0,"",[["Креветки",250]]],["ЗАКУСКИ К ПИВУ","Крылья баффало",0,"",[["Крылья (по 340 г)",6,"шт"],["Соус барбекю",60],["Сырный соус",40],["Соус терияки",5],["Кунжут",1]]],["ЗАКУСКИ К ПИВУ","Сырные шарики",0,"",[["Сырные шарики (по 390 г)",5,"шт"],["Чесночный соус",40]]],["ЗАКУСКИ К ПИВУ","Гренки чесночные",0,"",[["Гренки",12,"шт"]]],["ЗАКУСКИ К ПИВУ","Луковые кольца с чесночным соусом",0,"",[["Луковые кольца (по 130 г)",7,"шт"],["Чесночный соус",40]]],["ЗАКУСКИ К ПИВУ","Хлебная корзина",0,"",[["Хлебная корзина (по 230 г)",5,"шт"]]],["САЛАТЫ","Цезарь с курицей",0,"Томаты черри: каждую часть разрезать пополам, всего 4 кусочка.",[["Салат айсберг",70],["Соус цезарь",30],["Запечённое филе куриное",60],["Томаты черри",2,"шт"],["Гренки",15],["Сыр пармезан",20]]],["САЛАТЫ","Цезарь с форелью",0,"Томаты черри: каждую часть разрезать пополам, всего 4 кусочка.",[["Салат айсберг",70],["Соус цезарь",30],["Форель",70],["Томаты черри",2,"шт"],["Гренки",15],["Сыр пармезан",20]]],["САЛАТЫ","Салат с хрустящими баклажанами",0,"",[["Шпинат",35],["Соус сладкий чили",15],["Помидоры (по 70 г)",6,"шт"],["Сыр фета (по 40 г)",6,"шт"],["Баклажаны в хрустящей панировке (по 80 г)",6,"шт"],["Чеснок сублимированный сухой",2],["Семена подсолнечника",1],["Кунжут",1]]],["САЛАТЫ","Салат греческий",0,"",[["Салат айсберг",40],["Помидоры",31],["Огурцы",27],["Перец болгарский",25],["Лук красный",11],["Сыр фета",30],["Маслины",10]]],["САЛАТЫ","Салат с ростбифом",0,"В ТТК строка без названия: «2 шт. (разрезать каждую часть пополам, всего 4 кусочка)» — принято: томаты черри. Проверьте.",[["Салат айсберг",70],["Соус ореховый",15],["Томаты черри",2,"шт"],["Шампиньоны",1,"шт"],["Сыр пармезан",12],["Огурцы (слайсы)",4,"шт"],["Ростбиф из говядины",40],["Соус крем бальзамик",15]]],["САЛАТЫ","Салат с утиной грудкой",0,"",[["Салат айсберг",70],["Филе утки (утка по 145 г)",0.5,"шт"],["Пряная груша",4,"шт"],["Соус гранаты",50],["Тыквенные семечки",7],["Зелёное масло",10],["Растительное масло",15],["Розмарин",10],["Тимьян",10]]],["ГОРЯЧИЕ БЛЮДА","Стейк из форели под сливочно-икорным соусом",0,"",[["Стейк форель",160],["Соус форель (масаго и сливки)",70],["Лимон",0.25,"шт"]]],["ГОРЯЧИЕ БЛЮДА","Блюдо от шефа (корейка на кости)",0,"Томаты черри: каждую часть разрезать пополам, всего 4 кусочка.",[["Корейка на кости (жареная)",1,"шт"],["Картофель печёный",100],["Пряное сливочное масло (по 5 г)",1,"шт"],["Салат из руколы",15],["Томаты черри",2,"шт"],["Масло чесночное",10]]],["ГОРЯЧИЕ БЛЮДА","Гармония (курочка с сыром и ризотто)",0,"Томаты черри: каждую часть разрезать пополам, всего 3 кусочка.",[["Ризотто",80],["Куриные рулетики с сыром в беконе",160],["Соус кари",50],["Томаты черри",1.5,"шт"],["Огурцы (слайсы)",3,"шт"]]],["ГОРЯЧИЕ БЛЮДА","Розовое ризотто с форелью",0,"",[["Ризотто",80],["Запечённая форель",85],["Соус терияки",5],["Сырный мусс",60],["Зелёное масло",10]]],["ГОРЯЧИЕ БЛЮДА","ВИАЙПИ",0,"Утиная грудка: в ТТК «1 шт по 285» — единица не указана.",[["Утиная грудка (по 285)",1,"шт"],["Картофельные ньоки",70],["Соус гранаты",30],["Сыр пармезан",15]]],["ГОРЯЧИЕ БЛЮДА","Минтай в кляре с ризотто",0,"Томаты черри: каждую часть разрезать пополам, всего 3 кусочка.",[["Минтай (по 70 г)",1,"шт"],["Ризотто",80],["Рыбный соус",70],["Томаты черри",1.5,"шт"],["Огурцы (слайсы)",3,"шт"]]],["ГОРЯЧИЕ БЛЮДА","Мидии в соусе том-ям",0,"",[["Мидии",140],["Соус том-ям (сливки и том-ям)",70],["Чиабатта",1,"шт"]]],["ГОРЯЧИЕ БЛЮДА","Мидии в сливочном соусе",0,"",[["Мидии",140],["Соус сливочный (сливки и рыбный соус)",70],["Чиабатта",1,"шт"]]],["ГОРЯЧИЕ БЛЮДА","Том-ям с морепродуктами",0,"",[["Вода",150],["Нори",0.5,"шт"],["Морепродукты",100],["Черри",2,"шт"],["Шампиньоны",1,"шт"],["Кокосовое молоко",60],["Рис",20],["Кунжутное масло",2],["Лимон",0.25,"шт"],["Перец чили маринованный",1,"шт"],["Петрушка",4]]],["ПАСТА","Паста с форелью и шпинатом",0,"",[["Спагетти",70],["Форель поторошен",70],["Сыр пармезан",20],["Сливки (для соуса)",90],["Шпинат (для соуса)",55]]],["ПАСТА","Паста карбонара",0,"В ТТК без количества: зелёное масло.",[["Спагетти",70],["Бекон",40],["Сливки (для соуса)",70],["Куриный бульон (для соуса)",10],["Пармезан (для соуса)",10],["Пармезан",10]]],["ГАРНИРЫ","Картофель фри",0,"",[["Картофель фри",130]]],["ГАРНИРЫ","Картофель по-деревенски",0,"",[["Картофель по-деревенски",130]]],["ГАРНИРЫ","Овощи гриль",0,"",[["Перец болгарский",2,"шт"],["Спаржа",40],["Цукини",2,"шт"],["Баклажаны",2,"шт"],["Томаты черри",2,"шт"]]],["ПИЦЦА","Пицца Гавайская",0,"",[["Тесто",230],["Сливочная основа",50],["Сыр моцарелла",100],["Ананасы",30],["Бекон",32],["Куриное филе",70],["Сыр дорблю",28]]],["ПИЦЦА","Пицца Квадро формаджи",0,"",[["Тесто",230],["Сливочная основа",50],["Сыр моцарелла",100],["Сыр чеддер",40],["Сыр дорблю",40],["Сыр пармезан",30],["Мёд",10],["Орехи",10]]],["ПИЦЦА","Пицца Пепперони",0,"",[["Тесто",230],["Томатная основа",70],["Сыр моцарелла",100],["Сыр пепперони (по 70 г)",10,"шт"],["Болгарский перец",15]]],["ПИЦЦА","Пицца Цезарь",0,"Томаты черри: каждую разрезать на 4 части (всего 8 кусочков).",[["Тесто",230],["Соус цезарь",70],["Сыр моцарелла",100],["Куриное филе",100],["Томаты черри",2,"шт"],["Салат айсберг",15],["Сыр пармезан",30]]],["ПИЦЦА","Пицца Маргарита",0,"",[["Тесто",230],["Томатная основа",70],["Сыр моцарелла",100],["Помидоры (слайсы)",8,"шт"],["Сыр фета",50],["Соус песто",30]]],["ПИЦЦА","Пицца Мясная",0,"Маслины: каждую разрезать на 2 части (всего 8 кусочков).",[["Тесто",230],["Томатная основа",70],["Сыр моцарелла",100],["Ветчина",40],["Бекон",40],["Буженина",40],["Ростбиф",40],["Маслины",4,"шт"]]],["ПИЦЦА","Пицца Дель Маре",0,"Томаты черри: каждую разрезать на 2 части (всего 8 кусочков).",[["Тесто",230],["Сливочная основа",70],["Сыр моцарелла",100],["Филе семги",70],["Томаты черри",4,"шт"]]],["ДЕСЕРТЫ","Фруктовая ваза",0,"",[["Ананас (слайзар по 150 г)",1,"шт"],["Виноград",150],["Апельсин",1,"шт"],["Груша",1,"шт"],["Яблоко",1,"шт"],["Киви",1,"шт"],["Мята",10]],2]];
const TT_SV=2;
// 9.9.13: заготовки банкета попадают в «Основные» не позже чем за 3 дня до банкета (если у блюда в ТТК срок больше — по сроку блюда).
const TT_LEAD=3;
const TT_SYN={'томаты':'помидоры','томат':'помидоры','помидор':'помидоры','огурец':'огурцы','ананасы':'ананас','оливки':'маслины','оливка':'маслины','маслина':'маслины','лимоны':'лимон','апельсины':'апельсин','яблоки':'яблоко','груши':'груша','баклажан':'баклажаны','креветка':'креветки','шампиньон':'шампиньоны','гренок':'гренки','колбаса':'колбасы','корнишон':'корнишоны'};
const TT_FAM=[{k:'sauce',e:'🥫',n:'Соусы, основы, масла',o:6,r:/соус|мусс|масл(о|а)( |$)|основа|сливк|бульон|молоко|горчиц|хрен|уксус|кетчуп|(^| )мед( |$)/},
{k:'fish',e:'🐟',n:'Рыба и морепродукты',o:1,r:/форел|семг|сельд|анчоус|креветк|мидии|морепродукт|минтай|нори|рыб|лосос|тунец|кальмар|осьминог/},
{k:'meat',e:'🥩',n:'Мясо, птица, колбасы',o:0,r:/буженин|ростбиф|ветчин|бекон|колбас|(^| )сало( |$)|(^| )кури|(^| )курица|корейк|утк|утин|шашлык|крыл|говяд|свинин|рулетик|стейк/},
{k:'cheese',e:'🧀',n:'Сыры',o:2,r:/пармезан|моцарелл|дорблю|(^| )фета( |$)|чеддер|пепперони|(^| )сыр( |$)|рикотт|маскарпон|камамбер/},
{k:'fruit',e:'🍎',n:'Фрукты, орехи, семена',o:4,r:/ананас|виноград|апельсин|груш|яблок|киви|лимон|орех|фисташк|семеч|семена|кунжут|банан|клубник|малин|черник|ягод|манго|персик|арбуз/},
{k:'bread',e:'🍞',n:'Хлеб, тесто, гарниры',o:5,r:/тесто|хлеб|чиабатт|гренк|картофел|ризотто|спагетти|ньок|(^| )рис( |$)|паст|лапш|тортиль|лаваш|булк|багет/},
{k:'veg',e:'🥬',n:'Овощи и зелень',o:3,r:/огурц|помидор|черри|перец|(^| )лук|луков|капуст|баклажан|цукини|шампиньон|шпинат|спарж|корнишон|салат|рукол|айсберг|зелень|петрушк|укроп|мята|розмарин|тимьян|чеснок|маслин|каперс|базилик|кинза|редис|морков|свекл|брокколи|кукуруз|горошек|имбир/},
{k:'other',e:'📦',n:'Прочее',o:7,r:/./}];
let TT={open:new Set(),shut:new Set(),mo:new Set(),def:null,ed:null,imp:null,lk:null,lkq:'',q:'',busy:0,sd:0,sr:0,pl:null,sm:null},TTT=0;
const UJ={st:[],cur:null,off:0,tr:{},tm:0,hide:0,busy:0};
['pointerdown','keydown','click','change','submit','touchend'].forEach(ev=>addEventListener(ev,e=>{if(e.isTrusted)gestT=Date.now()},true));
const credStore=(id,pw)=>{try{if(window.PasswordCredential&&navigator.credentials&&navigator.credentials.store)navigator.credentials.store(new PasswordCredential({id,password:pw,name:id})).catch(()=>{})}catch(e){}};
const persistAsk=()=>{try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}};
const fetchFast=(url,options={},limit=12000)=>{if(typeof AbortController==='undefined')return fetch(url,options);const c=new AbortController(),timer=setTimeout(()=>c.abort(),limit);return fetch(url,{...options,signal:c.signal}).then(r=>{clearTimeout(timer);return r},e=>{clearTimeout(timer);throw e})};
async function tok(lim){if(!AU.rt)return'';if(AU.t&&Date.now()<AU.exp-6e4)return AU.t;
const r=await fetchFast('https://securetoken.googleapis.com/v1/token?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(AU.rt)},lim||12000);
const j=await r.json();if(!r.ok){if(r.status===400){AU={t:'',rt:'',exp:0,ok:false};LS.set('vip3-rt','');LS.set('vip3-it','');if(!DEMO)setTimeout(()=>gateOut('Сессия закончилась. Войдите снова'),0)}throw new Error('auth')}
AU={t:j.id_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,ok:true};roleSet(AU.t);LS.set('vip3-rt',AU.rt);LS.set('vip3-it',{t:AU.t,exp:AU.exp});return AU.t}
const probe=async u=>{try{const r=await fetchFast(u+'/.json?shallow=true',{},8000),tx=await r.text();let j;try{j=JSON.parse(tx)}catch{return 0}if(r.status===200&&(j===null||typeof j==='object'))return 2;if((r.status===401||r.status===403)&&j&&typeof j.error==='string'&&/permission denied/i.test(j.error))return 1;return 0}catch{return 0}};
let detP=null;
// 9.7: проверяем сразу все адреса параллельно, берём первый настоящий ответ Firebase по порядку важности (стандартный адрес первым); страницы-заглушки Wi-Fi и чужие хосты не принимаются
function detect(force){if(DEMO||CFG.dbUrl||(DBV&&!force))return Promise.resolve(false);if(detP)return detP;lastDet=Date.now();const p=CFG.projectId,st=LS.get('vip3-db','');
const list=[...new Set([dbCanon(),DBRX.test(String(st))?st:'',`https://${p}-default-rtdb.europe-west1.firebasedatabase.app`,`https://${p}-default-rtdb.asia-southeast1.firebasedatabase.app`].filter(Boolean))],pr=list.map(probe);
detP=(async()=>{for(let i=0;i<list.length;i++){if(await pr[i]){okMark();if(DB!==list[i]){DB=list[i];for(const k in MV)delete MV[k];metaBroken=0;setTimeout(restartStreams,0)}LS.set('vip3-db',DB);LS.set('vip3-dbv',{u:DB,t:Date.now()});DBV=1;return true}}return false})().finally(()=>{detP=null;setSt()});return detP}
const isHtml=r=>{try{return/text\/html/i.test(r.headers.get('content-type')||'')}catch{return false}},dbBad=()=>{if(!DEMO&&!CFG.dbUrl&&Date.now()-lastDet>15000){DBV=0;detect(true)}},netBad=()=>{if(++netErr>=4&&navigator.onLine!==false)dbBad()};
// токен обновляется не дольше 5 с и не чаще раза в 30 с после неудачи; если не вышло — запись идёт без токена (открытые узлы всё равно примут), а узлы руководителя вернут 401 и подождут
let tokP=null,tokFail=0;const tokSoft=()=>{if(!AU.rt)return Promise.resolve('');if(AU.t&&Date.now()<AU.exp-6e4)return Promise.resolve(AU.t);if(Date.now()-tokFail<3e4)return Promise.resolve('');if(!tokP)tokP=tok(5000).catch(()=>{tokFail=Date.now();return ''}).finally(()=>{tokP=null});return tokP};
async function api(m,p,b){if(!DB)throw new Error('nodb');if(!DEMO&&!AU.rt){const e=new Error('locked');e.locked=1;e.status=0;throw e}const t=await tokSoft();if(!t&&!DEMO){const e=new Error('notoken');e.status=0;throw e}let r;try{r=await fetchFast(`${DB}/${p}.json${t?'?auth='+t:''}`,{method:m,headers:b!==undefined?{'Content-Type':'application/json'}:undefined,body:b!==undefined?JSON.stringify(b):undefined})}catch(er){netBad();throw er}if(!r.ok){if(r.status===404)dbBad();const e=new Error('http');e.status=r.status;throw e}if(isHtml(r)){dbBad();const e=new Error('http');e.status=0;throw e}okMark();return r}
let fl=0,retryAt=0,failures=0;
async function flush(){if(fl||DEMO||!AU.rt||!L.out.length||Date.now()<retryAt)return;fl=1;let denied=0,dnP=0;
try{do{while(L.out.length){const o=L.out[0];try{await api(o.m,o.p,o.b)}catch(e){if([400,404,405,409,410,412,413,414,422].includes(e.status)){ST.err=ST.lastErr=`HTTP ${e.status} · ${o.m} ${o.p}`;L.out.shift();saveL();snd.warn();toast('Не сохранено (код '+e.status+'). Проверьте соединение и правила Firebase');setSt();continue}
if([401,403].includes(e.status)){L.out.shift();ST.lastErr=`HTTP ${e.status} · ${o.m} ${o.p}`;if(/^receipts\//.test(o.p)){ST.err=ST.lastErr;toast('Приёмка не сохранена: опубликуйте новые правила Firebase (файл firebase-rules.json)')}else if(/^pwv\//.test(o.p)){ST.err=ST.lastErr;if(isAdmin())toast('Пароль задан, но чтобы его видеть, опубликуйте новые правила Firebase (firebase-rules.json)')}else{L.hold=L.hold||[];L.hold.push(o);if(L.hold.length>60)L.hold.shift();denied++;if(/^prep(Meta)?\//.test(o.p))dnP++}saveL();setSt();sessCheck();continue}throw e}ST.err='';failures=0;retryAt=0;if(o.p.indexOf('orders/')===0&&o.b&&o.b.copied===true)wkPoke();L.out.shift();saveL()}await bumpMeta()}while(L.out.length);
if(dnP&&!isAdmin()){ST.err=ST.lastErr;snd.warn();toast('⛔ Сервер НЕ принял вашу отметку в заготовках ('+ST.lastErr+'). Другие её не увидят. Скажите шефу — «● статус» → «Выгрузить диагностику»')}else if(denied){snd.warn();toast('Часть изменений требует входа руководителя — они сохранены и отправятся после входа')}}catch{failures++;retryAt=Date.now()+Math.min(8000,1000*Math.pow(2,Math.min(failures-1,3)))}fl=0;setSt();if(PSK&&!L.out.length){PSK=0;setTimeout(()=>{onMeta().catch(()=>{})},60)}}
function mut(m,p,v){if(isObs())return OBS_DIV.test(p)&&!OBS_FREE.test(p)?propose(m,p,v):0;let u=null;try{u=ujBefore(m,p,v)}catch(e){}try{trashCap(m,p,v)}catch(e){}const r=mut0(m,p,v);try{if(u)ujAfter(u)}catch(e){}return r}
var MBATCH=0;// 9.9.14: пачка записей — один saveL/flush на всю пачку
function mut0(m,p,v){put('/'+p,m==='DELETE'?null:v,m==='PATCH');dirty(p.split('/')[0]);if(DEMO){LS.set('vip3-cache',DATA);return}L.out.push({m,p,b:v,at:Date.now()});if(!metaBroken&&p.indexOf('trash/')!==0&&p.indexOf('pwv/')!==0){const k=mkey(p);if(L.mt.indexOf(k)<0)L.mt.push(k)}if(MBATCH)return;saveL();setSt();flush()}
const ES={};const DX={f:null,t:''};
function listen(key,prefix,q){if(DEMO||!DB||!window.EventSource||!AU.rt)return;const route=prefix+'|'+(q||'');if(ES[key]&&ES[key].__route===route&&ES[key].readyState!==2)return;if(ES[key])ES[key].close();
const ph={__route:route,readyState:0,close(){this.__x=1;this.readyState=2}};ES[key]=ph;ST.open[key]=false;
tokSoft().then(t=>{if(ES[key]!==ph||ph.__x)return;if(!t){setTimeout(()=>{if(ES[key]===ph){delete ES[key];listen(key,prefix,q)}},4000);return}
const es=ES[key]=new EventSource(`${DB}/${prefix}.json?${[q,'auth='+t].filter(Boolean).join('&')}`);es.__route=route;
es.__seen=0;const on=(ty,m)=>es.addEventListener(ty,e=>{es.__seen=ST.seen[key]=Date.now();txAdd((e.data||'').length);try{const d=JSON.parse(e.data);put('/'+prefix+d.path,d.data,m);if(key==='meta')onMeta().catch(()=>{});else dirty(prefix.split('/')[0])}catch{}});
on('put',0);on('patch',1);es.addEventListener('keep-alive',()=>{es.__seen=ST.seen[key]=Date.now()});
es.addEventListener('auth_revoked',()=>{AU.exp=0;try{es.close()}catch{}if(ES[key]===es){delete ES[key];ST.open[key]=false}setTimeout(()=>{if(AU.rt)listen(key,prefix,q)},600)});
es.onopen=()=>{ST.open[key]=true;es.__seen=ST.seen[key]=Date.now();setSt();flush()};
es.onerror=()=>{ST.open[key]=false;setSt();if(es.readyState===2&&ES[key]===es){sessCheck();setTimeout(()=>{if(ES[key]===es)listen(key,prefix,q)},4000)}}}).catch(()=>{if(ES[key]===ph)delete ES[key]})}
// ---- «живая» связь: ОДИН поток по лёгкому узлу meta (мгновенно) + короткие запросы данных; если поток недоступен — быстрый опрос ----
const mkey=p=>{const a=String(p).split('/');return(a[0]==='prep'||a[0]==='writeoffs'||a[0]==='shifts'||a[0]==='prepMeta')&&a[1]?a[0]+'_'+a[1]:a[0]};
var JF;
// 9.9.2: одинаковые запросы, летящие одновременно (при старте их несколько), делят ОДИН сетевой запрос; каждый вызов получает свою копию данных
// 9.9.4: без входа сеть закрыта (кроме списка логинов lk/ и адреса Worker); все остальные запросы идут с токеном человека
const PUBP=/^(lk\/[A-Za-z0-9]+|access\/w)$/;
async function jget(p,q,auth){const pub=PUBP.test(p);if(!DEMO&&!pub&&!AU.rt){const e=new Error('locked');e.locked=1;e.status=0;throw e}let t='';if(auth){t=await tok();if(!t)throw new Error('auth')}else if(!pub&&!DEMO){t=await tokSoft();if(!t){const e=new Error('notoken');e.status=0;throw e}}
const base=`${DB}/${p}.json${q?'?'+q:''}`,F=JF||(JF=Object.create(null));let pr=F[base];
if(!pr){pr=(async()=>{let r;try{r=await fetchFast(base+(t?(q?'&':'?')+'auth='+t:''),{},9000)}catch(er){netBad();throw er}if(!r.ok){if(r.status===404)dbBad();if((r.status===401||r.status===403)&&t&&!auth)sessCheck();const e=new Error('http');e.status=r.status;throw e}const tx=await r.text();txAdd(tx.length);return tx})();F[base]=pr;const done=()=>{if(F[base]===pr)delete F[base]};pr.then(done,done)}
const tx=await pr;let j;try{j=JSON.parse(tx)}catch{dbBad();const e=new Error('http');e.status=0;throw e}okMark();return j}
// 9.9.4: если сервер отвечает «нет доступа» на обычные данные — проверяем сессию; закрыли доступ — выходим на экран входа
let scAt=0;function sessCheck(){if(DEMO||!AU.rt||Date.now()-scAt<2e4)return;scAt=Date.now();tok().then(t=>fetchFast(`${DB}/meta.json?shallow=true&auth=${encodeURIComponent(t)}`,{},8000)).then(r=>{if(r.status===401||r.status===403)gateOut('Доступ закрыт руководителем. Войдите снова')}).catch(()=>{})}
const MV={},RF={},INF={},RR={};let metaBroken=0,pollBusy=0,tickN=0,PSK=0;
const pendingFor=mk=>L.out.some(o=>mkey(o.p)===mk)||(L.hold||[]).some(o=>mkey(o.p)===mk&&o.at&&Date.now()-o.at<72e5);
const BQ_SPAN=150,bqRq=()=>'orderBy=%22%24key%22&startAt=%22'+dAdd(0)+'%22&endAt=%22'+dAdd(BQ_SPAN)+'%22';let bqRangeOk=0;
const rangeSig=meta=>{const t0=dAdd(0);return Object.keys(meta||{}).filter(k=>/^prep(Meta)?_\d{4}-\d{2}-\d{2}$/.test(k)&&k.slice(-10)>=t0).sort().map(k=>k+':'+meta[k]).join(',')};
const rangePend=()=>L.out.some(o=>/^(prep|prepMeta)\//.test(o.p));
const mergeRange=(node,d,from,to)=>{d=d&&typeof d==='object'&&!Array.isArray(d)?d:{};const cur=DATA[node]=DATA[node]&&typeof DATA[node]==='object'?DATA[node]:{};let ch=0;for(const k of Object.keys(cur))if(k>=from&&k<=to&&!(k in d)){delete cur[k];ch=1}for(const[k,v]of Object.entries(d)){if(k<from||k>to)continue;if(sig(cur[k])!==sig(v)){cur[k]=v;ch=1}}bqRangeOk=1;if(ch){DV++;dirty(node)}};
const routeMap=()=>({team:['team'],catalog:['catalog'],orders:['orders','orderBy=%22created%22&limitToLast=80'],prep:['prep/'+pd],prepPrev:['prep/'+dAdd(-1,pd)],prepTom:['prep/'+dAdd(1)],prepToday:['prep/'+dAdd(0)],plan:['plan'],prepLibrary:['prepLibrary'],prepPins:['prepPins'],prepCats:['prepCats'],ttk:['ttk'],writeoffs:['writeoffs/'+(tab==='writeoff'?wd:dAdd(0))],sched:['sched'],shifts:['shifts/'+shDate()],shiftsLast:['shifts/_last'],shiftsHide:['shifts/_hide'],prepMeta:['prepMeta/'+pd],prepMetaTom:['prepMeta/'+dAdd(1)],prepMetaToday:['prepMeta/'+dAdd(0)],prepMetaT2:['prepMeta/'+dAdd(2)],prepMetaT3:['prepMeta/'+dAdd(3)],prepMetaUp:['prepMeta',bqRq(),'','range'],prepUp:['prep',bqRq(),'','range'],prepT2:['prep/'+dAdd(2)],prepT3:['prep/'+dAdd(3)],cfg:['plan/cfg'],seen:['plan/seen/'+shDate()],woPrev:['writeoffs/'+dAdd(-1)],payroll:['payroll','',true],receipts:['receipts','orderBy=%22%24key%22&limitToLast=80']});
const activeKeys=()=>{const keys=new Set(['team','cfg','prepMetaToday','prepMetaTom','shiftsHide']);const bl=bqLook();if(bl>=2)keys.add('prepMetaT2');if(bl>=3)keys.add('prepMetaT3');if(tab==='prep'){keys.add('prepToday');keys.add('prepTom');if(bl>=2)keys.add('prepT2');if(bl>=3)keys.add('prepT3')}if(tab==='order'){keys.add('catalog');keys.add('shifts');keys.add('shiftsLast');keys.add('sched');keys.add('seen');keys.add('orders');keys.add('receipts')}if(tab==='writeoff'){keys.add('catalog');keys.add('writeoffs');keys.add('woPrev')}if(tab==='recv'){keys.add('catalog');keys.add('orders');keys.add('receipts')}if(tab==='prep'||dialogOpen('#dbt')||dialogOpen('#dtts')||dialogOpen('#dttp')){keys.add('prepMetaUp');keys.add('prepUp')}if(tab==='prep'){keys.add('prep');keys.add('prepMeta');keys.add('prepPrev');keys.add('plan');keys.add('prepLibrary');keys.add('prepPins');keys.add('prepCats')}if(dialogOpen('#dcat'))keys.add('prepCats');if(tab==='sched'){keys.add('sched');keys.add('prepPins')}if(tab==='cab'){keys.add('sched');if(isAdmin())keys.add('payroll')}if(dialogOpen('#dr')||dialogOpen('#dh')||SNDK){['shifts','shiftsLast','sched','seen','prepTom','prepToday','prepMetaTom','prepMetaToday','writeoffs','woPrev','catalog'].forEach(k=>keys.add(k))}if(dialogOpen('#dh'))keys.add('orders');if(!isObs()&&(tab==='prep'||dialogOpen('#dttk')||dialogOpen('#dtts')||dialogOpen('#dttp')))keys.add('ttk');return isObs()&&OBS.nw?obsFilter(keys):keys};
const atPath=p=>{let o=DATA;for(const k of String(p).split('/')){if(o==null||typeof o!=='object')return null;o=o[k]}return o===undefined?null:o};
const sig=v=>JSON.stringify(v===undefined?null:v);
const HEAVY={orders:1,receipts:1,sched:1,payroll:1},HV={},HEAVY_MS=12e4,metaOk=()=>!metaBroken&&Object.keys(DATA.meta||{}).length>0;
function onMeta(force,soft){if(DEMO||!DB)return Promise.resolve();try{liveCheck();presCheck()}catch(e){}try{fnMeta()}catch(e){}const routes=routeMap(),meta=DATA.meta||{},jobs=[];if(tab==='cab'&&isAdmin()&&MV.cabinet!==meta.cabinet){MV.cabinet=meta.cabinet;loadIn()}
activeKeys().forEach(k=>{const r=routes[k];if(!r)return;const rg=r[3]==='range',mk=mkey(r[0]),want=r[0]+'|'+(r[1]||'')+'#'+(rg?rangeSig(meta):(meta[mk]||0)),pend=()=>rg?rangePend():pendingFor(mk);if(MV[k]===want&&(!force||(soft&&HEAVY[k]&&metaOk()&&Date.now()-(HV[k]||0)<HEAVY_MS)))return;if(pend()){PSK=1;return}const inf=INF[k],rf=RF[k];if(inf&&Date.now()-inf<15000){RR[k]=1;return}if(rf&&Date.now()<rf.at)return;INF[k]=Date.now();
jobs.push(jget(r[0],r[1],r[2]).then(d=>{delete INF[k];delete RF[k];if(RR[k]){delete RR[k];setTimeout(()=>{onMeta().catch(()=>{})},30)}if(pend()){PSK=1;return}MV[k]=want;HV[k]=Date.now();if(rg){mergeRange(r[0],d,dAdd(0),dAdd(BQ_SPAN));return}if(sig(atPath(r[0]))===sig(d))return;put('/'+r[0],d);dirty(r[0].split('/')[0])}).catch(e=>{delete INF[k];const n=(RF[k]?RF[k].n:0)+1;RF[k]={n,at:Date.now()+Math.min(20000,2500*Math.pow(2,n-1))};if(r[2])return;throw e}))});
return Promise.all(jobs)}
let MPT=0,MPF=0;const metaMax=m=>{let x=0;for(const v of Object.values(m||{}))if(typeof v==='number'&&v>x)x=v;return x};
async function pollMeta(force,soft){if(pollBusy||DEMO||!DB||document.hidden)return;pollBusy=1;
try{const sse=ST.open.meta&&!metaBroken;if(!sse&&!metaBroken){const nw=Date.now();if(!MPT||force||nw-MPF>3e4||!Object.keys(DATA.meta||{}).length){DATA.meta=(await jget('meta'))||{};MPF=nw;MPT=metaMax(DATA.meta)}else{const d=await jget('meta','orderBy=%22%24value%22&startAt='+Math.max(0,MPT-6e5));if(d&&typeof d==='object'){const m=DATA.meta||(DATA.meta={});for(const[k,v]of Object.entries(d)){if(v&&typeof v==='object')m[k]=v;else{m[k]=v;if(typeof v==='number'&&v>MPT)MPT=v}}}}}const noMeta=!Object.keys(DATA.meta||{}).length;onMeta(force||metaBroken||noMeta,soft).catch(()=>{})}catch{}
pollBusy=0;setSt()}
// 9.9.26: поток SSE бывает «открыт», но глух (iPhone, смена сети): раз в ~7 с (и при пробуждении) спрашиваем у сервера только свежие метки meta; если поток их пропустил — перезапускаем его и сразу догоняем
let skB=0,skAt=0;async function sseCheck(){if(skB||DEMO||!DB||document.hidden||metaBroken||!AU.rt||!ST.open.meta)return;skB=1;
try{const m=DATA.meta||(DATA.meta={}),d=await jget('meta','orderBy=%22%24value%22&startAt='+Math.max(0,metaMax(m)-6e5));let miss=0;if(d&&typeof d==='object')for(const[k,v]of Object.entries(d))if(typeof v==='number'&&m[k]!==v){m[k]=v;miss++}
if(miss){skAt=Date.now();ST.sseMiss=(ST.sseMiss||0)+miss;if(Date.now()-(ST.sseRs||0)>2e4){ST.sseRs=Date.now();restartStreams()}onMeta().catch(()=>{})}}catch{}skB=0}
const streams=()=>{Object.keys(ES).forEach(k=>{if(k!=='meta'){ES[k].close();delete ES[k];ST.open[k]=false}});listen('meta','meta');pollMeta(false)};
const restartStreams=()=>{Object.keys(ES).forEach(k=>{try{ES[k].close()}catch{}delete ES[k];ST.open[k]=false});streams()};
async function bumpMeta(){while(L.mt&&L.mt.length&&!metaBroken){const k=L.mt.shift();saveL();try{await api('PUT','meta/'+k,Date.now())}catch(e){if([400,401,403,404].includes(e.status)){metaBroken=1;L.mt.length=0;saveL();break}if(L.mt.indexOf(k)<0)L.mt.unshift(k);saveL();throw e}}}
// ---------- каталог ----------
const cat0=()=>DATA.catalog||{};
const prods=()=>PC||(PC=[...base.filter(p=>!(cat0().hidden||{})[ek(p.id)]).map(p=>{const e=(cat0().edits||{})[ek(p.id)];return e?{...p,n:e.n||p.n,u:e.u||p.u}:p}),...Object.entries(cat0().custom||{}).map(([k,v])=>({id:'c:'+k,k,n:v.n,c:v.c,u:v.u}))].sort((a,b)=>COL.compare(a.n,b.n)));
const cats=()=>[...BASE.map(([id,n,e])=>({id,n,e})),...Object.entries(cat0().groups||{}).map(([k,v])=>({id:k,n:v.n,e:v.e||'📦',g:1}))];
const teamBuild=()=>{const isC=c=>c.n.trim().toLowerCase()==='хоссам',a=Object.entries(DATA.team||{}).map(([id,v])=>({id,n:String(v.n||''),r:String(v.r||''),color:String(v.color||''),u:String(v.u||'').replace(/^@+/,''),pw:v.pw?1:0,ac:v.al?1:0}));if(!a.some(isC))a.push({id:'chef-hossam',n:'Хоссам',r:'Шеф',u:'',virtual:true});a.forEach(c=>{c.ch=isC(c)});return a.sort((x,y)=>x.ch===y.ch?COL.compare(x.n,y.n):x.ch?-1:1)};
let TM_S=null,TM_V=null;
const team=()=>{const s=JSON.stringify(DATA.team||null);if(s!==TM_S||!TM_V){TM_S=s;TM_V=teamBuild()}return TM_V.slice()};
const PALETTE=['#b91c1c','#c2410c','#a16207','#4d7c0f','#15803d','#0f766e','#0369a1','#1d4ed8','#6d28d9','#a21caf','#be123c','#475569'];
const hashColor=id=>{let h=2166136261,s=String(id);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return PALETTE[h%PALETTE.length]};
const cookColor=id=>{const c=team().find(x=>x.id===id);return c&&PALETTE.includes(c.color)?c.color:hashColor(id)};
const ensureTeamColors=()=>{if(isObs())return;const used=[];team().forEach(k=>{if(k.virtual){used.push(hashColor(k.id));return}let c=PALETTE.includes(k.color)&&!used.includes(k.color)?k.color:'';if(!c)c=PALETTE.find(x=>!used.includes(x))||hashColor(k.id);used.push(c);if(k.color!==c)mut('PATCH','team/'+k.id,{color:c})})};
const isWork=s=>s===true||s==='Р'||!!(s&&(s.work||s.r==='Р'||s.f||s.t));
const workLabel=s=>s&&s.f&&s.t?`${s.f}–${s.t}`:(s&&s.r?s.r:'Р');
const norm=o=>({...o,items:Array.isArray(o.items)?o.items:Object.values(o.items||{}),note:o.note||''});
const ords=()=>Object.values(DATA.orders||{}).filter(o=>o&&o.id&&o.cook).map(norm).sort((a,b)=>b.created-a.created);
const dI=()=>Object.values(L.draft.items),cnt=()=>dI().length;
const syncDraft=()=>{const m=new Map(prods().map(p=>[p.id,p]));for(const it of dI()){const p=m.get(it.id);if(p)it.n=p.n}saveL()};
// ---------- интерфейс ----------
const unitSel=(id,u)=>{const us=UNITS.includes(u)?UNITS:[...UNITS,u];return `<select class="us" data-un="${esc(id)}" aria-label="Единица">${us.map(x=>`<option${x===u?' selected':''}>${esc(x)}</option>`).join('')}</select>`};
const ugBtn=(id,on)=>`<button class="ug${on?' on':''}" data-a="urg" data-id="${esc(id)}" aria-pressed="${on?'true':'false'}" aria-label="${on?'Срочно. Снять отметку':'Отметить как срочно'}">🚨</button>`;
const stepper=it=>`<div class="st"><button data-a="dec" data-id="${esc(it.id)}">−</button><input inputmode="decimal" data-q="${esc(it.id)}" value="${fmtQ(it.qty)}" aria-label="Количество">${unitSel(it.id,it.u)}<button data-a="inc" data-id="${esc(it.id)}">+</button></div>`;
// ---------- «живой» черновик заказа: что сейчас набирают другие повара (узел meta/live/<устройство>, правила менять не нужно) ----------
const LIVE_TTL=45*6e4;let liveTm=0,liveAct=Date.now(),liveSig='',liveAt=0,LVO=[],LVMAP=new Map(),LVSIG='';
const liveSnap=()=>{const it=dI();if(!it.length)return null;const c=L.draft.cook||L.me,i={};it.forEach(x=>{i[ek(x.id)]={n:x.n,q:x.qty,u:x.u,...(x.urg?{g:1}:{})}});return{c:c?{id:c.id,n:c.n}:null,d:L.draft.date,e:L.draft.editId?1:0,i}};
const liveSend=async force=>{if(DEMO||!DB||isObs()||ghOn())return;const snap=liveSnap(),sg=snap?JSON.stringify(snap):'';if(sg===liveSig&&!force)return;
try{if(snap)await api('PUT','meta/live/'+DEV,{...snap,t:Date.now()});else await api('DELETE','meta/live/'+DEV);liveSig=sg;liveAt=Date.now();
const lv=((DATA.meta=DATA.meta||{}).live=DATA.meta.live||{});if(snap)lv[DEV]={...snap,t:liveAt};else delete lv[DEV]}catch(e){}};
liveSoon=()=>{if(DEMO||!DB)return;clearTimeout(liveTm);liveTm=setTimeout(liveSend,450)};
const liveBeat=()=>{if(document.hidden||Date.now()-liveAct>18e5)return;if(liveSnap()&&Date.now()-liveAt>24e4)liveSend(true);else liveSoon()};
const liveOthers=()=>{const lv=(DATA.meta||{}).live;if(!lv||typeof lv!=='object')return[];const now=Date.now(),me=(L.draft.cook||L.me||{}).id;
return Object.entries(lv).filter(([k,v])=>k!==DEV&&v&&!(me&&v.c&&v.c.id===me)&&typeof v==='object'&&v.i&&typeof v.i==='object'&&now-(Number(v.t)||0)<LIVE_TTL).map(([k,v])=>({k,t:Number(v.t)||0,c:v.c&&v.c.n?v.c:null,d:RXD.test(String(v.d||''))?v.d:'',items:Object.entries(v.i).filter(([,x])=>x&&typeof x==='object').map(([id,x])=>({id,n:String(x.n||''),q:Number(x.q)||0,u:String(x.u||''),g:!!x.g}))})).filter(x=>x.items.length).sort((a,b)=>b.t-a.t)};
const liveName=x=>x.c?x.c.n:'Кто-то',liveCol=x=>x.c?cookColor(x.c.id):'var(--mu)';
const livePills=id=>{const a=LVMAP.get(ek(id));if(!a)return'';return `<i class="lv" data-k="${a.map(z=>z.x.k+z.x.t).join(',')}">${a.map(z=>`<b style="--c:${liveCol(z.x)}">${esc(liveName(z.x))} · ${esc(fmtQ(z.i.q))} ${esc(z.i.u)}${z.i.g?' 🚨':''}</b>`).join('')}</i>`};
const liveAgo=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'только что':m<60?m+' мин назад':Math.floor(m/60)+' ч назад'};
const rLive=()=>{if(tab!=='order'||scrollY<4)return rLive0();const ref=[...document.querySelectorAll('#list .it[data-r]')].find(r=>{const q=r.getBoundingClientRect();return q.bottom>60&&q.top<innerHeight}),t0=ref?ref.getBoundingClientRect().top:null;rLive0();if(ref&&ref.isConnected&&t0!==null){const d=ref.getBoundingClientRect().top-t0;if(Math.abs(d)>1)window.scrollTo({top:Math.max(0,scrollY+d),behavior:'instant'})}};
const rLive0=()=>{const box=$('#livebox');if(!box)return;const o=LVO;
if(!o.length){box.hidden=true;box.innerHTML='';box.dataset.k='';document.querySelectorAll('#list .it .n>i.lv').forEach(e=>e.remove());return}
if(tab==='order'){const k=LVSIG+'|'+Math.floor(Date.now()/6e4);if(box.dataset.k!==k){const was=box.open;box.dataset.k=k;box.hidden=false;
box.innerHTML=`<summary class="wrapt">👥 Сейчас набирают заказ: <b>${o.map(x=>esc(liveName(x))+' · '+x.items.length).join(' · ')}</b></summary><div class="lvl">`+o.map(x=>`<div class="lvw"><div class="lvh"><i class="lvd" style="--c:${liveCol(x)}"></i><b>${esc(liveName(x))}</b><small>${x.d?'поставка '+esc(day(x.d))+' · ':''}${esc(liveAgo(x.t))}</small><button class="lvx" data-a="lvdel" data-id="${esc(x.k)}" aria-label="Убрать запись">✕</button></div>`+[...x.items].sort((a,b)=>COL.compare(a.n,b.n)).map(i=>`<div class="lvi${i.g?' urg':''}"><span>${i.g?'🚨 ':''}${esc(i.n)}</span><b>${esc(fmtQ(i.q))} ${esc(i.u)}</b></div>`).join('')+`</div>`).join('')+`</div>`;box.open=was}}
document.querySelectorAll('#list .it[data-r]').forEach(r=>{const h=livePills(r.dataset.r),cur=r.querySelector('.n>i.lv');if(!h){if(cur)cur.remove();return}const m=/data-k="([^"]*)"/.exec(h);if(cur){if(cur.dataset.k!==(m?m[1]:''))cur.outerHTML=h}else{const n=r.querySelector('.n');if(n)n.insertAdjacentHTML('beforeend',h)}})};
// ---------- присутствие (9.5): кто сейчас в приложении; не раскрываем кабинет и админку ----------
const PRES_TTL=15e4,PNAME={order:'Заказ',prep:'Заготовки',sched:'График',writeoff:'Списание',recv:'Приёмка'};let presTm=0,presSig='',presAt=0,PRO=[],PRSIG='';
const presMe=()=>{const c=L.draft.cook||L.me;return c&&c.id?{id:String(c.id),n:String(c.n||'')}:null};
const presSnap=()=>({c:presMe(),p:PNAME[tab]||'',v:VER});
const presSend=async force=>{if(DEMO||!DB||!navigator.onLine||isObs()||ghOn())return;const s=presSnap(),sg=JSON.stringify(s);if(sg===presSig&&!force)return;try{await api('PUT','meta/pres/'+DEV,{...s,t:Date.now()});presSig=sg;presAt=Date.now()}catch(e){}};
const presSoon=()=>{if(DEMO||!DB)return;clearTimeout(presTm);presTm=setTimeout(presSend,600)};
const presClean=async()=>{const now=Date.now(),dl={};for(const[key,lim]of[['pres',36e5],['live',72e5]]){const o=(DATA.meta||{})[key];if(o&&typeof o==='object')Object.keys(o).forEach(k=>{const v=o[k];if(k!==DEV&&(!v||typeof v!=='object'||now-(Number(v.t)||0)>lim))dl[key+'/'+k]=null})}const ks=Object.keys(dl).slice(0,40);if(!ks.length)return;try{const p={};ks.forEach(k=>p[k]=null);await api('PATCH','meta',p);ks.forEach(k=>{const[a,b]=k.split('/');if(DATA.meta&&DATA.meta[a])delete DATA.meta[a][b]})}catch(e){}};
const presBeat=()=>{if(document.hidden||Date.now()-liveAct>6e5)return;if(Date.now()-presAt>5e4){presSend(true);presClean()}else presSoon()};
const presOthers=()=>{const pr=(DATA.meta||{}).pres;if(!pr||typeof pr!=='object')return[];const now=Date.now(),me=(L.draft.cook||L.me||{}).id,m=new Map(),names=Object.values(PNAME);
Object.entries(pr).forEach(([k,v])=>{if(k===DEV||!v||typeof v!=='object'||now-(Number(v.t)||0)>PRES_TTL)return;const c=v.c&&v.c.id&&v.c.n?{id:String(v.c.id),n:String(v.c.n)}:null;if(c&&c.id===me)return;const key=c?c.id:'?'+k,o=m.get(key),t=Number(v.t)||0;if(!o||t>o.t)m.set(key,{k,c,p:names.includes(v.p)?String(v.p):'',t})});
return[...m.values()].sort((a,b)=>b.t-a.t)};
const rPres=()=>{const b=$('#presb');if(!b)return;const o=PRO;if(!o.length){b.hidden=true;b.innerHTML='';b.dataset.k='';return}
if(b.dataset.k===PRSIG&&!b.hidden)return;b.dataset.k=PRSIG;const was=b.open,nm=x=>x.c?x.c.n:'Кто-то',col=x=>x.c?cookColor(x.c.id):'var(--mu)';b.hidden=false;
b.innerHTML=`<summary class="wrapt"><i class="prd" aria-hidden="true"></i>В сети: <b>${o.slice(0,3).map(x=>esc(nm(x))).join(' · ')}${o.length>3?' +'+(o.length-3):''}</b></summary><div class="prl">`+o.map(x=>`<div class="prw"><i class="lvd" style="--c:${col(x)}"></i><b>${esc(nm(x))}</b><small>${x.p?esc(x.p):'в приложении'}</small></div>`).join('')+`</div>`;b.open=was};
const presCheck=()=>{const o=presOthers(),sg=JSON.stringify(o.map(x=>[x.k,x.p,x.c&&x.c.n]));if(sg===PRSIG&&PRO.length===o.length)return;PRSIG=sg;PRO=o;rPres()};
{const act=()=>{const n=Date.now(),was=liveAct;if(n-was<1500)return;liveAct=n;if(n-was>18e5){try{liveSoon();presSoon()}catch(e){}}};['pointerdown','keydown','touchstart','scroll'].forEach(ev=>addEventListener(ev,act,{passive:true,capture:true}));addEventListener('visibilitychange',()=>{if(!document.hidden){liveAct=Math.max(liveAct,Date.now()-1);try{presSoon();liveSoon()}catch(e){}}})}
// реестр устройств: devices/<DEV> — читает только шеф (последний вход, версия, неотправленное)
const uaShort=()=>{const u=navigator.userAgent||'',os=/iPhone|iPad|iPod/.test(u)?'iOS':/Android/.test(u)?'Android':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':'?';let st='';try{st=(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?'PWA':'браузер'}catch(e){}return(os+' · '+st+(/Telegram/i.test(u)?' · Telegram':'')).slice(0,40)};
const devSend=async()=>{if(DEMO||!DB||!navigator.onLine||document.hidden)return;const now=Date.now(),last=Number(LS.get('vip3-dv',0))||0;if(now-last<6e5)return;try{await api('PUT','devices/'+DEV,{t:now,v:VER,...(presMe()?{c:presMe()}:{}),q:L.out.length+((L.hold&&L.hold.length)||0),u:uaShort()});LS.set('vip3-dv',now)}catch(e){if(e&&[400,401,403,404].includes(e.status))LS.set('vip3-dv',now)}};

const liveCheck=()=>{const mine=((DATA.meta||{}).live||{})[DEV];if(mine&&!liveSnap()&&!liveSig&&DB&&!DEMO){liveSig='x';liveSend(true).then(()=>{liveSig=''})}
const o=liveOthers(),sg=JSON.stringify(o.map(x=>[x.k,x.t]));if(sg===LVSIG)return;LVSIG=sg;LVO=o;LVMAP=new Map();o.forEach(x=>x.items.forEach(i=>{const a=LVMAP.get(i.id)||[];a.push({x,i});LVMAP.set(i.id,a)}));if(tab==='order')rLive()};
const row=p=>{const it=L.draft.items[p.id],i=esc(p.id);return `<div class="it${it?' on':''}${it&&it.urg?' urg':''}" data-r="${i}"><div class="n">${esc(p.n)}${ugBtn(p.id,it&&it.urg)}${livePills(p.id)}</div>${it?stepper(it):`<button data-a="add" data-id="${i}" aria-label="Добавить">＋ ${esc(L.lu[p.id]||p.u)}</button>`}${ed()?`<button class="x" data-a="editp" data-id="${i}" aria-label="Изменить">✎</button><button class="x" data-a="delp" data-id="${i}" aria-label="Удалить товар">✕</button>`:''}</div>`};
const chipsFor=(act,sel)=>team().map(k=>`<button class="chip${sel&&sel.id===k.id?' on':''}" data-a="${act}" data-id="${k.id}">${esc(k.n)}<small>${esc(k.r)}</small></button>`).join('')||'<span style="color:var(--mu)">Повара не добавлены — обратитесь к руководителю</span>';
const rCooks=()=>{$('#cooks').innerHTML=chipsFor('pick',L.draft.cook);try{rBarS()}catch(e){}};
const rPCooks=()=>{$('#pcooks').innerHTML=chipsFor('me',L.me)};
const rCats=()=>{const cs=cats(),n=s=>cs.find(c=>c.id===s);$('#cats').innerHTML=`<button class="chip${cat==='all'?' on':''}" data-a="cat" data-id="all">Все</button>`+cs.map(c=>`<button class="chip${cat===c.id?' on':''}" data-a="cat" data-id="${c.id}">${c.e} ${esc(c.n.split(' и ')[0].split(',')[0])}</button>`).join('')+`<button class="chip" data-a="newg">＋ Группа</button>`+(ed()&&n(cat)&&n(cat).g?`<button class="chip" data-a="editg">✎ Группа</button><button class="chip" style="color:var(--rd)" data-a="delg">🗑 Удалить группу</button>`:'')};
const ccGet=()=>{const m=LS.get('vip3-cc',{});return m&&typeof m==='object'?m:{}};
const rList=()=>{const q=qs.trim().toLowerCase(),cs=cats();let h='';const ps=prods().filter(p=>(cat==='all'||p.c===cat)&&(!q||p.n.toLowerCase().includes(q)));
// 9.9.29: разделы списка можно сворачивать (нажатие на заголовок); «Свернуть все» — одной кнопкой. Выбранные товары остаются видны в счётчике. При поиске всё раскрыто.
const cc=cat==='all'&&!q?ccGet():{};let nc=0;
for(const c of cs){const g=ps.filter(p=>p.c===c.id);if(g.length){if(cat==='all'&&!q){const col=!!cc[c.id],ns=g.filter(p=>L.draft.items[p.id]).length;if(col)nc++;h+=`<button type="button" class="gh gt${col?' col':''}" data-a="cgt" data-id="${esc(c.id)}" aria-expanded="${!col}"><i aria-hidden="true">${col?'▸':'▾'}</i> ${c.e} ${esc(c.n)}<small>${col?g.length+(ns?' · ✓ в заказе: '+ns:''):''}</small></button>`+(col?'':g.map(row).join(''))}else h+=(q?`<div class="gh">${c.e} ${esc(c.n)}</div>`:'')+g.map(row).join('')}}
if(h&&cat==='all'&&!q&&cs.length>3)h=`<div class="cgbar"><button type="button" class="g" data-a="cgall" data-id="${nc?'0':'1'}">${nc?'▾ Развернуть все разделы':'▸ Свернуть все разделы'}</button></div>`+h;
$('#list').innerHTML=h||`<div class="em">Ничего не найдено.<br>Нажмите «＋ Товар», чтобы добавить.</div>`;rLive()};
const sumDn=()=>{$('#dnsum').textContent='📅 Поставка '+day(L.draft.date)+(L.draft.note?' · 💬 '+L.draft.note.slice(0,22):'')};
const placeInd=()=>{const nav=document.querySelector('.tabs'),on=nav&&nav.querySelector('.tab.on'),ind=nav&&nav.querySelector('.tabind');if(!on||!ind)return;if(!on.offsetWidth)return;ind.style.width=on.offsetWidth+'px';ind.style.transform='translateX('+on.offsetLeft+'px)';nav.classList.add('ind')};
const rBarS=()=>{const e=$('#rvs');if(!e)return;const it=dI();if(!it.length){e.textContent='Добавьте товары';return}const u=it.filter(i=>i.urg).length,c=L.draft.cook;e.textContent=(u?'🚨 '+u+' · ':'')+(c?c.n:'выберите повара')};
const rBar=()=>{$('#cnt').textContent=cnt()?cnt()+' поз.':'пусто';rBarS();setDp($('#date'),L.draft.date);$('#note').value=L.draft.note;fitNote();sumDn();try{rBack()}catch(e){console.error('rBack',e)}};
function fitNote(){const n=$('#note');if(!n||!n.scrollHeight)return;n.style.height='auto';n.style.height=Math.min(n.scrollHeight+2,260)+'px'}
const rRev=()=>{const it=dI(),c=L.draft.cook,nu=it.filter(i=>i.urg).length;$('#rc').innerHTML=c?esc(c.n)+' — '+esc(c.r):'<span style="color:var(--rd)">не выбран</span>';
{const m=$('#rvm');if(m)m.innerHTML=`<span class="rvc">📅 ${esc(day(L.draft.date))}</span><span class="rvc${c?'':' bad'}">👨‍🍳 ${c?esc(c.n):'повар не выбран'}</span>`+(L.draft.note?`<span class="rvc">💬 ${esc(String(L.draft.note).slice(0,40))}</span>`:'');const sm=$('#rvsum');if(sm)sm.innerHTML=it.length?`Всего: <b>${it.length}</b> поз.${nu?` · 🚨 срочно: <b>${nu}</b>`:''}`:''}
$('#rb').innerHTML=it.length?it.sort((a,b)=>COL.compare(a.n,b.n)).map(i=>`<div class="it on${i.urg?' urg':''}"><div class="n">${esc(i.n)}${ugBtn(i.id,i.urg)}</div>${stepper(i)}<button class="x" data-a="rm" data-id="${esc(i.id)}">✕</button></div>`).join(''):'<div class="em">Список пуст</div>'};
let pwvAt=0;const PWS=new Set();
const pwShow=(sel,uid)=>{const e=$(sel);if(!e)return;if(!isAdmin()){e.hidden=true;return}e.hidden=false;const p=pwOf(uid);e.innerHTML=p?`🔑 Текущий пароль: <b class="pwt" id="${sel.slice(1)}v">${PWS.has(uid)?esc(p):'••••••'}</b> <button type="button" class="g pwe" data-a="pwtog" data-id="${esc(uid||'')}" aria-label="Показать или скрыть пароль">👁</button>`:'🔑 Текущий пароль не сохранён (задан раньше). Задайте новый — и он будет виден здесь.'};
const pwOf=uid=>{const v=uid&&(DATA.pwv||{})[uid];return typeof v==='string'?v:''};
async function pwvLoad(){if(!isAdmin()||DEMO||!DB||Date.now()-pwvAt<20000)return;pwvAt=Date.now();try{const d=await jget('pwv');const nx=d&&typeof d==='object'?d:{};if(sig(nx)!==sig(DATA.pwv||{})){put('/pwv',nx);try{rTeam()}catch(e){}try{rObl()}catch(e){}}}catch(e){}}
// 9.9.29: «не внёс часы» — для шефа: рабочие дни по графику за неделю, по которым повар ничего не записал в кабинет
const hrChief=id=>{const k=team().find(x=>x.id===id);return !!(k&&k.ch)};
const hrMissAdm=id=>{if(!isAdmin()||hrChief(id))return[];const p=PAYROLL()[id]||{};if(!p.key||!DATA.acctU)return[];const u=DATA.acctU[id]||{},S=(DATA.sched||{})[id]||{},out=[],t0=calToday();for(let k=-6;k<=0;k++){const d=dAdd(k,t0);if(hrEnd(d)>Date.now()||!isWork(S[d])||(u.in||{})[d])continue;if(p.hours&&p.hours[d]!==undefined&&p.hours[d]!==null)continue;out.push(d)}return out};
let hrLd=0;
// 9.9.30: у шефа в «Команде» ведомость (payroll) и кабинеты могут быть ещё не загружены — подгружаем сами и обновляем не чаще раза в минуту
const hrLoad=async()=>{try{if(!DATA.payroll){const d=await jget('payroll','',true);if(d&&typeof d==='object'){put('/payroll',d);dirty('payroll')}}}catch(e){}await loadIn()};
const pwTag=raw=>{const u=raw.uid;if(!u)return'';const p=pwOf(u);return ' · 🔑 '+(p?`<b class="pwt" data-a="pwtog" data-id="${esc(u)}" role="button" tabindex="0" title="Нажмите, чтобы показать пароль">${PWS.has(u)?esc(p):'••••••'}</b>`:'<span class="pwt mu">пароль не сохранён — задайте 🔑 заново</span>')};
const hrTag=id=>{const m=hrMissAdm(id);return m.length?` · <b class="hrm" data-a="hrrem" data-id="${esc(id)}" role="button" tabindex="0" title="Нажмите — отправить напоминание">⏱ не внёс часы: ${m.length} дн. 🔔</b>`:''};
const rTeam=()=>{try{pwMig()}catch(e){}try{pwvLoad();if(isAdmin()&&!DEMO&&Date.now()-hrLd>6e4){hrLd=Date.now();hrLoad().then(()=>{try{rTeam()}catch(e){}},()=>{})}}catch(e){}{const e=$('#adsT');if(e)e.textContent=team().length?String(team().length):''}$('#tl').innerHTML=team().length?team().map(k=>`<div class="it"><div class="n">${esc(k.n)}<i>${esc(k.r)}${k.u?' · @'+esc(k.u):''}${k.virtual?'':k.ac?' · ✅ может войти':' · ⛔ нет доступа — задайте 🔑'}${k.virtual||!k.ac?'':pwTag((DATA.team||{})[k.id]||{})}${hrTag(k.id)}</i></div>${k.virtual?'':`<button class="x" data-a="paypw" data-id="${esc(k.id)}" aria-label="Пароль" title="Пароль повара">🔑</button>`}<button class="x" data-a="cuser" data-id="${esc(k.id)}" aria-label="Username" title="Username">@</button>${k.virtual?'':`<button class="x" data-a="delc" data-id="${esc(k.id)}">✕</button>`}</div>`).join(''):'<div class="em">Добавьте поваров с должностями</div>'};
const rAdm=()=>{rDs();try{rBk()}catch(e){}{const e=$('#adsC');if(e){const h2=Object.keys(cat0().hidden||{}).length;e.textContent=ed()?'правка ВКЛ':(h2?'скрыто: '+h2:'')}}const b=$('#edb');b.textContent='Режим правки товаров: '+(ed()?'ВКЛ':'выкл');b.className=ed()?'d':'';const h=Object.keys(cat0().hidden||{}).length,u=$('#unh');u.textContent='Вернуть скрытые ('+h+')';u.disabled=!h};
const nt=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();let qb=0,tk=null;
const PU=['порц','кг','г','л','мл','шт','уп','кор','пак','бан','бут','пуч'];
const PCATS0=[['cut','🔪','Нарезка'],['sauce','🥫','Соусы'],['hot','🍲','Горячее'],['cold','🥗','Холодное'],['meat','🥩','Мясо и рыба'],['side','🍚','Гарниры'],['dess','🍰','Десерты'],['bake','🥖','Выпечка и тесто'],['other','📦','Другое']];
let lf='all',CL=null,psec=LS.get('vip3-psec','main'),bqt=(v=>v==='prep'||v==='info'?v:'')(LS.get('vip3-bqt','')),svd=null,pc=null,acctData=null,ses=null,cabPick=null,idleT=0,hideT=0,inBusy=0;
const seenRows=new Set(),justDone=new Set(),justSrv=new Set(),canServe=()=>isAdmin()||(!!AU.rt&&ROLE==='obs'),isSv=t=>!!(t&&t.sd),isPrepd=t=>!!(t&&(t.done||t.sd));
const pcats=()=>PCC||(PCC=[...PCATS0.slice(0,-1),...Object.entries(DATA.prepCats||{}).filter(([k,v])=>v&&v.n).sort((a,b)=>(a[1].o||0)-(b[1].o||0)).map(([k,v])=>[k,v.e||'🏷️',v.n]),PCATS0[PCATS0.length-1]]);
const catById=k=>pcats().find(c=>c[0]===k);
const pk=i=>{const k=(i&&i.k)||'other';return catById(k)?k:'other'},pcIcon=k=>(catById(k)||PCATS0[PCATS0.length-1])[1];
const inSec=g=>psec==='banq'?g==='banq':g!=='banq';
const matchF=i=>inSec(i.g)&&(lf==='all'||(lf==='unk'?i.ks==='?':pk(i)===lf));
const curK=()=>(lf!=='all'&&lf!=='banq'&&lf!=='unk')?lf:'other';
const norm2=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const STOP=new Set(['для','на','из','по','под','над','при','без','или','что','как','все','его','ее','их','это']);
const toks=s=>norm2(s).split(' ').filter(w=>w.length>=3&&!STOP.has(w));
const DICT={
cut:[['нарез',2],['порез',2],['нашинк',2],['шинк',2],['почист',2],['очист',2],['чистк',2],['измельч',2],['кубик',2],['брусоч',2],['солом',1.5],['слайс',2],['кольц',1],['лук',1.5],['морков',1.5],['огур',1],['помидор',1],['томат',1],['болгар',1],['капуст',1],['зелен',1.5],['укроп',1.5],['петруш',1.5],['кинз',1.5],['базилик',1.5],['редис',1.5],['сельдер',1.5],['чеснок',1.5],['имбир',1.5],['кабач',1],['баклаж',1],['гриб',1],['шампин',1],['перец',1],['чили',1],['овощ',1],['картоф',1]],
sauce:[['соус',3],['заправк',3],['майонез',3],['кетчуп',3],['горчиц',3],['песто',3],['маринад',2.5],['дрессинг',3],['аджик',3],['ткемали',3],['наршараб',3],['бальзам',1.5],['глазур',2],['сироп',2],['терияки',3],['барбекю',2],['чимичурри',3],['сальс',3],['гуакамол',3],['хумус',2],['томатн',2]],
hot:[['суп',3],['бульон',3],['борщ',3],['солянк',3],['харчо',3],['щи',3],['рассольник',3],['уха',3],['том ям',3],['жарк',1.5],['жарить',1.5],['обжар',1.5],['запек',2],['запеч',2],['туш',2],['свар',1.5],['отвар',1.5],['рагу',3],['плов',3],['каш',2],['лазань',3],['ризотто',3],['жюльен',3],['гриль',1]],
cold:[['салат',3],['окрошк',3],['закуск',3],['холодец',3],['заливн',3],['карпаччо',3],['тартар',2],['брускет',3],['канапе',3],['сэндвич',2],['бутерброд',2],['цезар',3],['греческ',3],['оливье',3],['винегрет',3],['шуб',2],['паштет',3],['рулет',2],['ассорти',2],['тарталет',3],['ролл',1],['суши',2],['сашими',2]],
meat:[['мяс',3],['говяд',3],['говяж',3],['свинин',3],['баранин',3],['телятин',3],['кури',3],['куриц',3],['курин',3],['цыпл',3],['грудк',2.5],['бедр',2],['крыл',2],['филе',2],['фарш',3],['котлет',3],['колбас',2],['сосиск',2],['бекон',2],['ветчин',2],['стейк',3],['ребр',3],['шашлык',3],['утк',3],['индейк',3],['печень',3],['рыб',3],['лосос',3],['семг',3],['форел',3],['креветк',3],['кальмар',3],['мидии',3],['мидий',3],['осьминог',3],['краб',3],['треск',3],['судак',3],['дорад',3],['сибас',3],['тунец',3],['угор',3],['вакуум',1.5],['вакум',1.5],['замарин',1.5],['бургер',2],['люля',3],['кебаб',3],['тефтел',3]],
side:[['гарнир',3],['рис',2.5],['гречк',3],['макарон',3],['спагетти',3],['паст',2.5],['булгур',3],['кускус',3],['пюре',3],['картофел',1.5],['фри',2],['лапш',3],['нут',2],['чечевиц',3],['полент',3],['ньокк',3],['перловк',3],['пшен',1.5],['киноа',3]],
dess:[['десерт',3],['торт',3],['пирожн',3],['тирамису',3],['чизкейк',3],['мусс',3],['панакот',3],['мороженое',3],['сорбет',3],['крем',2],['бисквит',3],['эклер',3],['профитрол',3],['карамел',2],['шоколад',2],['варень',2],['джем',2],['конфитюр',2],['желе',3],['пудинг',3],['штрудел',3],['ягод',1.5],['клубник',1.5],['сладк',1.5],['печенье',3]],
bake:[['тест',3],['выпечк',3],['хлеб',3],['булк',3],['пицц',3],['лепеш',3],['лаваш',3],['багет',3],['пирог',3],['пирожк',3],['круассан',3],['блин',3],['олад',3],['вареник',3],['пельмен',3],['мант',3],['хинкал',3],['чебурек',3],['самс',3],['фокач',3],['чиабатт',3],['сухар',2],['гренк',2],['мук',2],['дрожж',2],['замес',2]]};
function classify(text){const n=norm2(text);if(!n)return{k:'other',ks:'?'};const lib=libItems();
const ex=lib.find(i=>norm2(i.t)===n&&i.ks==='user'&&i.k&&i.k!=='other'&&catById(i.k));if(ex)return{k:ex.k,ks:'auto'};
const sc={},add=(k,v)=>{sc[k]=(sc[k]||0)+v},ws=toks(text);
for(const k in DICT)for(const[st,w]of DICT[k]){if(st.indexOf(' ')>=0){if(n.indexOf(st)>=0)add(k,w)}else if(ws.some(x=>x.indexOf(st)===0))add(k,w)}
const votes={};lib.forEach(i=>{if(i.ks!=='user'||!i.k||i.k==='other'||!catById(i.k))return;toks(i.t).forEach(w=>{const v=votes[w]=votes[w]||{};v[i.k]=(v[i.k]||0)+1})});
ws.forEach(w=>{const v=votes[w];if(!v)return;const tot=Object.values(v).reduce((a,b)=>a+b,0);for(const k in v)add(k,2.5*v[k]/tot)});
const r=Object.entries(sc).sort((a,b)=>b[1]-a[1]);if(!r.length)return{k:'other',ks:'?'};const s1=r[0][1],s2=r[1]?r[1][1]:0;
return(s1>=2&&s1-s2>=0.75)?{k:r[0][0],ks:'auto'}:{k:'other',ks:'?'}}
let autoBusy=0;
const autoLib=()=>{if(autoBusy)return;autoBusy=1;libItems().filter(i=>!i.ks).slice(0,40).forEach(i=>{if(i.k&&i.k!=='other'){mut('PATCH','prepLibrary/'+i.id,{ks:'user'});return}const cl=classify(i.t);mut('PATCH','prepLibrary/'+i.id,{k:cl.k,ks:cl.ks})});autoBusy=0};
const rFil=()=>{if(lf!=='all'&&lf!=='unk'&&lf!=='banq'&&!catById(lf))lf='all';const unk=libItems().filter(i=>i.ks==='?').length,h=`<button class="chip${lf==='all'?' on':''}" data-a="lfil" data-id="all">Все</button>`+pcats().map(c=>`<button class="chip${lf===c[0]?' on':''}" data-a="lfil" data-id="${esc(c[0])}">${esc(c[1])} ${esc(c[2])}</button>`).join('')+(isAdmin()?'<button class="chip addcat" data-a="catmgr">＋ Категория</button>':'')+(unk?`<button class="chip${lf==='unk'?' on':''}" data-a="lfil" data-id="unk">❓ Без категории · ${unk}</button>`:'');['#qfil','#libfil'].forEach(s=>{const e=$(s);if(e)e.innerHTML=h})};
const CLOSE_ITEMS=['Кухня в порядке','Розетки выключены','Фритюр выкл.','Печь пекаря выкл.','Плита хол. цеха: вилка вынута','Кнопки 4, 6, 7, 9 выкл.','Холодильники: температура по табличкам — в норме','Тестомес чистый','Чисто на кухне','Мусор вынесен'];
const SELK=[['ord','🧾','Заказ'],['wo','🗑','Списания сегодня'],['prep','📋','Заготовки на завтра'],['bq','🎉','Банкет на завтра'],['left','🔁','Осталось с сегодня'],['shift','⏰','Смена на завтра'],['close','🔒','Закрытие кухни']];
const sdAvail=(o,hasOrd)=>{const P=tomorrowParts(),wn=woRows(dAdd(0)).length,c=(n,w)=>n?n+' '+rupl(n,w):'нет',pz=['позиция','позиции','позиций'];
return{ord:{n:hasOrd?o.items.length:0,s:hasOrd?c(o.items.length,pz):'корзина пуста'},wo:{n:wn,s:c(wn,pz)},prep:{n:P.np,s:c(P.np,['заготовка','заготовки','заготовок'])},
bq:{n:P.nb,s:P.nb?P.nb+' '+rupl(P.nb,['банкет','банкета','банкетов'])+(P.nd?' · '+P.nd+' '+rupl(P.nd,['блюдо','блюда','блюд']):''):'нет'},left:{n:P.nl,s:c(P.nl,pz)},shift:{n:P.ns,s:c(P.ns,['повар','повара','поваров'])+(P.ns&&P.nt?' · время не указано: '+P.nt:'')},close:{n:1,s:CLOSE_ITEMS.length+' пунктов'}}};
const sdDefault=(o,hasOrd,av)=>{const all=!hasOrd||o.date===dAdd(1),on=k=>all&&av[k].n>0?1:0;return{ord:hasOrd?1:0,wo:on('wo'),prep:on('prep'),bq:on('bq'),left:on('left'),shift:on('shift'),close:hasOrd?1:0}};
const sendPanel=(o,hasOrd)=>new Promise(res=>{const d=$('#dcl'),av=sdAvail(o,hasOrd),sel=sdDefault(o,hasOrd,av),sv=LS.get('vip3-sel',null),st=CLOSE_ITEMS.map(()=>0);
if(sv&&sv.d===dAdd(0)&&sv.s&&typeof sv.s==='object')for(const[k]of SELK)if(k!=='ord'&&k in sv.s)sel[k]=sv.s[k]?1:0;
for(const[k]of SELK)if(k!=='close'&&!av[k].n)sel[k]=0;
const draw=()=>{const S=CL;if(!S)return;const n=S.st.reduce((a,b)=>a+b,0),sc=!!S.sel.close;
$('#sdl').innerHTML=SELK.map(([k,e,t])=>{const a=S.av[k],dis=!a.n,on=!dis&&!!S.sel[k];return `<button class="spr${on?' on':''}${dis?' dis':''}" data-a="sdt" data-id="${k}" aria-pressed="${on}"${dis?' disabled':''}><span class="ck">${on?'✓':''}</span><span class="spn"><b>${e} ${t}</b><small>${esc(a.s)}</small></span></button>`}).join('');
const ck=$('#sdck');if(ck&&document.activeElement!==ck){const k=team(),cur=S.o.cook&&S.o.cook.id||'';ck.innerHTML=(cur?'':'<option value="">Выберите…</option>')+k.map(c=>`<option value="${esc(c.id)}"${c.id===cur?' selected':''}>${esc(c.n)}${c.pw?' 🔒':''}</option>`).join('')}
$('#sdc').hidden=!sc;$('#clist').innerHTML=CLOSE_ITEMS.map((x,i)=>`<button class="cl${S.st[i]?' on':''}" data-a="clchk" data-id="${i}"><span class="ck">${S.st[i]?'✓':''}</span><span>${esc(x)}</span></button>`).join('');$('#cprog').textContent=`${n} из ${CLOSE_ITEMS.length}`;
const any=SELK.some(([k])=>S.sel[k]);$('#cgo').disabled=!any||(sc&&n<CLOSE_ITEMS.length)};
const refresh=()=>{const S=CL;if(!S||!d.open)return;const nv=sdAvail(S.o,S.hasOrd),df=sdDefault(S.o,S.hasOrd,nv),a0=JSON.stringify(S.av);for(const[k]of SELK){if(k==='close'||k==='ord')continue;const had=S.av[k].n>0;if(!nv[k].n)S.sel[k]=0;else if(!had&&!S.tch[k])S.sel[k]=sv&&sv.d===dAdd(0)&&sv.s&&k in sv.s?(sv.s[k]?1:0):df[k]}S.av=nv;if(JSON.stringify(nv)!==a0)draw()};
CL={st,draw,res,sel,av,o,hasOrd,refresh,tch:{}};draw();snd.ask();vib(40);d.onclose=()=>res(false);d.oncancel=()=>res(false);d.showModal()});
const composeMsg=(o,sel,orderIn)=>{const parts=[],td=dAdd(0);
if(orderIn)parts.push(msg({...o,closed:false},false));else parts.push(`📋 Сводка кухни · ${day(td)}`+(o.cook?`\n👨‍🍳 ${o.cook.n}${o.cook.r?', '+o.cook.r:''}`:'')+`\n🕒 ${tm(Date.now())}`);
if(sel.wo){const rows=woRows(td);if(rows.length)parts.push(writeoffMessage(td,rows))}
const tb=tomorrowBlock(sel);if(tb)parts.push(tb);
if(sel.close&&o.cook)parts.push('🔒 Кухня закрыта ✓ (проверил: '+o.cook.n+')');
return parts.join('\n\n')};
const composeExtra=(o,sel)=>{const p=[],td=dAdd(0);if(sel.wo){const rows=woRows(td);if(rows.length)p.push(writeoffMessage(td,rows))}const tb=tomorrowBlock(sel);if(tb)p.push(tb);return p.join('\n\n')};
const guestsOf=d=>{const g=Number(((DATA.prepMeta||{})[d]||{}).guests);return g>0?g:0};
const okTm=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v),svKey=v=>{const m=+v.slice(0,2)*60+ +v.slice(3);return m<360?m+1440:m},svSort=(a,b)=>{const x=okTm(a.sv),y=okTm(b.sv);if(x&&y)return svKey(a.sv)-svKey(b.sv)||(a.c||0)-(b.c||0);if(x!==y)return x?-1:1;return(a.c||0)-(b.c||0)};
const tmHl=d=>d[0]>='3'?1:(d.length>=2&&+d.slice(0,2)<=23?2:1);
const tmTyping=raw=>{const d=String(raw).replace(/\D/g,'').slice(0,4);if(d.length<2)return d;const hl=tmHl(d),r=d.slice(hl,hl+2);return d.slice(0,hl)+(r?':'+r:'')};
const normTm=v=>{v=String(v==null?'':v).trim();if(!v)return'';let h,m;const c=/^(\d{1,2})\s*[:.\-]\s*(\d{1,2})$/.exec(v);
if(c){h=c[1];m=c[2].length===1?c[2]+'0':c[2]}else{const d=v.replace(/\D/g,'').slice(0,4);if(!d)return'';const hl=tmHl(d),r=d.slice(hl,hl+2);h=d.slice(0,hl);m=r===''?'00':r.length===1?r+'0':r}
if(+h>23||+m>59)return'';const o=h.padStart(2,'0')+':'+m;return okTm(o)?o:''};
// ---------- 9.9.19: своё меню (без цен), цеха, группировка заготовок банкета ----------
// Меню лежит в plan/menu = {c:{<cid>:{n,o,s}}, i:{<iid>:{n,c,o,s?,h?}}} (s — цех: c|h|p|d|o|b; h:1 — скрыто). Пока шеф ничего не менял, берётся встроенное меню (MENU_SEED).
const MN_ST=[['c','🥗','Холодный цех','#0ea5e9'],['h','🔥','Горячий цех','#f97316'],['p','🍕','Пицца','#eab308'],['d','🍰','Десерты','#ec4899'],['o','🥫','Прочее','#94a3b8'],['b','🍹','Бар','#22c55e']];
const MENU_SEED=[
['c01',"Холодные закуски",'c',["Мясной сет", "Винный сет", "Овощной сет", "Ассорти из сырокопчёных колбас", "Водка сет", "Слабосолёная форель", "Окрошка с курицей", "Ассорти брускет", "Оливки / маслины"]],
['c03',"Салаты",'c',["Цезарь с курицей", "Цезарь с форелью", "Салат с хрустящими баклажанами", "Салат греческий", "Салат с ростбифом", "Салат с утиной грудкой"]],
['c02',"Закуски к пиву",'h',["Пивной сет №1", "Пивной сет №2", "Креветки жареные / отварные", "Крылья баффало", "Сырные шарики", "Гренки чесночные", "Луковые кольца с чесночным соусом", "Хлебная корзина"]],
['c04',"Горячие блюда",'h',["Стейк из форели под сливочно-икорным соусом", "Блюдо от шефа (корейка на кости)", "Гармония (курочка с сыром и ризотто)", "Розовое ризотто с форелью", "ВИАЙПИ", "Минтай в кляре с ризотто", "Мидии в соусе том-ям", "Мидии в сливочном соусе", "Том-ям с морепродуктами"]],
['c05',"Паста",'h',["Паста с форелью и шпинатом", "Паста карбонара"]],
['c06',"Гарниры",'h',["Картофель фри", "Картофель по-деревенски", "Овощи гриль"]],
['c07',"Пицца",'p',["Пицца Гавайская", "Пицца Квадро формаджи", "Пицца Пепперони", "Пицца Цезарь", "Пицца Маргарита", "Пицца Мясная", "Пицца Дель маре", "Моя пицца (конструктор) — томатная основа", "Моя пицца (конструктор) — сливочная основа"]],
['c08',"Добавки к пицце",'p',["Ростбиф (добавка к пицце)", "Буженина (добавка к пицце)", "Ветчина (добавка к пицце)", "Бекон (добавка к пицце)", "Пепперони (добавка к пицце)", "Филе куриное (добавка к пицце)", "Помидоры (добавка к пицце)", "Шампиньоны (добавка к пицце)", "Лук красный (добавка к пицце)", "Сыр дор блю (добавка к пицце)", "Ананас (добавка к пицце)"]],
['c09',"Десерты",'d',["Фруктовая ваза", "Мороженое", "Десерты в ассортименте"]],
['c10',"Соусы",'o',["Соус чесночный", "Соус барбекю", "Соус сырный", "Соус сладкий чили", "Соус терияки"]]];
let bgrp=LS.get('vip3-bgrp','t')==='st'?'st':'t',MNM=null,MNV=-1,bqLastSel='',bqTouch=0,TTX=new Set((()=>{try{const a=JSON.parse(LS.get('vip3-ttx','[]'));return Array.isArray(a)?a.filter(x=>typeof x==='string').slice(0,200):[]}catch(e){return[]}})()),TTXE=TTX;
function mnStId(v){return MN_ST.some(x=>x[0]===v)?v:'o'}
function mnStGuess(n){n=String(n||'').toLowerCase().replace(/ё/g,'е');
if(/пицц/.test(n))return'p';
if(/десерт|торт|мороженое|фрукт|ваз[аы]|пирожн|чизкейк|эклер|панна/.test(n))return'd';
if(/напит|коктейл|лимонад|морс|алкогол|шампанск|коньяк|виски|(?:^|[^а-я])(?:сок|вода|воды|чай|кофе|вино|пиво)(?![а-я])/.test(n))return'b';
if(/холодн|салат|закуск|нарезк|ассорти|брускет|окрошк|канапе|колбас|оливк|слабосол|(?:^|[^а-я])сет(?![а-я])/.test(n))return'c';
if(/горяч|стейк|суп|ризотто|паста|мидии|картоф|гриль|жарен|крыл|гренк|кольц|шашлык|котлет|курочк|курица|минтай|том-?ям|борщ|плов|гарнир|овощи/.test(n))return'h';
return'o'}
function mnu(){if(MNM&&MNV===DV)return MNM;
const pm=(DATA.plan||{}).menu,own=!!(pm&&typeof pm==='object'&&(pm.c||pm.i)),cats=[],items=[];
if(own){const cc=pm.c&&typeof pm.c==='object'?pm.c:{},ii=pm.i&&typeof pm.i==='object'?pm.i:{};
Object.entries(cc).forEach(([id,v])=>{if(v&&typeof v==='object'&&v.n)cats.push({id,n:String(v.n).slice(0,40),s:mnStId(v.s),o:Number(v.o)||0,items:[]})});
Object.entries(ii).forEach(([id,v])=>{if(v&&typeof v==='object'&&v.n)items.push({id,n:String(v.n).slice(0,80),c:String(v.c||''),s:MN_ST.some(x=>x[0]===v.s)?v.s:'',o:Number(v.o)||0,h:v.h?1:0})})}
else MENU_SEED.forEach((c,ci)=>{cats.push({id:c[0],n:c[1],s:c[2],o:ci,items:[]});c[3].forEach((n,k)=>items.push({id:c[0]+'i'+String(k+1).padStart(2,'0'),n,c:c[0],s:'',o:k,h:0}))});
cats.sort((a,b)=>a.o-b.o||(a.id<b.id?-1:1));const cm={},byId={},byName={};cats.forEach(c=>{cm[c.id]=c});
items.sort((a,b)=>a.o-b.o||(a.id<b.id?-1:1)).forEach(i=>{const c=cm[i.c];if(!c)return;i.st=i.s||c.s;c.items.push(i);byId[i.id]=i;const k=nt(i.n);if(k&&!byName[k])byName[k]=i});
MNV=DV;return MNM={own,cats,cm,byId,byName,count:Object.keys(byId).length}}
// цех блюда: по пункту меню (mi), по названию, по сохранённому st, по словам в названии
function stOf(t){const m=mnu();let i=t&&t.mi?m.byId[t.mi]:null;if(!i&&t)i=m.byName[nt(t.t)]||null;if(i)return i.st;const s=t&&t.st;if(s&&MN_ST.some(x=>x[0]===s))return s;return mnStGuess(t&&t.t)}
// группа блюда = раздел меню (Салаты, Горячие, Пицца…), иначе цех. p — место блюда в меню (порядок внутри раздела)
function kOf(t){const m=mnu();let i=t&&t.mi?m.byId[t.mi]:null;if(!i&&t)i=m.byName[nt(t.t)]||null;const c=i?m.cm[i.c]:null;
if(c)return{k:'m'+c.id,n:c.n,o:c.o,s:c.s,p:i.o};const s=stOf(t),x=MN_ST.findIndex(q=>q[0]===s);return{k:'s'+s,n:(MN_ST[x]||MN_ST[4])[2],o:1e4+Math.max(0,x),s,p:0}}
const kX=v=>okTm(v)?svKey(v):1e5;
// Раскладка: arr → [{slot:null|'21:30'|'', groups:[{k:null|{…}, x, a:[e]}]}], e={t,k,x}. Ближайшее время — сверху, без времени — в конце.
// bgrp='t': «слоты» по времени → внутри разделы (по порядку меню) → блюда по меню. bgrp='st': разделы (по ближайшему времени) → блюда по времени.
// kf/xf/cf — как получить раздел, время и «порядок создания» элемента (блюдо или ТТК-коробка).
function stLay(arr,kf,xf,cf,md){const bm=md||bgrp,d=arr.map(t=>({t,k:kf(t),x:xf(t)})),ci=(a,b)=>a.x-b.x||a.k.p-b.k.p||cf(a.t)-cf(b.t);
const one=l=>[{slot:null,groups:[{k:null,x:0,a:l.sort(ci)}]}];if(d.length<2)return one(d);
const grp=(l,tm)=>{const g=new Map();l.forEach(e=>{let o=g.get(e.k.k);if(!o)g.set(e.k.k,o={k:e.k,a:[],x:1e9});o.a.push(e);if(e.x<o.x)o.x=e.x});const r=[...g.values()];r.forEach(o=>o.a.sort(ci));return r.sort((a,b)=>tm?a.k.o-b.k.o:a.x-b.x||a.k.o-b.k.o)};
if(bm==='t'){const sl=new Map();d.forEach(e=>{const k=e.x<1e5?xl(e.x):'';let o=sl.get(k);if(!o)sl.set(k,o={k,x:e.x,a:[]});o.a.push(e)});
const sa=[...sl.values()].sort((a,b)=>a.x-b.x);if(sa.length>1)return sa.map(o=>({slot:o.k,n:o.a.length,groups:grp(o.a,1)}));const g1=grp(d,1);return g1.length<2?one(d):[{slot:null,groups:g1}]}
const g2=grp(d,0);return g2.length<2?one(d):[{slot:null,groups:g2}]}
// минуты (svKey) → «ЧЧ:ММ»
const xl=x=>{const m=x%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function stGh(g,tm,body){const s=g.k?(MN_ST.find(x=>x[0]===g.k.s)||MN_ST[4]):null;if(!s)return body;return `<div class="stg" style="--st:${s[3]}"><div class="stg-h"><b>${s[1]} ${esc(g.k.n)}</b><i>${g.a.length}${!tm&&g.x<1e5?' · с '+xl(g.x):''}</i></div>${body}</div>`}
function stRender(lay,leaf){return lay.map(sec=>{const inner=sec.groups.map(g=>stGh(g,sec.slot!==null,leaf(g.a.map(e=>e.t)))).join('');return sec.slot===null?inner:`<div class="tmsl"><div class="tmsl-h"><b>${sec.slot?'🕐 '+esc(sec.slot):'Без времени'}</b><i>${sec.n}</i></div>${inner}</div>`}).join('')}
function stGrp(arr,r){if(!arr.length)return'';return stRender(stLay(arr,kOf,t=>kX(t.sv),t=>t.c||0),l=>`<div class="plc">${l.map(r).join('')}</div>`)}
function stSw(arr){if(arr.length<3)return'';const ks=new Set(arr.map(t=>kOf(t).k)),ts=new Set(arr.map(t=>okTm(t.sv)?t.sv:''));if(ks.size<2&&ts.size<2)return'';return `<div class="stsw" role="group" aria-label="Порядок блюд"><button type="button" class="chip${bgrp==='t'?' on':''}" data-a="bgrp" data-id="t" aria-pressed="${bgrp==='t'}">🕐 По времени</button><button type="button" class="chip${bgrp==='st'?' on':''}" data-a="bgrp" data-id="st" aria-pressed="${bgrp==='st'}">🗂 По группам</button></div>`}
// ---------- банкеты: несколько в день ----------
// «0» — прежний единственный банкет (поля прямо в prepMeta/<день>). Новые лежат в prepMeta/<день>/b/<id>. Блюдо: g:'banq', bq:<id> (нет bq → «0»).
const rupl=(n,a)=>a[n%10===1&&n%100!==11?0:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?1:2];
const bqOf=t=>String((t&&t.bq)||'0');
const bqCalc=(m,ds)=>{m=m&&typeof m==='object'?m:{};ds=ds&&typeof ds==='object'?ds:{};
const gn=v=>{const g=Math.round(Number(v));return g>0&&g<=100000?g:0},mk=(id,v,o)=>({id,title:String(v.title||''),guests:gn(v.guests),time:okTm(v.time)?v.time:'',place:String(v.place||''),note:String(v.note||''),src:v.src==='pre'?'pre':'',pi:String(v.pi||''),o:Number(o!==undefined?o:v.o)||0}),out=[],seen=new Set(),dishes=Object.values(ds).filter(t=>t&&t.t&&t.g==='banq');
if(['title','time','place','note'].some(k=>m[k])||dishes.some(t=>!t.bq)){out.push(mk('0',m,0));seen.add('0')}
Object.entries(m.b&&typeof m.b==='object'?m.b:{}).forEach(([id,v])=>{if(v&&typeof v==='object'&&!seen.has(id)){out.push(mk(id,v));seen.add(id)}});
dishes.forEach(t=>{const id=bqOf(t);if(!seen.has(id)){seen.add(id);out.push(mk(id,{},t.c||0))}});
[...out].sort((a,b)=>a.o-b.o||(a.id<b.id?-1:1)).forEach((b,i)=>{b.n=i+1});
return out.sort((a,b)=>{const x=!!a.time,y=!!b.time;if(x&&y){const d=svKey(a.time)-svKey(b.time);if(d)return d}else if(x!==y)return x?-1:1;return a.n-b.n})};
const bqList=d=>bqCalc((DATA.prepMeta||{})[d],(DATA.prep||{})[d]),bqFind=(d,id)=>bqList(d).find(b=>b.id===id)||null;
// компоненты ТТК банкета лежат на днях заготовки (раньше дня банкета): ищем по всем загруженным дням
function bqTk(D,id){const out=[],pr=DATA.prep||{};for(const d of Object.keys(pr)){if(!RXD.test(d))continue;const m=pr[d];if(!m||typeof m!=='object')continue;for(const k of Object.keys(m)){const t=m[k];if(t&&typeof t==='object'&&t.tk&&t.tkd===D&&String(t.tkb)===String(id))out.push({d,k,t})}}return out}
const bqName=(b,l)=>b.title||((l||[]).length>1?'Банкет '+b.n:'Банкет'),bqP=(d,id)=>id==='0'?`prepMeta/${d}`:`prepMeta/${d}/b/${id}`;
let bsel=String(LS.get('vip3-bsel','')||'');
const bqCur=l=>{if(bsel==='#')return{id:'#',all:true,tot:true};l=l||bqList(pd);if(!l.length)return null;if(bsel==='*'&&l.length>1)return{id:'*',all:true};return l.find(b=>b.id===bsel)||(l.length>1?{id:'*',all:true}:l[0])};
const bqEff=()=>{const c=bqCur();if(!c||c.all)return'prep';return bqt||(Object.values(dm()).some(t=>t&&t.g==='banq'&&bqOf(t)===c.id)?'prep':'info')};
const inBq=t=>{if(psec!=='banq')return true;const c=bqCur();return!c||c.all||bqOf(t)===c.id};
const bqSelect=id=>{bsel=String(id);LS.set('vip3-bsel',bsel)};
const bqTarget=()=>{const c=bqCur();if(c&&!c.all)return c.id;const l=bqList(pd);if(l.length)return l[0].id;const id='b'+uid();mut('PUT',`prepMeta/${pd}/b/${id}`,{o:Date.now()});bqSelect(id);return id};
const bqTag=g=>{if(g!=='banq')return{};const id=bqTarget();return id==='0'?{}:{bq:id}};
const bqPick=()=>{const l=bqList(pd);if(l.length>1){const v=$('#tkbq').value;if(l.some(b=>b.id===v))return v}return l.length?l[0].id:bqTarget()};
const guestsFor=(t,d)=>{if(t&&t.g==='banq'){const b=bqFind(d,bqOf(t));return b?b.guests:0}return guestsOf(d)};
const bqAsked=new Set();
// дата, которую повар написал в названии («Банкет 20/11»): ищем дд.мм или дд/мм (с годом или без), числа с единицами (2.5 кг) пропускаем
const bqGuess=t=>{const s=String(t||''),re=/(?:^|[^\d.,/])(\d{1,2})[./](\d{1,2})(?:[./](\d{4}|\d{2}))?(?![\d]|[./,]\d)(?!\s?(?:кг|мл|шт|порц|%|г|л)(?![а-яё]))/g,base=dAdd(0);let m;
while((m=re.exec(s))){const d=+m[1],mo=+m[2];let y=m[3]?+m[3]:+base.slice(0,4);if(m[3]&&m[3].length===2)y+=2000;if(mo<1||mo>12||d<1||d>31)continue;const ok=(yy)=>{const dt=new Date(Date.UTC(yy,mo-1,d));return dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d};if(!ok(y))continue;let r=`${y}-${d2(mo)}-${d2(d)}`;if(!m[3]&&r<dAdd(-60,base)&&ok(y+1))r=`${y+1}-${d2(mo)}-${d2(d)}`;return r}return''};
// перенос банкета (данные + все его блюда) на другую дату
const bqMove=(id,from,to)=>{if(!RXD.test(String(to))||from===to)return null;const b=bqFind(from,id);if(!b)return null;
const src=(DATA.prep||{})[from]||{},dst=(DATA.prep||{})[to]||{},nid=id==='0'?'b'+uid():id,mv=Object.entries(src).filter(([,t])=>t&&t.t&&t.g==='banq'&&bqOf(t)===id),meta={o:b.o||Date.now()};
['title','guests','time','place','note'].forEach(k=>{if(b[k])meta[k]=b[k]});
mut('PUT',`prepMeta/${to}/b/${nid}`,meta);
const used=new Set(Object.keys(dst)),mp=new Map();mv.forEach(([tid,t])=>{let n2=tid;while(used.has(n2))n2=tid+'m'+Math.floor(Math.random()*1e4);used.add(n2);mp.set(tid,n2);mut('PUT',`prep/${to}/${n2}`,{...t,bq:nid})});
mv.forEach(([tid])=>mut('DELETE',`prep/${from}/${tid}`));
try{ttReloc(from,id,to,nid,mp).forEach(o=>mut(o[0],o[1],o[2]))}catch(e){console.error('ttReloc',e)}
if(id==='0')['title','time','place','note','guests'].forEach(k=>mut('DELETE',`prepMeta/${from}/${k}`));else mut('DELETE',`prepMeta/${from}/b/${id}`);
return nid};
const bqWrite=()=>{const m=bqCur();if(!m||m.all)return true;const pth=bqP(pd,m.id),w=(k,v,old)=>{const nv=v===0?'':String(v);if(nv===String(old||''))return;mut(nv===''?'DELETE':'PUT',`${pth}/${k}`,nv===''?undefined:v)};
w('title',$('#bqt').value.trim().replace(/\s+/g,' ').slice(0,80),m.title);
{const gn=Math.round(Number(String($('#bqg').value).replace(',','.')))||0;w('guests',gn>0&&gn<=100000?gn:0,m.guests||'')}
let good=true;{const raw=$('#bqs').value.trim(),tv=normTm(raw);if(raw&&!tv){good=false;$('#bqs').classList.add('bad')}else{$('#bqs').classList.remove('bad');w('time',tv,m.time);if(tv&&$('#bqs').value!==tv)$('#bqs').value=tv}}
w('place',$('#bqp').value.trim().replace(/\s+/g,' ').slice(0,60),m.place);
w('note',$('#bqn').value.trim().slice(0,400),m.note);return good};
const svChips=bt=>{let a;if(bt){const b=+bt.slice(0,2)*60+ +bt.slice(3);a=[0,30,60,90,120,150].map(x=>{const m=(b+x)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')})}else a=['18:00','19:00','20:00','21:00','22:00','23:00'];return a.map(v=>`<button class="chip" data-a="svset" data-id="${v}">${v}</button>`).join('')};
const qtyText=(t,d)=>{if(t&&t.pg){const g=guestsFor(t,d);return g?`${fmtQ(Math.round(t.pg*g*100)/100)} ${t.pu||''}`.trim():`👥 ${fmtQ(t.pg)} ${t.pu||''}/гость`}return t&&t.q||''};
const qpill=(t,d)=>{const x=qtyText(t,d);return x?`<i class="qpill">${esc(x)}</i>`:'<i class="qpill empty">＋ кол-во</i>'};
// ---------- итого блюд по выбранным банкетам (из разных дней; одинаковые блюда объединяются) ----------
let bsxx=new Set((a=>Array.isArray(a)?a.filter(x=>typeof x==='string'):[])(LS.get('vip3-bsxx',[])));
const bqUk=u=>{u=String(u||'').toLowerCase().replace(/[.\s]+/g,'');if(/^порц\w*$/.test(u))return'порц';if(/^шт\w*$/.test(u))return'шт';if(/^(кг|килограмм\w*|kg)$/.test(u))return'кг';if(/^(г|гр|грамм\w*|g)$/.test(u))return'г';if(/^(л|литр\w*|l)$/.test(u))return'л';if(/^(мл|ml)$/.test(u))return'мл';return u};
const bqNum=q=>{const m=String(q==null?'':q).trim().match(/^(\d+(?:[.,]\d+)?)\s*([A-Za-zА-Яа-яЁё.]{1,14})?$/);if(!m)return null;const v=parseFloat(m[1].replace(',','.'));return isFinite(v)&&v>0?{v,u:bqUk(m[2])}:null};
const bqAdd=(S,v,u)=>{if(u==='кг'){u='г';v*=1000}else if(u==='л'){u='мл';v*=1000}S[u]=(S[u]||0)+v};
const bqSumText=S=>Object.entries(S).sort((a,b)=>(a[0]===''?1:0)-(b[0]===''?1:0)).map(([u,v])=>{if(u==='г'&&v>=1000){v/=1000;u='кг'}else if(u==='мл'&&v>=1000){v/=1000;u='л'}return fmtQ(Math.round(v*1000)/1000)+(u?' '+u:'')}).join(' + ');
const bqKey=x=>x.d+'|'+x.b.id;
// все банкеты ближайших дней (как в «Подготовке к банкетам») + банкеты открытого дня, если он дальше
const bqPool=()=>{const out=upBqAll().map(x=>({d:x.d,i:x.i,b:x.b,l:x.l,its:x.its}));
if(pd>=dAdd(0)&&!out.some(x=>x.d===pd)){const l=bqList(pd),ds=Object.entries((DATA.prep||{})[pd]||{}).map(([id,v])=>({id,...v}));l.forEach(b=>{const its=ds.filter(t=>t&&t.t&&t.g==='banq'&&bqOf(t)===b.id);if(its.length||b.title||b.time||b.guests||b.place||b.note)out.push({d:pd,i:dDiff(pd,dAdd(0)),b,l,its})})}
return out.sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:(p.b.time?svKey(p.b.time):1e9)-(q.b.time?svKey(q.b.time):1e9)||p.b.n-q.b.n)};
const bqSel=pool=>pool.filter(x=>!bsxx.has(bqKey(x)));
const bqSaveSel=()=>{const t0=dAdd(0);bsxx=new Set([...bsxx].filter(k=>k.slice(0,10)>=t0));LS.set('vip3-bsxx',[...bsxx])};
const bqMerge=sel=>{const M=new Map(),multi=new Set(sel.map(x=>x.d)).size>1;
for(const x of sel){const bn=bqName(x.b,x.l)+(multi?' ('+day(x.d)+')':'');
for(const t of x.its){if(!t||!t.t||t.g!=='banq')continue;const k=nt(t.t).replace(/ё/g,'е');let e=M.get(k);if(!e){e={k,name:String(t.t).trim(),S:{},txt:[],by:[],n:0,pr:0,sv:0};M.set(k,e)}
e.n++;if(isPrepd(t))e.pr++;if(isSv(t))e.sv++;
const lab=qtyText(t,x.d);let q=null;
if(t.pg){const g=guestsFor(t,x.d);if(g)q={v:Math.round(t.pg*g*1000)/1000,u:bqUk(t.pu)}}else q=bqNum(t.q);
if(q)bqAdd(e.S,q.v,q.u);else if(lab&&!e.txt.includes(lab))e.txt.push(lab);
e.by.push(bn+': '+(lab||'—'))}}
return[...M.values()].sort((a,b)=>COL.compare(a.name,b.name))};
const bqTotQ=e=>[bqSumText(e.S),...e.txt].filter(Boolean).join(' + ');
const bqGuests=sel=>sel.reduce((a,x)=>a+(Number(x.b.guests)||0),0);
const bqPickRow=(x,on)=>{const sub=[relDay(x.i)+' · '+day(x.d),x.b.time&&'🕐 '+x.b.time,x.b.guests&&'👥 '+x.b.guests,x.its.length+' '+rupl(x.its.length,['блюдо','блюда','блюд'])].filter(Boolean).join(' · ');
return `<button class="bqt-p${on?' on':''}" style="--bq:${bqCol(x.d,x.b)}" data-a="bqtpick" data-id="${esc(bqKey(x))}" aria-pressed="${on?'true':'false'}"><span class="bqt-ck">${on?'✓':''}</span><span class="bqt-t"><b>🎉 ${esc(bqName(x.b,x.l))}</b><small>${esc(sub)}</small></span></button>`};
let bqFold=false;const bqTotHtml=fold=>{const pool=bqPool(),sel=bqSel(pool),M=bqMerge(sel),gs=bqGuests(sel),n=M.length,pr=M.reduce((a,e)=>a+e.pr,0),sv=M.reduce((a,e)=>a+e.sv,0),all=M.reduce((a,e)=>a+e.n,0);
const pk0=null;if(!pool.length)return'<div class="em">Банкетов в ближайшие дни нет.'+(obsRO()?'':'<br>Добавьте банкет — и заготовки к нему.')+'</div>';
const head=`<div class="bqt-h"><div><b>Σ Итого блюд</b><small>${sel.length} из ${pool.length} ${rupl(pool.length,['банкета','банкетов','банкетов'])}${gs?` · 👥 ${gs}`:''} · ${n} ${rupl(n,['блюдо','блюда','блюд'])}</small></div><button class="g" data-a="bqtcopy"${M.length?'':' disabled'}>📋 Копировать</button></div>`;
const pick=`<div class="bqt-lbl"><span>Выберите банкеты для суммы</span><span><button class="bqt-m" data-a="bqtall">Все</button><button class="bqt-m" data-a="bqtnone">Снять</button></span></div><div class="bqt-pick">${pool.map(x=>bqPickRow(x,!bsxx.has(bqKey(x)))).join('')}</div>`;
const pk=fold?`<details class="bqt-fold"${bqFold?' open':''}><summary>☑ Выбрано ${sel.length} из ${pool.length} · изменить</summary>${pick}</details>`:pick;
if(!sel.length)return head+pk+'<div class="em">Отметьте хотя бы один банкет выше.</div>';
if(!M.length)return head+pk+'<div class="em">В выбранных банкетах пока нет заготовок.</div>';
return head+pk+`<div class="small bqt-lg">Заготовок: ${all} · ✓ приготовлено: ${pr} · 🍽 подано: ${sv}</div>`+M.map(e=>{const q=bqTotQ(e);return `<div class="bqt-r${e.n&&e.sv===e.n?' sd':e.n&&e.pr===e.n?' ok':''}"><div class="bqt-n"><b>${esc(e.name)}</b><small>${esc(e.by.join(' · '))}</small></div><div class="bqt-q"><i class="qpill${q?'':' empty'}">${esc(q||'кол-во не указано')}</i><small>✓ ${e.pr}/${e.n}${e.sv?` · 🍽 ${e.sv}`:''}</small></div></div>`}).join('')};
const libFind=(t,g)=>libItems().find(i=>nt(i.t)===nt(t)&&((i.g==='banq')===(g==='banq')));
const libId=(t,g)=>hashText(nt(t)+(g==='banq'?'|b':''));
const hashText=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return 'l'+h.toString(36)};
const libItems=()=>Object.entries(DATA.prepLibrary||{}).map(([id,v])=>({id,...v})).filter(v=>v&&v.t);
const rememberPrep=(t,w)=>{if(!t||!t.t||t.tk||!w||isObs())return;const old=libFind(t.t,t.g),id=old?old.id:libId(t.t,t.g);mut('PUT','prepLibrary/'+id,{t:t.t,q:t.q||'',g:t.g||'main',k:t.k||'other',...(t.pg?{pg:t.pg,pu:t.pu}:{}),by:{id:w.id,n:w.n},usedAt:Date.now()})};
const rLibrary=()=>{const q=nt($('#libq').value),items=libItems().filter(i=>matchF(i)&&(!q||nt(i.t).includes(q))).sort((a,b)=>(b.usedAt||0)-(a.usedAt||0));$('#libcount').textContent=`${items.length} сохранено`;$('#liblist').innerHTML=items.length?items.map(i=>`<article class="libitem"><div class="libname">${pcIcon(pk(i))} ${esc(i.t)}</div><div class="libmeta">${i.pg?`👥 ${esc(fmtQ(i.pg))} ${esc(i.pu||'')}/гость · `:i.q?`${esc(i.q)} · `:''}${i.g&&i.g!=='main'?`${esc(gname(i.g))} · `:''}${i.by?`Готовил: ${esc(i.by.n)} · `:'Запись в архиве · '}${i.usedAt?new Date(i.usedAt).toLocaleDateString('ru',{day:'2-digit',month:'2-digit',year:'numeric'}):'Ранее'}</div><div class="lib-actions"><button class="p" data-a="libadd" data-id="${esc(i.id)}">＋ В день</button><button data-a="libedit" data-id="${esc(i.id)}">✎ Изменить</button><button class="d" data-a="libdelete" data-id="${esc(i.id)}">Удалить</button></div></article>`).join(''):'<div class="em">История пока пуста. Добавьте заготовку или отметьте её выполненной.</div>'};
const rCatMgr=()=>{const cs=Object.entries(DATA.prepCats||{}).filter(([k,v])=>v&&v.n).sort((a,b)=>(a[1].o||0)-(b[1].o||0));$('#catl').innerHTML=cs.length?cs.map(([k,v])=>`<div class="catrow"><input class="ce" data-ce="${esc(k)}" value="${esc(v.e||'')}" maxlength="4" aria-label="Значок"><input data-cn="${esc(k)}" value="${esc(v.n)}" maxlength="30" aria-label="Название"><button class="x" data-a="catdel" data-id="${esc(k)}" aria-label="Удалить">✕</button></div>`).join(''):'<div class="small">Своих категорий пока нет. Базовые: '+PCATS0.map(c=>c[1]+' '+c[2]).join(', ')+'.</div>'};
const catEdit=(t,d)=>{if(!isAdmin())return;const id=d.ce||d.cn;if(!(DATA.prepCats||{})[id])return;if(d.cn){const n=t.value.trim().replace(/\s+/g,' ').slice(0,30);if(!n){rCatMgr();return}mut('PATCH','prepCats/'+id,{n})}else{mut('PATCH','prepCats/'+id,{e:Array.from(t.value.trim()||'🏷️').slice(0,2).join('')})}snd.tap()};
const libraryDialog=item=>{const groups=pgroups();$('#lltitle').textContent=item?'Изменить заготовку в архиве':'Добавить заготовку в архив';$('#dl').dataset.id=item?item.id:'';$('#llt').value=item?item.t:'';$('#llq').value=item?item.q||'':'';$('#llg').innerHTML=groups.map(g=>`<option value="${esc(g.id)}"${(item?item.g||'main':qg)===g.id?' selected':''}>${esc(g.n)}</option>`).join('');$('#llc').innerHTML='<option value="">🤖 Определить автоматически</option>'+pcats().map(c=>`<option value="${esc(c[0])}"${item&&item.ks!=='?'&&pk(item)===c[0]?' selected':''}>${esc(c[1])} ${esc(c[2])}</option>`).join('');$('#dl').showModal();$('#llt').focus()};
const dm=()=>(DATA.prep||{})[pd]||{},dayTasks=()=>Object.values(dm());
const pgroups=()=>[{id:'main',n:'Основные'},{id:'banq',n:'Банкет'},...Object.entries((DATA.plan||{}).groups||{}).map(([id,v])=>({id,n:v.n}))];
const gname=g=>(pgroups().find(x=>x.id===g)||{n:'Другое'}).n;
const WO_REASONS=[['spoiled_v2','Порча продукта'],['damaged_v2','Повреждение товара'],['expired','Истёк срок годности'],['storage','Нарушение условий хранения'],['trim','Обрезки'],['staff','Персонал'],['other','Другая причина']];
const woReason=id=>id==='spoiled'?'Старый вариант: порча или повреждение':(WO_REASONS.find(x=>x[0]===id)||WO_REASONS.find(x=>x[0]==='other'))[1];
const ruCount=(n,one,two,five)=>{const a=n%100,b=n%10;return a>=11&&a<=14?five:b===1?one:b>=2&&b<=4?two:five};
const woRows=date=>Object.entries(((DATA.writeoffs||{})[date])||{}).map(([id,v])=>({id,...(v||{}),c:(v&&v.c)||(prods().find(p=>p.id===v?.pid)||{}).c||''})).filter(v=>v&&v.name&&!v.carried);
const writeoffMessage=(date,rows=woRows(date))=>{const cs=cats(),seen=new Set(),out=[`🗑 Списание за ${day(date)}`,''];for(const c of cs){const g=rows.filter(v=>v.c===c.id);if(!g.length)continue;g.forEach(v=>seen.add(v.id));out.push(`${c.e} ${c.n}`,g.sort((a,b)=>COL.compare(a.name,b.name)).map(v=>`• ${v.name} — ${fmtQ(v.qty)} ${v.unit||''} — ${woReason(v.reason)}${v.note?` (${v.note})`:''}${v.by&&v.by.n?` · Списал: ${v.by.n}`:''}${v.carryFrom?` · перенос с ${day(v.carryFrom)}`:''}`).join('\n'),'')}const rest=rows.filter(v=>!seen.has(v.id));if(rest.length)out.push('📦 Другое',rest.sort((a,b)=>COL.compare(a.name,b.name)).map(v=>`• ${v.name} — ${fmtQ(v.qty)} ${v.unit||''} — ${woReason(v.reason)}${v.note?` (${v.note})`:''}${v.by&&v.by.n?` · Списал: ${v.by.n}`:''}${v.carryFrom?` · перенос с ${day(v.carryFrom)}`:''}`).join('\n'),'');out.push(`Всего: ${rows.length} поз.`);return out.join('\n')};
const planItems=()=>Object.entries((DATA.plan||{}).items||{}).map(([id,v])=>({id,...v})).filter(i=>i.t);
// ---------- перенос остатков: независимо от вкладки и отрисовки, всегда по свежим данным ----------
const savePd=()=>LS.set('vip3-prep-date',{d:pd,t:dAdd(0)});
let carryBusy=0,carryAt=0;const carryOK={};
const carryPrep=async()=>{if(isObs())return;const today=dAdd(0),prev=dAdd(-1,today);if(carryOK[today])return;await carryDo(prev,today,0)};
// 9.9.28: man=1 — ручной перенос («↩ Остатки»): с любого из прошлых дней на выбранный день, без отметки «уже переносили»
const carryDo=async(prev,today,man,inc,dry)=>{let src,dst,meta,pmeta;
if(DEMO){src=(DATA.prep||{})[prev];dst=(DATA.prep||{})[today];meta=(DATA.prepMeta||{})[today];pmeta=(DATA.prepMeta||{})[prev]}
else{if(!DB)return;[src,dst,meta,pmeta]=await Promise.all([jget('prep/'+prev),jget('prep/'+today),jget('prepMeta/'+today),jget('prepMeta/'+prev)])}
if(!man&&dAdd(0)!==today)return 0;
src=src||{};dst=Object.assign({},dst||{},(DATA.prep||{})[today]||{});meta=meta||{};pmeta=pmeta||{};
if(!man&&(meta.cf||Object.values(dst).some(t=>t&&t.carryFrom===prev))){carryOK[today]=1;if(!meta.cf)mut('PUT',`prepMeta/${today}/cf`,prev);return 0}
const tgt=o=>o==='0'?'c'+prev.replace(/-/g,''):o,kf=(t,bq)=>nt(t&&t.t)+'|'+(t&&t.g==='banq'?bq:'')+(t&&t.tk?'|'+t.tk+'|'+(t.tks||''):''),names=new Set(Object.values(dst).map(t=>kf(t,bqOf(t))));
const es=Object.entries(src).filter(([id,t])=>t&&t.t&&(inc||(!t.done&&!t.sd))&&!dst[id]).sort((a,b)=>(a[1].c||0)-(b[1].c||0)).filter(([id,t])=>{const k=kf(t,tgt(bqOf(t)));if(names.has(k))return false;names.add(k);return true});
if(dry)return es.length;
if(es.length){const need=new Set(es.filter(e=>e[1].g==='banq').map(e=>bqOf(e[1])));
if(need.size){const pl=bqCalc(pmeta,src),have=meta.b||{};need.forEach(o=>{const id=tgt(o);if(have[id])return;const b=pl.find(x=>x.id===o),v={o:b&&b.o||Date.now(),cf:prev};['title','guests','time','place','note'].forEach(k=>{if(b&&b[k])v[k]=b[k]});mut('PUT',`prepMeta/${today}/b/${id}`,v)})}
es.forEach(([id,t],i)=>mut('PUT',`prep/${today}/${id}`,{t:t.t,...cqf(t,prev),g:t.g||'main',k:t.k||'other',...(t.ks?{ks:t.ks}:{}),...(t.lid?{lid:t.lid}:{}),...(t.tk?ttCarry(t):{}),...(t.g==='banq'?{bq:tgt(bqOf(t)),...(okTm(t.sv)?{sv:t.sv}:{})}:{}),...(t.ur?{ur:1}:{}),carryFrom:prev,c:Date.now()+i}))}
if(!man){mut('PUT',`prepMeta/${today}/cf`,prev);carryOK[today]=1}
if(es.length&&!man)toast(`↩ Перенесено с ${day(prev)}: ${es.length}`);return es.length};
const carryWo=async()=>{if(isObs())return;const today=dAdd(0),prev=dAdd(-1,today);let src,dst;
if(DEMO){src=(DATA.writeoffs||{})[prev];dst=(DATA.writeoffs||{})[today]}else{if(!DB)return;[src,dst]=await Promise.all([jget('writeoffs/'+prev),jget('writeoffs/'+today)])}
if(dAdd(0)!==today)return;src=src||{};dst=Object.assign({},dst||{},(DATA.writeoffs||{})[today]||{});let n=0;
Object.entries(src).forEach(([id,v])=>{if(!v||!v.name||v.done||v.carried||dst[id])return;mut('PUT',`writeoffs/${today}/${id}`,{...v,carryFrom:prev,updated:Date.now()});mut('PATCH',`writeoffs/${prev}/${id}`,{carried:today});n++});if(n)toast(`↩ Перенесено в списание: ${n}`)};
const carryAll=force=>{if(carryBusy)return;if(!force&&Date.now()-carryAt<20000&&carryOK[dAdd(0)])return;carryBusy=1;carryAt=Date.now();Promise.all([carryPrep().catch(()=>{}),carryWo().catch(()=>{})]).then(()=>{carryBusy=0},()=>{carryBusy=0})};
function setH(e,h){if(!e)return;if(e.__h===h&&e.firstChild!==null||(e.__h===h&&h===''))return;e.__h=h;e.innerHTML=h}
let pdnOpen=false,pdnOpenS=false;
const rPrep=()=>{const allT=Object.entries((DATA.prep||{})[pd]||{}).map(([id,v])=>({id,...v})),ts=allT.filter(t=>inSec(t.g)&&inBq(t)),rk=t=>nt(t.t)+'|'+(t.g==='banq'),remembered=new Set(libItems().map(rk));allT.filter(t=>t.done&&t.by&&!t.tk&&!remembered.has(rk(t))).forEach(t=>{rememberPrep(t,t.by);remembered.add(rk(t))});
const bq0=psec==='banq',dn=ts.filter(t=>bq0?isPrepd(t):t.done).sort((a,b)=>(b.at||0)-(a.at||0)),gi=g=>Math.max(0,pgroups().findIndex(x=>x.id===(g||'main'))),td=ts.filter(t=>!t.done).sort((a,b)=>psec==='banq'?svSort(a,b):gi(a.g)-gi(b.g)||(a.c||0)-(b.c||0)),svn=bq0?ts.filter(isSv).length:0,k=team();
const sel=t=>`<select class="who${t.by?' on':''}" data-by="${t.id}"><option value="">Кто?</option>${k.map(c=>`<option value="${c.id}"${t.by&&t.by.id===c.id?' selected':''}>${esc(c.n)}</option>`).join('')}${t.by&&!k.some(c=>c.id===t.by.id)?`<option value="${esc(t.by.id)}" selected>${esc(t.by.n)}</option>`:''}</select>`;
const ckb=t=>{const on=t.g==='banq'?isPrepd(t):!!t.done;return `<button class="ck${justDone.has(t.id)?' pop':''}${on&&!t.done?' imp':''}" data-a="ptog" data-id="${t.id}" aria-label="${t.g==='banq'?'Приготовлено поваром':'Отметить'}">${on?'✓':''}</button>`},ckCol=t=>t.g==='banq'?`<div class="ckc">${ckb(t)}<button class="sv${okTm(t.sv)?'':' empty'}" data-a="svopen" data-id="${t.id}" aria-label="Время подачи${okTm(t.sv)?': '+t.sv:''}">${okTm(t.sv)?t.sv:'🕐'}</button></div>`:ckb(t);
const sdCol=t=>{const on=isSv(t);return `<div class="ckc sdc"><button class="sdk${on?' on':''}${justSrv.has(t.id)?' pop':''}${!on&&!canServe()?' lock':''}" data-a="psrv" data-id="${t.id}" aria-pressed="${on}" aria-label="${on?'Подано. Снять отметку':'Отметить: блюдо подано гостям'}">${on?'✓':'<span class="sdg">🍽</span>'}</button><span class="sdl${on?' on':''}">${on?tm(t.sa):'Подано'}</span></div>`};
const pmx=t=>`${t.ur&&!t.done?`<button type="button" class="urgb" data-a="purg" data-id="${esc(t.id)}" aria-label="Срочно. Нажмите, чтобы снять">🔥 срочно</button>`:''}${tmChip(t)}${qpillP(t)}${t.pn?`<span class="pn2">💬 ${esc(t.pn)}</span>`:''}${t.g&&t.g!=='main'&&t.g!=='banq'?`<em>${esc(gname(t.g))}</em>`:''}${t.ks==='?'?'<span class="qk">❓ категория</span>':''}${t.carryFrom?`<span class="cf">↩ ${esc(day(t.carryFrom))}</span>`:''}${t.done&&t.by?`<span class="by">✓ ${esc(t.by.n)} · ${tm(t.at)}</span>`:''}`;
const r=t=>t.g==='banq'?`<div class="pr bqr${isPrepd(t)?' ok':''}${isSv(t)?' sd':''}${t.ur&&!isPrepd(t)?' urg':''}${seenRows.has(t.id)?'':' new'}">${ckCol(t)}<div class="bqw"><div class="pn" data-a="tkopen" data-id="${t.id}"><b>${esc(t.t)}</b><div class="pm">${pmx(t)}</div></div><div class="bqf">${sel(t)}</div></div>${sdCol(t)}</div>`:`<div class="pr${t.done?' ok':''}${t.ur&&!t.done?' urg':''}${seenRows.has(t.id)?'':' new'}">${ckCol(t)}<div class="pn" data-a="tkopen" data-id="${t.id}"><b>${esc(t.t)}</b><div class="pm">${pmx(t)}</div></div>${sel(t)}</div>`;
{const bl=bq0?bqList(pd):[],cu=bq0?bqCur():null;let html;
if(bq0&&cu&&cu.tot)html=bqTotHtml();
else if(bq0&&!bl.length)html='<div class="em">Банкетов на этот день нет.'+(obsRO()?'':'<br>Добавьте банкет — и заготовки к нему.')+'</div>'+(obsRO()?'':'<div class="acts"><button class="p" data-a="bkopen">🍽 Бланк банкета</button><button class="g" data-a="bqnew">＋ Пустой банкет</button></div>');
else if(bq0&&cu&&cu.all)html=stSw(ts.filter(t=>!isSv(t)))+bl.map(b=>{const its=ts.filter(t=>bqOf(t)===b.id).sort((p,q)=>isSv(p)-isSv(q)||svSort(p,q)),dk=its.filter(isPrepd).length,sk=its.filter(isSv).length,sub=[b.time&&'🕐 '+esc(b.time),b.guests&&'👥 '+b.guests].filter(Boolean).join(' · ');return `<div class="bqx" style="--bq:${bqCol(pd,b)}"><div class="bqx-h"><i class="bqdot"></i><b>🎉 ${esc(bqName(b,bl))}</b>${sub?`<span>${sub}</span>`:''}<i>${dk}/${its.length}${sk?` · 🍽${sk}`:''}</i><button class="g" data-a="bqsel" data-id="${esc(b.id)}" aria-label="Открыть банкет">›</button></div>${its.length?stGrp(its.filter(t=>!isSv(t)),r)+(its.some(isSv)?`<div class="plc">${its.filter(isSv).map(r).join('')}</div>`:''):'<div class="small" style="margin:6px 2px 10px">Заготовок пока нет</div>'}</div>`}).join('');
else if(bq0&&ts.length){const sv=ts.filter(isSv).sort((a,b)=>(b.sa||0)-(a.sa||0)),lf=ts.filter(t=>!isSv(t)).sort(svSort),rd=lf.filter(isPrepd).length;
html=(lf.length?`<div class="gh">Осталось подать · ${lf.length}${rd?` <small>(готово к подаче: ${rd})</small>`:''}</div>${stSw(lf)}${stGrp(lf,r)}`:'<div class="bqall">🎉 Всё подано — банкет завершён</div>')+(canServe()&&rd>1?`<div class="acts"><button class="g" data-a="psrvall">🍽 Подать всё готовое · ${rd}</button></div>`:'')+(sv.length?`<details class="pdn sdn" id="pdns"${pdnOpenS||!lf.length?' open':''}><summary>✓ Подано · ${sv.length}</summary><div class="plc">${sv.map(r).join('')}</div></details>`:'')}
else{const tdF=bq0?td:td.filter(t=>!t.tk),dnF=bq0?dn:dn.filter(t=>!t.tk),bx=bq0?'':ttBoxes(ts.filter(t=>t.tk),r,pmx);const uL=bq0?[]:tdF.filter(t=>t.ur),oL=bq0?tdF:tdF.filter(t=>!t.ur);html=ts.length?(uL.length?`<div class="gh urgh">🔥 Срочно · ${uL.length}</div><div class="plc">${uL.map(r).join('')}</div>`:'')+bx+((bx||uL.length)&&oL.length?'<div class="gh">Остальные заготовки</div>':'')+(oL.length?`<div class="plc">${oL.map(r).join('')}</div>`:(td.length?'':'<div class="pall">🎉 Всё готово</div>'))+(dnF.length?`<details class="pdn" id="pdn"${pdnOpen||!td.length?' open':''}><summary>✓ Выполнено · ${dnF.length}</summary><div class="plc">${dnF.map(r).join('')}</div></details>`:''):(bq0?'<div class="em">В этом банкете заготовок пока нет.<br>Добавьте блюда ниже.</div>':'<div class="em">На этот день заготовок нет.<br>Добавьте ниже или выберите из истории.</div>')}
setH($('#plist'),html)}
ts.forEach(t=>seenRows.add(t.id));justDone.clear();justSrv.clear();
{const pf=$('#pfill');if(pf.parentElement)pf.parentElement.classList.toggle('full',ts.length>0&&dn.length===ts.length);pf.style.width=ts.length?Math.round(dn.length/ts.length*100)+'%':'0%';$('#pfill2').style.width=ts.length&&bq0?Math.round(svn/ts.length*100)+'%':'0%';$('#pinfo').textContent=ts.length?`✓ ${dn.length} из ${ts.length}${bq0&&svn?` · 🍽 ${svn}`:''}`:'пусто'}
setDp($('#pdate'),pd);[['-1',dAdd(-1)],['today',dAdd(0)],['1',dAdd(1)]].forEach(([id,dt])=>{const b=document.querySelector(`#pseg [data-id="${id}"]`);if(b){b.classList.toggle('on',pd===dt);b.setAttribute('aria-pressed',String(pd===dt))}});
const pins=DATA.prepPins||{},pinned=!!pins[pd],pinButton=$('#ppin'),dates=Object.keys(pins).filter(dt=>/^\d{4}-\d{2}-\d{2}$/.test(dt)&&pins[dt]).sort();pinButton.classList.toggle('on',pinned);pinButton.setAttribute('aria-pressed',String(pinned));pinButton.textContent='📌';pinButton.title=pinned?'День закреплён':'Закрепить день';$('#ppinlabel').hidden=!dates.length;setH($('#ppins'),dates.map(dt=>`<button class="chip pin-chip${dt===pd?' on':''}" data-a="ppick" data-id="${dt}">📌 ${esc(day(dt))}</button>`).join(''));rBq();rYday();rBqUp();try{celeCheck()}catch(e){}};
const rBq=()=>{document.querySelectorAll('#psecs button').forEach(b=>{b.classList.toggle('on',b.dataset.id===psec);b.setAttribute('aria-pressed',String(b.dataset.id===psec))});
const all=Object.values(dm()).filter(t=>t&&t.t),c=s=>{const a=all.filter(t=>s==='banq'?t.g==='banq':t.g!=='banq'),v=s==='banq'?a.filter(isSv).length:0;return a.length?` ${a.filter(isPrepd).length}/${a.length}${v?' 🍽'+v:''}`:''};$('#pcm').textContent=c('main');$('#pcb').textContent=c('banq');
const isB=psec==='banq',bl=isB?bqList(pd):[],cu=isB?bqCur():null,one=cu&&!cu.all?cu:null,cur=one?bqEff():'prep',info=!!one&&cur==='info';
$('#bqbar').hidden=!isB;$('#bqtabs').hidden=!one;$('#bqinfo').hidden=!info;$('#bqh').hidden=!one||info;$('#plist').hidden=info;$('#ydbox').hidden=info;$('#padd').hidden=isB&&(!one||info);$('#libbox').hidden=isB&&(!one||info);
{const tb0=$('#ttkbox');if(tb0&&(!isB||!one||info))tb0.hidden=true}
if(!isB)return;
const bqd=b=>all.filter(t=>t.g==='banq'&&bqOf(t)===b.id),bch=(id,ti,sub,prog,on,col)=>`<button class="bqc${on?' on':''}${/🍽/.test(prog)?' wide':''}"${col?` style="--bq:${col}"`:''} data-a="bqsel" data-id="${esc(id)}" aria-pressed="${on?'true':'false'}"><b>${esc(ti)}</b>${sub?`<small>${sub}</small>`:''}${prog?`<i>${prog}</i>`:''}</button>`;
$('#bqbar').innerHTML=(bl.length>1?bch('*','🗂 Все',bl.length+' '+rupl(bl.length,['банкет','банкета','банкетов']),'',!!(cu&&cu.all&&!cu.tot)):'')+((pool,sel)=>pool.length>=2||(cu&&cu.tot)?bch('#','Σ Итого',sel.length+' '+rupl(sel.length,['банкет','банкета','банкетов'])+' · '+bqMerge(sel).length+' '+rupl(bqMerge(sel).length,['блюдо','блюда','блюд']),'',!!(cu&&cu.tot)):'')(bqPool(),bqSel(bqPool()))+bl.map(b=>{const d=bqd(b),dd=d.filter(isPrepd).length,ds=d.filter(isSv).length,sub=[b.src==='pre'&&'🔗',b.time&&'🕐 '+esc(b.time),b.guests&&'👥 '+b.guests].filter(Boolean).join(' · ');return bch(b.id,bqName(b,bl),sub,d.length?dd+'/'+d.length+(ds?' · 🍽'+ds:''):'',!!(one&&one.id===b.id),bqCol(pd,b))}).join('')+'<button class="bqc add bk" data-a="bkopen" aria-label="Бланк банкета: меню и блюда">🍽 Бланк банкета</button><button class="bqc add" data-a="bqnew" aria-label="Добавить пустой банкет">＋ Банкет</button>';
{const on=$('#bqbar .bqc.on'),k=one?one.id:'';if(on&&(k!==bqLastSel||Date.now()-bqTouch>2e4)){bqLastSel=k;const bar=$('#bqbar'),bl=bar.getBoundingClientRect(),ol=on.getBoundingClientRect();if(ol.width&&bl.width&&(ol.left<bl.left||ol.right>bl.right))bar.scrollLeft+=ol.left-bl.left-(bl.width-ol.width)/2}}
if(!one)return;
{const pb=$('#prebox');if(pb){const pre=one.src==='pre';pb.hidden=!pre;if(pre){const tk=bqd(one).length,ds=preDishes(one),miss=ds.filter(d=>!dm()[d.key]).length;if(miss&&!isObs())setTimeout(autoPre,60);setTimeout(()=>preLink(),30);
pb.innerHTML='<b>🔗 Из предзаказов гостей</b><small>'+(tk?'Блюда ('+tk+') — во вкладке «Заготовки». ':'')+'Обновляется само при изменении на сайте предзаказов (до минуты). Телефон и предоплата сюда не передаются.</small><div id="prelink" class="prelink '+(/^⚠/.test(preLinkTxt())?'bad':'ok')+'">'+esc(preLinkTxt())+'</div>'+(!tk&&one.pi?'<pre>'+esc(one.pi)+'</pre>':'')+(miss&&!isObs()?`<button class="p prb" data-a="prefill" data-id="${esc(one.id)}">🍽 Добавить блюда в «Заготовки» (${miss})</button>`:'')}}}
{const tb=$('#ttkbox');if(tb){const h=cur==='prep'?ttBqHtml(one):'';tb.hidden=!h;setH(tb,h)}}
document.querySelectorAll('#bqtabs button').forEach(b=>{const on=b.dataset.id===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
const bq=bqd(one),bn=bq.length,bd=bq.filter(isPrepd).length,bs=bq.filter(isSv).length,m=one;$('#pcq').textContent=bn?` ${bd}/${bn}${bs?' 🍽'+bs:''}`:'';
if(info){const fv=(q,v)=>{const e=$(q);if(document.activeElement!==e){e.value=v;if(e.classList)e.classList.remove('bad')}};fv('#bqt',m.title);fv('#bqs',m.time);fv('#bqg',m.guests||'');fv('#bqp',m.place);fv('#bqn',m.note);setDp($('#bqdt'),pd);{const g=bqGuess(m.title+'\n'+m.note),hh=$('#bqhint');if(g&&g!==pd){hh.hidden=false;hh.innerHTML=`📅 В названии есть дата <b>${esc(day(g))}</b>, а банкет записан на <b>${esc(day(pd))}</b>. <button class="p" data-a="bqmove" data-id="${g}">Перенести на ${esc(day(g))}</button>`}else{hh.hidden=true;hh.innerHTML=''}}$('#bqday').textContent=day(pd)+(bl.length>1?' · '+bqName(m,bl):'');const f=bq.filter(t=>okTm(t.sv)).sort(svSort)[0];$('#bqsum').innerHTML=bn?`Заготовок: <b>${bn}</b> · готово <b>${bd}</b> · подано <b>${bs}</b>${f?` · первая подача <b>${f.sv}</b>`:''}`:'Заготовок пока нет. Откройте вкладку «Заготовки» и добавьте блюда.'}
else{const parts=[m.time&&`<span>🕐 ${esc(m.time)}</span>`,m.guests&&`<span>👥 ${m.guests}</span>`,m.place&&`<span>📍 ${esc(m.place)}</span>`].filter(Boolean).join('');
$('#bqh').innerHTML=(m.title||parts||m.note||bn)?`<div class="bqs-h"><b>🎉 ${esc(m.title||bqName(m,bl))}</b><span class="bqs-bt"><button class="g" data-a="bkopen" data-id="${esc(m.id)}" aria-label="Состав банкета: блюда из меню">🍽 Состав</button><button class="g" data-a="bqtab" data-id="info" aria-label="Изменить данные банкета">✎ Изменить</button>${isAdmin()?`<button class="d bqdh" data-a="bqdel" data-id="${esc(m.id)}" aria-label="Удалить банкет полностью">🗑</button>`:''}</span></div>${parts?`<div class="bqs-m">${parts}</div>`:''}${m.note?`<div class="bqs-n">📝 ${esc(m.note)}</div>`:''}${bn?`<div class="bqs-p"><span><i class="bqk ok"></i>Готово <b>${bd}</b>/${bn}</span><span><i class="bqk sd"></i>Подано <b>${bs}</b>/${bn}</span></div>`:''}`:`<div class="bqs-h"><span class="small" style="margin:0">Данные банкета не заполнены</span><button class="g" data-a="bqtab" data-id="info">＋ Заполнить</button>${isAdmin()?`<button class="d bqdh" data-a="bqdel" data-id="${esc(m.id)}" aria-label="Удалить банкет полностью">🗑</button>`:''}</div>`}};
const rYday=()=>{const prev=dAdd(-1,pd),ts=Object.values((DATA.prep||{})[prev]||{}).filter(t=>t&&t.t&&inSec(t.g)),dn=ts.filter(isPrepd).sort((a,b)=>(a.at||0)-(b.at||0)),nd=ts.filter(t=>!isPrepd(t));
$('#ydcount').textContent=ts.length?`${day(prev)} · сделано ${dn.length} из ${ts.length}`:day(prev);
$('#ydlist').innerHTML=ts.length?(dn.length?`<div class="gh">Приготовлено · ${dn.length}</div>`+dn.map(t=>`<div class="ydr ok"><b>${esc(t.t)}</b>${t.q?`<i>${esc(t.q)}</i>`:''}<small>${t.by?esc(t.by.n):''}${t.at?' · '+tm(t.at):''}</small></div>`).join(''):'')+(nd.length?`<div class="gh">Не сделано · ${nd.length}</div>`+nd.map(t=>`<div class="ydr"><b>${esc(t.t)}</b>${t.q?`<i>${esc(t.q)}</i>`:''}</div>`).join(''):'')+`<div class="acts"><button class="p" data-a="pcopy">Скопировать на ${esc(day(pd))}</button></div>`:'<div class="em">За предыдущий день записей нет.</div>'};
const rPlan=()=>{const have=new Set(Object.values(dm()).filter(t=>t&&inSec(t.g)).map(t=>nt(t.t))),seen=new Set(),all=[...libItems().sort((a,b)=>(b.usedAt||0)-(a.usedAt||0)).map(i=>({key:'lib:'+i.id,t:i.t,g:i.g,k:i.k})),...planItems().map(i=>({key:'plan:'+i.id,t:i.t,g:i.g,k:i.k}))].filter(i=>{const n=nt(i.t);if(!n||seen.has(n))return false;seen.add(n);return!have.has(n)&&matchF(i)}).slice(0,12);
$('#qlist').innerHTML=all.length?all.map(i=>`<button class="chip qp" data-a="qpick" data-id="${esc(i.key)}">＋ ${esc(i.t)}${i.g==='banq'?' 🎉':''}</button>`).join(''):(lf==='all'?'':'<span class="small">В этой категории пока ничего нет.</span>');
rFil()};
// ---------- банкеты: цвета, уведомления, заготовки на ближайшие дни ----------
const bqLook=()=>{const v=Number((((DATA.plan||{}).cfg)||{}).bql);return v>=1&&v<=3?v:2};
const BQC=['#c026d3','#0891b2','#ea580c','#16a34a','#2563eb','#db2777','#ca8a04','#7c3aed'];
// у каждого банкета свой цвет: стабильный по хэшу, а в окне ближайших дней — без совпадений
const bqHash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const bqCol=(d,b)=>{const t=dAdd(0),all=[];for(let i=0;i<=3;i++){const dd=dAdd(i,t);bqList(dd).forEach(x=>all.push([dd,x]))}
if(!all.some(p=>p[0]===d&&p[1].id===b.id))all.push([d,b]);all.sort((p,q)=>p[0]<q[0]?-1:p[0]>q[0]?1:p[1].n-q[1].n);
const used=new Set();let mine=0;for(const p of all){let c=bqHash(p[0]+'|'+p[1].id)%BQC.length,k=0;while(used.has(c)&&k<BQC.length){c=(c+1)%BQC.length;k++}used.add(c);if(p[0]===d&&p[1].id===b.id)mine=c}
return BQC[mine]};
const relDay=n=>n===0?'Сегодня':n===1?'Завтра':n===2?'Послезавтра':'Через '+n+' дн.';
const upBq=()=>{const L2=bqLook(),t=dAdd(0),out=[];for(let i=0;i<=L2;i++){const d=dAdd(i,t),l=bqList(d),ds=Object.entries((DATA.prep||{})[d]||{}).map(([id,v])=>({id,...v}));l.forEach(b=>{const its=ds.filter(x=>x&&x.t&&x.g==='banq'&&bqOf(x)===b.id);if(!its.length&&!(b.title||b.time||b.guests||b.place||b.note))return;out.push({d,i,b,l,its})})}return out};
const upBqAll=()=>{const t0=dAdd(0),t1=dAdd(BQ_SPAN,t0),out=[],ds=new Set();[...Object.keys(DATA.prepMeta||{}),...Object.keys(DATA.prep||{})].forEach(k=>{if(RXD.test(k)&&k>=t0&&k<=t1)ds.add(k)});
[...ds].sort().forEach(d=>{const l=bqList(d),dd=Object.entries((DATA.prep||{})[d]||{}).map(([id,v])=>({id,...v}));l.forEach(b=>{const its=dd.filter(x=>x&&x.t&&x.g==='banq'&&bqOf(x)===b.id);if(!its.length&&!(b.title||b.time||b.guests||b.place||b.note))return;out.push({d,i:dDiff(d,t0),b,l,its})})});return out};
const bqSub=(x,full)=>[full&&relDay(x.i)+' · '+day(x.d),x.b.time&&'🕐 '+x.b.time,x.b.guests&&'👥 '+x.b.guests,x.b.place&&'📍 '+x.b.place].filter(Boolean).join(' · ');

// Уведомления о банкетах — только внутри «Заготовок»: точка на вкладке (пока не открыли) и один тост при открытии / появлении нового банкета
const rBqAlert=()=>{const u=bqRangeOk?upBqAll():upBq(),tb=document.querySelector('.tab[data-id="prep"]');let fresh=[];
try{const key='vip3-bqk2',old=LS.get(key,null),cur=u.map(x=>x.d+'|'+x.b.id),t0=dAdd(0);
if(old===null){if(bqRangeOk)LS.set(key,cur)}else{fresh=u.filter(x=>!old.includes(x.d+'|'+x.b.id));
if(tab==='prep'){const keep=[...old.filter(k=>k.slice(0,10)>=t0),...cur.filter(k=>!old.includes(k))];
if(fresh.length&&!(psec==='banq'&&fresh.every(z=>z.d===pd))){const x=fresh[0];snd.add();toast(`🎉 Банкет: ${relDay(x.i).toLowerCase()}${x.b.time?' в '+x.b.time:''}${x.b.guests?' · '+x.b.guests+' '+rupl(x.b.guests,['гость','гостя','гостей']):''}`)}
if(fresh.length||keep.length!==old.length)LS.set(key,keep);fresh=[]}}}catch(e){}
if(tb)tb.classList.toggle('bqd',tab!=='prep'&&fresh.some(x=>x.i<=1))};
let bqUpMore=false;
const bqRowUp=(x,on)=>{const sub=[x.b.time&&'🕐 '+x.b.time,x.b.guests&&'👥 '+x.b.guests,x.b.place&&'📍 '+x.b.place].filter(Boolean).join(' · '),dn=x.its.filter(isPrepd).length;
return `<div class="bqu-r${on?' on':''}${x.i<=1?' hot':''}" style="--bq:${bqCol(x.d,x.b)}"><button class="bqu-ck" data-a="bqtpick" data-id="${esc(bqKey(x))}" aria-pressed="${on?'true':'false'}" aria-label="${on?'Снять выбор':'Выбрать'}: ${esc(bqName(x.b,x.l))}"><span class="bqt-ck">${on?'✓':''}</span></button><button class="bqu-go" data-a="bqopen" data-id="${x.d}|${esc(x.b.id)}"><span class="bqsr-w">${esc(relDay(x.i))}<small>${esc(day(x.d))}</small></span><span class="bqsr-t"><b>${esc(bqName(x.b,x.l))}</b><small>${esc(sub||'нажмите, чтобы открыть')}</small></span><em class="${x.its.length&&dn===x.its.length?'all':''}">${x.its.length?dn+'/'+x.its.length:'—'}</em><i class="bqa-go">›</i></button></div>`};
const rBqUp=()=>{const box=$('#bqup');if(!box)return;const u=bqPool();box.hidden=!u.length;if(!u.length){box.innerHTML='';return}
const sel=bqSel(u),near=u[0],keep=box.open,hot=u.some(x=>x.i<=1),show=bqUpMore?u:u.slice(0,5);
box.classList.toggle('hot',hot);
box.innerHTML=`<summary><span class="bqu-t">🎉 Предстоящие банкеты</span><b class="bqu-n">${u.length}</b><small>ближайший: ${esc(relDay(near.i).toLowerCase())}${near.b.time?' в '+esc(near.b.time):''}${near.b.guests?' · 👥 '+near.b.guests:''}</small></summary>`
+`<div class="bqt-lbl bqu-lbl"><span>Выберите банкеты для чтения вместе</span><span><button class="bqt-m" data-a="bqtall">Все</button><button class="bqt-m" data-a="bqtnone">Снять</button></span></div><div class="bqu-list">${show.map(x=>bqRowUp(x,!bsxx.has(bqKey(x)))).join('')}</div>`
+(u.length>5?`<button class="g bqu-more" data-a="bqumore">${bqUpMore?'Свернуть список':'Показать все · '+u.length}</button>`:'')
+`<button class="p bqu-read" data-a="bqtread"${sel.length?'':' disabled'}>📖 Читать вместе · ${sel.length} ${rupl(sel.length,['банкет','банкета','банкетов'])}</button>`+(isObs()?'':`<button class="g bqu-sum" data-a="ttsumall"${sel.length?'':' disabled'}>🧮 Сводка по продуктам · ${sel.length}</button>`);
box.open=keep};
const rBqDlg=()=>{const b=$('#dbtb');if(b)b.innerHTML=bqTotHtml(true)};
const bqSelRefresh=()=>{rBqUp();if(dialogOpen('#dbt'))rBqDlg();if(psec==='banq')rPrep()};
// ---------- «Кто вы?» при открытии приложения ----------
let whoHidAt=0,whoWait=false,whoWT=0;
const whoNeeded=()=>{if(!DEMO)return false;try{return sessionStorage.getItem('vip3-who')!=='1'}catch{return true}};
const whoDone=()=>{try{sessionStorage.setItem('vip3-who','1')}catch{}};
const rWho=()=>{const wa=$('#whoa');if(wa){if(DEMO||!AU.rt){wa.hidden=true;wa.innerHTML=''}else{wa.hidden=false;wa.innerHTML=`Телефон вошёл как <b>${esc(accLabel())}</b> · ${ROLE==='adm'?'руководитель':ROLE==='obs'?'наблюдатель':'повар'} <button type="button" class="g whoout" data-a="gout">Выйти</button>`}}const el=$('#whol');if(!el)return;const k=team(),me=L.me&&k.find(x=>x.id===L.me.id);
if(whoWait&&!Object.keys(DATA.team||{}).length){el.innerHTML='<div class="who-wait" role="status">Загружаю список поваров…</div>';return}
el.innerHTML=(me?`<button class="p who-cont" data-a="whopick" data-id="${esc(me.id)}"><span>Продолжить как</span><b>${esc(me.n)}</b><small>${esc(me.r)}</small><i aria-hidden="true">›</i></button><div class="lbl who-or">Или выберите другого</div>`:'')+`<div class="who-grid">`+k.filter(c=>!me||c.id!==me.id).map(c=>`<button class="who-b" style="--cook:${cookColor(c.id)}" data-a="whopick" data-id="${esc(c.id)}"><i class="cook-dot"></i><span class="who-t"><b>${esc(c.n)}${c.pw?' 🔒':''}</b><small>${esc(c.r)}</small></span></button>`).join('')+`</div>`+whoLead()};
const whoOpen=()=>{const d=$('#dwho');if(!d||d.open)return;whoWait=true;clearTimeout(whoWT);whoWT=setTimeout(()=>{whoWait=false;if(dialogOpen('#dwho'))rWho()},4000);rWho();try{d.showModal()}catch{d.setAttribute('open','')}};
const shiftsFor=date=>{const all=DATA.shifts||{},ex=all[date]||{};if(Object.keys(ex).some(k=>ex[k]!==undefined&&ex[k]!==null))return{map:ex,src:'own'};
const last=all._last||{},S=DATA.sched||{},sch=team().filter(c=>S[c.id]&&isWork(S[c.id][date]));
if(sch.length){const m={};sch.forEach(c=>{m[c.id]=''});return{map:m,src:'sched'}}
const lk=Object.keys(last);if(lk.length){const m={};lk.forEach(k=>{m[k]=''});return{map:m,src:'last'}}return{map:{},src:'none'}};
// 9.9.5: время начала смены никогда не подставляется само: '' = на смене, время не указано; null = не на смене
const setShift=(id,val)=>{const tom=shDate(),cur=shiftsFor(tom),next=Object.assign({},cur.map);
if(cur.src!=='own')Object.keys(next).forEach(k=>{next[k]=next[k]||'';mut('PUT',`shifts/${tom}/${k}`,next[k])});
if(val!==null){next[id]=val;mut('PUT',`shifts/${tom}/${id}`,val)}else{delete next[id];mut('DELETE',`shifts/${tom}/${id}`)}
const lc={};Object.keys(next).forEach(k=>{lc[k]=''});if(Object.keys(lc).length)mut('PUT','shifts/_last',lc);else mut('DELETE','shifts/_last')};
let rosBusy=0;
async function refreshRoster(){if(rosBusy||DEMO||!DB||document.hidden||(isObs()&&OBS.nw&&!obsCan('sched')))return;rosBusy=1;try{const tom=shDate(),ps=['sched','shifts/'+tom,'shifts/_last','shifts/_hide'],res=await Promise.all(ps.map(p=>jget(p)));let ch=0;ps.forEach((p,i)=>{if(pendingFor(mkey(p)))return;if(sig(atPath(p))!==sig(res[i])){put('/'+p,res[i]);ch=1}});if(ch){rShifts();if(tab==='sched')rSched()}}catch(e){}rosBusy=0}
// часы работы кухни: Вс–Чт и Пт–Сб (plan/cfg/hw, plan/cfg/hf)
const HRE=/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/;
const hrsCfg=()=>{const c=((DATA.plan||{}).cfg)||{};return{hw:HRE.test(c.hw||'')?c.hw:'12:00-02:00',hf:HRE.test(c.hf||'')?c.hf:'12:00-05:00'}};
const hoursFor=ds=>{const[y,m,d]=ds.split('-').map(Number),w=new Date(y,m-1,d,12).getDay(),c=hrsCfg(),fr=w===5||w===6,p=(fr?c.hf:c.hw).split('-');return{o:p[0],c:p[1],txt:p[0]+'–'+p[1],fr}};
const seenOf=ds=>(((DATA.plan||{}).seen||{})[ds])||{};
let seenOpen='',seenClean=0;
const hrsHid=ds=>!!(((DATA.shifts||{})._hide||{})[ds]);
// 9.9.29: дата смены — настоящая календарная. «Сегодня / Завтра / Послезавтра» программа определяет сама по календарю (ночью после 00:00 раньше путалась).
// По умолчанию — ближайшая смена, которая ещё не началась (по часам работы кухни), а не «кухонный день + 1».
let shSel='',shStr='';
const calToday=()=>iso(new Date());
const shAuto=()=>{const t=calToday(),nw=Date.now();for(const d of[t,dAdd(1,t)]){const o=hoursFor(d).o.split(':');if(nw<new Date(d+'T'+o[0]+':'+o[1]+':00').getTime())return d}return dAdd(1,t)};
const shDate=()=>{const t=calToday();if(shSel&&RXD.test(shSel)&&shSel>=dAdd(-1,t)&&shSel<=dAdd(60,t))return shSel;shSel='';return shAuto()};
const shRelN=ds=>dDiff(ds,calToday());
const shRel=ds=>{const n=shRelN(ds);return n===-1?'Вчера':n===0?'Сегодня':n===1?'Завтра':n===2?'Послезавтра':day(ds)};
const shYou=ds=>{const n=shRelN(ds);return n>=-1&&n<=2?'Вы '+shRel(ds).toLowerCase()+' на смене':'Вы на смене · '+day(ds)};
const shTxt=ds=>{const n=shRelN(ds);return n>=-1&&n<=2?shRel(ds).toLowerCase()+', '+day(ds):day(ds)};
const shCheck=()=>{const d=shDate();if(!shStr){shStr=d;return}if(d!==shStr){shStr=d;try{streams()}catch(e){}try{rShifts()}catch(e){}try{refreshRoster()}catch(e){}}};
setInterval(()=>{try{shCheck()}catch(e){}},30000);
const rShifts=()=>{const tom=shDate(),S=shiftsFor(tom),sh=S.map,k=team(),adm=isAdmin(),on=k.filter(c=>sh[c.id]!==undefined),seen=seenOf(tom),me=L.me&&k.find(x=>x.id===L.me.id),
isSeen=c=>{const s=seen[c.id];return!!(s&&typeof s==='object'&&s.t&&String(s.v||'')===String(sh[c.id]||''))},
chg=c=>{const s=seen[c.id];return!!(s&&typeof s==='object'&&s.t&&String(s.v||'')!==String(sh[c.id]||''))},
ns=on.filter(isSeen).length,hr=hoursFor(tom),nm=c=>c.n.split(' ')[0]+(sh[c.id]?' '+sh[c.id]:''),tag=S.src==='sched'?' · по графику':S.src==='last'?' ↻':'',mine=!!(me&&sh[me.id]!==undefined),mySeen=mine&&isSeen(me),
hid=hrsHid(tom),cov=hid&&!adm,nag=mine&&!mySeen&&!hid;
const hb=adm?`<button type="button" class="shx${hid?' on':''}" data-a="shhide" aria-pressed="${hid?'true':'false'}">${hid?'👁 Показать всем':'🙈 Скрыть от всех'}</button>`:'';
$('#shtitle').innerHTML=`<span class="shh"><b>⏰ ${esc(shRel(tom))}</b><em>${esc(day(tom))}</em></span>`+(hid&&adm?'<span class="shl">🔒 скрыто</span>':'')+(on.length&&!cov?`<span class="seenb${ns===on.length?' all':''}" title="Увидели свою смену">👁 ${ns}/${on.length}</span>`:'')+hb+(on.length?(cov?'<span class="shn lk">🔒 Время смены пока не объявлено</span>':`<span class="shn">${esc(on.map(nm).join(' · ')+tag)}</span>`):'<span class="shn mu">на смену не назначено</span>');
const box=$('#shbox');box.classList.toggle('need',nag);if(nag&&seenOpen!==tom){seenOpen=tom;box.open=true}
const st=c=>{if(cov||sh[c.id]===undefined)return'';if(isSeen(c))return` · <span class="sn ok">👁 ${esc(tm(seen[c.id].t))}</span>`;if(chg(c))return' · <span class="sn chg">время изменено</span>';return' · <span class="sn">не отметил(а)</span>'};
const sub=c=>(c.u?'@'+esc(c.u):esc(c.r))+st(c);
const t0=calToday(),t1=dAdd(1,t0),aut=shAuto(),ny=dAdd(0)!==t0?dAdd(0):'',chp=(d,l)=>`<button type="button" class="chip${tom===d?' on':''}" data-a="shd" data-id="${d}" aria-pressed="${tom===d}">${l}</button>`,
head=`<div class="shsel" role="group" aria-label="Дата смены">${ny?chp(ny,'Вчера · идёт'):''}${chp(t0,'Сегодня')}${chp(t1,'Завтра')}${dpBtn('shdp',tom,'Дата смены')}${shSel&&tom!==aut?'<button type="button" class="chip" data-a="shd" data-id="auto">↺ Авто</button>':''}</div><div class="shdate"><b>${esc(shRel(tom))} · ${esc(day(tom))}</b><span>🕐 кухня работает ${esc(hr.txt)}</span></div>`;
const lk=adm&&hid?`<div class="shlock"><span class="shli">🔒</span><div><b>Часы скрыты от поваров</b><small>Никто, кроме вас, их не видит. Меняйте спокойно — когда будете готовы, нажмите «Показать всем».</small></div><button class="p" type="button" data-a="shhide">👁 Показать всем</button></div>`:cov?`<div class="shlock"><span class="shli">🔒</span><div><b>Время начала смены пока скрыто</b><small>Шеф объявит его позже — тогда здесь появятся часы и кнопка «Увидел(а)».</small></div></div>`:'';
const my=mine?(cov?`<div class="myshift"><div class="mst"><small>${esc(shYou(tom))}</small><b>🔒 время скрыто</b></div></div>`:`<div class="myshift${mySeen?' ok':''}"><div class="mst"><small>${esc(shYou(tom))}</small><b>${sh[me.id]?esc(sh[me.id]):'время пока не объявлено'}</b></div>${mySeen?`<div class="mok">✓ Вы отметили в ${esc(tm(seen[me.id].t))}</div>`:'<button class="p" data-a="shseen">👁 Увидел(а)</button>'}</div>`):(on.length&&!me&&!adm&&!cov?'<div class="small shpick">Выберите своё имя выше — и сможете отметить, что увидели свою смену.</div>':'');
const foot=adm&&!hid?'<div class="shfoot"><button class="g" type="button" data-a="shhide">🙈 Скрыть часы от всех поваров</button><small>Повара перестанут видеть часы, пока вы не нажмёте «Показать всем».</small></div>':'';
$('#shlist').innerHTML=head+lk+my+(adm?k.map(c=>{const h=sh[c.id]!==undefined;return `<div class="shr${h?' on':''}"><button class="ck" data-a="sfton" data-id="${esc(c.id)}" aria-label="Выйдет на смену">${h?'✓':''}</button><div class="n">${esc(c.n)}<i>${sub(c)}</i></div><input data-tm data-sft="${esc(c.id)}" inputmode="numeric" maxlength="5" placeholder="чч:мм" enterkeyhint="done" aria-label="Время начала смены" class="${h&&!sh[c.id]?'tmempty':''}" value="${esc(sh[c.id]||'')}"${h?'':' disabled'}></div>`}).join('')+foot:(k.length?k.map(c=>{const h=sh[c.id]!==undefined;return `<div class="shr${h?' on':' off'}${me&&me.id===c.id?' me':''}"><span class="shdot">${h?'✓':'–'}</span><div class="n">${esc(c.n)}<i>${sub(c)}</i></div><b>${h?(!cov&&sh[c.id]?esc(sh[c.id]):'на смене'):(on.length?'выходной':'не назначено')}</b></div>`}).join(''):'<div class="small">Команда ещё не добавлена.</div>'));
$('#shhint').textContent=adm?(S.src==='sched'?'Состав взят из графика (Р). Укажите время начала — оно сохранится.':S.src==='last'?'↻ Показан прошлый состав — измените при необходимости.':'Отметьте поваров и время начала — они попадут в сообщение с упоминанием (@username). Повара отмечают «Увидел(а)» — вы видите это здесь.'):(cov?'':S.src==='sched'?'Состав по графику.':S.src==='last'?'↻ Состав как в прошлый раз.':'')};
const tomorrowParts=()=>{const tom=dAdd(1),td=dAdd(0),sd=shDate(),ln=d=>t=>{const q=qtyLeft(t,d);return `• ${t.ur&&!t.done?'🔥 ':''}${t.t}${q?' — '+q:''}${t.g==='banq'&&okTm(t.sv)?' · подача '+t.sv:''}`},isB=t=>t.g==='banq',srt=(a,b)=>(a.c||0)-(b.c||0),
pt=Object.values((DATA.prep||{})[tom]||{}).filter(t=>t&&t.t).sort(srt),left=Object.values((DATA.prep||{})[td]||{}).filter(t=>t&&t.t&&!t.done&&!t.sd).sort(srt),
sh=shiftsFor(sd).map,cooks=team().filter(k=>sh[k.id]!==undefined),mt=(DATA.prepMeta||{})[tom]||{};let out=[];const P={prep:[],bq:[],left:[],shift:[],np:0,nb:0,nd:0,nl:0,ns:0,nt:0};
const main=pt.filter(t=>!isB(t)),lm=left.filter(t=>!isB(t)),bt=bqList(tom),bl=bqList(td);
out=P.prep;P.np=main.length;if(main.length)out.push(`📋 Заготовки на завтра (${day(tom)})`,main.map(ln(tom)).join('\n'),'');out=P.bq;
bt.forEach(b=>{const its=pt.filter(t=>isB(t)&&bqOf(t)===b.id).sort(svSort);if(!its.length&&!(b.title||b.time||b.guests||b.place||b.note))return;P.nb++;P.nd+=its.length;
out.push(`🎉 ${bt.length>1?'Банкет '+b.n:'Банкет'} на завтра${b.title?' — '+b.title:''}${b.time?' · '+b.time:''}${b.guests?' · '+b.guests+' '+rupl(b.guests,['гость','гостя','гостей']):''}${b.place?' · '+b.place:''}`,...(b.note?['📝 '+b.note.replace(/\s*\n\s*/g,'; ')]:[]),...(its.length?[its.map(ln(tom)).join('\n')]:[]),'')});
out=P.left;P.nl+=lm.length;if(lm.length)out.push(`🔁 Осталось с сегодня (${day(td)})`,lm.map(ln(td)).join('\n'),'');
bl.forEach(b=>{const its=left.filter(t=>isB(t)&&bqOf(t)===b.id).sort(svSort);if(its.length)P.nl+=its.length;if(its.length)out.push(`🔁 Осталось по банкету${bl.length>1||b.title?' «'+bqName(b,bl)+'»':''} (${day(td)})`,its.map(ln(td)).join('\n'),'')});
out=P.shift;P.ns=cooks.length;P.nt=cooks.filter(k=>!sh[k.id]).length;const hh=hrsHid(sd);if(cooks.length)out.push('⏰ На смену '+shTxt(sd)+(hh?'':' (начало)'),cooks.map(k=>`${k.u?'@'+k.u:k.n}${!hh&&sh[k.id]?' — '+sh[k.id]:''}`).join('\n'));
return P};
const tomorrowBlock=sel=>{const P=tomorrowParts(),o=[];for(const k of ['prep','bq','left','shift'])if(!sel||sel[k])o.push(...P[k]);return o.join('\n').trim()};
const P2=n=>String(n).padStart(2,'0'),SC=()=>DATA.sched||{};
const rSched0=()=>{const k=team(),S=SC(),ed2=se&&isAdmin(),color=id=>{const c=k.find(x=>x.id===id);return c&&PALETTE.includes(c.color)?c.color:hashColor(id)};if(sf!=='all'&&!k.some(c=>c.id===sf))sf='all';
$('#sfilter').innerHTML=`<button class="chip${sf==='all'?' on':''}" data-a="sfil" data-id="all">Все</button>`+k.map(c=>`<button class="chip cook-chip${sf===c.id?' on':''}" style="--cook:${color(c.id)}" data-a="sfil" data-id="${c.id}"><i class="cook-dot"></i>${esc(c.n)}<small>${esc(c.r)}</small></button>`).join('');
const[y,m]=sm.split('-').map(Number),off=(new Date(y,m-1,1,12).getDay()+6)%7,dim=new Date(y,m,0).getDate(),today=dAdd(0),pins=DATA.prepPins||{},filterColor=sf==='all'?'':'--cook:'+color(sf);
$('#smt').textContent=MN(sm).toLowerCase();
let c='';for(let i=0;i<off;i++)c+='<i></i>';
for(let d=1;d<=dim;d++){const dt=`${y}-${P2(m)}-${P2(d)}`;let inner='',has=0;
if(sf==='all'){const rows=k.filter(x=>isWork(S[x.id]&&S[x.id][dt]));has=rows.length;inner=has?`<small class="marks" aria-label="Работают: ${esc(rows.map(x=>x.n).join(', '))}">${rows.slice(0,3).map(x=>`<b style="--cook:${color(x.id)};color:${color(x.id)}">Р</b>`).join('')}${has>3?`<em>+${has-3}</em>`:''}</small>`:''}
else{const s=(S[sf]||{})[dt];has=isWork(s);inner=has?`<small>${esc(workLabel(s))}</small>`:''}
const pin=pins[dt]?'<small class="day-pin" aria-label="Закреплённый день подготовки">📌</small>':'';
c+=`<button class="dc${has?' wk':''}${ssel.has(dt)?' sl':''}"${filterColor?` style="${filterColor}"`:''} data-a="sday" data-id="${dt}"><b>${d}</b>${pin}${inner}</button>`}
$('#sgrid').innerHTML=c;
{const mm0=`${y}-${P2(m)}-`,cn=(id,a,b)=>{let n=0;const sc=S[id]||{};for(let d=a;d<=b;d++)if(isWork(sc[mm0+P2(d)]))n++;return n},cm=today.slice(0,7),from=sm===cm?Number(today.slice(8)):(sm>cm?1:dim+1);
const rows=k.filter(x=>sf==='all'||x.id===sf).map(x=>({x,t:cn(x.id,1,dim),a:cn(x.id,1,15),b:cn(x.id,16,dim),r:cn(x.id,from,dim)})).filter(z=>sf!=='all'?true:z.t>0),tot=rows.reduce((a,z)=>a+z.t,0);
{const ms=$('#smsum');if(ms)ms.innerHTML=sf==='all'?(tot?`Всего смен в месяце: <b>${tot}</b>`:'Смен в этом месяце нет'):`${esc((rows[0]||{x:{n:''}}).x.n)}: <b>${rows.length?rows[0].t:0}</b> ${rupl(rows.length?rows[0].t:0,['смена','смены','смен'])}`}
$('#scount').innerHTML=`<div class="lbl">🔢 Смены · ${esc(MN(sm).toLowerCase())}</div>`+(rows.length?rows.map(z=>`<div class="scr"><i class="cook-dot" style="--cook:${color(z.x.id)}"></i><span class="scw"><b>${esc(z.x.n)}</b><small>1–15: ${z.a} · 16–${dim}: ${z.b}${sm>=cm&&z.r>0&&z.r<z.t?' · осталось '+z.r:''}</small></span><span class="scn" aria-label="Смен: ${z.t}">${z.t}</span></div>`).join('')+(sf==='all'&&rows.length>1?`<div class="sct"><span>Всего смен</span><b>${tot}</b></div>`:''):'<div class="small" style="margin:4px 0 0">В этом месяце смен нет.</div>')}
let l='',shown=0;const lim=sf==='all'?10:16;
for(let i=0;i<90&&shown<lim;i++){const dt=dAdd(i),t=dt===today?' · сегодня':'';
if(sf==='all'){const rows=k.filter(x=>isWork(S[x.id]&&S[x.id][dt]));if(rows.length){shown++;l+=`<div class="sh"><b>${esc(day(dt))}${t}</b>${rows.map(x=>`<div class="sh-person"><i class="cook-dot" style="--cook:${color(x.id)}"></i><b>${esc(x.n)}</b><span style="--cook:${color(x.id)}">${esc(workLabel(S[x.id][dt]))}</span></div>`).join('')}</div>`}}
else{const s=(S[sf]||{})[dt];if(isWork(s)){shown++;l+=`<div class="sh"><b>${esc(day(dt))}${t}</b><div class="sh-person"><i class="cook-dot" style="--cook:${color(sf)}"></i><b>${esc(k.find(x=>x.id===sf).n)}</b><span style="--cook:${color(sf)}">${esc(workLabel(s))}</span></div></div>`}}}
$('#slist').innerHTML=l||'<div class="em">Ближайших смен нет.</div>';
$('#sedit').hidden=!ed2;$('#sbtn').textContent=ed2?'✓ Готово':'✎ Править график';
const cc=k.find(x=>x.id===sf);$('#sedinfo').textContent=sf==='all'?'Выберите повара выше, чтобы отметить ему рабочие дни. В календаре появится цветная отметка Р.':`${cc?cc.n:''}: выбрано дней — ${ssel.size}. Нажимайте на дни в календаре.`};
const keepAt=(sel,fn)=>{const e=document.querySelector(sel),t=e?e.getBoundingClientRect().top:null;fn();if(t==null||t>innerHeight)return;const e2=document.querySelector(sel);if(!e2)return;const d=e2.getBoundingClientRect().top-t;if(Math.abs(d)>1)window.scrollTo({top:Math.max(0,scrollY+d),behavior:'instant'})},
touchy=()=>{try{return matchMedia('(pointer:coarse)').matches}catch{return false}},woSel=id=>`.wo-product[data-pid="${String(id).replace(/["\\]/g,'')}"]`;
const rWoCats=()=>{$('#wocats').innerHTML=`<button class="chip${wcat==='all'?' on':''}" data-a="wocat" data-id="all">Все</button>`+cats().map(c=>`<button class="chip${wcat===c.id?' on':''}" data-a="wocat" data-id="${esc(c.id)}">${c.e} ${esc(c.n.split(' и ')[0].split(',')[0])}</button>`).join('')};
const rWoProducts=()=>{const q=wq.trim().toLowerCase(),ps=prods().filter(p=>(wcat==='all'||p.c===wcat)&&(!q||p.n.toLowerCase().includes(q)));if(woDraft&&!ps.some(p=>p.id===woDraft.product.id)&&(wcat==='all'||woDraft.product.c===wcat)&&(!q||woDraft.product.n.toLowerCase().includes(q)))ps.push(woDraft.product);
const cs=cats(),defU=p=>((LS.get('vip3-wo-units',{})||{})[p.id])||p.u||'шт',uopts=u=>UNITS.includes(u)?UNITS:[...UNITS,u],
head=p=>{const x=woDraft;if(!(x&&x.product.id===p.id))return `<button class="p" data-a="woopen" data-id="${esc(p.id)}" aria-label="Списать">＋ ${esc(defU(p))}</button>`;return `<div class="st"><button data-a="wodec" aria-label="Меньше">−</button><input id="woQty" data-wovalue="qty" inputmode="decimal" value="${esc(String(x.qty).replace('.',','))}" aria-label="Количество"><select class="us" data-wounit="${esc(p.id)}" aria-label="Единица">${uopts(x.unit).map(u=>`<option${u===x.unit?' selected':''}>${esc(u)}</option>`).join('')}</select><button data-a="woinc" aria-label="Больше">+</button></div>`},
editor=p=>{const x=woDraft,legacy=x.reason==='spoiled',by=x.byId||'';return `<div class="wo-inline"><div class="wo-inline-grid"><label><span>Причина</span><select data-woreason>${(legacy?[['spoiled','Старый вариант: порча или повреждение']]:[]).concat(WO_REASONS).map(([id,name])=>`<option value="${esc(id)}"${id===x.reason?' selected':''}>${esc(name)}</option>`).join('')}</select></label><label><span>Кто списал</span><select data-woby><option value="">Не указан</option>${team().map(k=>`<option value="${esc(k.id)}"${k.id===by?' selected':''}>${esc(k.n)}</option>`).join('')}</select></label><label class="wo-wide"><span>Комментарий</span><input data-wovalue="note" maxlength="120" value="${esc(x.note)}" placeholder="Необязательно"></label></div><div class="wo-inline-actions"><button class="p" data-a="wosave">Сохранить списание</button><button class="g" data-a="wocancel">Отмена</button></div></div>`};
let h='';for(const c of cs){const rows=ps.filter(p=>p.c===c.id);if(rows.length)h+=(wcat==='all'||q?`<div class="gh">${c.e} ${esc(c.n)}</div>`:'')+rows.map(p=>{const active=woDraft&&woDraft.product.id===p.id;return `<article class="wo-product${active?' editing':''}" data-pid="${esc(String(p.id).replace(/["\\]/g,''))}"><div class="wo-product-head"><div class="n">${esc(p.n)}</div>${head(p)}</div>${active?editor(p):''}</article>`}).join('')}
$('#wocatalogcount').textContent=`${ps.length} товаров`;$('#woproducts').innerHTML=h||'<div class="em">Товары не найдены. Добавьте их во вкладке «Заказ».</div>'};
const woRowSel=v=>{const on=MS.sel.has(v.id);return `<article class="wo-entry wo-row ms${on?' sel':''}" data-a="mssel" data-id="${esc(v.id)}" role="checkbox" aria-checked="${on}"><span class="msc" aria-hidden="true">${on?'✓':''}</span><div class="wo-body"><div class="wo-entry-head"><b>${esc(v.name)}</b><strong>${esc(fmtQ(v.qty))} ${esc(v.unit||'')}</strong></div><div class="libmeta">${esc(woReason(v.reason))}${v.note?` · ${esc(v.note)}`:''}${v.by&&v.by.n?` · Списал: ${esc(v.by.n)}`:''}</div></div></article>`};
const rWoLog=()=>{const rows=woRows(wd).sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(b.updated||b.created||0)-(a.updated||a.created||0));$('#wocount').textContent=`${rows.length} ${ruCount(rows.length,'запись','записи','записей')}`;$('#wocopy').disabled=!rows.length;$('#woshare').disabled=!rows.length;$('#woshare').hidden=typeof navigator.share!=='function';
{const mb=$('#wobk');if(mb)mb.innerHTML=msBar('wo')}
$('#wolog').innerHTML=rows.length?rows.map(v=>MS.k==='wo'?woRowSel(v):`<article class="wo-entry wo-row${v.done?' ok':''}"><button class="ck" data-a="wodone" data-id="${esc(v.id)}" aria-label="Оформлено">${v.done?'✓':''}</button><div class="wo-body"><div class="wo-entry-head"><b>${esc(v.name)}</b><strong>${esc(fmtQ(v.qty))} ${esc(v.unit||'')}</strong></div><div class="libmeta">${esc(woReason(v.reason))}${v.note?` · ${esc(v.note)}`:''}${v.by&&v.by.n?` · Списал: ${esc(v.by.n)}`:''}${v.carryFrom?` · перенос с ${esc(day(v.carryFrom))}`:''}</div><div class="lib-actions"><button data-a="woedit" data-id="${esc(v.id)}">✎ Изменить</button><button class="d" data-a="wodel" data-id="${esc(v.id)}">Удалить</button></div></div></article>`).join(''):'<div class="em"><i aria-hidden="true">🗑️</i><b>За выбранный день списаний нет.</b>Выберите товар ниже, чтобы списать.</div>'};
const rWriteoff=()=>{setDp($('#woDate'),wd);rWoCats();rWoProducts();rWoLog()};
// ================= приёмка товара: заказано → привезено → остаток (+ лист для владельца, PDF, Excel) =================
const WDL=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const dlong=s=>{const[y,m,d]=String(s).split('-').map(Number);return y>0&&m>0&&d>0?WDL[new Date(y,m-1,d,12).getDay()]+', '+d+' '+MONG[m-1]+' '+y:String(s||'')};
const d2=n=>String(n).padStart(2,'0'),dshort=ts=>{const d=new Date(ts);return d2(d.getDate())+'.'+d2(d.getMonth()+1)};
const FAM={'г':['m',1],'кг':['m',1000],'мл':['v',1],'л':['v',1000]};
const cvt=(q,a,b)=>{if(a===b)return q;const x=FAM[a],y=FAM[b];return x&&y&&x[0]===y[0]?q*x[1]/y[1]:NaN},r3=n=>Math.round(n*1000)/1000;
let xeD=null,rcOid='',rcF='all',rcCat='all',rcSearch='',rcOpen='',rcCoOpen=0,rcDraft=null,rcPend=0,rcIx={r:[],e:[]};
const h36=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)},rk=id=>{const s=String(id),k=s.replace(/[^\p{L}\p{N}:_-]/gu,'_');return k===s?k:k+'~'+h36(s)};
const rcRec=oid=>(DATA.receipts||{})[oid]||{},rcTouched=oid=>{const r=rcRec(oid);return Object.values(r.rows||{}).some(x=>x&&(x.x||Object.keys(x.e||{}).length))||Object.values(r.extra||{}).some(x=>x&&x.n&&Number(x.q)>0)},meObj=()=>L.me?{id:L.me.id,n:L.me.n}:null;
const rcSel=iid=>`.rc-row[data-iid="${String(iid).replace(/["\\]/g,'')}"]`;
const frs=i=>{const f=i&&i.fr;return Array.isArray(f)?f:(f&&typeof f==='object'?Object.values(f):[])};
let carDv=-1,carM=new Map(),covM=new Map();
// товар, который привезли, но не заказывали: receipts/{oid}/extra/{id} = {n,u,q,c,nt,at,by}
const rcEx=o=>Object.entries(rcRec(o.id).extra||{}).filter(([k,v])=>v&&v.n&&Number(v.q)>0).sort((a,b)=>(a[1].at||0)-(b[1].at||0)||(a[0]<b[0]?-1:1)).map(([k,v])=>{const q=r3(Number(v.q)),u=v.u||'шт',it={id:'ex:'+k,n:String(v.n),c:v.c||'',u,qty:0,ex:1,eid:k};return{it,iid:'ex_'+k,r:{},es:[{id:'e0',q,u,...(v.nt?{nt:v.nt}:{}),at:v.at||0,...(v.by?{by:v.by}:{})}],got:q,oth:[],qty:0,st0:'ok',rem0:0}});
// ---- 9.9.18: приёмка по факту. Допуск недовеса хранится в catalog/edits/_rcT (пишет только шеф, читают все; правила не меняются)
const RC_TOL0=5,rcWV={'кг':1,'г':1,'л':1,'мл':1};
function rcTolP(){const v=Number(((cat0().edits||{})._rcT));return isFinite(v)&&v>=0&&v<=50?v:RC_TOL0}
function rcTolQ(qty,u){return rcWV[u]?r3(qty*rcTolP()/100):0}
function rcPct(d,qty){return qty>0?Math.round(Math.abs(d)/qty*1000)/10:0}
function rcDevT(d,qty,u){const sg=d<0?'−':'+';return sg+fmtQ(r3(Math.abs(d)))+' '+u+' · '+sg+fmtQ(rcPct(d,qty))+'%'}
const RC_UNX={x:null,xn:null,xat:null,xk:null,xby:null};
function rcFactW(o,l){const me=meObj();mut('PATCH',`receipts/${o.id}/rows/${l.iid}`,{x:true,xn:'Принято по факту',xk:'f',xat:Date.now(),...(me?{xby:me}:{})})}
// расчёт последствий для строки редактора: ровно / больше / меньше (в допуске или нет)
function rcFxCalc(l,d){const qty=rcNum(d.qty);if(!qty)return{k:'none'};const c=cvt(qty,d.unit,l.it.u);if(Number.isNaN(c))return{k:'unit'};
const old=d.eid&&l.es.find(e=>e.id===d.eid);let base=l.got;if(old){const oc=cvt(Number(old.q),old.u,l.it.u);if(!Number.isNaN(oc))base=r3(base-oc)}
const tot=r3(base+c),need=l.qty;if(!(need>0)||tot>=need-1e-9)return{k:tot>need+1e-9?'over':'eq',tot,dev:r3(tot-need)};
const sh=r3(need-tot),tq=rcTolQ(need,l.it.u),inT=tq>0&&sh<=tq+1e-9&&!l.oth.length;return{k:'short',tot,sh,inT,dev:-sh,fin:d.fu?d.fin:(inT?'fact':'wait')}}
// «обычно привозят»: среднее отклонение по прошлым закрытым приёмкам этой позиции
function rcHist(l,oid){let n=0,sum=0;const rc=DATA.receipts||{},os=ords().filter(x=>x.id!==oid&&rc[x.id]).sort((a,b)=>b.created-a.created).slice(0,40);
for(const o of os){const row=((rc[o.id]||{}).rows||{})[l.iid];if(!row||!row.e)continue;const it=o.items.find(i=>rk(i.id)===l.iid);if(!it||!(Number(it.qty)>0)||it.u!==l.it.u)continue;let g=0;Object.values(row.e).forEach(e=>{const c=e&&cvt(Number(e.q),e.u,it.u);if(c&&!Number.isNaN(c))g+=c});
if(!(g>0)||!(g>=it.qty-1e-9||(row.x&&row.xk==='f')))continue;sum+=(g-it.qty)/it.qty;if(++n>=8)break}return n>=3?{n,p:Math.round(sum/n*1000)/10}:null}
function rcFxHtml(l,d){const c=rcFxCalc(l,d),u=l.it.u;if(c.k==='none')return'';
if(c.k==='unit')return`<div class="rc-fx"><span>ℹ️ Другая единица — позиция отметится как «Принято (другая ед.)», сверьте вручную.</span></div>`;
if(!('hist' in d))d.hist=rcHist(l,d.oid);const h=d.hist&&Math.abs(d.hist.p)>=1.5?`<small class="rc-hh">📊 Обычно по этой позиции: ${d.hist.p>0?'+':'−'}${fmtQ(Math.abs(d.hist.p))}% от заказа (по ${d.hist.n} приёмкам)</small>`:'';
if(c.k==='eq')return`<div class="rc-fx ok"><b>✓ Позиция закроется</b><span>Ровно как заказано · ${esc(rcQ(c.tot,u))}</span>${h}</div>`;
if(c.k==='over'){const big=rcTolQ(l.qty,u)>0&&c.dev>rcTolQ(l.qty,u)+1e-9;return`<div class="rc-fx ${big?'wr':'ok'}"><b>${big?'⚠️ Намного больше заказа':'✓ Позиция закроется'} · ${esc(rcDevT(c.dev,l.qty,u))}</b><span>Заказано ${esc(rcQ(l.qty,u))} → принято ${esc(rcQ(c.tot,u))}${big?'. Проверьте вес.':''}</span>${h}</div>`}
const fin=c.fin,tq=rcTolQ(l.qty,u),tn=tq>0?(c.inT?`в допуске ±${fmtQ(rcTolP())}%`:`вне допуска ±${fmtQ(rcTolP())}%`):'допуск для штук не применяется';
return`<div class="rc-fx sh"><b>Недовес ${esc(rcDevT(c.dev,l.qty,u))}</b><span>Принято ${esc(rcQ(c.tot,u))} из ${esc(rcQ(l.qty,u))} · ${tn}</span><div class="rc-fin" role="radiogroup" aria-label="Что делать с остатком"><button type="button" role="radio" aria-checked="${fin==='fact'}" class="${fin==='fact'?'on':''}" data-a="rcfin" data-id="fact">≈ Принять по факту</button><button type="button" role="radio" aria-checked="${fin==='wait'}" class="${fin==='wait'?'on':''}" data-a="rcfin" data-id="wait">⏳ Довезут ${esc(rcQ(c.sh,u))}</button></div><small>${fin==='fact'?`Позиция закроется, ${esc(rcQ(c.sh,u))} уйдёт из «Не привезли». В листе останется пометка «${esc(rcDevT(c.dev,l.qty,u))}».`:`Позиция останется в «Не привезли»: нужно ещё ${esc(rcQ(c.sh,u))}.`}</small>${h}</div>`}
function rcFactList(fl){return '<ul style="margin:0;padding-inline-start:18px">'+fl.slice(0,8).map(l=>`<li>${esc(l.it.n)} — ${esc(rcGot(l))} из ${esc(rcQ(l.qty,l.it.u))} (${esc(rcDevT(-l.rem,l.qty,l.it.u))})</li>`).join('')+(fl.length>8?`<li>…и ещё ${fl.length-8}</li>`:'')+'</ul>'}
function rcFxUpd(){const box=$('#rcfx'),o=rcCur();if(!box||!rcDraft||!o)return;const l=rcLines(o).find(x=>x.iid===rcDraft.iid);if(!l)return;const q=$('#rcQty'),u=$('[data-rcunit]');if(q)rcDraft.qty=q.value;if(u)rcDraft.unit=u.value;box.innerHTML=rcFxHtml(l,rcDraft)}
const rcBase=o=>{const rows=rcRec(o.id).rows||{};return o.items.map(it=>{const iid=rk(it.id),r=rows[iid]||{},es=Object.entries(r.e||{}).map(([id,e])=>({...e,id})).filter(e=>e&&Number(e.q)>0).sort((a,b)=>(a.at||0)-(b.at||0));
let got=0;const oth=[];es.forEach(e=>{const c=cvt(Number(e.q),e.u,it.u);if(Number.isNaN(c))oth.push(e);else got+=c});got=r3(got);const qty=Number(it.qty)||0,st0=got>0&&got>=qty-1e-9?'ok':got>0?'part':oth.length?'chk':'none';
return{it,iid,r,es,got,oth,qty,st0,rem0:st0==='part'||st0==='none'?r3(Math.max(0,qty-got)):0}}).concat(rcEx(o))};
// Остаток недопоставки считается «перенесённым», если более поздний заказ уже содержит этот товар (вручную добавленный «↩ Не привезли ранее» или набранный самим поваром)
const carried=()=>{if(carDv===DV)return carM;carDv=DV;carM=new Map();covM=new Map();const os=ords();
os.forEach(o=>o.items.forEach(i=>{frs(i).forEach(f=>{if(f&&f.o&&f.i)carM.set(f.o+'|'+f.i,o)})}));
const asc=os.slice().sort((a,b)=>a.created-b.created),cap=new Map(),bs=new Map();
asc.forEach(o=>{if(rcTouched(o.id))bs.set(o.id,rcBase(o));o.items.forEach(i=>{const q=Number(i.qty)||0;if(q>0)cap.set(o.id+'|'+rk(i.id),{left:q,u:i.u})})});
asc.forEach(B=>B.items.forEach(i=>{const c=cap.get(B.id+'|'+rk(i.id));if(!c)return;frs(i).forEach(f=>{const a=f&&bs.get(f.o),l=a&&a.find(x=>x.iid===f.i);if(l&&l.rem0>0){const v=cvt(l.rem0,l.it.u,c.u);if(!Number.isNaN(v))c.left=Math.max(0,r3(c.left-v))}})}));
asc.forEach(A=>{const bl=bs.get(A.id);if(!bl)return;const t0=Number(rcRec(A.id).created)||A.created;
bl.forEach(l=>{if(!(l.rem0>0)||l.r.x||l.r.nc||carM.has(A.id+'|'+l.iid))return;let need=l.rem0,cov=0,first=null;
for(const B of asc){if(B.id===A.id||B.created<t0||String(B.date)<String(A.date))continue;const c=cap.get(B.id+'|'+l.iid);if(!c||!(c.left>1e-9))continue;const v=cvt(c.left,c.u,l.it.u);if(Number.isNaN(v)||!(v>1e-9))continue;const t=Math.min(need,v);cov=r3(cov+t);need=r3(need-t);c.left=Math.max(0,r3(c.left-cvt(t,l.it.u,c.u)));if(!first)first=B;if(need<=1e-9)break}
if(cov>0)covM.set(A.id+'|'+l.iid,{o:first,cov,full:need<=1e-9})})});
return carM};
const rcCarr=(oid,iid)=>{carried();const k=oid+'|'+iid,v=covM.get(k);return carM.has(k)||!!(v&&v.full)};
const rcLines=o=>{const cm=carried();return rcBase(o).map(b=>{const{it,iid,r,es,got,oth,qty,st0,rem0}=b,k=o.id+'|'+iid,car=r.nc?null:(cm.get(k)||(covM.get(k)&&covM.get(k).full?covM.get(k).o:null)),cv=r.nc?null:covM.get(k)||null,
xr=!!r.x&&st0!=='ok',carr=!!car&&(st0==='part'||st0==='none'),x=xr||carr,st=x?'cx':st0,rem=st==='part'||st==='none'?rem0:0,xo=!xr&&carr?car.id:'',cov=!x&&cv&&!cv.full?cv.cov:0,fact=xr&&r.xk==='f'&&got>0,dev=!it.ex&&got>0&&qty>0?r3(got-qty):0,tq=rcTolQ(qty,it.u),ftol=st==='part'&&got>0&&!oth.length&&tq>0&&rem>0&&rem<=tq+1e-9;
return{it,iid,es,got,oth,qty,rem,st,x,xo,cov,fact,dev,ftol,ex:!!it.ex,eid:it.eid||'',cvo:cov?cv.o.id:'',need:r3(Math.max(0,rem-cov)),xn:xo?'Перенесено в заказ на '+day(car.date):(fact?'':xr&&r.xk==='f'?'Остаток не привезут':r.xn||'')}})};
const rcSum=ls=>{const s={n:0,ok:0,part:0,none:0,chk:0,cx:0,car:0,ex:0,fact:0};ls.forEach(l=>{if(l.ex){s.ex++;return}s.n++;s[l.st]++;if(l.xo)s.car++;if(l.fact)s.fact++});s.open=s.part+s.none;s.done=s.ok+s.chk;return s};
const rcLabel=l=>l.ex?'Сверх заказа':l.st==='ok'?'Принято':l.st==='part'?'Частично':l.st==='none'?'Не привезли':l.st==='chk'?'Принято (другая ед.)':l.xo?'Перенесено в новый заказ':l.fact?'Принято по факту':l.got>0?'Закрыто (частично)':'Не будет';
const rcQ=(q,u)=>fmtQ(r3(q))+' '+u;
const rcGot=l=>{const p=[];if(l.got>0)p.push(rcQ(l.got,l.it.u));l.oth.forEach(e=>p.push(rcQ(Number(e.q),e.u)));return p.join(' + ')};
const rcNote=l=>[...l.es.map(e=>e.nt).filter(Boolean),l.fact&&l.dev<0?'по факту '+rcDevT(l.dev,l.qty,l.it.u):'',l.st==='ok'&&l.dev>1e-9?'сверх заказа '+rcDevT(l.dev,l.qty,l.it.u):'',l.xn].filter(Boolean).join('; ');
const rcWho=l2=>{const s=new Set();l2.forEach(l=>l.es.forEach(e=>{if(e.by&&e.by.n)s.add(e.by.n)}));return[...s].join(', ')};
const rcOut=()=>{const out=[];ords().forEach(o=>{if(!rcTouched(o.id))return;const ls=rcLines(o).filter(l=>l.rem>0&&!l.x);if(ls.length)out.push({o,ls})});return out.sort((a,b)=>String(b.o.date).localeCompare(String(a.o.date))||b.o.created-a.o.created)};
const rcTouch=o=>{const rec=rcRec(o.id);mut('PATCH','receipts/'+o.id,{oid:o.id,date:o.date,updated:Date.now(),...(rec.created?{}:{created:Date.now()})})};
const rcTyping=()=>{const a=document.activeElement;return!!(a&&a.closest&&a.closest('#rcmain,#rchead')&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))};
const rcOrderBtn=o=>{const ls=rcLines(o),s=rcSum(ls),touched=rcTouched(o.id),full=touched&&s.open===0,pct=s.n?Math.round((s.done+s.cx)/s.n*100):0,
lab=!touched?'Ещё не принимали':full?(s.car?(s.done?`✓ Принято · перенесено ${s.car}`:'↩ Перенесено в новый заказ'):s.fact?`✓ Принято · по факту ${s.fact}`:s.done?'✓ Принято полностью':'Закрыто'):`Принято ${s.done+s.fact+s.part} из ${s.n}`+(s.none?` · не привезли ${s.none}`:'');
const sm=MS.k==='rc',on=sm&&MS.sel.has(o.id);return `<button class="rc-ord ${!touched?'new':full?'full':'part'}${sm?' ms'+(on?' sel':''):''}" data-a="${sm?'mssel':'rcopen'}" data-id="${esc(o.id)}"${sm?` role="checkbox" aria-checked="${on}"`:''}>${sm?`<span class="msc" aria-hidden="true">${on?'✓':''}</span>`:''}<div class="rc-ot"><b>Поставка ${esc(day(o.date))}</b><span>${s.n} поз.</span></div><small>${esc(o.cook.n)} · заказ от ${dshort(o.created)} ${tm(o.created)}</small><div class="rc-lab">${esc(lab)}</div><div class="rc-pb"><i style="width:${pct}%"></i></div></button>`};
const rcMissOpen=new Set();
const rcMiss=(o,ls)=>{if(!ls||!ls.length)return'';const nm=ls.slice(0,2).map(l=>l.it.n).join(', ')+(ls.length>2?' +'+(ls.length-2):'');
return `<details class="rc-miss" data-oid="${esc(o.id)}"${rcMissOpen.has(o.id)?' open':''}><summary><b>⚠️ Не привезли: ${ls.length}</b><span>${esc(nm)}</span></summary><div class="rc-mc">${ls.map(l=>`<button class="rc-mi" data-a="rcopen" data-id="${esc(o.id)}">${l.it.urg?'🚨 ':''}${esc(l.it.n)} <b>${esc(rcQ(l.need,l.it.u))}</b></button>`).join('')}</div></details>`};
const rcShown=()=>ords().slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||b.created-a.created).slice(0,40);
const rcListHtml=()=>{const od=rcShown(),out=rcOut(),mo=new Map(out.map(g=>[g.o.id,g.ls]));let h='';
if(out.length){const n=out.reduce((a,g)=>a+g.ls.length,0),tn=out.reduce((a,g)=>a+g.ls.filter(l=>l.ftol).length,0);h+=`<div class="rc-strip"><div class="rc-st1"><b>⚠️ Не привезли</b><small>${n} поз. · ${out.length} ${ruCount(out.length,'заказ','заказа','заказов')}</small></div><button class="g" data-a="rcoutcopy" aria-label="Копировать список недопоставки">📋</button><button class="p" data-a="rcgoorder">↩ В заказ</button>${tn?`<button class="g rc-fa" data-a="rcfactgl">≈ Принять недовесы по факту · ${tn}</button>`:''}</div>`}
h+=`<section class="card"><div class="lbl"><span>📦 Заказы для приёмки</span>${od.length?`<small>${MS.k==='rc'?'отметьте заказы для удаления':'нажмите, чтобы принять товар'}</small>`:''}</div>${msBar('rc')}`+(od.length?od.map(o=>`<div class="rc-ow${mo.has(o.id)&&MS.k!=='rc'?' m':''}">${rcOrderBtn(o)}${MS.k==='rc'?'':rcMiss(o,mo.get(o.id))}</div>`).join(''):'<div class="em"><i aria-hidden="true">📦</i><b>Принимать пока нечего</b>Оформите заказ во вкладке «Заказ» — он появится здесь.</div>')+`</section>`+rcTolHtml();return h};
function rcTolHtml(){const p=rcTolP(),a=isAdmin();return `<div class="rc-tol"><div class="rc-tl"><b>⚖ Допуск недовеса: ±${fmtQ(p)}%</b><small>Для кг, г, л, мл. Если привезли чуть меньше (например 3,8 из 4 кг), приёмка предложит закрыть позицию «по факту».</small></div>${a?`<div class="st"><button data-a="rctol" data-id="-1" aria-label="Допуск меньше">−</button><button data-a="rctol" data-id="1" aria-label="Допуск больше">+</button></div>`:''}</div>`}
const rcExRow=(l,n,op)=>{const e=l.es[0]||{},g=rcGot(l);return `<article class="rc-row s-ok ex${op?' open':''}" data-iid="${esc(l.iid)}"><div class="rc-r1"><button class="rc-nm" data-a="rctog" data-id="${n}" aria-expanded="${op}"><b>➕ ${esc(l.it.n)}</b><small>Сверх заказа · привезли ${esc(g)}</small></button><span class="rc-st s-ok">✓ ${esc(g)}</span></div>${op?`<div class="rc-e"><span>✓ ${esc(g)}${e.nt?` · ${esc(e.nt)}`:''}</span><small>${dshort(e.at||0)} ${tm(e.at||0)}${e.by&&e.by.n?' · '+esc(e.by.n):''}</small></div><div class="rc-ac"><button data-a="rcxedit" data-id="${n}">✎ Изменить</button><button class="g" data-a="rcxdel" data-id="${n}">🗑 Удалить</button></div>`:''}</article>`};
const rcRow=(o,l,n)=>{const ed=rcDraft&&rcDraft.oid===o.id&&rcDraft.iid===l.iid,op=ed||rcOpen===l.iid;rcIx.r[n]=l;if(l.ex)return rcExRow(l,n,op);
const ents=l.es.map(e=>{const k=rcIx.e.push({l,e})-1;return `<div class="rc-e"><span>✓ ${esc(rcQ(Number(e.q),e.u))}${e.nt?` · ${esc(e.nt)}`:''}</span><small>${dshort(e.at||0)} ${tm(e.at||0)}${e.by&&e.by.n?' · '+esc(e.by.n):''}</small><button data-a="rcedit" data-id="${k}" aria-label="Изменить запись">✎</button><button data-a="rcentdel" data-id="${k}" aria-label="Удалить запись">🗑</button></div>`}).join('')+(l.x?`<div class="rc-e rcx"><span>${l.fact&&l.dev<0?'≈ Принято по факту: '+esc(rcDevT(l.dev,l.qty,l.it.u)):esc(l.xn||'Остаток не привезут')}</span></div>`:'');
const covT=l.cov>0?` · <em class="rcov">в заказе на ${esc(day((ords().find(x=>x.id===l.cvo)||{}).date||''))}: ${esc(rcQ(l.cov,l.it.u))}</em>`:'';
const dvT=(l.fact&&l.dev<0)||(l.st==='ok'&&l.dev>1e-9)?` · <em class="rdv ${l.dev<0?'n':'p'}">${esc(rcDevT(l.dev,l.qty,l.it.u))}</em>`:'';
const sub=(l.st==='part'?`Принято ${esc(rcGot(l))} из ${esc(rcQ(l.qty,l.it.u))} · <em>осталось ${esc(rcQ(l.rem,l.it.u))}</em>`:`Заказано: ${esc(rcQ(l.qty,l.it.u))}`+(l.st==='cx'&&l.got>0?` · принято ${esc(rcGot(l))}`:'')+dvT)+covT;
let rt='';if(!ed){rt=l.st==='none'||l.st==='part'?`<button class="g rc-w" data-a="rcw" data-id="${n}" aria-label="Ввести фактическое количество">⚖</button><button class="p rc-q" data-a="rcfull" data-id="${n}" aria-label="${l.st==='part'?'Привезли остаток':'Привезли всё'}">✓ ${esc(rcQ(l.rem,l.it.u))}</button>`:l.fact?`<span class="rc-st s-fact">≈ ${esc(rcGot(l))}</span>`:`<span class="rc-st s-${l.st}">${l.st==='cx'?(l.xo?'↩ Перенесено':'Не будет'):'✓ '+esc(rcGot(l)||'Принято')}</span>`}
let body='';if(ed){const d=rcDraft,us=UNITS.includes(d.unit)?UNITS:[...UNITS,d.unit];body=`<div class="rc-ed"><div class="st"><button data-a="rcdec" aria-label="Меньше">−</button><input id="rcQty" inputmode="decimal" data-rcv="qty" value="${esc(fmtQ(d.qty))}" aria-label="Привезли, количество"><select class="us" data-rcunit aria-label="Единица">${us.map(u=>`<option${u===d.unit?' selected':''}>${esc(u)}</option>`).join('')}</select><button data-a="rcinc" aria-label="Больше">+</button></div><div class="rc-calc"><div class="rcc-in"><input id="rcAdd" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="🧮 Вес партии → ＋" aria-label="Вес очередной партии"><button type="button" class="p" data-a="rctadd" aria-label="Добавить партию">＋</button></div><div id="rcTape" class="rc-tape">${rcTapeHtml(d)}</div></div><div id="rcfx" class="rc-fxw" aria-live="polite">${rcFxHtml(l,d)}</div><input data-rcv="nt" maxlength="120" value="${esc(d.nt)}" placeholder="Вес или примечание (необязательно)" aria-label="Примечание"><div class="rc-ea"><button class="p" data-a="rcsave">Сохранить</button><button class="g" data-a="rccancel">Отмена</button>${d.eid?`<button class="d" data-a="rcdel">Удалить</button>`:''}</div></div>`}
else if(op){const a=[];if(!l.x)a.push(`<button data-a="rcnew" data-id="${n}">＋ Другое количество</button>`);if(l.st==='part'&&l.got>0&&!l.oth.length)a.push(`<button class="p" data-a="rcfact" data-id="${n}">≈ По факту (${esc(rcDevT(-l.rem,l.qty,l.it.u))})</button>`);if(l.st==='none'||l.st==='part')a.push(`<button class="g" data-a="rcxx" data-id="${n}">✕ Не привезут</button>`);if(l.x)a.push(`<button data-a="rcxx" data-id="${n}">↩ Вернуть в ожидание</button>`);body=`<div class="rc-ac">${a.join('')}</div>`}
return `<article class="rc-row s-${l.fact?'fact':l.st}${ed?' editing':''}${op?' open':''}" data-iid="${esc(String(l.iid).replace(/["\\]/g,''))}"><div class="rc-r1"><button class="rc-nm" data-a="rctog" data-id="${n}" aria-expanded="${op}"><b>${l.it.urg?'🚨 ':''}${esc(l.it.n)}</b><small>${sub}</small></button>${rt}</div>${op?ents:''}${body}</article>`};
const rcFold=t=>String(t).toLowerCase().replace(/ё/g,'е'),rcCk=(cs,l)=>cs.some(c=>c.id===l.it.c)?l.it.c:'_',rcShort=c=>c.n.split(' и ')[0].split(',')[0];
const rcHeadHtml=(o,ls)=>{const s=rcSum(ls),pct=s.n?Math.round((s.done+s.cx)/s.n*100):0,who=rcWho(ls),cur=rcRec(o.id).courier||'',
flt=[['all','Все',s.n],['todo','Осталось',s.open],['done','Принято',s.done+s.cx]];
return `<section class="card rc-head"><div class="rc-bar"><button class="g" data-a="rcback">← Заказы</button><button class="g" data-a="rcsheet">📄 Лист владельцу</button></div><h3>Поставка ${esc(dlong(o.date))}</h3><div class="small">Заказал: ${esc(o.cook.n)}${o.cook.r?', '+esc(o.cook.r):''} · заказ от ${dshort(o.created)} ${tm(o.created)}${o.note?' · 💬 '+esc(o.note):''}${who?` · принимали: ${esc(who)}`:''}</div>
<div class="rc-pb big"><i style="width:${pct}%"></i></div>
<div class="chips wrap rc-flt">${flt.map(([id,n,c])=>`<button class="chip${rcF===id?' on':''}" data-a="rcflt" data-id="${id}">${n} · ${c}</button>`).join('')}</div>
${s.open?`<div class="acts"><button class="p" data-a="rcall">✓ Всё привезли</button><button class="g" data-a="rcclose">✕ Закрыть остаток</button></div>${ls.some(l=>l.ftol)?`<div class="acts"><button class="g rc-fa" data-a="rcfactall">≈ Принять недовесы по факту · ${ls.filter(l=>l.ftol).length}</button></div>`:''}`:`<div class="rc-all">${s.car?'↩️ Остаток перенесён в новый заказ':'🎉 По этому заказу вопросов не осталось'}</div>`}
<button class="g rc-xadd" data-a="xnew">➕ Привезли то, что не заказывали</button><details class="rc-co"${rcCoOpen?' open':''}><summary>🚚 ${cur?esc(cur):'Курьер / поставщик'}</summary><input data-rccourier maxlength="40" value="${esc(cur)}" placeholder="Кто привёз (необязательно)" aria-label="Курьер или поставщик" autocomplete="off"></details></section>`};
const rcChipsHtml=ls=>{const cs=cats(),m=new Map();ls.forEach(l=>{const k=rcCk(cs,l),c=m.get(k)||m.set(k,{n:0,o:0}).get(k);c.n++;if(l.st==='none'||l.st==='part')c.o++});
return `<button class="chip${rcCat==='all'?' on':''}" data-a="rccat" data-id="all">Все</button>`+[...cs,{id:'_',n:'Другое',e:'📦'}].filter(c=>m.has(c.id)).map(c=>{const x=m.get(c.id);return `<button class="chip${rcCat===c.id?' on':''}" data-a="rccat" data-id="${esc(c.id)}">${c.e} ${esc(rcShort(c))}${x.o?` <i class="cn">${x.o}</i>`:''}</button>`}).join('')};
const rcListRows=(o,ls)=>{rcIx={r:[],e:[]};const q=rcFold(rcSearch.trim()),cs=cats(),g=new Map(),
ok=l=>(rcDraft&&rcDraft.oid===o.id&&rcDraft.iid===l.iid)||rcOpen===l.iid||((rcF==='all'||(rcF==='todo'?l.st==='none'||l.st==='part':l.st==='ok'||l.st==='chk'||l.st==='cx'))&&(rcCat==='all'||rcCk(cs,l)===rcCat)&&(!q||rcFold(l.it.n).includes(q)));
ls.forEach(l=>{const k=rcCk(cs,l);(g.get(k)||g.set(k,[]).get(k)).push(l)});let h='',n=0,any=0;
for(const c of [...cs,{id:'_',n:'Другое',e:'📦'}]){const a=(g.get(c.id)||[]).filter(ok).sort((x,y)=>COL.compare(x.it.n,y.it.n));if(a.length){any=1;h+=`<div class="gh">${c.e} ${esc(c.n)}</div>`+a.map(l=>rcRow(o,l,n++)).join('')}}
if(!any)h+=`<div class="em">${q?`Ничего не найдено по «${esc(rcSearch.trim())}»`:rcF==='todo'&&rcCat==='all'?'Всё принято ✓':'В этом фильтре ничего нет'}</div>`;return h};
const rRecv=()=>{const box=$('#rcmain');if(!box)return;rcPend=0;let o=rcOid&&ords().find(x=>x.id===rcOid);if(rcOid&&!o&&ords().length){rcOid='';rcDraft=null}
if(rcDraft&&(!o||rcDraft.oid!==o.id))rcDraft=null;const hd=$('#rchead'),sb=$('#rcsb');
if(o){const ls=rcLines(o),cs=cats();if(rcCat!=='all'&&!ls.some(l=>rcCk(cs,l)===rcCat))rcCat='all';hd.innerHTML=rcHeadHtml(o,ls);sb.hidden=false;$('#rcchips').innerHTML=rcChipsHtml(ls);box.innerHTML=rcListRows(o,ls)}
else{hd.innerHTML='';sb.hidden=true;box.innerHTML=rcListHtml()}};
const rcReset=()=>{rcCat='all';rcSearch='';rcOpen='';const q=$('#rcq');if(q)q.value=''};
const rcRefresh=iid=>{if(iid)keepAt(rcSel(iid),rRecv);else rRecv()};
// ---- модель отчёта (лист, текст, CSV, PDF)
const rcModel=o=>{const ls=rcLines(o),s=rcSum(ls),cs=cats(),g=new Map();ls.forEach(l=>{const k=cs.some(c=>c.id===l.it.c)?l.it.c:'_';(g.get(k)||g.set(k,[]).get(k)).push(l)});const rows=[];
for(const c of [...cs,{id:'_',n:'Другое',e:''}])(g.get(c.id)||[]).sort((x,y)=>COL.compare(x.it.n,y.it.n)).forEach(l=>rows.push({cat:c.n,l,name:l.it.n,ord:l.ex?'—':rcQ(l.qty,l.it.u),got:rcGot(l)||'—',rem:l.rem>0?rcQ(l.rem,l.it.u):'—',st:rcLabel(l),note:rcNote(l)}));
return{o,ls,s,rows,who:rcWho(ls),courier:rcRec(o.id).courier||'',out:ls.filter(l=>l.rem>0&&!l.x),title:'Приёмка товара',date:dlong(o.date),order:`${o.cook.n}${o.cook.r?', '+o.cook.r:''} · заказ от ${dshort(o.created)} ${tm(o.created)}`,made:`${d2(new Date().getDate())}.${d2(new Date().getMonth()+1)}.${new Date().getFullYear()} ${tm(Date.now())}`}};
const rcSummary=s=>`Принято ${s.done+s.fact} из ${s.n}`+(s.fact?` · по факту ${s.fact}`:'')+(s.part?` · частично ${s.part}`:'')+(s.none?` · не привезли ${s.none}`:'')+(s.cx-s.car-s.fact>0?` · не будет ${s.cx-s.car-s.fact}`:'')+(s.car?` · перенесено ${s.car}`:'')+(s.ex?` · сверх заказа ${s.ex}`:'');
const rcText=o=>{const m=rcModel(o),L2=[`📦 ${m.title}`,`Поставка: ${m.date}`,`Заказал: ${m.order}`];if(m.who)L2.push('Принимали: '+m.who);if(m.courier)L2.push('Курьер / поставщик: '+m.courier);L2.push('');
const sec=(t,a,f)=>{if(a.length)L2.push(t,...a.map(f),'')},ln=l=>`• ${l.it.n} — `;
sec('✅ Принято',m.ls.filter(l=>(l.st==='ok'||l.st==='chk')&&!l.ex),l=>ln(l)+`${rcGot(l)||'—'} (заказано ${rcQ(l.qty,l.it.u)})${rcNote(l)?' · '+rcNote(l):''}`);
sec('≈ Принято по факту',m.ls.filter(l=>l.fact),l=>ln(l)+`${rcGot(l)} из ${rcQ(l.qty,l.it.u)} (${rcDevT(l.dev,l.qty,l.it.u)})${l.es.map(e=>e.nt).filter(Boolean).length?' · '+l.es.map(e=>e.nt).filter(Boolean).join('; '):''}`);
sec('🟠 Частично',m.ls.filter(l=>l.st==='part'),l=>ln(l)+`привезли ${rcGot(l)} из ${rcQ(l.qty,l.it.u)}, осталось ${rcQ(l.rem,l.it.u)}${rcNote(l)?' · '+rcNote(l):''}`);
sec('❌ Не привезли',m.ls.filter(l=>l.st==='none'),l=>ln(l)+`${rcQ(l.qty,l.it.u)}`);
sec('↩️ Перенесено в новый заказ',m.ls.filter(l=>l.st==='cx'&&l.xo),l=>ln(l)+rcQ(r3(Math.max(0,l.qty-l.got)),l.it.u));
sec('➖ Остаток закрыт (не будет)',m.ls.filter(l=>l.st==='cx'&&!l.xo&&!l.fact),l=>ln(l)+(l.got>0?`привезли ${rcGot(l)} из ${rcQ(l.qty,l.it.u)}`:`${rcQ(l.qty,l.it.u)}`));
sec('➕ Привезли сверх заказа',m.ls.filter(l=>l.ex),l=>`• ${l.it.n} — ${rcGot(l)||'—'}${rcNote(l)?' · '+rcNote(l):''}`);L2.push('Итого: '+rcSummary(m.s));return L2.join('\n')};
const csvq=v=>{v=String(v??'');return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const rcCsv=o=>{const m=rcModel(o),R=[['Поставка','Группа','Товар','Заказано','Принято','Остаток','Статус','Примечание','Принял(и)']];
m.rows.forEach(r=>R.push([m.date,r.cat,r.name,r.ord,r.got,r.rem,r.st,r.note,rcWho([r.l])]));R.push([],['Итого',rcSummary(m.s)],['Заказал',m.order],...(m.courier?[['Курьер / поставщик',m.courier]]:[]),['Составлено',m.made]);
return'\ufeff'+R.map(r=>r.map(csvq).join(';')).join('\r\n')};
const rcSheetHtml=o=>{const m=rcModel(o),cl={ok:'ok',part:'pt',none:'no',chk:'ok',cx:'cx'};let last='',h=`<div class="rc-sh"><b>${esc(m.date)}</b><div class="small">Заказал: ${esc(m.order)}${m.who?`<br>Принимали: ${esc(m.who)}`:''}${m.courier?`<br>Курьер / поставщик: ${esc(m.courier)}`:''}</div><div class="rc-sum">${esc(rcSummary(m.s))}</div><div class="rc-tw"><table><thead><tr><th>Товар</th><th>Заказано</th><th>Принято</th><th>Остаток</th></tr></thead><tbody>`;
m.rows.forEach(r=>{if(r.cat!==last){last=r.cat;h+=`<tr class="cat"><td colspan="4">${esc(r.cat)}</td></tr>`}h+=`<tr><td>${esc(r.name)}<small class="stt ${r.l.fact?'ok':cl[r.l.st]}">${esc(r.st)}</small>${r.note?`<small>${esc(r.note)}</small>`:''}</td><td>${esc(r.ord)}</td><td>${esc(r.got)}</td><td class="${r.l.rem>0?'no':''}">${esc(r.rem)}</td></tr>`});
return h+`</tbody></table></div></div>`};
// ---- файл: поделиться или скачать
const sendFile=async(blob,name,title)=>{const f=new File([blob],name,{type:blob.type});let can=0;try{can=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]}))}catch{}
if(can){try{await navigator.share({files:[f],title});return'shared'}catch(e){if(e&&e.name==='AbortError')return'cancel';
if(e&&e.name==='NotAllowedError'&&await ask('Файл готов',`<p>${esc(name)}</p>`,'↗ Отправить','Закрыть')){try{await navigator.share({files:[f],title});return'shared'}catch(e2){if(e2&&e2.name==='AbortError')return'cancel'}}}}
if((()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch{return false}})()){toast('Не удалось отправить файл из приложения. Откройте сайт в Safari/Chrome и повторите, либо нажмите «Копировать»');return'fail'}
const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),40000);return'download'};
// ---- PDF: страницы рисуются на canvas (кириллица без встроенных шрифтов) → JPEG → простой PDF
const pdfBuild=(jpgs,W,H,title)=>{const enc=new TextEncoder(),parts=[],offs=[];let len=0;const add=x=>{const u=typeof x==='string'?enc.encode(x):x;parts.push(u);len+=u.length};
const obj=(n,fn)=>{offs[n]=len;add(n+' 0 obj\n');fn();add('\nendobj\n')},n=jpgs.length,info=3+n*3;
add(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]));
obj(1,()=>add('<< /Type /Catalog /Pages 2 0 R >>'));
obj(2,()=>add('<< /Type /Pages /Count '+n+' /Kids ['+jpgs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>'));
jpgs.forEach((j,i)=>{const p=3+i*3;
obj(p,()=>add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${p+2} 0 R >> >> /Contents ${p+1} 0 R >>`));
obj(p+1,()=>{const c='q 595 0 0 842 0 0 cm /Im0 Do Q';add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`)});
obj(p+2,()=>{add(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`);add(j);add('\nendstream')})});
obj(info,()=>{let h='FEFF';for(const ch of title)h+=ch.charCodeAt(0).toString(16).padStart(4,'0').toUpperCase();add(`<< /Title <${h}> /Producer (VIP Restobar) >>`)});
const xr=len,tot=info+1;let x='xref\n0 '+tot+'\n0000000000 65535 f \n';for(let i=1;i<tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
add(x+'trailer\n<< /Size '+tot+' /Root 1 0 R /Info '+info+' 0 R >>\nstartxref\n'+xr+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})};
const rcPdf=m=>{const W=1190,H=1684,MX=64,TOP=64,BOT=96,FF='system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),IW=W-MX*2;
const font=(s,w)=>g.font=`${w||400} ${s}px ${FF}`;
const wrap=(t,w,s,wt)=>{font(s,wt);const out=[];String(t).split('\n').forEach(par=>{let cur='';par.split(/\s+/).filter(Boolean).forEach(word=>{let x=cur?cur+' '+word:word;if(g.measureText(x).width<=w){cur=x;return}if(cur)out.push(cur);cur=word;while(g.measureText(cur).width>w&&cur.length>1){let k=cur.length-1;while(k>1&&g.measureText(cur.slice(0,k)).width>w)k--;out.push(cur.slice(0,k));cur=cur.slice(k)}});out.push(cur)});return out.length?out:['']};
const C=[{k:'name',t:'Товар',w:340},{k:'ord',t:'Заказано',w:166},{k:'got',t:'Принято',w:190},{k:'rem',t:'Осталось',w:150},{k:'st',t:'Статус',w:204}];let cx=MX;C.forEach(c=>{c.x=cx;cx+=c.w});
const col={ok:'#14733a',chk:'#14733a',part:'#b45309',none:'#b42318',cx:'#6b7280',fact:'#14733a'},PAD=14,LH=30,LS2=26;
// раскладка
const rowsL=m.rows.map(r=>{const nm=wrap(r.name,C[0].w-PAD*2,24,700),nt=r.note?wrap(r.note,C[0].w-PAD*2,19,400):[],ord=wrap(r.ord,C[1].w-PAD*2,23),got=wrap(r.got,C[2].w-PAD*2,23),rem=wrap(r.rem,C[3].w-PAD*2,23,r.l.rem>0?700:400),st=wrap(r.st,C[4].w-PAD*2,21,700);
const h=Math.max(nm.length*LH+nt.length*LS2,ord.length*LH,got.length*LH,rem.length*LH,st.length*LH-2)+PAD*2;return{r,nm,nt,ord,got,rem,st,h}});
const head=[];const hd=(t,s,w,c)=>wrap(t,IW,s,w).forEach(l=>head.push({t:l,s,w,c}));
hd(m.title,42,800,'#111');hd(m.date,28,700,'#111');hd('Заказал: '+m.order,22,400,'#444');if(m.who)hd('Принимали: '+m.who,22,400,'#444');if(m.courier)hd('Курьер / поставщик: '+m.courier,22,400,'#444');hd(rcSummary(m.s),24,700,m.s.open?'#b42318':'#14733a');
const headH=head.reduce((a,x)=>a+x.s*1.35,0)+26,thH=52,catH=44;
const pages=[[]];let y=TOP+headH+thH,lastCat='';const pg=()=>pages[pages.length-1];
rowsL.forEach(R=>{const needCat=R.r.cat!==lastCat,need=R.h+(needCat?catH:0);if(y+need>H-BOT){pages.push([]);y=TOP+thH+40;lastCat=''}
if(R.r.cat!==lastCat){lastCat=R.r.cat;pg().push({type:'cat',y,t:R.r.cat});y+=catH}pg().push({type:'row',y,R});y+=R.h});
// итог: недопоставка + подписи
const outL=m.out.map(l=>wrap(`${l.it.n} — осталось ${rcQ(l.rem,l.it.u)} (из ${rcQ(l.qty,l.it.u)})`,IW-48,23,400));const outH=m.out.length?80+outL.reduce((a,x)=>a+x.length*LH,0)+16:96,sigH=130;
if(y+30+outH+sigH>H-BOT){pages.push([]);y=TOP+40}y+=30;pg().push({type:'out',y,h:outH,L:outL});y+=outH+20;pg().push({type:'sig',y:y+50});
const jpgs=[],N=pages.length;
pages.forEach((P,pi)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);let hy=TOP;
if(pi===0){head.forEach(x=>{font(x.s,x.w);g.fillStyle=x.c;g.textBaseline='top';g.fillText(x.t,MX,hy);hy+=x.s*1.35});hy=TOP+headH}else{font(20,700);g.fillStyle='#666';g.textBaseline='top';g.fillText(m.title+' · '+m.date,MX,hy);hy=TOP+40}
g.fillStyle='#1f2937';g.fillRect(MX,hy,IW,thH);font(21,700);g.fillStyle='#fff';g.textBaseline='middle';C.forEach(c=>g.fillText(c.t,c.x+PAD,hy+thH/2));
P.forEach(it=>{g.textBaseline='top';
if(it.type==='cat'){g.fillStyle='#e8ecf1';g.fillRect(MX,it.y,IW,catH);font(22,800);g.fillStyle='#111';g.fillText(it.t,MX+PAD,it.y+10)}
else if(it.type==='row'){const R=it.R,y0=it.y;g.fillStyle='#d4d8de';g.fillRect(MX,y0+R.h-1,IW,1.5);let yy=y0+PAD;font(24,700);g.fillStyle='#111';R.nm.forEach(l=>{font(24,700);g.fillText(l,C[0].x+PAD,yy);yy+=LH});font(19,400);g.fillStyle='#666';R.nt.forEach(l=>{g.fillText(l,C[0].x+PAD,yy);yy+=LS2});
const cell=(a,c,wt,clr)=>{font(23,wt);g.fillStyle=clr;a.forEach((l,i)=>g.fillText(l,c.x+PAD,y0+PAD+i*LH))};cell(R.ord,C[1],400,'#111');cell(R.got,C[2],R.r.l.got>0||R.r.l.oth.length?700:400,R.r.got==='—'?'#999':'#111');cell(R.rem,C[3],R.r.l.rem>0?700:400,R.r.l.rem>0?'#b42318':'#999');
font(21,700);g.fillStyle=col[R.r.l.fact?'fact':R.r.l.st];R.st.forEach((l,i)=>g.fillText(l,C[4].x+PAD,y0+PAD+2+i*LH))}
else if(it.type==='out'){const bad=m.out.length>0;g.fillStyle=bad?'#fdecea':'#e7f6ec';g.strokeStyle=bad?'#b42318':'#14733a';g.lineWidth=2.5;g.beginPath();if(g.roundRect)g.roundRect(MX,it.y,IW,it.h,14);else g.rect(MX,it.y,IW,it.h);g.fill();g.stroke();
font(26,800);g.fillStyle=bad?'#b42318':'#14733a';g.fillText(bad?'Не привезли — осталось получить ('+m.out.length+')':'Всё привезли — недопоставки нет',MX+24,it.y+22);let yy=it.y+68;font(23,400);g.fillStyle='#111';it.L.forEach(a=>{a.forEach((l,i)=>{g.fillText((i?'   ':'• ')+l,MX+24,yy);yy+=LH})})}
else if(it.type==='sig'){font(22,400);g.fillStyle='#333';g.fillText('Принял: ______________________',MX,it.y);g.fillText('Курьер: ______________________',MX+IW/2+10,it.y);}});
font(18,400);g.fillStyle='#777';g.textBaseline='alphabetic';g.fillText('ВИАЙПИ РЕСТОБАР КУХНЯ · составлено '+m.made,MX,H-48);g.textAlign='right';g.fillText('стр. '+(pi+1)+' из '+N,W-MX,H-48);g.textAlign='left';
const b=atob(cv.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);jpgs.push(u)});
return pdfBuild(jpgs,W,H,m.title+' '+m.date)};
const rcXSug=()=>{const box=$('#dxs');if(!box)return;const q=rcFold($('#dxn').value.trim());if(q.length<2){box.innerHTML='';return}const a=prods().filter(p=>rcFold(p.n).includes(q)&&rcFold(p.n)!==q).slice(0,6);box.innerHTML=a.map(p=>`<button type="button" class="chip" data-a="xpick" data-id="${esc(p.id)}">${esc(p.n)}<small>${esc(p.u)}</small></button>`).join('')};
const rcXFill=(n,eid,q,u,nt)=>{$('#dxeh').textContent=eid?'Изменить позицию':'Привезли сверх заказа';$('#dxn').value=n;$('#dxq').value=q;const us=UNITS.includes(u)?UNITS:[...UNITS,u];$('#dxu').innerHTML=us.map(x=>`<option${x===u?' selected':''}>${esc(x)}</option>`).join('');$('#dxt').value=nt;$('#dxd').hidden=!eid;rcXSug()};
const rcFile=(o,ext)=>'Priemka_'+String(o.date)+'.'+ext;
const rcCur=()=>rcOid&&ords().find(x=>x.id===rcOid);
const rcAdd=(o,l,q,u,nt,eid)=>{const id=eid||uid(),old=eid&&l.es.find(e=>e.id===eid),me=meObj();mut('PUT',`receipts/${o.id}/rows/${l.iid}/e/${id}`,{q,u,...(nt?{nt}:{}),at:old&&old.at?old.at:Date.now(),...(old&&old.by?{by:old.by}:me?{by:me}:{}),...(old?{upd:Date.now()}:{})})};
const rcNum=q=>{const v=parseFloat(String(q).replace(',','.'));return isFinite(v)&&v>0?Math.round(v*1000)/1000:0};
const stepOf=u=>u==='кг'||u==='л'?.5:u==='г'||u==='мл'?50:1;
// 9.9.29: приёмка — по умолчанию граммы для всего, что считается весом; штуки, упаковки и жидкости остаются в своей единице. Выбранная единица запоминается по товару.
const RCU=()=>{const m=LS.get('vip3-rcu',{});return m&&typeof m==='object'?m:{}};
const rcDefUnit=it=>{const m=RCU()[String(it.id)];if(m&&typeof m==='string'&&(UNITS.includes(m)||m===it.u))return m;const f=FAM[it.u];return f&&f[0]==='m'?'г':it.u};
const rcTapeSum=d=>r3((d.tape||[]).reduce((s,v)=>s+(Number(v)||0),0));
const rcTapeHtml=d=>{const t=d.tape||[];if(!t.length)return'<div class="small">Взвешивайте партии по очереди: вводите вес и жмите ＋ — сумма посчитается сама.</div>';return t.map((v,i)=>`<button type="button" class="chip tp" data-a="rctdel" data-id="${i}" aria-label="Убрать ${esc(fmtQ(v))}">${esc(fmtQ(v))} ✕</button>`).join('')+`<div class="rc-sum">Σ <b>${esc(fmtQ(rcTapeSum(d)))}</b> ${esc(d.unit||'')} · партий: ${t.length}</div>`};
const rcTapeUpd=()=>{const d=rcDraft,box=$('#rcTape');if(!d||!box)return;const q=$('#rcQty'),u=$('[data-rcunit]');if(u)d.unit=u.value;box.innerHTML=rcTapeHtml(d);if(q&&(d.tape||[]).length){q.value=fmtQ(rcTapeSum(d));d.qty=q.value}rcFxUpd()};
const rcStable=fn=>{const rows=[...document.querySelectorAll('#rcmain .rc-row[data-iid]')],a=rows.find(r=>r.getBoundingClientRect().bottom>8);if(a)keepAt(rcSel(a.dataset.iid),fn);else fn()};
const rcRender=()=>{if(tab!=='recv')return;if(rcTyping()){rcPend=1;return}rcStable(rRecv)};
// ---------- недовезённое возвращается во вкладку «Заказ» ----------
const rcBackList=()=>{const lim=dAdd(-30),M=new Map();ords().forEach(o=>{if(String(o.date)<lim||!rcTouched(o.id))return;rcLines(o).forEach(l=>{if(!(l.rem>0)||l.x)return;const k=l.it.id+'|'+l.it.u;let g=M.get(k);if(!g){g={k,it:l.it,rem:0,src:[]};M.set(k,g)}g.rem=r3(g.rem+l.need);g.src.push({o,l});if(l.it.urg)g.urg=1})});return[...M.values()].sort((a,b)=>COL.compare(a.it.n,b.it.n))};
const rcbQty=g=>{const c=L.draft.items[g.it.id];if(!c)return 0;const v=cvt(Number(c.qty)||0,c.u,g.it.u);return Number.isNaN(v)?0:v};
const rcbIn=g=>{const c=L.draft.items[g.it.id];return!!(c&&(g.src.every(s=>frs(c).some(f=>f&&f.o===s.o.id&&f.i===s.l.iid))||rcbQty(g)>=g.rem-1e-9))};
const rcbPut=g=>{const id=g.it.id,c=L.draft.items[id];
if(c&&c.u!==g.it.u){snd.warn();toast('Этот товар уже в заказе в другой единице — измените вручную');return false}
const have=c?frs(c):[],fresh=g.src.filter(s=>!have.some(f=>f&&f.o===s.o.id&&f.i===s.l.iid));if(!fresh.length)return true;
const add=r3(fresh.reduce((a,s)=>a+s.l.need,0)),fr=fresh.map(s=>({o:s.o.id,i:s.l.iid}));
if(c){c.qty=r3((Number(c.qty)||0)+add);c.fr=have.concat(fr);if(g.urg)c.urg=1;return true}
L.draft.items[id]={id,n:g.it.n,c:g.it.c,u:g.it.u,qty:add,...(g.urg?{urg:1}:{}),fr};return true};
let rcbHtml='';
const rBack=()=>{const box=$('#rcback');if(!box)return;const gs=tab==='order'&&obsCan('recv')?rcBackList():[];
if(!gs.length){box.hidden=true;if(rcbHtml){box.innerHTML='';rcbHtml=''}return}
const pend=gs.filter(g=>!rcbIn(g)),
row=g=>{const inn=rcbIn(g),dt=[...new Set(g.src.map(s=>day(s.o.date)))].join(', '),q=g.src.length===1?` · заказано ${fmtQ(g.src[0].l.qty)}`:'';
return `<div class="rcb-r${inn?' in':''}"><div class="rcb-n"><b>${g.urg?'🚨 ':''}${esc(g.it.n)}</b><small>поставка ${esc(dt)}${esc(q)}</small></div><b class="rcb-q">${esc(rcQ(g.rem,g.it.u))}</b>${inn?`<span class="rcb-in">${isObs()?'⏳ ждёт шефа':'✓ в заказе'}${g.src.every(s=>frs(L.draft.items[g.it.id]||{}).some(f=>f&&f.o===s.o.id&&f.i===s.l.iid))?'':' · '+esc(rcQ(rcbQty(g),g.it.u))}</span>`:`<button class="p rcb-add" data-a="rcbadd" data-id="${esc(g.k)}" aria-label="Добавить в заказ">＋</button>`}</div>`},
html=`<summary><span class="rcb-t"><b>↩️ Не привезли ранее</b><em class="${pend.length?'rcw':'rco'}">${pend.length?pend.length+' '+ruCount(pend.length,'позиция','позиции','позиций')+' — вернуть в заказ':(isObs()?'всё отправлено шефу':'всё добавлено в заказ')}</em></span></summary><div class="rcb-b">${gs.map(row).join('')}${pend.length>1?`<div class="acts"><button class="p" data-a="rcball">＋ Добавить все (${pend.length})</button></div>`:''}</div>`;
box.hidden=false;if(html!==rcbHtml){rcbHtml=html;box.innerHTML=html}};

// ================= личные кабинеты и зарплата =================
const PAYROLL=()=>DATA.payroll||{},CUR=()=>(PAYROLL()._cfg||{}).cur||'₽';
const fnum=n=>{n=Math.round((Number(n)||0)*100)/100;const neg=n<0,s=Math.abs(n).toFixed(2).replace(/\.?0+$/,''),p=s.split('.'),i=p[0].replace(/\B(?=(\d{3})+$)/g,'\u00a0');return(neg?'-':'')+i+(p[1]?','+p[1]:'')};
const MONN=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const fmtH=h=>String(Math.round((Number(h)||0)*100)/100).replace('.',','),mny=(n,c)=>fnum(n)+' '+(c||'₽');
const MN=ym=>{const a=String(ym).split('-').map(Number),s=MONN[(a[1]||1)-1]+' '+a[0];return s.charAt(0).toUpperCase()+s.slice(1)};
const nextM=ym=>iso(new Date(Number(ym.slice(0,4)),Number(ym.slice(5,7)),1,12)).slice(0,7),prevM=ym=>iso(new Date(Number(ym.slice(0,4)),Number(ym.slice(5,7))-2,1,12)).slice(0,7);
const PT={adv:'Аванс',sal:'Зарплата',oth:'Прочее'};
const daysMap=id=>{const p=PAYROLL()[id]||{},S=(DATA.sched||{})[id]||{},out={};Object.keys(S).forEach(d=>{if(isWork(S[d])&&Number(p.dh)>0)out[d]=Number(p.dh)});Object.keys(p.hours||{}).forEach(d=>{const h=Number(p.hours[d])||0;if(h>0)out[d]=h;else delete out[d]});return out};
const DRE=/^\d{4}-\d{2}-\d{2}$/;
// объединяет данные руководителя (sn) с тем, что ввёл сам повар (u: in — часы, rt — ставки по датам, pm — полученные суммы)
const mergeSn=(sn,u)=>{u=u||{};const days=Object.assign({},sn.days||{}),ex=sn.ex||{};Object.entries(u.in||{}).forEach(([d,v])=>{if(ex[d]||!v)return;const h=Number(v.h);if(h>0)days[d]=h;else if(h===0)delete days[d]});
const rs=[];Object.entries(sn.rs||{}).forEach(([id,v])=>{if(v&&DRE.test(v.f||'')&&Number(v.r)>=0)rs.push({id,f:v.f,r:Number(v.r),t:v.t||0,u:'a',...(DRE.test(v.e||'')&&v.e>=v.f?{e:v.e}:{})})});Object.entries(u.rt||{}).forEach(([id,v])=>{if(v&&DRE.test(v.f||'')&&Number(v.r)>=0)rs.push({id:'c_'+id,f:v.f,r:Number(v.r),t:v.t||0,u:'c'})});rs.sort((a,b)=>a.f<b.f?-1:a.f>b.f?1:a.t-b.t);
const pay=Object.assign({},sn.pay||{});Object.entries(u.pm||{}).forEach(([id,v])=>{if(v&&Number(v.a)>0&&DRE.test(v.d||''))pay['c_'+id]={d:v.d,a:Number(v.a),t:v.t||'oth',m:v.m||v.d.slice(0,7),n:v.n||'',u:'c'}});
return Object.assign({},sn,{days,rs,pay})};
const snapFor=(id,full)=>{const p=PAYROLL()[id]||{},k=team().find(x=>x.id===id)||{n:'?'},pay={},ex={},rs={},fn={};Object.entries(p.fines||{}).forEach(([i,v])=>{if(v&&Number(v.a)>0&&DRE.test(v.d||''))fn[i]={d:v.d,a:Number(v.a),n:v.n||''}});Object.entries(p.pay||{}).forEach(([i,v])=>{if(v)pay[i]={d:v.d,a:v.a,t:v.t,m:v.m,n:v.n||''}});Object.entries(p.rates||{}).forEach(([i,v])=>{if(v&&DRE.test(v.f||'')&&Number(v.r)>=0)rs[i]={f:v.f,r:Number(v.r),t:v.t||0,...(DRE.test(v.e||'')&&v.e>=v.f?{e:v.e}:{})}});Object.keys(p.hours||{}).forEach(d=>{if(p.hours[d]!==undefined&&p.hours[d]!==null)ex[d]=1});
const base={n:k.n,r:Number(p.rate)||0,c:CUR(),dh:Number(p.dh)||0,days:daysMap(id),ex,pay,rs,fn,up:Date.now()};return full?mergeSn(base,(DATA.acctU||{})[id]):base};
const pubT={};
const publishAcct=id=>{const p=PAYROLL()[id];if(!p||!p.key||!isAdmin())return;clearTimeout(pubT[id]);pubT[id]=setTimeout(()=>{const q=PAYROLL()[id];if(q&&q.key)mut('PATCH','acct/'+q.key,snapFor(id,false))},700)};
const publishAll=()=>team().forEach(k=>publishAcct(k.id));
const rateOn=(sn,d)=>{let r=Number(sn.r)||0;if(Array.isArray(sn.rs))for(const x of sn.rs){if(x.f>d)break;if(!x.e||d<=x.e)r=x.r}return r};
const r2=n=>Math.round((Number(n)||0)*100)/100;
const calcM=(sn,ym)=>{const list=Object.keys(sn.days||{}).filter(d=>d.slice(0,7)===ym).sort().map(d=>{const r=rateOn(sn,d),h=sn.days[d];return{d,h,r,s:r2(h*r)}}),hours=list.reduce((a,b)=>a+b.h,0),earned=r2(list.reduce((a,b)=>a+b.s,0)),pays=Object.entries(sn.pay||{}).map(([id,v])=>({id,...v})).filter(v=>v.m===ym).sort((a,b)=>(String(a.d)<String(b.d)?-1:String(a.d)>String(b.d)?1:0)),paid=r2(pays.reduce((a,b)=>a+(Number(b.a)||0),0)),
fines=Object.entries(sn.fn||{}).map(([id,v])=>({id,...v})).filter(v=>v&&Number(v.a)>0&&String(v.d||'').slice(0,7)===ym).sort((a,b)=>(String(a.d)<String(b.d)?-1:String(a.d)>String(b.d)?1:0)),fine=r2(fines.reduce((a,b)=>a+(Number(b.a)||0),0));return{list,hours,earned,pays,paid,fines,fine,left:r2(earned-fine-paid)}};
const allTot=sn=>{const ms=new Set(Object.keys(sn.days||{}).map(d=>d.slice(0,7)));Object.values(sn.pay||{}).forEach(v=>{if(v&&v.m)ms.add(v.m)});Object.values(sn.fn||{}).forEach(v=>{if(v&&v.d)ms.add(String(v.d).slice(0,7))});let e=0,p=0,f=0;ms.forEach(m=>{const c=calcM(sn,m);e+=c.earned;p+=c.paid;f+=c.fine});return{earned:r2(e),paid:r2(p),fine:r2(f),left:r2(e-f-p)}};
async function acctKey(id,pw){const enc=new TextEncoder(),km=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']),bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('vip-acct:'+id),iterations:60000},km,256);return Array.from(new Uint8Array(bits)).map(b=>b.toString(16).padStart(2,'0')).join('')}
let mm=iso(new Date(Date.now()-BDAY_H*36e5)).slice(0,7);
let csec='sh';
const SECS=[['sh','Смены'],['py','Выплаты'],['fn','Штрафы'],['rt','Ставка']];
const fm=(n,cu)=>esc(mny(n,cu));
const addf=(k,title,body)=>`<details class="addf" data-k="${k}"><summary>${title}</summary><div class="af">${body}</div></details>`;
const heroH=(c,cu,sn)=>{const now=rateOn(sn,dAdd(0));return `<div class="hero"><div class="hl"><small>${c.left<0?'Переплата':'К получению'}</small><b class="big ${c.left>0?'warn':'good'}">${fm(Math.abs(c.left),cu)}</b></div><div class="hg"><div><small>Часов</small><b>${fmtH(c.hours)}</b></div><div><small>Начислено</small><b>${fm(c.earned,cu)}</b></div><div class="${c.fine>0?'neg':''}"><small>Штрафы</small><b>${c.fine>0?'−':''}${fm(c.fine,cu)}</b></div><div><small>Получено</small><b>${fm(c.paid,cu)}</b></div></div><div class="rn">Ставка сейчас: <b>${now?fm(now,cu)+' / час':'не указана'}</b></div></div>`};
const secBar=c=>`<div class="seg secs">${SECS.map(([k,l])=>`<button data-a="csec" data-id="${k}"${csec===k?' class="on"':''}>${l}${k==='fn'&&c.fines.length?`<b>${c.fines.length}</b>`:''}</button>`).join('')}</div>`;
const allH=(t,cu)=>`<div class="ac-all">За всё время: начислено <b>${fm(t.earned,cu)}</b>${t.fine>0?` · штрафы <b class="neg">−${fm(t.fine,cu)}</b>`:''} · получено <b>${fm(t.paid,cu)}</b> · осталось <b>${fm(t.left,cu)}</b></div>`;
const WDH=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const shCal=(sn,c,ym,adm)=>{const[y,m]=ym.split('-').map(Number),off=wdIdx(y,m,1),dim=new Date(y,m,0).getDate(),today=dAdd(0),by={},ex=sn.ex||{};c.list.forEach(x=>{by[x.d]=x});
let h=`<div class="dw shw">${WDH.map(w=>`<span>${w}</span>`).join('')}</div><div class="cal shc">`;
for(let i=0;i<off;i++)h+='<i></i>';
for(let d=1;d<=dim;d++){const dt=`${y}-${P2(m)}-${P2(d)}`,x=by[dt],lk=!adm&&ex[dt];
h+=`<button class="dc shd${x?' wk':''}${dt===today?' td':''}${lk?' lk':''}" data-a="shday" data-id="${dt}" aria-label="${esc(fmtLong(dt))}${x?', '+fmtH(x.h)+' ч':''}"><b>${d}</b>${x?`<small>${fmtH(x.h)} ч</small>`:''}${lk?'<em>🔒</em>':''}</button>`}
return h+'</div>'};
const secSh=o=>{const {sn,c,cu,adm,pid,ym}=o,ex=sn.ex||{};
const rows=c.list.length?'<div class="gh">Смены месяца · '+c.list.length+'</div>'+c.list.map(x=>`<button class="ac-row shrow" data-a="shday" data-id="${x.d}"><span>${esc(day(x.d))}${adm?cinMark(pid,x.d):''}</span><span class="rt">${fmtH(x.h)} ч × ${fmtH(x.r)}</span><b>${fm(x.s,cu)}</b><i class="ed" aria-hidden="true">${!adm&&ex[x.d]?'🔒':'✎'}</i></button>`).join(''):'';
return `<div class="shtip">${adm?'Нажмите на день — запишите или исправьте смену.':'👆 Нажмите на день, в который вы работали, — выберите часы. Готово.'}</div>`+shCal(sn,c,ym,adm)+rows+`<div class="secn">${adm?'Смены берутся из графика (Р × часов в смене); любой день можно поправить или удалить. 👤 — день записал повар.':'Смену можно исправить или удалить: нажмите на день. 🔒 — день исправил шеф. Все записи видит шеф.'}</div>`};
const secPy=o=>{const {c,cu,adm,ym}=o,st=(t,d,l)=>{const v=c.pays.filter(p=>p.t===t).reduce((a,b)=>a+(Number(b.a)||0),0);return `<div class="ac-st${v?' ok':''}"><b>${l}</b><span>${esc(day(d))}</span><strong>${v?'✓ '+fm(v,cu):'ожидается'}</strong></div>`};
const rows=c.pays.length?c.pays.map(p=>{const own=p.u==='c';return `<div class="ac-row"><span>${esc(day(p.d))}</span><span>${esc(PT[p.t]||'')}${p.n?' · '+esc(p.n):''}${adm?(own?' · 👤':''):(own?'':' · шеф')}</span><b>${fm(p.a,cu)}</b>${adm?`<button class="x" data-a="paydel" data-id="${esc(p.id)}" aria-label="Удалить">✕</button>`:own?`<button class="x" data-a="cabpdel" data-id="${esc(p.id.slice(2))}" aria-label="Удалить">✕</button>`:''}</div>`}).join(''):'<div class="small em0">Выплат в этом месяце нет.</div>';
const sel='<option value="adv">Аванс</option><option value="sal">Зарплата</option><option value="oth">Прочее</option>';
const form=adm?`<div class="row2 stk">${dpBtn('pyd',dAdd(0))}<input id="pya" inputmode="decimal" placeholder="Сумма" autocomplete="off"></div><div class="row2"><select id="pyt">${sel}</select><input id="pyn" placeholder="Комментарий" maxlength="60" autocomplete="off"></div><div class="acts"><button class="p" data-a="payadd">Записать выплату</button></div>`:`<div class="row2 stk">${dpBtn('cabpd',dAdd(0))}<input id="cabpa" inputmode="decimal" placeholder="Сумма" autocomplete="off"></div><div class="row2"><select id="cabpt">${sel}</select><input id="cabpn" placeholder="Комментарий" maxlength="60" autocomplete="off"></div><div class="acts"><button class="p" data-a="cabpay">Записать полученное</button></div>`;
return st('adv',ym+'-28','Аванс')+st('sal',nextM(ym)+'-15','Зарплата')+rows+addf('py',adm?'＋ Записать выплату':'＋ Записать полученное',form)+`<div class="secn">Аванс — 28 числа (идёт в месяц даты выплаты), зарплата — 15 числа следующего месяца (закрывает предыдущий). «Прочее» относится к месяцу, открытому сейчас.</div>`};
const secFn=o=>{const {c,cu,adm}=o;
const rows=c.fines.length?c.fines.map(v=>`<div class="ac-row"><span>${esc(day(v.d))}</span><span>${esc(v.n||'Штраф')}</span><b class="neg">−${fm(v.a,cu)}</b>${adm?`<button class="x" data-a="finedel" data-id="${esc(v.id)}" aria-label="Удалить">✕</button>`:''}</div>`).join('')+`<div class="ac-row"><span>Итого</span><span></span><b class="neg">−${fm(c.fine,cu)}</b></div>`:`<div class="small em0">${adm?'Штрафов в этом месяце нет.':'Штрафов в этом месяце нет 👍'}</div>`;
const form=`<div class="row2 stk">${dpBtn('fnd',dAdd(0))}<input id="fna" inputmode="decimal" placeholder="Сумма штрафа" autocomplete="off"></div><input id="fnn" placeholder="Причина (необязательно)" maxlength="60" autocomplete="off" style="margin-top:8px"><div class="acts"><button class="d" data-a="fineadd">Назначить штраф</button></div>`;
return rows+(adm?addf('fn','＋ Назначить штраф',form)+'<div class="secn">Штраф сразу появляется в кабинете повара и вычитается из его начислений за месяц даты штрафа.</div>':'<div class="secn">Штрафы назначает шеф. Сумма вычитается из начисленного за месяц штрафа.</div>')};
const rngText=(f,e)=>e&&e!==f?`${day(f)} — ${day(e)}`:e?day(f):`с ${day(f)}`;
const secRt=o=>{const {sn,cu,adm,p}=o,now=rateOn(sn,dAdd(0)),rs=sn.rs||[];
let h=`<div class="ratenow"><small>Ставка сейчас</small><b>${now?fm(now,cu)+' / час':'не указана'}</b></div>`;
if(adm)h+=`<div class="row2"><label><div class="lbl">Основная ставка за час</div><input inputmode="decimal" data-pset="rate" value="${esc((p||{}).rate||'')}" placeholder="0"></label><label><div class="lbl">Часов в смене</div><input inputmode="decimal" data-pset="dh" value="${esc((p||{}).dh||'')}" placeholder="0"></label></div><div class="row2"><label><div class="lbl">Валюта</div><input data-pset="cur" value="${esc(cu)}" maxlength="6"></label><div></div></div>`;
h+='<div class="gh">Ставки по периодам</div>'+(sn.r?`<div class="ac-row"><span>Основная</span><span class="lk">если период не задан</span><b>${fm(sn.r,cu)} / ч</b></div>`:'')+(rs.length?rs.map(x=>`<div class="ac-row"><span>${esc(rngText(x.f,x.e))}</span><span class="lk">${x.u==='c'?(adm?'👤 повар':'записал(а) я'):''}</span><b>${fm(x.r,cu)} / ч</b>${adm?`<button class="x" data-a="ratedel" data-id="${esc(x.id)}" aria-label="Удалить">✕</button>`:x.u==='c'?`<button class="x" data-a="cabrdel" data-id="${esc(x.id.slice(2))}" aria-label="Удалить">✕</button>`:''}</div>`).join(''):(sn.r?'':'<div class="small em0">Ставка ещё не указана.</div>'));
const form=`<div class="row2 stk"><label class="fl"><span>С даты</span>${dpBtn('rtd',dAdd(0),'Начало периода')}</label><label class="fl"><span>По дату (необязательно)</span>${dpBtn('rte','','Конец периода','без конца')}</label></div><input id="rtr" inputmode="decimal" placeholder="${esc(cu)} / час на этот период" autocomplete="off" style="margin-top:8px"><div class="chips wrap" style="margin-top:8px"><button type="button" class="chip" data-a="rtmonth">Весь этот месяц</button><button type="button" class="chip" data-a="rtopen">Без конца</button></div><div class="acts"><button class="p" data-a="rateadd">Добавить ставку на период</button></div>`;
return h+(adm?addf('rt','＋ Ставка на период (с — по)',form):'')+`<div class="secn">${adm?'Укажите период «с — по» и ставку за час: все дни периода считаются по ней, остальные дни — по основной ставке. Если «по» не указано — ставка действует и дальше.':'Ставки назначает шеф. Каждый день считается по ставке, действующей в этот день.'}</div>`};
const SECF={sh:secSh,py:secPy,fn:secFn,rt:secRt};
const acctHTML=(sn0,ym)=>{const sn=mergeSn(sn0,sn0),c=calcM(sn,ym),cu=sn.c||'₽',tot=allTot(sn);
return `<div class="mh"><button class="g" data-a="cabmon" data-id="-1" aria-label="Назад">‹</button><b>${esc(MN(ym))}</b><button class="g" data-a="cabmon" data-id="1" aria-label="Вперёд">›</button></div>${heroH(c,cu,sn)}${secBar(c)}<div class="sec">${SECF[csec]({sn,c,cu,adm:0,ym})}</div>${allH(tot,cu)}`};
// сохраняет открытую форму и набранный в ней текст при фоновых обновлениях
const keepForms=(box,fn)=>{let st=[];if(box&&typeof box.querySelectorAll==='function')st=[...box.querySelectorAll('details.addf')].map(d=>[d.dataset.k,d.open,[...d.querySelectorAll('input,select,button[data-dp]')].map(i=>[i.id,i.value])]);fn();st.forEach(([k,o,vs])=>{if(!o)return;const d=box.querySelector(`details.addf[data-k="${k}"]`);if(!d)return;d.open=true;vs.forEach(([id,v])=>{const i=id&&d.querySelector('#'+id);if(i){if(i.dataset&&i.dataset.dp!==undefined)setDp(i,v);else i.value=v}})})};
const cabTouch=()=>{clearTimeout(idleT);if(ses)idleT=setTimeout(()=>cabLogout(true),180000)};
function cabLogout(auto){const was=!!(ses||cabPick);csec='sh';ses=null;acctData=null;cabPick=null;clearTimeout(idleT);clearTimeout(hideT);if(tab==='cab')rCab();if(auto&&was)toast('Кабинет закрыт — сессия завершена')}
const busyEdit=()=>{const a=document.activeElement,b=$('#cabBox');return!!(a&&b&&b.contains&&b.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName||''))};
const rCab=reset=>{const cu=$('#cabUser');if(!cu)return;const adm=isAdmin();cu.hidden=adm;$('#payadm').hidden=!adm;if(adm){rPayAdm(reset);return}
const k=team(),box=$('#cabBox');
if(ses&&acctData){const draw=()=>{box.innerHTML=`<div class="acc-bar"><b>👤 ${esc(acctData.n)}</b><button class="d" data-a="cabout">Закрыть</button></div>`+acctHTML(acctData,mm)};reset?draw():keepForms(box,draw);return}
if(cabPick){const c=k.find(x=>x.id===cabPick);if(!c){cabPick=null;rCab();return}box.innerHTML=`<div class="acc-bar"><b>${esc(c.n)}</b><button class="g" data-a="cabback">Назад</button></div><div class="small" style="margin:0 0 8px">Введите пароль, который выдал вам шеф.</div><input type="password" id="cabpw" placeholder="Пароль" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="acts"><button class="p" data-a="cablogin">Войти</button></div>`;return}
box.innerHTML=`<div class="lbl">Выберите своё имя</div><div class="chips wrap">${k.map(c=>`<button class="chip cook-chip" style="--cook:${cookColor(c.id)}" data-a="cabpick" data-id="${esc(c.id)}"><i class="cook-dot"></i>${esc(c.n)}<small>${esc(c.r)}</small></button>`).join('')||'<span class="small">Повара не добавлены.</span>'}</div><div class="small" style="margin-top:10px">🔒 Кабинет защищён паролем. Каждый видит только свой счёт.</div>`};
const rGseg=()=>{const s=$('#gseg');if(!s)return;const on=tab==='sched'||tab==='cab';s.hidden=!on;if(!on)return;[['sched','#gsch'],['cab','#gcab']].forEach(([k,q])=>{const e=$(q);if(e)e.classList.toggle('on',k===tab)});const g=$('#gcab');if(g)g.textContent=isAdmin()?'💼 Зарплаты':'👤 Мой кабинет'};
const rMeBox=()=>{const b=$('#mebox');if(!b)return;const k=team().find(x=>x.id===sf);b.innerHTML=k?`<button class="p" data-a="cabgo">💼 Мой кабинет: ${esc(k.n)}</button>`:'<div class="small">Выберите своё имя выше, чтобы открыть личный кабинет (часы и зарплата).</div>'};
async function cabW(sub,id,val){if(!ses||!DB)return{ok:0,st:0};try{const tk=await tokSoft(),au=tk?'?auth='+encodeURIComponent(tk):'',u=`${DB}/acct/${ses.key}/${sub}/${id}.json${au}`,r=await fetchFast(u,val===null?{method:'DELETE'}:{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(val)},9000);if(!r.ok)return{ok:0,st:r.status};fetchFast(`${DB}/meta/cabinet.json${au}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(Date.now())},6000).catch(()=>{});return{ok:1,st:200}}catch(e){return{ok:0,st:0}}}
let shd=null;
const shPrev=()=>{const el=$('#dshm');if(!el||!shd)return;const h=Number(String($('#dshh').value).replace(',','.'));el.textContent=h>0&&shd.rate>0?`≈ ${mny(h*shd.rate,shd.cu)} · ставка ${mny(shd.rate,shd.cu)} / час`:(h>0&&!shd.adm?'Ставка пока не указана — сумма появится, когда шеф её задаст.':'')};
// мгновенная запись в кабинет: сначала показываем, потом отправляем; при ошибке возвращаем как было
async function cabOpt(sub,id,val,msg){if(!ses||!acctData)return false;const key=ses.key;acctData[sub]=acctData[sub]||{};const had=Object.prototype.hasOwnProperty.call(acctData[sub],id),old=acctData[sub][id];
if(val===null)delete acctData[sub][id];else acctData[sub][id]=val;cabTouch();snd.ok();rCab(true);if(msg)toast(msg);
const r=await cabW(sub,id,val);if(r.ok)return true;
if(ses&&ses.key===key&&acctData){acctData[sub]=acctData[sub]||{};if(had)acctData[sub][id]=old;else delete acctData[sub][id];rCab(true)}
snd.warn();vib(80);toast(r.st===401||r.st===403?'Нет прав записи — шефу нужно опубликовать новые правила Firebase':'Не сохранено — нет связи');return false}
async function cabSave(sub,id,val,msg){const r=await cabW(sub,id,val);if(!r.ok){snd.warn();vib(80);toast(r.st===401||r.st===403?'Нет прав записи — шефу нужно опубликовать новые правила Firebase':'Не сохранено — нет связи');rCab();return false}if(!acctData)return false;acctData[sub]=acctData[sub]||{};if(val===null)delete acctData[sub][id];else acctData[sub][id]=val;cabTouch();snd.ok();if(msg)toast(msg);rCab(true);return true}
const cabSet=(date,h)=>cabSave('in',date,h===null?null:{h,t:Date.now()});
const cabEdit=(t,d)=>{if(!ses)return;const v=String(t.value).trim().replace(',','.');if(v===''){cabSet(d.ch,null);return}const n=Number(v);if(!(n>=0)||n>24){snd.warn();toast('Часы: от 0 до 24');rCab();return}cabSet(d.ch,Math.round(n*100)/100)};
async function refreshAcct(){if(!ses||!DB)return;const k=ses.key;try{const d=await jget('acct/'+k);if(ses&&ses.key===k&&d&&d.n&&sig(d)!==sig(acctData)){acctData=d;if(!busyEdit())rCab()}}catch(e){}}
async function loadIn(){if(!isAdmin()||inBusy||!DB||DEMO)return;inBusy=1;try{const P=PAYROLL(),ids=Object.keys(P).filter(i=>i!=='_cfg'&&P[i]&&P[i].key);const res=await Promise.all(ids.map(i=>jget('acct/'+P[i].key).then(d=>[i,d||{}]).catch(()=>null))),m={};res.forEach(r=>{if(r)m[r[0]]={in:r[1].in||{},rt:r[1].rt||{},pm:r[1].pm||{}}});if(sig(m)!==sig(DATA.acctU||{})){DATA.acctU=m;dirty('acctU')}}catch(e){}inBusy=0}
const delUser=(id,sub,rid)=>{const key=(PAYROLL()[id]||{}).key;if(!key)return;mut('DELETE',`acct/${key}/${sub}/${rid}`);const u=(DATA.acctU||{})[id];if(u&&u[sub])delete u[sub][rid]};
const cinMark=(id,d)=>{const p=PAYROLL()[id]||{},h=p.hours&&p.hours[d];return((((DATA.acctU||{})[id]||{}).in||{})[d]&&(h===undefined||h===null))?' <em class="cin" title="Ввёл повар">👤</em>':''};
const rPayAdm=reset=>{const box=$('#payadm');if(!box)return;box.hidden=!isAdmin();if(!isAdmin())return;const k=team();if(pc&&!k.some(x=>x.id===pc))pc=null;if(!pc&&k.length)pc=(sf!=='all'&&k.some(x=>x.id===sf))?sf:k[0].id;
const cu=CUR(),P=PAYROLL();
const draw=()=>{$('#payov').innerHTML=`<div class="mh"><button class="g" data-a="smon" data-id="-1" aria-label="Назад">‹</button><b>${esc(MN(sm))}</b><button class="g" data-a="smon" data-id="1" aria-label="Вперёд">›</button></div><div class="ovh"><span>Повар</span><span>Часы</span><span>Начислено</span><span>Остаток</span></div>`+k.map(c=>{const m=calcM(snapFor(c.id,true),sm);return `<button class="ov${pc===c.id?' on':''}" data-a="paypick" data-id="${esc(c.id)}"><span class="ovn">${esc(c.n)}${m.fine>0?`<small class="fn">штраф −${esc(mny(m.fine,cu))}</small>`:''}</span><span>${fmtH(m.hours)}</span><span>${esc(mny(m.earned,cu))}</span><b class="${m.left>0?'warn':'good'}">${esc(mny(m.left,cu))}</b></button>`}).join('');
const ck=k.find(x=>x.id===pc);if(!ck){$('#payed').innerHTML='<div class="small">Добавьте поваров в админ-панели ⚙.</div>';return}
const p=P[pc]||{},sn=snapFor(pc,true),m=calcM(sn,sm),tot=allTot(sn);
$('#payed').innerHTML=`<div class="acc-bar" style="margin-top:12px"><b>${esc(ck.n)}</b><button class="g" data-a="paypw" data-id="${esc(pc)}">🔑 ${p.key?'Пароль':'Создать пароль'}</button></div><div class="cabst${p.key?' on':''}">${p.key?'✓ Кабинет включён — повар входит по имени и паролю и видит только свой счёт.':'Пароль не задан — кабинет повара выключен.'}</div>${heroH(m,cu,sn)}${secBar(m)}<div class="sec">${SECF[csec]({sn,c:m,cu,adm:1,ym:sm,pid:pc,p})}</div>${allH(tot,cu)}`};
if(reset)draw();else keepForms(box,draw)};
const rSched=()=>{rSched0();rMeBox()};
const payChange=(t,d)=>{if(!isAdmin()||!pc)return;const v=String(t.value).trim();
if(d.pset==='cur'){mut('PATCH','payroll/_cfg',{cur:v||'₽'});publishAll();snd.tap();return}
if(d.pset){const n=Number(v.replace(',','.'));if(v!==''&&!(n>=0))return;mut('PATCH','payroll/'+pc,{[d.pset]:v===''?null:n});publishAcct(pc);snd.tap();setTimeout(rPayAdm,0);return}
if(d.ph){const n=v===''?null:Number(v.replace(',','.'));if(n!==null&&!(n>=0))return;mut('PATCH','payroll/'+pc+'/hours',{[d.ph]:n});publishAcct(pc);snd.tap();setTimeout(rPayAdm,0)}};
const rDiag=()=>{try{preLink(true)}catch(e){}const o=Object.keys(ES).map(k=>k+':'+(ST.open[k]?'✓':'✗')).join('  ');
$('#dinfo').textContent=[`Версия: ${VER}${NEWV?' · на сайте сейчас: '+NEWV+(vCmp(NEWV,VER)>0?' (ЕСТЬ НОВЕЕ — нажмите «Обновить»)':' (совпадает)'):''}`,`Режим: ${DEMO?'ДЕМО (config.js не заполнен)':'облако'}`,`База: ${DB||'не найдена'}${DBV?' ✓':''}`,`Живая связь: ${ST.open.meta&&!metaBroken?'мгновенная (поток)':metaBroken?'быстрый опрос (обновите правила Firebase)':'быстрый опрос'}`,`В очереди на отправку: ${L.out.length}`,`Ответ базы: ${ST.okAt?Math.round((Date.now()-ST.okAt)/1e3)+' с назад':'нет'}`,`Последняя ошибка: ${ST.lastErr||'нет'}`,`Поток meta: ${ES.meta?(ES.meta.readyState===1?'открыт':ES.meta.readyState===2?'закрыт':'подключается'):'нет'} · последнее событие: ${ST.seen.meta?Math.round((Date.now()-ST.seen.meta)/1e3)+' с назад':'нет'} · пропущено потоком (поймано проверкой): ${ST.sseMiss||0}`,`Первая в очереди: ${L.out[0]?L.out[0].m+' '+L.out[0].p:'—'} · ждут входа руководителя: ${(L.hold||[]).length}`,`Данные свежие: prep ${rtFresh('prep')?'да':'нет'} · prepMeta ${rtFresh('prepMeta')?'да':'нет'} · диапазон ${rtFresh('prepUp')&&rtFresh('prepMetaUp')?'да':'нет'}${bqRangeOk?'':' (диапазон ещё не загружен)'}`,`Ошибки чтения: ${Object.entries(RF).map(([k,v])=>k+'×'+v.n).join(', ')||'нет'}`,`Сверка заказа с заготовками: ${PF.last||'пока не требовалась'}`,`Сайт предзаказов: ${preLinkTxt()}`,`Service Worker: ${(NF&&NF.swv)||'?'} · управляет страницей: ${(()=>{try{return navigator.serviceWorker&&navigator.serviceWorker.controller?'да':'нет'}catch{return'?'}})()}`,`Скачано сегодня: ${txFmt()}`,`Ошибок на телефоне: ${ERRS.length}`,`Телефон в сети: ${navigator.onLine?'да':'нет'}`,`Повара: ${team().length} · заказы: ${ords().length} · заготовок на день: ${Object.keys(dm()).length}`,`Автоочистка кэша: раз в 30 мин · последняя: ${CT.last?tm(CT.last):'ещё не было'}`,`Устройство: ${DEV}`].join('\n');$('#dlog').textContent=''};
const histList=()=>{const q=(($('#hq')||{}).value||'').trim().toLowerCase();return ords().filter(o=>!q||(o.cook.n+' '+o.date+' '+day(o.date)+' '+o.items.map(i=>i.n).join(' ')).toLowerCase().includes(q))};
const histRowSel=o=>{const on=MS.sel.has(o.id);return `<div class="hc ms${on?' sel':''}" data-a="mssel" data-id="${esc(o.id)}" role="checkbox" aria-checked="${on}"><span class="msc" aria-hidden="true">${on?'✓':''}</span><b>${esc(day(o.date))} · ${esc(o.cook.n)}</b><small>${esc(o.cook.r)} · ${o.items.length} поз. · ${new Date(o.created).toLocaleDateString('ru')} ${tm(o.created)}</small><div style="font-size:13px;margin-top:4px">${esc([...o.items].sort((a,b)=>(b.urg?1:0)-(a.urg?1:0)).slice(0,5).map(i=>(i.urg?'🚨 ':'')+i.n).join(', '))}${o.items.length>5?'…':''}</div></div>`};
const rHist=()=>{const l=histList();{const mb=$('#hbk');if(mb)mb.innerHTML=msBar('hist')}
$('#hl').innerHTML=l.length?l.map(o=>MS.k==='hist'?histRowSel(o):`<div class="hc"><b>${esc(day(o.date))} · ${esc(o.cook.n)}</b><small>${esc(o.cook.r)} · ${o.items.length} поз. · ${new Date(o.created).toLocaleDateString('ru')} ${tm(o.created)}${o.copied?' · ✓ скопирован':' · не скопирован'}</small><div style="font-size:13px;margin-top:4px">${esc([...o.items].sort((a,b)=>(b.urg?1:0)-(a.urg?1:0)).slice(0,5).map(i=>(i.urg?'🚨 ':'')+i.n).join(', '))}${o.items.length>5?'…':''}</div><div class="acts"><button data-a="open" data-id="${o.id}">Открыть и править</button><button data-a="rcgo" data-id="${o.id}">📦 Принять</button><button data-a="hcopy" data-id="${o.id}">Копировать</button><button data-a="himg" data-id="${o.id}">🖼 Лист A4</button><button class="d" data-a="hdel" data-id="${o.id}">Удалить</button></div></div>`).join(''):'<div class="em"><i aria-hidden="true">🕘</i><b>История пока пуста</b>Отправленные заказы появятся здесь.</div>'};
function render(){raf=0;const d={...D};for(const k in D)delete D[k];if(d.plan)applyDs();
if(d.team&&dialogOpen('#dwho'))rWho();
if(d.team){if(isAdmin()){ensureTeamColors();lkSoon()}rCooks();rPCooks();rShifts();if(tab==='prep'){rPrep();rPlan()}if(tab==='sched')rSched();if(dialogOpen('#dt'))rTeam()}
if((d.sched||d.prepPins)&&tab==='sched')rSched();
if(d.shifts||d.sched||d.shiftsLast||d.plan)rShifts();if(d.payroll&&tab==='cab'&&isAdmin())loadIn();if((d.payroll||d.acctU)&&tab==='cab')rPayAdm();if(d.team&&tab==='cab')rCab();
if(d.prepCats){rFil();if(tab==='prep'){rPrep();rPlan();rLibrary()}if(dialogOpen('#dcat'))rCatMgr()}
if(d.ttk){if(tab==='prep'){try{rPrep()}catch(e){console.error('rPrep',e)}}if(dialogOpen('#dttk'))ttRender()}if(tab==='prep'&&(d.prep||d.prepMeta||d.ttk)&&!isObs())ttSoon();
if((d.ttk||d.prep||d.prepMeta)&&!isObs()){try{if(dialogOpen('#dttp'))ttPlRender();if(dialogOpen('#dtts'))ttSumRender()}catch(e){console.error('ttPl',e)}}
if(d.catalog){syncDraft();rCats();rList();rBar();if(tab==='writeoff'){rWoCats();rWoProducts()}if(dialogOpen('#dt'))rAdm()}
if(d.writeoffs&&tab==='writeoff')keepAt('#woproducts',rWoLog);
if(d.orders&&dialogOpen('#dh'))rHist();if(tab==='recv'&&(d.receipts||d.orders||d.catalog||d.team))rcRender();if(tab==='order'&&(d.orders||d.receipts)){try{rBack()}catch(e){console.error('rBack',e)}}
if(tab==='prep'&&(d.prep||d.plan||d.prepPins||d.prepLibrary||d.prepMeta))rPrep();
if(tab==='prep'&&(d.prep||d.plan||d.prepLibrary))rPlan();
if(tab==='prep'&&d.prepLibrary){rLibrary();autoLib()}
if(d.prepMeta||d.prep||d.plan||d.team)rBqAlert();
if(LIVE.msg&&(dialogOpen('#dsn')||dialogOpen('#dc')))LIVE.msg();if(CL&&CL.refresh&&dialogOpen('#dcl'))CL.refresh();
clearTimeout(ct);ct=setTimeout(()=>LS.set('vip3-cache',DATA),4000)}
const tkRes=()=>{const g=Math.round(Number(String($('#tkgst').value).replace(',','.')))||0,k=fq($('#tkk').value)||0;$('#tkres').textContent=g&&k?`= ${fmtQ(Math.round(g*k*100)/100)} ${$('#tkgu').value}`:'Введите число гостей';};
const tkMode=m=>{tk.mode=m;$('#tkNum').hidden=m!=='n';$('#tkG').hidden=m!=='g';document.querySelectorAll('#tkm button').forEach(b=>b.classList.toggle('on',b.dataset.id===m));if(m==='g')tkRes()};
const libTouch=p=>{const old=libFind(p.t,p.g),id=old?old.id:libId(p.t,p.g);mut('PUT','prepLibrary/'+id,{t:p.t,q:p.q||'',g:p.g||'main',k:p.k||'other',ks:p.ks||'auto',...(p.pg?{pg:p.pg,pu:p.pu}:{}),by:old&&old.by?old.by:null,usedAt:Date.now()})};
const addFromLib=(i,id)=>{const isBq=i.g==='banq',cu0=isBq?bqCur():null,bid=isBq?(cu0&&!cu0.all?cu0.id:bqTarget()):null;if(Object.values(dm()).some(t=>nt(t.t)===nt(i.t)&&((t.g==='banq')===isBq)&&(!isBq||bqOf(t)===bid))){snd.warn();toast(isBq?'Уже есть в этом банкете':'Уже есть на этот день');return}const nid=uid(),linked=!!i.pg;
mut('PUT',`prep/${pd}/${nid}`,{t:i.t,g:i.g||'main',k:i.k||'other',...(i.ks?{ks:i.ks}:{}),...(linked?{pg:i.pg,pu:i.pu||'порц'}:{}),...(bid&&bid!=='0'?{bq:bid}:{}),c:Date.now()});if(id)mut('PATCH','prepLibrary/'+id,{usedAt:Date.now()});snd.add();
if(!linked||!guestsFor({g:i.g,bq:bid},pd))setTimeout(()=>ACT.tkopen(nid,1),30);else toast('✓ Добавлено · '+qtyText({pg:i.pg,pu:i.pu||'порц',g:i.g,bq:bid},pd))};

// ---------- заказ ----------
const msg=(o,includeTodayWriteoffs=false)=>{const L2=[`🧾 Заказ на ${day(o.date)}`,`👨‍🍳 ${o.cook.n}, ${o.cook.r}`,`🕒 оформлен в ${tm(o.created)}`,''];
const cs=[...BASE,...Object.entries(cat0().groups||{}).map(([k,v])=>[k,v.n,'📦'])],seen=new Set(),ln=i=>`• ${i.urg?'🚨 ':''}${i.n} — ${fmtQ(i.qty)} ${i.u}`,ug=(a,b)=>(b.urg?1:0)-(a.urg?1:0);
for(const[id,n,e]of cs){const g=o.items.filter(i=>i.c===id);if(!g.length)continue;g.forEach(i=>seen.add(i.id));L2.push(`${e} ${n}`,g.sort((a,b)=>ug(a,b)||COL.compare(a.n,b.n)).map(ln).join('\n'),'')}
const r=o.items.filter(i=>!seen.has(i.id));if(r.length)L2.push('📦 Другое',r.sort((a,b)=>ug(a,b)).map(ln).join('\n'),'');
if(o.note)L2.push('💬 '+o.note,'');{const nu=o.items.filter(i=>i.urg).length;L2.push(`Всего: ${o.items.length} поз.${nu?` · 🚨 срочно: ${nu}`:''}`)}if(includeTodayWriteoffs){const date=dAdd(0),rows=woRows(date);if(rows.length)L2.push('',writeoffMessage(date,rows));const tb=tomorrowBlock();if(tb)L2.push('',tb)}if(o.closed)L2.push('','🔒 Кухня закрыта ✓ (проверил: '+o.cook.n+')');return L2.join('\n')};
const snap=()=>{const d=L.draft,old=d.editId&&ords().find(o=>o.id===d.editId);return{id:d.editId||'o'+uid(),created:old?old.created:Date.now(),updated:Date.now(),date:d.date,cook:d.cook,note:d.note.trim(),items:dI().map(i=>({...i})),copied:old?!!old.copied:false,...(old&&old.closed?{closed:true}:{})}};
const valid=()=>{if(!cnt()){snd.warn();vib(80);toast('Добавьте хотя бы один товар');return 0}if(!L.draft.cook){snd.warn();vib(80);toast('Выберите повара');$('#dr').close();$('#cooks').classList.add('bad');setTimeout(()=>$('#cooks').classList.remove('bad'),1500);window.scrollTo({top:0,behavior:'smooth'});return 0}return 1};
const upsert=o=>mut('PUT','orders/'+o.id,o);
const ask=(t,h,y='Да',n='Нет, вернуться')=>new Promise(res=>{const d=$('#dc');$('#ct').textContent=t;$('#cb').innerHTML=h;$('#cy').textContent=y;$('#cn').textContent=n;snd.ask();vib(40);const f=v=>()=>{d.close();res(v)};$('#cy').onclick=f(true);$('#cn').onclick=f(false);d.oncancel=()=>res(false);d.showModal()});
const clip=async t=>{try{await navigator.clipboard.writeText(t);return 1}catch{try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch{return 0}}};
const copyOrder0=async()=>{const hasOrd=!!cnt();if(hasOrd&&!valid())return;if(!IMG.logo)loadImg('logo-ink.png').then(i=>{if(i)IMG.logo=i});try{onMeta(true).then(()=>{try{if(CL&&CL.refresh)CL.refresh()}catch{}},()=>{})}catch{}
const o=hasOrd?snap():{id:'',created:Date.now(),date:dAdd(0),cook:L.draft.cook||L.me||null,note:'',items:[],copied:false};
const sel=await sendPanel(o,hasOrd);if(!sel)return;
const orderIn=hasOrd&&!!sel.ord;o.closed=!!sel.close;await sendFinal(o,sel,orderIn,()=>composeMsg(o,sel,orderIn))};
// ---------- 9.9.22: «Отправка» — сообщение и картинка A4 уходят ВМЕСТЕ; «копировать» — лишь один из способов ----------
const SN={o:null,oo:null,sel:null,orderIn:false,build:null,blob:null,cv:null,pdf:null,name:'',url:'',tk:0,res:null,busy:0,fin:0,rt:0};
const snTitle=()=>SN.orderIn?'Заказ на '+day(SN.o.date):'Сводка кухни · '+day(dAdd(0));
const snLen=m=>{const e=$('#snlen');if(e)e.textContent=m.length+' симв.'+(m.length>4000?' · длинное: мессенджеры режут после ~4000':'')};
const snCan=()=>{try{if(!SN.blob||!navigator.share||!navigator.canShare)return false;return!!navigator.canShare({files:[new File([SN.blob],SN.name||'a.png',{type:'image/png'})]})}catch(e){return false}};
function snMain(){const S=SN,b=$('#snshare');if(!b)return;const ready=!!S.blob,fail=!!S.failed&&!ready;
b.disabled=!ready&&!fail;b.textContent=!ready&&!fail?'⏳ Готовлю картинку…':fail?(navigator.share?'📤 Поделиться текстом':'📋 Копировать текст'):snCan()?'📤 Поделиться: текст + картинка':'📥 Текст — в буфер, картинка — в файл';
['snio','snpd','snsv'].forEach(i=>{const e=$('#'+i);if(e)e.disabled=!ready})}
async function snImg(){const S=SN,tk=++S.tk;if(!S.o)return;S.blob=null;S.cv=null;S.pdf=null;S.failed=0;const im=$('#snimg'),bz=$('#snbusy');im.hidden=true;bz.hidden=false;$('#snimn').textContent='готовится…';snMain();
await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(f,0));setTimeout(f,120)});
const o0=S.o,sel=S.sel,oo=S.orderIn?{...o0,closed:!!sel.close}:{...o0,items:[],noOrder:true,closed:!!sel.close};let cv=null,b=null;
try{cv=await ordCanvas(oo,composeExtra(o0,sel));b=cv&&await cvBlob(cv,'image/png')}catch(e){errAdd(e&&e.message,'snImg')}
if(tk!==S.tk||!$('#dsn').open)return;bz.hidden=true;
if(!b){S.failed=1;$('#snimn').textContent='не удалось создать';snMain();return}
S.cv=cv;S.blob=b;S.oo=oo;S.name=(oo.noOrder?'svodka-':'zakaz-')+(oo.noOrder?dAdd(0):oo.date)+'.png';if(S.url)URL.revokeObjectURL(S.url);S.url=URL.createObjectURL(b);im.src=S.url;im.hidden=false;$('#snimn').textContent='нажмите, чтобы открыть';snMain()}
const snLive=()=>{const S=SN;if(!S.build||!S.o)return'';const m=S.build(),pre=$('#snmsg');if(pre&&pre.textContent!==m){pre.textContent=m;snLen(m);clearTimeout(S.rt);S.rt=setTimeout(()=>{if(SN.o&&$('#dsn').open)snImg()},500)}return m};
function sendFinal(o,sel,orderIn,build){return new Promise(res=>{const d=$('#dsn'),S=SN;clearTimeout(S.rt);Object.assign(S,{o,oo:null,sel,orderIn,build,blob:null,cv:null,pdf:null,name:'',busy:0,fin:0,failed:0,res});
$('#snh').textContent=orderIn?'Отправка заказа':'Отправка сводки';
$('#sninc').innerHTML=(orderIn?`<span class="snc">🧾 Заказ · ${o.items.length} поз.</span>`:'')+SELK.filter(([k])=>k!=='ord'&&sel[k]).map(([k,e,t])=>`<span class="snc">${e} ${esc(t)}</span>`).join('');
const m=build();$('#snmsg').textContent=m;snLen(m);$('#snimg').hidden=true;$('#snbusy').hidden=false;
$('#snnote').textContent=orderIn?'Заказ сохранится в истории, корзина очистится. Текст ещё и в буфере — если чат не взял подпись, вставьте.':'Сводка не меняет заказ и корзину.';
LIVE.msg=snLive;d.onclose=()=>{LIVE.msg=null;clearTimeout(S.rt);S.tk++;if(S.url){URL.revokeObjectURL(S.url);S.url=''}S.o=null;const r=S.res;S.res=null;if(r)r(S.fin?1:0)};
snd.ask();vib(40);d.showModal();snMain();snImg()})}
// завершение: заказ сохраняется как отправленный, корзина очищается, окна закрываются
function snDone(kind,tl){const S=SN,o=S.o;if(!o||S.fin)return;S.fin=1;
if(S.orderIn){o.copied=true;upsert(o);L.draft=blank(L.draft.cook);saveL()}
IMG.tk++;try{$('#dimg').close()}catch(e){}try{$('#dsn').close()}catch(e){}try{$('#dr').close()}catch(e){}
if(S.orderIn)rAll();snd.ok();vib([60,40,60]);
toast(tl?'✓ '+tl:kind==='copy'?(S.orderIn?'✓ Скопировано и сохранено в истории':'✓ Сводка скопирована'):(S.orderIn?'✓ Отправлено и сохранено в истории':'✓ Сводка отправлена'))}
const copyOrder=async()=>{if(SNDK)return;SNDK=1;try{await copyOrder0()}finally{SNDK=0}};
const saveOrder=()=>{if(!valid())return;const o=snap();upsert(o);L.draft.editId=o.id;saveL();snd.ok();toast('✓ Сохранено для всех. Можно редактировать')};
const open=id=>{rRev();$(id).showModal()};
const need=()=>{snd.warn();if(isObs()){toast('Это может только руководитель');return}toast('Нужен вход в админ-панель');ACT.admin()};
const rep=id=>{const p=prods().find(x=>x.id===id),r=document.querySelector(`[data-r="${cssEsc(id)}"]`);if(p&&r)r.outerHTML=row(p);rBar();if(dialogOpen('#dr'))rRev()};
const ui=()=>{rObs();rFil();rCats();rList();rAdm();rShifts();rGseg();if(tab==='sched')rSched();if(tab==='writeoff')rWriteoff();if(tab==='recv')rRecv()};
const afterLogin=()=>{ensureTeamColors();try{bkNag()}catch(e){}if(L.hold&&L.hold.length){L.out.push(...L.hold.splice(0));saveL();flush()}ui();if(want){const w=want;want='';if(w==='sedit'){ACT.tab('sched');se=1;rSched()}else ACT.tab(w)}else{rTeam();rAdm();rDs();try{rPh();rNt()}catch(e){errAdd(e&&e.message,'rPh')}$('#dt').showModal();phLoad();ntLoad()}};
const authErr=m=>/TOO_MANY/.test(m)?'Google временно ограничил вход. Подождите и повторите':/CREDENTIAL_TOO_OLD/.test(m)?'Войдите заново и повторите':'Неверный пароль';
const ACT={
async lvdel(k){if(!/^[\w-]{1,40}$/.test(k||'')||k===DEV)return;const x=LVO.find(z=>z.k===k);if(!await ask('Убрать запись?',`<p>${esc(x?liveName(x):'Кто-то')} · ${x?x.items.length:0} поз. ${x?'('+esc(liveAgo(x.t))+')':''}. Если человек всё ещё набирает заказ, запись появится снова.</p>`,'Да, убрать','Нет'))return;try{await api('DELETE','meta/live/'+k);if(DATA.meta&&DATA.meta.live)delete DATA.meta.live[k];liveCheck();rLive();snd.ok()}catch(e){snd.warn();toast('Не удалось убрать. Проверьте интернет')}},
whopick(id){const k=team().find(x=>x.id===id);if(!k)return;L.me=k;if(!cnt()||!L.draft.cook)L.draft.cook=k;saveL();whoDone();$('#dwho').close();snd.ok();vib(25);rCooks();rPCooks();rShifts();if(tab==='sched')rSched();toast('Здравствуйте, '+k.n+' 👋')},
whoskip(){whoDone();$('#dwho').close();snd.tap()},
updnow(){snd.tap();try{LS.set('vip3-upd',{v:NEWV,t:Date.now()})}catch(e){}if(window.__vipHeal)window.__vipHeal('manual');else location.reload()},
syncnow(){retryAt=0;failures=0;tokFail=0;if(L.hold&&L.hold.length)L.out.push(...L.hold.splice(0));saveL();snd.tap();toast('Отправляю…');flush();setSt()},
loginrole(){{const u=$('#au');if(u)u.value=CFG.adminEmail}{const hh=$('#dah');if(hh)hh.textContent='Вход для руководителя'}snd.tap()},
async login0(){const pw=$('#ap').value,role='adm',em=CFG.adminEmail;if(DEMO){AU.ok=true;ROLE='adm';$('#da').close();afterLogin();toast('Демо-режим: облако не настроено');return}
if(!pw){snd.warn();toast('Введите пароль');return}
try{const r=await fetchFast('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:em,password:pw,returnSecureToken:true})});const j=await r.json();
if(!r.ok){snd.warn();vib(120);toast(authErr(j.error&&j.error.message||''));return}
AU={t:j.idToken,rt:j.refreshToken,exp:Date.now()+j.expiresIn*1000,ok:true};roleSet(AU.t);LS.set('vip3-rt',AU.rt);LS.set('vip3-it',{t:AU.t,exp:AU.exp});LS.set('vip3-gate',GATE_V);LS.set('vip3-was',ROLE);geSync();credStore(em,pw);persistAsk();epSync();$('#ap').value='';$('#da').close();snd.ok();
if(ROLE==='obs'){edit=0;ui();obsTick(true);toast('✓ Вход: наблюдатель')}else{afterLogin();apLoad(true)}}catch{snd.warn();toast('Нет интернета')}},
async setpw(){const v=$('#npw').value;if(v.length<6){snd.warn();toast('Пароль — минимум 6 символов');return}if(DEMO){toast('В демо-режиме пароля нет');return}
try{const t=await tok();const r=await fetchFast('https://identitytoolkit.googleapis.com/v1/accounts:update?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:t,password:v,returnSecureToken:true})});const j=await r.json();
if(!r.ok){snd.warn();toast(authErr(j.error&&j.error.message||''));return}
AU={t:j.idToken,rt:j.refreshToken,exp:Date.now()+j.expiresIn*1000,ok:true};roleSet(AU.t);LS.set('vip3-rt',AU.rt);$('#npw').value='';snd.ok();toast('✓ Пароль изменён')}catch{snd.warn();toast('Не удалось. Проверьте сеть')}},
logout(){const cr=isAdmin()&&!DEMO&&DB?{t:AU.t,rt:AU.rt,exp:AU.exp}:null;if(DEMO){AU={t:'',rt:'',exp:0,ok:false};LS.set('vip3-rt','');LS.set('vip3-was','');ROLE='adm';LS.set('vip3-role','adm');edit=0;AP.g=[];AP.n=0;AP.mx=-1;try{$('#dt').close();$('#dobs').close()}catch(e){}ui();rAp();snd.tap();return}snd.tap();if(cr)epBump(cr).then(()=>gateOut(''),()=>gateOut(''));else gateOut('')},
gout(){snd.tap();gateOut('')},
async geall(){if(!isAdmin())return need();if(!await ask('Выйти на всех телефонах?','<p>Все повара и наблюдатель будут выведены из приложения. Войти снова можно только со своим именем и паролем. Вы останетесь в системе на этом телефоне.</p>','Да, выйти везде','Отмена'))return;try{const v=Date.now();await api('PUT','access/ge',v);LS.set('vip3-age',v);snd.ok();toast('✓ Все остальные телефоны выйдут в течение минуты')}catch(e){snd.warn();toast('Нет связи: выйти на других телефонах не удалось')}},
admin(){snd.tap();$('#dh').close();want='';if(isAdmin()){rTeam();rAdm();rDs();rAp();apLoad(true);try{rPh();rNt()}catch(e){errAdd(e&&e.message,'rPh')}document.querySelectorAll('#dt details.adm').forEach(x=>{x.open=x.id==='adA'?AP.n>0:(x.id==='adT'&&!AP.n)});$('#dt').showModal();$('#dt').scrollTop=0;phLoad();ntLoad()}else{if(isObs()){rObs();snd.tap();$('#dobs').showModal();return}rAccStrip();$('#ap').value='';ACT.loginrole(LS.get('vip3-was','')==='obs'?'obs':'adm');$('#da').showModal();$('#ap').focus()}},
toggled(){edit=!edit;ui();snd.tap()},
unhide(){if(!isAdmin())return need();mut('DELETE','catalog/hidden');snd.ok()},
tab(id){if(id==='plan')id='prep';if(isObs()&&OBS.nw&&!obsTabOK(id)){snd.warn();toast('Этот раздел вам не открыт');return}const was=tab;if(id==='prep'||id==='writeoff')carryAll();if((was==='cab'||was==='sched')&&id!=='cab'&&id!=='sched'&&(ses||cabPick))cabLogout(false);tab=id;snd.tap();try{presSoon()}catch(e){}if(id==='order'){try{liveCheck();rLive()}catch(e){}}
[['order','#vOrder'],['prep','#vPrep'],['sched','#vSched'],['cab','#vCab'],['writeoff','#vWriteoff'],['recv','#vRecv']].forEach(([k,s])=>{const e=$(s);e.hidden=id!==k;if(id===k&&was!==k){e.classList.remove('vin');void e.offsetWidth;e.classList.add('vin')}});
$('#bar').hidden=id!=='order';const navId=id==='cab'?'sched':id;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.id===navId));rGseg();requestAnimationFrame(placeInd);
if(id==='order'){rShifts();refreshRoster();try{rBack()}catch(e){console.error('rBack',e)}}if(id==='prep'){rPrep();rPlan();rLibrary();rBqAlert();ttSoon()}if(id==='sched')rSched();if(id==='cab'){rCab();loadIn()}if(id==='writeoff')rWriteoff();if(id==='recv')rRecv();streams()},
add(id){const p=prods().find(x=>x.id===id);if(!p)return;L.draft.items[id]={id,n:p.n,c:p.c,u:L.lu[id]||p.u,qty:1};saveL();snd.add();vib(20);rep(id)},
shd(id){shSel=id==='auto'||id===shAuto()?'':(RXD.test(String(id))?String(id):'');shStr=shDate();snd.tap();try{streams()}catch(e){}rShifts();refreshRoster()},
shhide(){if(!isAdmin())return need();const tom=shDate(),on=!hrsHid(tom);if(on)mut('PUT','shifts/_hide/'+tom,{t:Date.now()});else mut('DELETE','shifts/_hide/'+tom);Object.keys(((DATA.shifts||{})._hide)||{}).forEach(d=>{if(d<dAdd(0))mut('DELETE','shifts/_hide/'+d)});snd.tap();vib(on?30:15);toast(on?'🔒 Часы скрыты от всех поваров':'👁 Часы показаны всем поварам');rShifts()},
rcgoorder(){ACT.tab('order');const b=$('#rcback');if(b&&!b.hidden){b.open=true;setTimeout(()=>{try{b.scrollIntoView({block:'start',behavior:'smooth'})}catch{}},80)}},
rcbadd(k){const g=rcBackList().find(x=>x.k===k);if(!g)return;if(rcbPut(g)===false)return;saveL();snd.add();vib(20);rep(g.it.id)},
rcball(){const gs=rcBackList().filter(g=>!rcbIn(g));let n=0;for(const g of gs)if(rcbPut(g)!==false)n++;if(!n)return;saveL();snd.add();vib(25);rList();rBar();if(dialogOpen('#dr'))rRev();toast('↩ Добавлено в заказ: '+n)},
urg(id){const i=L.draft.items[id];if(i){const on=!i.urg;if(on)i.urg=1;else delete i.urg;saveL();if(on){snd.warn();vib(35)}else{snd.tap();vib(15)}rep(id);return}const p=prods().find(x=>x.id===id);if(!p)return;L.draft.items[id]={id,n:p.n,c:p.c,u:L.lu[id]||p.u,qty:1,urg:1};saveL();snd.warn();vib(35);rep(id)},
inc(id){const i=L.draft.items[id];if(i){i.qty=Math.round((i.qty+1)*100)/100;saveL();snd.tap();rep(id)}},
dec(id){const i=L.draft.items[id];if(!i)return;i.qty=Math.round((i.qty-1)*100)/100;if(i.qty<=0){delete L.draft.items[id];snd.warn()}else snd.tap();saveL();rep(id)},
rm(id){delete L.draft.items[id];saveL();snd.warn();rep(id)},
pick(id){const k=team().find(x=>x.id===id);L.draft.cook=k;L.me=k;saveL();snd.add();rCooks();rPCooks();rShifts()},
me(id){L.me=team().find(x=>x.id===id);saveL();snd.add();rPCooks();rShifts()},
cat(id){cat=id;snd.tap();rCats();rList()},
wocat(id){wcat=id;snd.tap();rWoCats();rWoProducts()},
woopen(id){const p=prods().find(x=>x.id===id);if(!p)return;if(woDraft&&woDraft.product.id===id){woDraft=null;keepAt(woSel(id),rWoProducts);return}const units=LS.get('vip3-wo-units',{});woDraft={product:p,id:'',created:0,qty:'1',unit:units[id]||p.u||'шт',reason:LS.get('vip3-wo-reason','spoiled_v2'),note:'',byId:L.me&&team().some(k=>k.id===L.me.id)?L.me.id:''};keepAt(woSel(id),rWoProducts);if(!touchy())requestAnimationFrame(()=>$('#woQty')?.focus({preventScroll:true}))},
woedit(id){const e=(((DATA.writeoffs||{})[wd])||{})[id];if(!e)return;const current=prods().find(x=>x.id===e.pid),p={...(current||{id:e.pid||id,n:e.name||'Товар из старого каталога',u:e.unit||''}),c:e.c||current&&current.c||'',n:e.name||current&&current.n||'Товар из старого каталога',u:e.unit||current&&current.u||''};wcat=cats().some(c=>c.id===p.c)?p.c:'all';wq='';$('#woq').value='';woDraft={product:p,id,created:e.created||0,qty:String(e.qty||1),unit:e.unit||p.u||'шт',reason:e.reason||'spoiled_v2',note:e.note||'',byId:e.by&&e.by.id||''};rWoCats();rWoProducts();requestAnimationFrame(()=>{const row=document.querySelector('.wo-product.editing');row&&row.scrollIntoView({block:'center',behavior:'smooth'});if(!touchy())$('#woQty')?.focus({preventScroll:true})})},
wocancel(){const id=woDraft&&woDraft.product.id;woDraft=null;if(id!=null)keepAt(woSel(id),rWoProducts);else rWoProducts();snd.tap()},
wosave(){if(!woDraft||!woDraft.product)return;const qty=fq($('#woQty').value),reason=$('[data-woreason]').value,note=$('[data-wovalue="note"]').value.trim(),unit=$('[data-wounit]').value,kid=$('[data-woby]').value;if(!qty){snd.warn();toast('Укажите количество больше нуля');$('#woQty').focus();return}if(!unit){snd.warn();toast('Выберите единицу измерения');$('[data-wounit]').focus();return}if(!WO_REASONS.some(x=>x[0]===reason)&&!(woDraft.id&&reason==='spoiled')){snd.warn();toast('Выберите причину списания');$('[data-woreason]').focus();return}if(reason==='other'&&!note){snd.warn();toast('Опишите причину списания в комментарии');$('[data-wovalue="note"]').focus();return}const p=woDraft.product,k=team().find(x=>x.id===kid),id=woDraft.id||uid(),now=Date.now(),units=LS.get('vip3-wo-units',{});units[p.id]=unit;LS.set('vip3-wo-units',units);LS.set('vip3-wo-reason',reason);mut('PUT',`writeoffs/${wd}/${id}`,{pid:p.id,c:p.c||'',name:p.n,qty,unit,reason,note,by:k?{id:k.id,n:k.n}:null,created:woDraft.created||now,updated:now});woDraft=null;snd.ok();toast('✓ Списание сохранено');keepAt(woSel(p.id),()=>{rWoLog();rWoProducts()})},
async wocopy(){const rows=woRows(wd);if(!rows.length){snd.warn();toast('За этот день нет списаний для копирования');return}if(await clip(writeoffMessage(wd,rows))){snd.ok();toast('✓ Списание скопировано')}else{snd.warn();toast('Не удалось скопировать списание')}},
async woshare(){const rows=woRows(wd);if(!rows.length){snd.warn();toast('За этот день нет списаний для отправки');return}const text=writeoffMessage(wd,rows);if(typeof navigator.share!=='function')return ACT.wocopy();try{await navigator.share({title:`Списание за ${day(wd)}`,text});snd.ok();toast('✓ Списание отправлено')}catch(e){if(e&&e.name==='AbortError')return;if(await clip(text)){snd.ok();toast('Не удалось отправить — списание скопировано')}else{snd.warn();toast('Не удалось отправить или скопировать списание')}}},
async wodel(id){const e=(((DATA.writeoffs||{})[wd])||{})[id];if(!e||!await ask('Удалить запись о списании?',`<p>${esc(e.name)} — ${esc(fmtQ(e.qty))} ${esc(e.unit||'')}</p>`,'Да, удалить','Нет'))return;mut('DELETE',`writeoffs/${wd}/${id}`);snd.warn();toast('Запись удалена');rWoLog()},
review(){snd.tap();open('#dr');streams()},close(){snd.tap();document.querySelectorAll('dialog[open]').forEach(d=>d.close())},
copy:copyOrder,sendopen:copyOrder,save:saveOrder,
async clear(){if(!cnt())return;if(await ask('Очистить список?','<p>Все выбранные товары будут убраны из текущего заказа.</p>','Да, очистить','Нет, оставить')){L.draft=blank(L.draft.cook);saveL();rAll();rRev();snd.warn()}},
hist(){snd.tap();rHist();$('#dh').showModal();streams()},
addcook(){if(!isAdmin())return need();const n=$('#tn').value.trim(),r=$('#tr').value.trim();const u='';if(!n||!r){snd.warn();toast('Укажите имя и должность');return}if(team().some(k=>k.n.trim().toLowerCase()===n.toLowerCase())){snd.warn();toast('Такой повар уже добавлен');return}const id=uid(),used=team().map(k=>PALETTE.includes(k.color)?k.color:hashColor(k.id)),color=PALETTE.find(c=>!used.includes(c))||hashColor(id);mut('PUT','team/'+id,Object.assign({n,r,color},u?{u}:{}));$('#tn').value=$('#tr').value='';snd.ok();$('#tn').focus();rTeam()},
async delc(id){if(!isAdmin())return need();const k=team().find(x=>x.id===id);if(!k||!await ask('Удалить сотрудника?',`<p>${esc(k.n)} — ${esc(k.r)}</p>`,'Да, удалить','Нет'))return;{const raw=(DATA.team||{})[id];if(raw&&raw.uid){mut0('DELETE','ok/'+raw.uid);mut0('DELETE','pwv/'+raw.uid)}}mut('DELETE','team/'+id);mut('DELETE','sched/'+id);if(L.draft.cook&&L.draft.cook.id===id)L.draft.cook=null;saveL();rTeam();rCooks()},
newp(){snd.tap();$('#pc').innerHTML=cats().map(c=>`<option value="${c.id}">${esc(c.n)}</option>`).join('');$('#pc').value=cat!=='all'&&cats().some(c=>c.id===cat)?cat:'sauces';$('#pu').innerHTML=UNITS.map(u=>`<option>${u}</option>`).join('');$('#pn').value='';$('#dp').showModal();$('#pn').focus()},
addprod(){const n=$('#pn').value.trim().replace(/\s+/g,' ');if(!n){snd.warn();toast('Введите название');return}const c=$('#pc').value,u=$('#pu').value;if(prods().some(p=>p.c===c&&p.n.toLowerCase()===n.toLowerCase())){snd.warn();toast('Такой товар уже есть в этой группе');return}
const k='p'+uid(),nm=n[0].toUpperCase()+n.slice(1);mut('PUT','catalog/custom/'+k,{n:nm,c,u});const id='c:'+k;L.draft.items[id]={id,n:nm,c,u,qty:1};saveL();$('#dp').close();cat=c;qs='';$('#q').value='';rAll();snd.ok();toast('✓ Добавлен для всех в «'+cats().find(x=>x.id===c).n+'»');setTimeout(()=>{const e=document.querySelector(`[data-r="${cssEsc(id)}"]`);e&&e.scrollIntoView({block:'center',behavior:'smooth'})},50)},
editp(id){if(!isAdmin())return need();const p=prods().find(x=>x.id===id);if(!p)return;$('#en').value=p.n;$('#eu').innerHTML=(UNITS.includes(p.u)?UNITS:[...UNITS,p.u]).map(u=>`<option${u===p.u?' selected':''}>${esc(u)}</option>`).join('');$('#de').dataset.id=id;snd.tap();$('#de').showModal()},
saveprod(){if(!isAdmin())return need();const id=$('#de').dataset.id,n=$('#en').value.trim().replace(/\s+/g,' '),u=$('#eu').value;if(!n){snd.warn();toast('Введите название');return}const p=prods().find(x=>x.id===id);if(!p)return;
mut('PATCH',p.k?'catalog/custom/'+p.k:'catalog/edits/'+ek(id),{n,u});L.lu[id]=u;saveL();$('#de').close();snd.ok();toast('✓ Сохранено для всех')},
async delp(id){if(!isAdmin())return need();const p=prods().find(x=>x.id===id);if(!p||!await ask('Удалить товар?',`<p>${esc(p.n)} будет удалён из каталога у всех.</p>`,'Да, удалить','Нет'))return;if(p.k)mut('DELETE','catalog/custom/'+p.k);else mut('PUT','catalog/hidden/'+ek(id),true);delete L.draft.items[id];saveL();rAll();snd.warn()},
newg(){snd.tap();$('#dg').dataset.edit='';$('#dgh').textContent='Новая группа';$('#dgok').textContent='Создать';$('#ggn').value='';$('#gne').value='';$('#dg').showModal();$('#ggn').focus()},
editg(){if(!isAdmin())return need();const g=cats().find(x=>x.id===cat&&x.g);if(!g)return;snd.tap();$('#dg').dataset.edit=g.id;$('#dgh').textContent='Изменить группу';$('#dgok').textContent='Сохранить';$('#ggn').value=g.n;$('#gne').value=g.e;$('#dg').showModal();$('#ggn').focus()},
emog(e){snd.tap();$('#gne').value=e},
emoc(e){snd.tap();$('#catE').value=e},
addgrp(){const ed0=$('#dg').dataset.edit||'',n=$('#ggn').value.trim().replace(/\s+/g,' ').slice(0,40),e=Array.from($('#gne').value.trim()||'📦').slice(0,2).join('');if(!n){snd.warn();toast('Введите название группы');return}if(cats().some(c=>c.id!==ed0&&c.n.toLowerCase()===n.toLowerCase())){snd.warn();toast('Такая группа уже есть');return}
if(ed0){if(!isAdmin())return need();mut('PATCH','catalog/groups/'+ed0,{n,e})}else{const k='g'+uid();mut('PUT','catalog/groups/'+k,{n,e});cat=k}$('#dg').close();rAll();snd.ok();toast('✓ '+(ed0?'Группа сохранена: ':'Группа добавлена: ')+e+' '+n)},
async delg(){if(!isAdmin())return need();const g=cats().find(x=>x.id===cat&&x.g);if(!g)return;const ps=prods().filter(p=>p.c===g.id);if(!await ask('Удалить группу?',`<p>«${esc(g.n)}»${ps.length?` и товаров в ней: ${ps.length}`:''} будут удалены у всех.</p>`,'Да, удалить','Нет'))return;ps.forEach(p=>{mut('DELETE','catalog/custom/'+p.k);delete L.draft.items[p.id]});mut('DELETE','catalog/groups/'+g.id);cat='all';saveL();rAll();snd.warn()},
async open(id){const o=ords().find(x=>x.id===id);if(!o)return;if(cnt()&&L.draft.editId!==id&&!await ask('Заменить текущий заказ?','<p>Несохранённый черновик будет заменён выбранным заказом из истории.</p>','Да, открыть','Нет, вернуться'))return;
L.draft={cook:o.cook,date:o.date,note:o.note||'',items:Object.fromEntries(o.items.map(i=>[i.id,{...i}])),editId:o.id};saveL();$('#dh').close();rAll();snd.ok();toast('Заказ открыт. Правьте и копируйте снова')},
async hcopy(id){const o=ords().find(x=>x.id===id);if(o&&await clip(msg(o,o.date===dAdd(1)))){mut('PATCH','orders/'+id,{copied:true});rHist();snd.ok();toast('✓ Скопировано')}else{snd.warn();toast('Не удалось скопировать')}},
async hdel(id){if(!isAdmin())return need();if(!await ask('Удалить заказ?','<p>Заказ будет удалён из истории у всех.</p>','Да, удалить','Нет'))return;mut('DELETE','orders/'+id);if(L.draft.editId===id)L.draft.editId=null;saveL();rHist();snd.warn()},
// заготовки
pday(value){pd=value==='today'?dAdd(0):/^\d{4}-\d{2}-\d{2}$/.test(String(value))?String(value):dAdd(+value);savePd();streams();rPrep();rPlan();snd.tap()},
ptpin(){const pinned=!!(DATA.prepPins||{})[pd];mut(pinned?'DELETE':'PUT','prepPins/'+pd,pinned?undefined:true);snd.tap();toast(pinned?'День откреплён':'День подготовки закреплён');rPrep();rSched()},
ppick(dt){if(!(DATA.prepPins||{})[dt])return;pd=dt;savePd();streams();rPrep();rPlan();snd.tap()},
ptog(id){const t=((DATA.prep||{})[pd]||{})[id];if(!t)return;const p=`prep/${pd}/${id}`;
if(t.done){mut('PATCH',p,{done:null,at:null});snd.tap();return}
const w=t.by||L.me||(isObs()?{id:'obs',n:String(OBS.cfg.n||'Наблюдатель').slice(0,40)}:null);if(!w){snd.warn();vib(80);toast('Выберите повара справа или вверху «Я работаю»');const s=document.querySelector(`[data-by="${id}"]`);if(s){s.classList.add('bad');setTimeout(()=>s.classList.remove('bad'),1500)}return}
justDone.add(id);if(t.tm>0)tmDrop(pd,id);mut('PATCH',p,{done:true,by:{id:w.id,n:w.n},at:Date.now(),...(t.dq?{dq:null,dqa:null,dqb:null}:{})});if(!isObs())rememberPrep(t,w);snd.ok();vib(30)},
async pdel(id){const t=((DATA.prep||{})[pd]||{})[id];if(!t||!await ask('Удалить заготовку?',`<p>${esc(t.t)}</p>`,'Да, удалить','Нет'))return;pxMark(id,t);mut('DELETE',`prep/${pd}/${id}`);snd.warn()},
async pcopy(){const prev=dAdd(-1,pd);let src=(DATA.prep||{})[prev],pm=(DATA.prepMeta||{})[prev];
if(!DEMO&&(!src||(psec==='banq'&&!pm))){try{[src,pm]=await Promise.all([src||jget('prep/'+prev),pm||jget('prepMeta/'+prev)])}catch{toast('Нет сети');return}}
const es=Object.entries(src||{}).sort((a,b)=>(a[1].c||0)-(b[1].c||0)).filter(e=>e[1]&&e[1].t&&inSec(e[1].g));if(!es.length){snd.warn();toast('За вчера списка нет');return}
const m=dm(),tg=o=>o==='0'?'c'+prev.replace(/-/g,''):o,have=(((DATA.prepMeta||{})[pd])||{}).b||{},need=new Set(es.filter(e=>e[1].g==='banq'&&!m[e[0]]).map(e=>bqOf(e[1])));let n=0;
if(need.size){const pl=bqCalc(pm,src);need.forEach(o=>{const id=tg(o);if(have[id])return;const b=pl.find(x=>x.id===o),v={o:b&&b.o||Date.now()};['title','guests','time','place','note'].forEach(k=>{if(b&&b[k])v[k]=b[k]});mut('PUT',`prepMeta/${pd}/b/${id}`,v)})}
es.forEach(([k,t],i)=>{if(m[k])return;mut('PUT',`prep/${pd}/${k}`,{t:t.t,q:t.q||'',g:t.g||'main',k:t.k||'other',...(t.ks?{ks:t.ks}:{}),...(t.pg?{pg:t.pg,pu:t.pu}:{}),...(t.lid?{lid:t.lid}:{}),...(t.g==='banq'?{bq:tg(bqOf(t)),...(okTm(t.sv)?{sv:t.sv}:{})}:{}),c:Date.now()+i});n++});snd.ok();toast('✓ Скопировано: '+n)},
// график работы
sfil(id){sf=id;L.sf=id;ssel.clear();saveL();snd.tap();rSched()},
shday(dt){if(!DRE.test(dt||''))return;const adm=isAdmin();let sn;
if(adm){if(!pc)return;sn=snapFor(pc,true)}else{if(!ses||!acctData)return;sn=mergeSn(acctData,acctData)}
if(!adm&&(sn.ex||{})[dt]){snd.warn();vib(60);toast('🔒 Эту смену исправил шеф — изменить её может только он');return}
const cur=Number((sn.days||{})[dt])||0,pv=Object.keys(sn.days||{}).filter(d=>d<dt).sort(),def=cur||Number(sn.dh)||(pv.length?Number(sn.days[pv[pv.length-1]]):0)||10;
shd={dt,adm,ex:cur>0,rate:rateOn(sn,dt),cu:sn.c||'₽'};
$('#dsht').textContent=fmtLong(dt);$('#dshs').textContent=cur>0?'Смена записана. Можно исправить часы или удалить смену.':'Сколько часов вы отработали в этот день?';
$('#dshh').value=fmtH(def);$('#dshq').innerHTML=[...new Set([8,10,12,14,16,Number(sn.dh)||0].filter(x=>x>0))].sort((x,y)=>x-y).map(v=>`<button type="button" class="chip" data-a="shset" data-id="${v}">${fmtH(v)} ч</button>`).join('');
$('#dshd').hidden=!(cur>0);$('#dshp').textContent=cur>0?'Сохранить':'Записать смену';shPrev();snd.tap();$('#dsh').showModal()},
shstep(n){if(!shd)return;const v=Number(String($('#dshh').value).replace(',','.'))||0;$('#dshh').value=fmtH(Math.min(24,Math.max(0,Math.round((v+ +n)*100)/100)));snd.tap();shPrev()},
shset(n){if(!shd)return;$('#dshh').value=fmtH(+n);snd.tap();shPrev()},
shsave(){if(!shd)return;const raw=String($('#dshh').value||'').trim().replace(',','.'),h=Number(raw);if(raw===''||!(h>0)||h>24){snd.warn();vib(60);toast('Часы: от 0,5 до 24');return}
const v=Math.round(h*100)/100,{dt,adm}=shd;$('#dsh').close();
if(adm){if(!isAdmin()||!pc)return need();mut('PATCH','payroll/'+pc+'/hours',{[dt]:v});publishAcct(pc);snd.ok();toast('✓ Смена записана · '+fmtH(v)+' ч');rPayAdm(true)}
else cabOpt('in',dt,{h:v,t:Date.now()},'✓ Смена записана · '+fmtH(v)+' ч')},
shdel(){if(!shd||!shd.ex)return;const {dt,adm}=shd;$('#dsh').close();
if(adm){if(!isAdmin()||!pc)return need();const p=PAYROLL()[pc]||{},S=(DATA.sched||{})[pc]||{},fromSched=isWork(S[dt])&&Number(p.dh)>0,hasIn=!!((((DATA.acctU||{})[pc]||{}).in||{})[dt]);
mut('PATCH','payroll/'+pc+'/hours',{[dt]:fromSched?0:null});if(hasIn)delUser(pc,'in',dt);publishAcct(pc);snd.warn();toast('Смена удалена');rPayAdm(true)}
else{const chiefHas=Number(((acctData||{}).days||{})[dt])>0;cabOpt('in',dt,chiefHas?{h:0,t:Date.now()}:null,'Смена удалена')}},
rtmonth(){const[y,m]=sm.split('-').map(Number);setDp($('#rtd'),`${y}-${P2(m)}-01`);setDp($('#rte'),`${y}-${P2(m)}-${P2(new Date(y,m,0).getDate())}`);snd.tap()},
rtopen(){setDp($('#rte'),'');snd.tap()},
shseen(){const k=team(),me=L.me&&k.find(x=>x.id===L.me.id);if(!me){snd.warn();vib(60);toast('Сначала выберите своё имя');return}
const tom=shDate(),sh=shiftsFor(tom).map;if(sh[me.id]===undefined){snd.warn();toast(shRel(tom)+' вас нет в списке смены');return}if(hrsHid(tom)&&!isAdmin()){snd.warn();toast('🔒 Время смены пока скрыто — шеф объявит его позже');rShifts();return}
mut('PUT',`plan/seen/${tom}/${me.id}`,{t:Date.now(),v:sh[me.id]||''});
if(!seenClean){seenClean=1;Object.keys(((DATA.plan||{}).seen)||{}).forEach(d=>{if(d<dAdd(0))mut('DELETE','plan/seen/'+d)})}
snd.ok();vib(40);toast('✓ Отмечено: вы увидели свою смену');rShifts()},
bqlset(id){if(!isAdmin())return need();const v=+id;if(!(v>=1&&v<=3))return;snd.ok();mut('PUT','plan/cfg/bql',v);toast('🎉 Банкеты показываются за '+v+' '+rupl(v,['день','дня','дней'])+' до события')},
bqopen(id){const[d,b]=String(id).split('|');if(!RXD.test(d||''))return;pd=d;savePd();psec='banq';LS.set('vip3-psec','banq');bqSelect(b);bqt='prep';LS.set('vip3-bqt','prep');streams();snd.tap();rPrep();rPlan();rLibrary();window.scrollTo({top:0,behavior:'smooth'})},
bqgo(id){ACT.tab('prep');ACT.bqopen(id)},
psrv(id){const t=((DATA.prep||{})[pd]||{})[id];if(!t||t.g!=='banq')return;
if(!canServe()){snd.warn();vib(80);toast('Подачу отмечает шеф. Войдите в админ-панель');return}
const p=`prep/${pd}/${id}`;
if(t.sd){mut('PATCH',p,{sd:null,sa:null,sb:null});snd.tap();toast('Отметка «Подано» снята');return}
const w=L.me;justSrv.add(id);mut('PATCH',p,{sd:true,sa:Date.now(),sb:w?{id:w.id,n:w.n}:null});snd.ok();vib(30)},
async psrvall(){if(!canServe()){snd.warn();toast('Подачу отмечает шеф. Войдите в админ-панель');return}
const m=dm(),ids=Object.keys(m).filter(id=>{const t=m[id];return t&&t.t&&t.g==='banq'&&inBq(t)&&isPrepd(t)&&!isSv(t)});if(!ids.length)return;
if(!await ask('Подать всё готовое?',`<p>Отметить как поданные: ${ids.length} блюд, которые повара уже приготовили.</p>`,'Да, подано','Нет'))return;
const now=Date.now(),w=L.me;ids.forEach((id,i)=>{if(((DATA.prep||{})[pd]||{})[id]&&isPrepd(((DATA.prep||{})[pd]||{})[id])){justSrv.add(id);mut('PATCH',`prep/${pd}/${id}`,{sd:true,sa:now+i,sb:w?{id:w.id,n:w.n}:null})}});snd.ok();vib(30)},
theme(){snd.tap();applyTheme();$('#dth').showModal()},
setth(id){if(!THEMES[id])return;TH=id;LS.set('vip3-theme',id);applyTheme();snd.tap();$('#dth').close();toast('Тема: '+THEMES[id][1])},
rcopen(id){if(!ords().some(o=>o.id===id)){snd.warn();toast('Заказ не найден');return}rcOid=id;rcDraft=null;rcF='all';rcReset();snd.tap();rRecv();window.scrollTo({top:0,behavior:'instant'})},
rcback(){rcOid='';rcDraft=null;rcReset();snd.tap();rRecv();window.scrollTo({top:0,behavior:'instant'})},
rcflt(id){rcF=id;rcDraft=null;rcOpen='';snd.tap();rRecv()},
rctog(n){const l=rcIx.r[n];if(!l)return;if(rcDraft&&rcDraft.iid===l.iid)return;rcDraft=null;rcOpen=rcOpen===l.iid?'':l.iid;snd.tap();const o=rcCur();if(!o)return;keepAt(rcSel(l.iid),rRecv)},
rccat(id){const o=rcCur();if(!o)return;rcCat=id;snd.tap();const ls=rcLines(o);$('#rcchips').innerHTML=rcChipsHtml(ls);$('#rcmain').innerHTML=rcListRows(o,ls);const sb=$('#rcsb'),r=$('#rcmain').getBoundingClientRect(),h=(sb&&sb.offsetHeight)||0;if(r.top<h)window.scrollTo({top:Math.max(0,scrollY+r.top-h-4),behavior:'instant'})},
rcfull(n){const o=rcCur(),l=rcIx.r[n];if(!o||!l||!(l.rem>0))return;rcAdd(o,l,l.rem,l.it.u,'');rcTouch(o);snd.add();vib(20);rcRefresh(l.iid)},
rcw(n){ACT.rcnew(n)},
rcnew(n){const o=rcCur(),l=rcIx.r[n];if(!o||!l)return;{const u0=rcDefUnit(l.it),b0=l.rem>0?l.rem:1,c0=cvt(b0,l.it.u,u0),ok0=!Number.isNaN(c0);rcDraft={oid:o.id,iid:l.iid,eid:'',qty:String(ok0?r3(c0):b0).replace('.',','),unit:ok0?u0:l.it.u,pu:ok0?u0:l.it.u,nt:'',tape:[]}}rcOpen=l.iid;snd.tap();keepAt(rcSel(l.iid),rRecv);if(!touchy()){const q=$('#rcQty');if(q){q.focus();q.select()}}},
rcedit(k){const o=rcCur(),x=rcIx.e[k];if(!o||!x)return;const{l,e}=x;rcDraft={oid:o.id,iid:l.iid,eid:e.id,qty:fmtQ(Number(e.q)),unit:e.u,pu:e.u,nt:e.nt||'',tape:[]};rcOpen=l.iid;snd.tap();keepAt(rcSel(l.iid),rRecv);if(!touchy()){const q=$('#rcQty');if(q){q.focus();q.select()}}},
rctadd(){const d=rcDraft,i=$('#rcAdd');if(!d||!i)return;const raw=String(i.value||'').trim().replace(/\s+/g,'').replace(',','.'),parts=raw.split('+').filter(Boolean),vs=parts.map(p=>Number(p));if(!parts.length||vs.some(v=>!(v>0)||!isFinite(v))){snd.warn();toast('Введите вес числом, например 12,4');i.focus();return}d.tape=(d.tape||[]).concat(vs.map(v=>Math.round(v*1000)/1000)).slice(0,60);i.value='';snd.tap();rcTapeUpd();try{i.focus()}catch(e){}},
rctdel(n){const d=rcDraft;if(!d||!d.tape)return;d.tape.splice(+n,1);snd.tap();rcTapeUpd()},
rcinc(){const q=$('#rcQty'),u=$('[data-rcunit]');if(!q||!rcDraft)return;const v=r3(rcNum(q.value)+stepOf(u?u.value:rcDraft.unit));q.value=fmtQ(v);rcDraft.qty=q.value;snd.tap();rcFxUpd()},
rcdec(){const q=$('#rcQty'),u=$('[data-rcunit]');if(!q||!rcDraft)return;const v=r3(rcNum(q.value)-stepOf(u?u.value:rcDraft.unit));if(v<=0){snd.warn();return}q.value=fmtQ(v);rcDraft.qty=q.value;snd.tap();rcFxUpd()},
rcfin(f){if(!rcDraft)return;rcDraft.fin=f==='fact'?'fact':'wait';rcDraft.fu=1;snd.tap();rcFxUpd()},
rcsave(){const o=rcCur();if(!o||!rcDraft)return;const q=$('#rcQty'),qty=rcNum(q?q.value:rcDraft.qty),u=$('[data-rcunit]'),unit=u?u.value:rcDraft.unit,nt=(($('[data-rcv="nt"]')||{}).value||rcDraft.nt||'').trim();
if(!qty){snd.warn();toast('Укажите количество больше нуля');if(q)q.focus();return}if(!unit){snd.warn();toast('Выберите единицу');return}
const d=rcDraft,l=rcLines(o).find(x=>x.iid===d.iid);if(!l){rcDraft=null;rRecv();return}d.qty=String(qty);d.unit=unit;try{const mm=RCU();mm[String(l.it.id)]=unit;LS.set('vip3-rcu',mm)}catch(e){}const fx=rcFxCalc(l,d);rcAdd(o,l,qty,unit,nt,d.eid);
const rp=`receipts/${o.id}/rows/${l.iid}`,rx=((rcRec(o.id).rows||{})[l.iid])||{};let fact=0;
if(fx.k==='eq'||fx.k==='over'){if(rx.x)mut('PATCH',rp,RC_UNX)}
else if(fx.k==='short'){if(fx.fin==='fact'){rcFactW(o,{iid:l.iid});fact=1}else if(rx.x&&rx.xk==='f')mut('PATCH',rp,RC_UNX)}
rcTouch(o);rcDraft=null;rcOpen='';snd.add();vib(20);toast('✓ Записано: '+l.it.n+' — '+rcQ(qty,unit)+(fact?' · по факту ('+rcDevT(fx.dev,l.qty,l.it.u)+')':fx.k==='over'?' ('+rcDevT(fx.dev,l.qty,l.it.u)+')':''));rcRefresh(l.iid)},
async rcfact(n){const o=rcCur(),l0=rcIx.r[n];if(!o||!l0||l0.st!=='part'||!(l0.got>0)||l0.oth.length)return;
if(!l0.ftol){if(!await ask('Принять по факту?',`<p style="margin:0"><b>${esc(l0.it.n)}</b><br>Заказано ${esc(rcQ(l0.qty,l0.it.u))}, принято ${esc(rcGot(l0))} — не хватает ${esc(rcQ(l0.rem,l0.it.u))} (−${fmtQ(rcPct(l0.rem,l0.qty))}%), это больше допуска. Принять как есть и закрыть остаток?</p>`,'Да, по факту','Нет, вернуться'))return;const c=rcCur();if(!c||c.id!==o.id)return}
const l=rcLines(o).find(x=>x.iid===l0.iid);if(!l||l.st!=='part')return;rcFactW(o,l);rcTouch(o);rcOpen='';snd.ok();vib(15);rcRefresh(l.iid)},
async rcfactall(){const o=rcCur();if(!o)return;const fl=rcLines(o).filter(l=>l.ftol);if(!fl.length)return;if(!await ask('Принять недовесы по факту?',`<p style="margin:0 0 6px">Позиции закроются как принятые по факту:</p>${rcFactList(fl)}`,'Да, по факту','Нет, вернуться'))return;const c=rcCur();if(!c||c.id!==o.id)return;
rcLines(o).filter(l=>l.ftol).forEach(l=>rcFactW(o,l));rcTouch(o);rcDraft=null;snd.ok();vib([30,20,30]);rcStable(rRecv)},
async rcfactgl(){const gs=rcOut().map(g=>({o:g.o,fl:g.ls.filter(l=>l.ftol)})).filter(g=>g.fl.length);if(!gs.length)return;const nn=gs.reduce((a,g)=>a+g.fl.length,0);
if(!await ask('Принять недовесы по факту?',`<p style="margin:0 0 6px">${nn} ${ruCount(nn,'позиция','позиции','позиций')} в допуске ±${fmtQ(rcTolP())}% закроются как принятые по факту:</p>${gs.map(g=>`<p style="margin:6px 0 2px"><b>${esc(day(g.o.date))}</b></p>${rcFactList(g.fl)}`).join('')}`,'Да, по факту','Нет, вернуться'))return;
rcOut().forEach(g=>g.ls.filter(l=>l.ftol).forEach(l=>rcFactW(g.o,l)));gs.forEach(g=>rcTouch(g.o));snd.ok();vib([30,20,30]);rcRefresh()},
rctol(dl){if(!isAdmin())return need();const v=Math.max(0,Math.min(20,rcTolP()+(Number(dl)>0?1:-1)));mut('PUT','catalog/edits/_rcT',v);snd.tap();rcRefresh()},
rccancel(){const iid=rcDraft&&rcDraft.iid;rcDraft=null;rcOpen='';snd.tap();rcRefresh(iid)},
xnew(){const o=rcCur();if(!o)return;xeD={eid:'',c:''};rcXFill('','', '','шт','');snd.tap();$('#dxe').showModal()},
rcxedit(n){const o=rcCur(),l=rcIx.r[n];if(!o||!l||!l.ex)return;const e=l.es[0]||{};xeD={eid:l.eid,c:l.it.c||''};rcXFill(l.it.n,l.eid,fmtQ(Number(e.q)||1),l.it.u,e.nt||'');snd.tap();$('#dxe').showModal()},
xpick(id){const p=prods().find(x=>x.id===id);if(!p||!xeD)return;$('#dxn').value=p.n;xeD.c=p.c||'';const u=$('#dxu');if(![...u.options].some(o=>o.value===p.u)){const op=document.createElement('option');op.textContent=p.u;u.appendChild(op)}u.value=p.u;rcXSug();snd.tap();const q=$('#dxq');if(q&&!touchy())q.focus()},
xinc(){const q=$('#dxq'),u=$('#dxu');if(!q)return;q.value=fmtQ(r3(rcNum(q.value)+stepOf(u?u.value:'шт')));snd.tap()},
xdec(){const q=$('#dxq'),u=$('#dxu');if(!q)return;const v=r3(rcNum(q.value)-stepOf(u?u.value:'шт'));if(v<=0){snd.warn();return}q.value=fmtQ(v);snd.tap()},
xsave(){const o=rcCur();if(!o||!xeD)return;const n=$('#dxn').value.trim().replace(/\s+/g,' '),q=rcNum($('#dxq').value),u=$('#dxu').value,nt=$('#dxt').value.trim();
if(!n){snd.warn();toast('Напишите название товара');$('#dxn').focus();return}if(!q){snd.warn();toast('Укажите количество больше нуля');$('#dxq').focus();return}
const dup=!xeD.eid&&o.items.find(i=>rcFold(i.n)===rcFold(n));if(dup){snd.warn();toast('«'+dup.n+'» уже есть в этом заказе — отметьте приёмку в списке');return}
let c=xeD.c||'';const m=prods().find(p=>rcFold(p.n)===rcFold(n));if(m)c=m.c||c;
const old=xeD.eid&&(rcRec(o.id).extra||{})[xeD.eid],id=xeD.eid||uid(),me=meObj();
mut('PUT',`receipts/${o.id}/extra/${id}`,{n,u,q,...(c?{c}:{}),...(nt?{nt}:{}),at:old&&old.at?old.at:Date.now(),...(old&&old.by?{by:old.by}:me?{by:me}:{}),...(old?{upd:Date.now()}:{})});
rcTouch(o);xeD=null;$('#dxe').close();rcOpen='ex_'+id;snd.add();vib(20);toast('➕ Сверх заказа: '+n+' — '+rcQ(q,u));rRecv()},
async xdel(){const o=rcCur();if(!o||!xeD||!xeD.eid)return;const id=xeD.eid,nm=$('#dxn').value.trim();if(!await ask('Удалить позицию?',`<p style="margin:0"><b>${esc(nm)}</b><br>Строка будет удалена из приёмки и из листа.</p>`,'Да, удалить','Нет, вернуться'))return;
mut('DELETE',`receipts/${o.id}/extra/${id}`);rcTouch(o);xeD=null;$('#dxe').close();rcOpen='';snd.tap();rRecv()},
async rcxdel(n){const o=rcCur(),l=rcIx.r[n];if(!o||!l||!l.ex)return;if(!await ask('Удалить позицию?',`<p style="margin:0"><b>${esc(l.it.n)}</b> — ${esc(rcGot(l))}<br>Строка будет удалена из приёмки и из листа.</p>`,'Да, удалить','Нет, вернуться'))return;
mut('DELETE',`receipts/${o.id}/extra/${l.eid}`);rcTouch(o);rcOpen='';snd.tap();rcRefresh(l.iid)},
async rcentdel(k){const o=rcCur(),x=rcIx.e[k];if(!o||!x)return;const{l,e}=x;if(!await ask('Удалить запись?',`<p style="margin:0"><b>${esc(l.it.n)}</b><br>${esc(rcQ(Number(e.q),e.u))} — запись будет удалена, количество вернётся в «осталось».</p>`,'Да, удалить','Нет, вернуться'))return;
mut('DELETE',`receipts/${o.id}/rows/${l.iid}/e/${e.id}`);if((((rcRec(o.id).rows||{})[l.iid])||{}).xk==='f')mut('PATCH',`receipts/${o.id}/rows/${l.iid}`,RC_UNX);rcTouch(o);if(rcDraft&&rcDraft.eid===e.id)rcDraft=null;snd.tap();rcRefresh(l.iid)},
async rcdel(){const o=rcCur();if(!o||!rcDraft||!rcDraft.eid)return;const d=rcDraft;if(!await ask('Удалить запись?',`<p style="margin:0">Запись о приёмке будет удалена, количество вернётся в «осталось».</p>`,'Да, удалить','Нет, вернуться'))return;if(!rcDraft||rcDraft.eid!==d.eid)return;mut('DELETE',`receipts/${o.id}/rows/${d.iid}/e/${d.eid}`);if((((rcRec(o.id).rows||{})[d.iid])||{}).xk==='f')mut('PATCH',`receipts/${o.id}/rows/${d.iid}`,RC_UNX);rcTouch(o);rcDraft=null;rcOpen='';snd.tap();rcRefresh(d.iid)},
async rcxx(n){const o=rcCur(),l=rcIx.r[n];if(!o||!l)return;const p=`receipts/${o.id}/rows/${l.iid}`;if(l.x){mut('PATCH',p,{...RC_UNX,...(rcCarr(o.id,l.iid)?{nc:true}:{})});rcTouch(o);rcOpen='';snd.tap();rcRefresh(l.iid);return}
if(!await ask('Остаток не привезут?',`<p style="margin:0"><b>${esc(l.it.n)}</b><br>Осталось: ${esc(rcQ(l.rem,l.it.u))}. Позиция уйдёт из списка «Не привезли».</p>`,'Да, не привезут','Нет, вернуться'))return;
const me=meObj();mut('PATCH',p,{x:true,xn:'Остаток не привезут',xat:Date.now(),...(me?{xby:me}:{})});rcTouch(o);rcOpen='';snd.tap();rcRefresh(l.iid)},
async rcall(){const o=rcCur();if(!o)return;const op=rcLines(o).filter(l=>l.rem>0&&!l.x);if(!op.length)return;if(!await ask('Всё привезли?',`<p style="margin:0">Будет записано, что ${op.length} ${ruCount(op.length,'позиция','позиции','позиций')} привезли полностью — как заказано.</p>`,'Да, всё привезли','Нет, вернуться'))return;const cur=rcCur();if(!cur||cur.id!==o.id)return;
rcLines(o).filter(l=>l.rem>0&&!l.x).forEach(l=>rcAdd(o,l,l.rem,l.it.u,''));rcTouch(o);rcDraft=null;snd.ok();vib([40,30,40]);toast('✓ Всё принято');rcStable(rRecv)},
async rcclose(){const o=rcCur();if(!o)return;const op=rcLines(o).filter(l=>l.rem>0&&!l.x);if(!op.length)return;if(!await ask('Остальное не привезут?',`<p style="margin:0">${op.length} ${ruCount(op.length,'позиция','позиции','позиций')} будут закрыты как «не будет» и уйдут из списка «Не привезли».</p>`,'Да, закрыть','Нет, вернуться'))return;const me=meObj(),now=Date.now();
rcLines(o).filter(l=>l.rem>0&&!l.x).forEach(l=>mut('PATCH',`receipts/${o.id}/rows/${l.iid}`,{x:true,xn:'Остаток не привезут',xat:now,...(me?{xby:me}:{})}));rcTouch(o);rcDraft=null;snd.tap();rcStable(rRecv)},
rcsheet(){const o=rcCur();if(!o)return;const m=rcModel(o);$('#drsb').innerHTML=(m.s.open?`<div class="rc-warn">⚠️ Не отмечено как привезённое: ${m.s.open} ${ruCount(m.s.open,'позиция','позиции','позиций')}. В листе они указаны как «Не привезли» / «Частично».</div>`:'')+rcSheetHtml(o);const b=$('#rcsend');if(b)b.hidden=!navigator.share;snd.tap();$('#drs').showModal()},
async rcpdf(){const o=rcCur();if(!o)return;const b=$('[data-a="rcpdf"]');if(b)b.disabled=true;toast('Готовлю PDF…');try{await new Promise(r=>setTimeout(r,30));const blob=rcPdf(rcModel(o)),r=await sendFile(blob,rcFile(o,'pdf'),'Приёмка товара '+dlong(o.date));if(r==='download')toast('✓ PDF сохранён в загрузки');else if(r==='shared')snd.ok()}catch(e){console.error('rcpdf',e&&e.stack||e);snd.warn();toast('Не удалось создать PDF')}finally{if(b)b.disabled=false}},
async rccsv(){const o=rcCur();if(!o)return;try{const r=await sendFile(new Blob([rcCsv(o)],{type:'text/csv;charset=utf-8'}),rcFile(o,'csv'),'Приёмка товара '+dlong(o.date));if(r==='download')toast('✓ Файл для Excel сохранён')}catch{snd.warn();toast('Не удалось создать файл')}},
async rctext(){const o=rcCur();if(!o)return;if(await clip(rcText(o))){snd.ok();toast('✓ Скопировано')}else{snd.warn();toast('Не удалось скопировать')}},
async rcsend(){const o=rcCur();if(!o||!navigator.share)return;try{await navigator.share({title:'Приёмка товара '+dlong(o.date),text:rcText(o)})}catch(e){if(!e||e.name!=='AbortError'){snd.warn();toast('Не удалось отправить. Нажмите «Копировать»')}}},
async rcoutcopy(){const out=rcOut();if(!out.length)return;const t=['⚠️ Не привезли',''];out.forEach(g=>{t.push(`Заказ на ${dlong(g.o.date)} (${g.o.cook.n}, оформлен ${dshort(g.o.created)}):`);g.ls.forEach(l=>t.push(`• ${l.it.n} — осталось ${rcQ(l.need,l.it.u)} (из ${fmtQ(l.qty)})`));t.push('')});if(await clip(t.join('\n').trim())){snd.ok();toast('✓ Список скопирован')}else{snd.warn();toast('Не удалось скопировать')}},
rcgo(id){const d=$('#dh');if(d&&d.open)d.close();ACT.tab('recv');ACT.rcopen(id)},
smon(n){const[y,m]=sm.split('-').map(Number);sm=iso(new Date(y,m-1+(+n),1,12)).slice(0,7);snd.tap();if(tab==='cab'&&isAdmin())rPayAdm(true);else rSched()},
sedit(){if(!isAdmin()){want='sedit';snd.tap();$('#ap').value='';$('#da').showModal();$('#ap').focus();return}se=!se;ssel.clear();snd.tap();rSched()},
sday(dt){if(!(se&&isAdmin()&&sf!=='all'))return;ssel.has(dt)?ssel.delete(dt):ssel.add(dt);snd.tap();rSched()},
sapply(){if(!isAdmin())return need();if(sf==='all'){snd.warn();toast('Сначала выберите повара');return}if(!ssel.size){snd.warn();toast('Выберите дни в календаре');return}
const n=ssel.size;ssel.forEach(dt=>mut('PUT',`sched/${sf}/${dt}`,{r:'Р',work:true}));publishAcct(sf);ssel.clear();snd.ok();toast('✓ Рабочие дни отмечены: '+n);rSched()},
sclear(){if(!isAdmin())return need();if(sf==='all'||!ssel.size){snd.warn();toast('Выберите повара и дни');return}const n=ssel.size;ssel.forEach(dt=>mut('DELETE',`sched/${sf}/${dt}`));publishAcct(sf);ssel.clear();snd.warn();toast('Смены убраны: '+n);rSched()},
// диагностика
diag(){snd.tap();rDiag();$('#dd').showModal()},
async backup(){if(!isAdmin()){toast('Копия — только для руководителя');return}
const b=$('[data-a=backup]');if(b&&b.dataset.busy)return;if(b){b.dataset.busy='1';b.disabled=true}toast('Готовлю копию…');
try{const out={},bad=[];for(const n of BK_NODES){try{out[n]=await jget(n,'',true)}catch(e){bad.push(n+(e&&e.status?' ('+e.status+')':''))}}
const keys=Object.values(out.payroll||{}).map(p=>p&&p.key).filter(k=>typeof k==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(k));
out.acct={};for(const k of keys){try{const v=await jget('acct/'+k,'',true);if(v)out.acct[k]=v}catch(e){bad.push('acct')}}
if(bad.includes('payroll (auth)')||!out.team){toast('Не удалось прочитать данные. Войдите как руководитель заново');return}
const txt=JSON.stringify({app:'vip-restobar',ver:VER,at:new Date().toISOString(),notread:bad,data:out}),d=new Date(),p2=n=>String(n).padStart(2,'0'),nm=`vip-backup-${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.json`;
const r=await sendFile(new Blob([txt],{type:'application/json'}),nm,'Резервная копия ВИАЙПИ');
if(r==='shared'||r==='download'){LS.set('vip3-lastbk',Date.now());api('PUT','plan/cfg/bk',Date.now()).catch(()=>{});toast('✓ Копия сохранена · '+(txt.length/1048576).toFixed(2)+' МБ'+(bad.length?' · не прочитано: '+bad.length:''));rBk()}else if(r==='cancel')toast('Отменено')}
catch(e){toast('Не удалось сделать копию. Проверьте связь')}finally{if(b){delete b.dataset.busy;b.disabled=false}}},
async errshow(){snd.tap();const x=$('#errbox');x.hidden=false;x.textContent='Загрузка…';const mine=Object.fromEntries(ERRS.map((e,i)=>['l'+i,e]));let d={},note='';try{d=(await jget('errlog'))||{}}catch(e){note='\n\n⚠ Журнал других телефонов не прочитан. Если правила Firebase ещё не обновлены (новый узел errlog), опубликуйте firebase-rules.json.'}d[DEV]=mine;x.textContent=errFmt(d)+note},
async errcopy(){snd.tap();const x=$('#errbox');const t=x.hidden?errFmt({[DEV]:Object.fromEntries(ERRS.map((e,i)=>[i,e]))}):x.textContent;toast(await clip(t)?'✓ Скопировано':'Не удалось скопировать')},
async errclear(){if(!isAdmin()){toast('Только для руководителя');return}if(!await ask('Очистить журнал ошибок?','<p>Будут удалены записи ошибок со всех телефонов. Данные приложения не затрагиваются.</p>','Очистить'))return;try{await api('DELETE','errlog');ERRS=[];LS.set(ERRK,[]);$('#errbox').textContent='Ошибок нет 👍';rBk();toast('Журнал очищен')}catch(e){toast('Не удалось очистить журнал')}},

async dtest(){const out=[],log=s=>{out.push(s);$('#dlog').textContent=out.join('\n')};if(DEMO){log('Демо-режим: config.js не заполнен');return}
if(!DB){await detect();log('Поиск базы: '+(DB||'не найдена'));if(!DB)return}log('База: '+DB);
const dtk=await tokSoft().catch(()=>''),dau=dtk?'?auth='+encodeURIComponent(dtk):'';try{const r=await fetchFast(DB+'/meta.json?shallow=true'+(dtk?'&auth='+encodeURIComponent(dtk):''),{},5000);log('Чтение: HTTP '+r.status)}catch(e){log('Чтение: нет связи')}
const u=`${DB}/prep/_ping/${DEV}.json${dau}`;try{const r=await fetchFast(u,{method:'PUT',body:JSON.stringify({t:Date.now()})},5000);log('Запись: HTTP '+r.status);const g=await fetchFast(u,{},5000);log('Проверка записи: HTTP '+g.status);await fetchFast(u,{method:'DELETE'},5000)}catch(e){log('Запись: нет связи')}
log('Живая связь: '+(ST.open.meta&&!metaBroken?'мгновенная ✓':metaBroken?'опрос (правила)':'опрос'));log('Если оба кода 200 — всё работает.')},
dre(){snd.tap();Object.keys(ES).forEach(k=>ES[k].close());for(const k in MV)delete MV[k];metaBroken=0;ST.err='';setSt();detect(true).then(()=>{streams();flush();setSt();setTimeout(rDiag,2000)})},
async pcarry(){if(isObs())return need();snd.tap();let n=0,x=0;const to=pd;
 try{for(let k=1;k<=3;k++){const p=dAdd(-k,to);n+=(await carryDo(p,to,1,0,1))||0;x+=(await carryDo(p,to,1,1,1))||0}}catch(e){toast('Не удалось: нет связи с базой');return}
 let inc=0;if(x>n)inc=await ask('↩ Остатки','<p style="margin:0 0 6px">'+(n?'Есть невыполненные заготовки.':'Невыполненных заготовок нет.')+'</p><p style="margin:0">В прошлые дни есть и <b>выполненные (зачёркнутые)</b>. Обычно их не переносят. Перенести и их тоже?</p>','Да, и выполненные','Только невыполненные');
 if(!n&&!inc){toast('↩ Нечего переносить: за 3 предыдущих дня всё сделано или уже здесь');return}
 let m=0;try{for(let k=1;k<=3;k++)m+=(await carryDo(dAdd(-k,to),to,1,inc?1:0))||0}catch(e){toast('Не удалось: нет связи с базой');return}
 if(m){toast('↩ Перенесено заготовок: '+m+(inc?' (с выполненными)':''));try{rPrep();rBq()}catch(e){}}else toast('↩ Нечего переносить: всё уже здесь')},
async dexp(){snd.tap();const lg=s=>{$('#dlog').textContent=s};lg('Собираю данные… (до 20 с)');
 const safe=async p=>{try{return await Promise.race([jget(p),new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),15000))])}catch(e){return{__err:String(e&&e.message||e)}}};
 const days=[];for(let k=-3;k<=21;k++)days.push(dAdd(k));
 const [prep,pmeta,info,map,meta,cfg]=await Promise.all([Promise.all(days.map(d=>safe('prep/'+d))),Promise.all(days.map(d=>safe('prepMeta/'+d))),safe('notify/pre/info'),safe('notify/pre/map'),safe('meta'),safe('plan/cfg')]);
 const o={app:'vip-restobar',ver:VER,at:new Date().toISOString(),ua:navigator.userAgent,online:navigator.onLine,db:DB,admin:isAdmin(),demo:!!DEMO,tab,pd,today:dAdd(0),bdayH:BDAY_H,preW:PREW||'',
  sync:{open:{...ST.open},okAt:ST.okAt,lastErr:ST.lastErr,err:ST.err,metaBroken,failures,retryAt,PSK,es:Object.keys(ES).map(k=>k+':'+(ES[k]&&ES[k].readyState)),mv:{...MV},
   out:(L.out||[]).slice(0,80).map(x=>({m:x.m,p:x.p,at:x.at,b:JSON.stringify(x.b===undefined?null:x.b).slice(0,160)})),hold:(L.hold||[]).slice(0,80).map(x=>({m:x.m,p:x.p,at:x.at,b:JSON.stringify(x.b===undefined?null:x.b).slice(0,160)}))},
  preLink:PLI,preFit:PF.last||'',ttkDishes:Object.keys((DATA.ttk&&DATA.ttk.d)||{}).length,serverMeta:meta,planCfg:cfg,workerInfo:info,workerMap:map,
  days:days.map((d,i)=>({d,prep:prep[i],prepMeta:pmeta[i]})).filter(x=>x.prep||x.prepMeta)};
 const txt=JSON.stringify(o);DX.f=new File([txt],`vip-diag-${dAdd(0)}.json`,{type:'application/json'});DX.t=txt;const b=$('#dsendb');if(b)b.hidden=false;
 lg('Готово: '+Math.round(txt.length/1024)+' КБ. Нажмите «📎 Отправить файл» и отправьте его Клоду в чат.')},
dsend(){if(!DX.f){toast('Сначала «Выгрузить диагностику»');return}snd.tap();
 const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(DX.f);a.download=DX.f.name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000);toast('📎 Файл сохранён в «Загрузки»')};
 try{if(navigator.canShare&&navigator.canShare({files:[DX.f]})){navigator.share({files:[DX.f],title:'Диагностика ВИАЙПИ'}).catch(e=>{if(!e||e.name!=='AbortError')dl()});return}}catch(e){}
 dl()},
async dfix(){if(!isAdmin())return need();if(!await ask('Пересобрать заготовки из заказов?','<p>Все блюда предзаказов на ближайшие дни, которых нет в заготовках, будут добавлены (даже если их раньше убрали вручную), числа сверены с заказами, компоненты ТТК достроены. Отметки поваров не затрагиваются.</p>','Да, пересобрать','Нет'))return;
 $('#dd').close();ACT.tab('prep');toast('🔧 Пересобираю…');const t0=Date.now();while(Date.now()-t0<12000&&!(tab==='prep'&&bqRangeOk&&dataFresh()&&!rangePend()))await new Promise(r=>setTimeout(r,300));
 if(!(bqRangeOk&&dataFresh())){toast('Данные ещё не загрузились — повторите через минуту');return}
 const o=preMiss(1);let n=0;MBATCH=1;try{o.grp.forEach(g=>{n+=preAdd(g[1],1,g[0])});
  const pm=DATA.prepMeta||{},today=dAdd(0),end=dAdd(BQ_SPAN,today);for(const day of Object.keys(pm)){if(!RXD.test(day)||day<today||day>end)continue;const px=(pm[day]&&pm[day].px)||{};Object.keys(px).forEach(k=>mut0('DELETE',`prepMeta/${day}/px/${k}`))}}finally{MBATCH=0}saveL();setSt();flush();
 PF.sig='';PA.sig='';ttSoon();try{rPrep();rBq()}catch(e){}toast('🔧 Готово: добавлено блюд — '+n+'. Числа и ТТК достраиваются…')},
async dclr(){if(!await ask('Сбросить кэш?','<p>Очистятся временные данные этого телефона и приложение перезагрузится. Данные в облаке не затрагиваются.</p>','Да, сбросить','Нет'))return;try{LS.set('vip3-cache',{});LS.set('vip3-db','');LS.set('vip3-dbv',null)}catch{}if(window.__vipHeal)window.__vipHeal('manual');else location.reload()},
// добавление заготовок (простой режим)

cuser(id){if(!isAdmin())return need();const k=team().find(x=>x.id===id);if(!k)return;$('#uu').value=k.u||'';$('#du').dataset.id=id;$('#utitle').textContent='Username: '+k.n;snd.tap();$('#du').showModal();$('#uu').focus()},
usave(){if(!isAdmin())return need();const id=$('#du').dataset.id,k=team().find(x=>x.id===id),u=$('#uu').value.trim().replace(/^@+/,'').replace(/\s+/g,'');if(!k)return;if(k.virtual)mut('PUT','team/'+id,{n:k.n,r:k.r,color:cookColor(id),u});else mut('PATCH','team/'+id,{u:u||null});$('#du').close();snd.ok();toast(u?'✓ @'+u+' сохранён':'Username убран');rTeam();rShifts()},
sfton(id){if(!isAdmin())return need();const tom=shDate();if(shiftsFor(tom).map[id]!==undefined){setShift(id,null);snd.tap();return}const inp=document.querySelector(`[data-sft="${cssEsc(id)}"]`);setShift(id,(inp&&normTm(inp.value))||'');snd.add()},
woinc(){if(!woDraft)return;const v=Math.round(((fq(woDraft.qty)||0)+1)*100)/100;woDraft.qty=String(v);$('#woQty').value=fmtQ(v);snd.tap()},
wodec(){if(!woDraft)return;const v=Math.round(((fq(woDraft.qty)||1)-1)*100)/100;if(v<=0){snd.warn();return}woDraft.qty=String(v);$('#woQty').value=fmtQ(v);snd.tap()},
qban(){qb=qb?0:1;snd.tap();rPlan()},
qpick(key){const p=String(key).split(':'),kind=p.shift(),id=p.join(':'),i=kind==='lib'?libItems().find(x=>x.id===id):planItems().find(x=>x.id===id);if(!i)return;addFromLib(i,kind==='lib'?id:'')},
tkopen(id,isNew){const t=dm()[id];if(!t)return;tk={id,mode:t.pg?'g':'n',kt:0};const lib=libItems().find(x=>nt(x.t)===nt(t.t));
$('#tkh').textContent=isNew?'Сколько приготовить?':'Заготовка';$('#tkn').value=t.t;$('#tkb').checked=t.g==='banq';if($('#tkur'))$('#tkur').checked=!!t.ur;$('#tksv').value=okTm(t.sv)?t.sv:'';$('#tksvb').hidden=t.g!=='banq';{const bl=bqList(pd),cu=bqCur();$('#tkbq').innerHTML=bl.map(b=>`<option value="${esc(b.id)}">${esc(bqName(b,bl))}${b.time?' · '+esc(b.time):''}</option>`).join('');$('#tkbq').value=t.g==='banq'?bqOf(t):(cu&&!cu.all?cu.id:(bl[0]||{}).id||'');$('#tkbqb').hidden=!(t.g==='banq'&&bl.length>1)}$('#tkc').innerHTML=pcats().map(c=>`<option value="${esc(c[0])}"${c[0]===pk(t)?' selected':''}>${esc(c[1])} ${esc(c[2])}</option>`).join('');
const m=String(t.q||'').match(/^\s*(\d+(?:[.,]\d+)?)\s*(.*)$/),u=PU.indexOf(((m&&m[2])||'').trim())>=0?m[2].trim():LS.get('vip3-tk-unit','порц');
$('#tku').innerHTML=PU.map(x=>`<option${x===u?' selected':''}>${x}</option>`).join('');$('#tkq').value=m?m[1]:'';
$('#tkgu').innerHTML=PU.map(x=>`<option${x===(t.pu||'порц')?' selected':''}>${x}</option>`).join('');$('#tkk').value=t.pg?fmtQ(t.pg):'1';$('#tkgst').value=guestsFor(t,pd)||'';
let h='';if(lib&&lib.pg)h=`<button class="chip qp" data-a="tkhint" data-id="g">👥 как раньше: ${esc(fmtQ(lib.pg))} ${esc(lib.pu||'')} на гостя</button>`;else if(lib&&lib.q)h=`<button class="chip qp" data-a="tkhint" data-id="n">как раньше: ${esc(lib.q)}</button>`;
if(guestsFor(t,pd)>0&&!t.pg)h+=`<button class="chip qp" data-a="tkguest">👥 Как число гостей (${guestsFor(t,pd)})</button>`;$('#tkhint').innerHTML=h;{const ks=t.ks||(lib&&lib.ks)||'';$('#tkcs').textContent=ks==='auto'?'✨ Определено автоматически — измените, если не так':ks==='?'?'❓ Не удалось определить — выберите категорию':''}if($('#tkd'))$('#tkd').value=t.dur>0?t.dur:'';tkMode(tk.mode);snd.tap();$('#dtk').showModal();setTimeout(()=>{(tk.mode==='n'?$('#tkq'):$('#tkgst')).focus()},60)},

cabgo(){cabPick=(sf!=='all'&&team().some(x=>x.id===sf))?sf:null;ACT.tab('cab')},
cabpick(id){cabPick=id;ses=null;acctData=null;csec='sh';snd.tap();rCab(true);setTimeout(()=>{const p=$('#cabpw');if(p)p.focus()},60)},
cabback(){cabPick=null;snd.tap();rCab()},
async cablogin(){const pw=($('#cabpw')||{}).value||'';if(!cabPick||!pw){snd.warn();return}if(DEMO){toast('Нужно подключить облако (config.js)');return}if(!(window.crypto&&crypto.subtle)){toast('Браузер не поддерживает защищённый вход');return}
try{const key=await acctKey(cabPick,pw),d=await jget('acct/'+key);if(!d||!d.n){snd.warn();vib(120);toast('Неверный пароль или кабинет ещё не настроен');return}ses={id:cabPick,key};acctData=d;csec='sh';cabTouch();snd.ok();rCab(true)}catch(e){snd.warn();toast('Нет связи')}},
cabout(){cabLogout(false);snd.tap();toast('Вы вышли из кабинета')},
cabmon(n){const a=mm.split('-').map(Number);mm=iso(new Date(a[0],a[1]-1+(+n),1,12)).slice(0,7);cabTouch();snd.tap();rCab(true)},
csec(id){if(!SECF[id])return;csec=id;snd.tap();cabTouch();rCab(true)},
catmgr(){if(!isAdmin())return need();rCatMgr();$('#dcat').showModal();snd.tap();streams()},
catadd(){if(!isAdmin())return need();const e=Array.from($('#catE').value.trim()||'🏷️').slice(0,2).join(''),n=$('#catN').value.trim().replace(/\s+/g,' ').slice(0,30);if(!n){snd.warn();toast('Введите название категории');$('#catN').focus();return}if(pcats().some(c=>nt(c[2])===nt(n))){snd.warn();toast('Такая категория уже есть');return}mut('PUT','prepCats/x'+uid(),{e,n,o:Date.now()});$('#catE').value=$('#catN').value='';snd.ok();toast('✓ Категория добавлена: '+e+' '+n);rCatMgr()},
async catdel(id){if(!isAdmin())return need();const v=(DATA.prepCats||{})[id];if(!v||!await ask('Удалить категорию?',`<p>${esc(v.e||'')} ${esc(v.n)}</p><p class="small">Заготовки с этой категорией останутся и перейдут в «Другое».</p>`,'Да, удалить','Нет'))return;mut('DELETE','prepCats/'+id);if(lf===id)lf='all';snd.warn();rCatMgr()},
cabrate(){if(!ses)return;const f=($('#cabrf')||{}).value,raw=String(($('#cabrr')||{}).value||'').trim().replace(',','.'),v=Number(raw);if(!DRE.test(f||'')||raw===''||!(v>=0)||v>100000){snd.warn();toast('Укажите дату и ставку за час');return}cabSave('rt',uid(),{f,r:Math.round(v*100)/100,t:Date.now()},'✓ Ставка записана')},
async cabrdel(id){if(!ses||!acctData)return;const v=(acctData.rt||{})[id];if(!v||!await ask('Удалить ставку?',`<p>с ${esc(day(v.f))} — ${esc(mny(v.r,acctData.c))} / час</p>`,'Да, удалить','Нет'))return;cabSave('rt',id,null)},
cabpay(){if(!ses)return;const d=($('#cabpd')||{}).value,raw=String(($('#cabpa')||{}).value||'').trim().replace(',','.'),a=Number(raw),t=($('#cabpt')||{}).value||'oth',n=String(($('#cabpn')||{}).value||'').trim().slice(0,60);if(!DRE.test(d||'')||raw===''||!(a>0)||a>10000000||!PT[t]){snd.warn();toast('Укажите дату и сумму');return}const m=t==='sal'?prevM(d.slice(0,7)):t==='oth'?mm:d.slice(0,7);cabSave('pm',uid(),{d,a:Math.round(a*100)/100,t,m,n,w:Date.now()},'✓ Записано: '+mny(a,acctData&&acctData.c))},
async cabpdel(id){if(!ses||!acctData)return;const v=(acctData.pm||{})[id];if(!v||!await ask('Удалить запись?',`<p>${esc(day(v.d))} · ${esc(mny(v.a,acctData.c))}</p>`,'Да, удалить','Нет'))return;cabSave('pm',id,null)},
cabadd(){if(!ses)return;const d=($('#cabd')||{}).value,raw=String(($('#cabh')||{}).value||'').trim().replace(',','.'),v=Number(raw);if(!d||raw===''||!(v>=0)||v>24){snd.warn();toast('Укажите дату и часы (0–24)');return}if(acctData&&acctData.ex&&acctData.ex[d]){snd.warn();toast('Этот день исправил шеф');return}cabSet(d,Math.round(v*100)/100)},
paypick(id){pc=id;snd.tap();rPayAdm(true)},
paypw(id){if(!isAdmin())return need();const k=team().find(x=>x.id===id);if(!k)return;$('#pwh').textContent='Пароль: '+k.n;$('#pwv').value='';pwvLoad().then(()=>pwShow('#pwcur',((DATA.team||{})[id]||{}).uid),()=>{});pwShow('#pwcur',((DATA.team||{})[id]||{}).uid);$('#dpw').dataset.id=id;$('#pwdel').hidden=!(PAYROLL()[id]&&PAYROLL()[id].key);snd.tap();$('#dpw').showModal();setTimeout(()=>$('#pwv').focus(),60)},
async pwsave(){if(!isAdmin())return need();const id=$('#dpw').dataset.id,pw=$('#pwv').value.trim();if(pw.length<6){snd.warn();toast('Пароль — минимум 6 символов');return}if(!(window.crypto&&crypto.subtle)){toast('Браузер не поддерживает защищённый вход');return}
const kk=team().find(x=>x.id===id);if(!kk||kk.virtual){snd.warn();toast('Выберите повара из списка');return}
let acc;try{acc=await mkAccount(kk,pw)}catch(e){snd.warn();toast(e&&e.msg?e.msg:'Нужна связь с интернетом: аккаунт повара не создан');return}
const key=await acctKey(id,pw),old=(PAYROLL()[id]||{}).key;if(old&&old!==key){let u=null;try{u=await jget('acct/'+old)}catch(e){}if(u)['in','rt','pm'].forEach(s=>{if(u[s])mut('PUT','acct/'+key+'/'+s,u[s])});mut('DELETE','acct/'+old)}mut('PATCH','payroll/'+id,{key});mut0('PUT','ok/'+acc.uid,{id,n:kk.n,r:kk.r||''});mut0('PUT','pwv/'+acc.uid,pw);{const o=(DATA.team||{})[id]||{};if(o.uid&&o.uid!==acc.uid){mut0('DELETE','ok/'+o.uid);mut0('DELETE','pwv/'+o.uid)}}mut('PATCH','team/'+id,{pw:1,al:acc.al,uid:acc.uid});publishAcct(id);lkSoon(1);$('#dpw').close();snd.ok();toast('✓ Пароль установлен. Сообщите повару имя «'+kk.n+'» и этот пароль');rPayAdm(true);rTeam()},
async pwdel(){if(!isAdmin())return need();const id=$('#dpw').dataset.id,old=(PAYROLL()[id]||{}).key;if(old){let u=null;try{u=await jget('acct/'+old)}catch(e){toast('Нет связи — кабинет не отключён');return}u=u||{};
Object.entries(u.in||{}).forEach(([d,v])=>{if(v&&Number(v.h)>=0&&!(((PAYROLL()[id]||{}).hours||{})[d]!==undefined))mut('PATCH',`payroll/${id}/hours`,{[d]:Number(v.h)})});
Object.entries(u.rt||{}).forEach(([r,v])=>{if(v&&DRE.test(v.f||''))mut('PUT',`payroll/${id}/rates/${r}`,{f:v.f,r:Number(v.r)||0,t:v.t||0})});
Object.entries(u.pm||{}).forEach(([r,v])=>{if(v&&Number(v.a)>0)mut('PUT',`payroll/${id}/pay/${r}`,{d:v.d,a:Number(v.a),t:v.t||'oth',m:v.m||String(v.d).slice(0,7),n:(v.n||'')+' (записал повар)'})});
mut('DELETE','acct/'+old)}mut('PATCH','payroll/'+id,{key:null});{const o=(DATA.team||{})[id]||{};if(o.uid){mut0('DELETE','ok/'+o.uid);mut0('DELETE','pwv/'+o.uid)}}mut('PATCH','team/'+id,{pw:null,al:null,uid:null});lkSoon(1);$('#dpw').close();snd.warn();toast('Доступ и кабинет повара отключены. Всё, что он записал, сохранено у вас');rTeam();if(DATA.acctU)delete DATA.acctU[id];rPayAdm(true)},
phadd(){if(!isAdmin()||!pc)return need();const d=$('#phd').value,h=Number(String($('#phh').value).replace(',','.'));if(!d||!(h>0)){snd.warn();toast('Укажите дату и часы');return}mut('PATCH','payroll/'+pc+'/hours',{[d]:h});publishAcct(pc);$('#phh').value='';snd.ok();rPayAdm(true)},
payadd(){if(!isAdmin()||!pc)return need();const d=$('#pyd').value,a=Number(String($('#pya').value).replace(',','.')),t=$('#pyt').value,n=$('#pyn').value.trim();if(!d||!(a>0)){snd.warn();toast('Укажите дату и сумму');return}
const m=t==='sal'?prevM(d.slice(0,7)):d.slice(0,7);mut('PUT',`payroll/${pc}/pay/${uid()}`,{d,a:Math.round(a*100)/100,t,m,n});publishAcct(pc);$('#pya').value=$('#pyn').value='';snd.ok();toast('✓ Выплата записана');rPayAdm(true)},
fineadd(){if(!isAdmin()||!pc)return need();const d=($('#fnd')||{}).value,raw=String(($('#fna')||{}).value||'').trim().replace(',','.'),a=Number(raw),n=String(($('#fnn')||{}).value||'').trim().replace(/\s+/g,' ').slice(0,60);if(!DRE.test(d||'')||raw===''||!(a>0)||a>10000000){snd.warn();toast('Укажите дату и сумму штрафа');return}const fid=uid(),rec={d,a:Math.round(a*100)/100,n,t:Date.now()},pk=pc,msg='✓ Штраф записан: −'+mny(a,CUR());mut('PUT',`payroll/${pk}/fines/${fid}`,rec);publishAcct(pk);snd.warn();toast(msg);rPayAdm(true);
fnNotify(pk,fid,rec).then(r=>{if(r.deny)toast(msg+' · ⚠ повар не уведомлён: опубликуйте новые правила Firebase');else if(r.box||r.push)toast(msg+' · повар уведомлён');else if(!r.uid)toast(msg+' · повар увидит его в кабинете');else toast(msg+' · ⚠ повар не уведомлён (нет связи) — он увидит штраф в кабинете')}).catch(()=>{})},
async finedel(id){if(!isAdmin()||!pc)return need();const v=((PAYROLL()[pc]||{}).fines||{})[id];if(!v||!await ask('Удалить штраф?',`<p>${esc(day(v.d))} · −${esc(mny(v.a,CUR()))}${v.n?' · '+esc(v.n):''}</p><p class="small">Сумма вернётся в начисления повара.</p>`,'Да, удалить','Нет'))return;mut('DELETE',`payroll/${pc}/fines/${id}`);publishAcct(pc);fnDrop(pc,id);snd.warn();rPayAdm(true)},
fnok(){const d=$('#dfn');if(d&&d.open)d.close();snd.tap()},
fncab(){const d=$('#dfn');if(d&&d.open)d.close();csec='fn';ACT.tab('cab')},
async paydel(id){if(!isAdmin()||!pc)return need();const v=snapFor(pc,true).pay[id];if(!v||!await ask('Удалить выплату?',`<p>${esc(day(v.d))} · ${esc(mny(v.a,CUR()))}${v.u==='c'?' (записал повар)':''}</p>`,'Да, удалить','Нет'))return;if(id.slice(0,2)==='c_')delUser(pc,'pm',id.slice(2));else{mut('DELETE',`payroll/${pc}/pay/${id}`);publishAcct(pc)}snd.warn();rPayAdm(true)},
rateadd(){if(!isAdmin()||!pc)return need();const f=$('#rtd').value,e=(($('#rte')||{}).value)||'',raw=String($('#rtr').value||'').trim().replace(',','.'),r=Number(raw);if(!DRE.test(f||'')||raw===''||!(r>=0)||r>100000){snd.warn();toast('Укажите дату «с» и ставку');return}
if(e&&(!DRE.test(e)||e<f)){snd.warn();vib(60);toast('Дата «по» не может быть раньше даты «с»');return}
mut('PUT',`payroll/${pc}/rates/${uid()}`,{f,r:Math.round(r*100)/100,t:Date.now(),...(e?{e}:{})});publishAcct(pc);$('#rtr').value='';setDp($('#rte'),'');snd.ok();toast('✓ Ставка записана · '+rngText(f,e));rPayAdm(true)},
async ratedel(id){if(!isAdmin()||!pc)return need();const x=(snapFor(pc,true).rs||[]).find(v=>v.id===id);if(!x||!await ask('Удалить ставку?',`<p>с ${esc(day(x.f))} — ${esc(mny(x.r,CUR()))} / час${x.u==='c'?' (записал повар)':''}</p>`,'Да, удалить','Нет'))return;if(id.slice(0,2)==='c_')delUser(pc,'rt',id.slice(2));else{mut('DELETE',`payroll/${pc}/rates/${id}`);publishAcct(pc)}snd.warn();rPayAdm(true)},
lfil(id){lf=id;snd.tap();rPlan();rLibrary()},
tkinc(){const v=Math.round(((fq($('#tkq').value)||0)+1)*100)/100;$('#tkq').value=fmtQ(v);snd.tap()},
tkdec(){const v=Math.round(((fq($('#tkq').value)||1)-1)*100)/100;if(v>0)$('#tkq').value=fmtQ(v);snd.tap()},
tkset(v){$('#tkq').value=v;if(tk&&tk.mode!=='n')tkMode('n');snd.tap()},
tkguest(){if(!tk)return;$('#tkk').value='1';$('#tkgst').value=guestsFor(dm()[tk.id],pd)||'';$('#tkgu').value='порц';tkMode('g');snd.tap()},
clchk(i){if(!CL)return;CL.st[i]=CL.st[i]?0:1;CL.draw();CL.st[i]?snd.tap():snd.warn()},
clgo(){if(!CL)return;const S=CL;if(!SELK.some(([k])=>S.sel[k])){snd.warn();toast('Отметьте, что отправить');return}if(S.sel.close&&S.st.some(x=>!x)){snd.warn();toast('Отметьте все пункты закрытия');return}if(S.sel.close&&!(S.o.cook&&S.o.cook.id)){snd.warn();toast('Выберите повара — кто проверил кухню');return}const r=S.res,sel={...S.sel};CL=null;$('#dcl').onclose=null;$('#dcl').close();r(sel)},
sdt(k){if(!CL||!SELK.some(x=>x[0]===k))return;if(k!=='close'&&!CL.av[k].n)return;CL.tch[k]=1;CL.sel[k]=CL.sel[k]?0:1;LS.set('vip3-sel',{d:dAdd(0),s:CL.sel});CL.draw();CL.sel[k]?snd.tap():snd.warn()},
async sdcook(){if(!CL)return;const id=($('#sdck')||{}).value,k=team().find(x=>x.id===id),S=CL;if(!k)return;if(needPw(id)&&!await idAsk(id)){S.draw();return}if(CL!==S)return;L.draft.cook=k;L.me=k;saveL();S.o.cook=k;rCooks();rPCooks();S.draw()},
clno(){if(!CL)return;const r=CL.res;CL=null;$('#dcl').onclose=null;$('#dcl').close();r(false)},
tkmode(m){if(tk){tkMode(m);snd.tap()}},
tkhint(kind){if(!tk)return;const t=dm()[tk.id],lib=t&&libItems().find(x=>nt(x.t)===nt(t.t));if(!lib)return;if(kind==='g'){$('#tkk').value=fmtQ(lib.pg);$('#tkgu').value=lib.pu||'порц';tkMode('g')}else{const m=String(lib.q||'').match(/^\s*(\d+(?:[.,]\d+)?)\s*(.*)$/);if(m){$('#tkq').value=m[1];if(PU.indexOf(m[2].trim())>=0)$('#tku').value=m[2].trim()}tkMode('n')}snd.tap()},
tksave(){if(!tk)return;const id=tk.id;if(!dm()[id])return;const t=$('#tkn').value.trim().replace(/\s+/g,' ');if(!t){snd.warn();toast('Введите название');return}{const rs=$('#tksv').value.trim();if($('#tkb').checked&&rs&&!normTm(rs)){snd.warn();toast('Время подачи, например 19:30');return}}const g=$('#tkb').checked?'banq':'main',k=$('#tkc').value||'other',ks=tk.kt?'user':(dm()[id].ks||'auto'),bid=g==='banq'?bqPick():null;let patch;
if(tk.mode==='g'){const gs=Math.round(Number(String($('#tkgst').value).replace(',','.')))||0,k=fq($('#tkk').value);if(!k){snd.warn();toast('Сколько на одного гостя?');return}{const cg=g==='banq'?((bqFind(pd,bid)||{}).guests||0):guestsOf(pd);if(gs>0&&gs!==cg)mut('PUT',g==='banq'?`${bqP(pd,bid)}/guests`:`prepMeta/${pd}/guests`,gs)}patch={t,g,k:$('#tkc').value||'other',ks,q:null,pg:k,pu:$('#tkgu').value}}
else{const n=fq($('#tkq').value),u=$('#tku').value;LS.set('vip3-tk-unit',u);patch={t,g,k,ks,q:n?`${fmtQ(n)} ${u}`:'',pg:null,pu:null}}
{const sv=normTm($('#tksv').value);patch.sv=g==='banq'&&sv?sv:null;patch.bq=g==='banq'&&bid&&bid!=='0'?bid:null}patch.ur=$('#tkur')&&$('#tkur').checked?1:null;{const dd=Math.round(Number(String(($('#tkd')||{}).value||'').replace(',','.')))||0;patch.dur=dd>0&&dd<=600?dd:null;if(!patch.dur&&dm()[id].tm)tmDrop(pd,id)}{const o0=dm()[id];if(o0&&o0.src==='pre'&&(patch.pg||String(patch.q||'')!==String(o0.q||'')))patch.mq=1}mut('PATCH',`prep/${pd}/${id}`,patch);libTouch(patch);$('#dtk').close();snd.ok()},
pwtog(id){if(!isAdmin()||!id)return;if(PWS.has(id))PWS.delete(id);else PWS.add(id);snd.tap();try{rTeam()}catch(e){}const dp=$('#dpw');if(dp&&dp.open)pwShow('#pwcur',id);const dob=$('#dobe');if(dob&&dob.open)pwShow('#obepc',id)},
async hrrem(id){if(!isAdmin())return need();if(hrChief(id))return;const k=team().find(x=>x.id===id),m=hrMissAdm(id);if(!k||!m.length)return;if(!await ask('Напомнить про часы?','<p>'+esc(k.n)+' не внёс(ла) часы за: '+m.map(d=>esc(day(d))).join(', ')+'.</p>','Отправить напоминание','Нет'))return;if(await ntDo(ntSend('c:'+id,'⏱ Внесите часы смены','Откройте приложение — оно спросит, сколько часов вы отработали ('+m.map(d=>day(d)).join(', ')+')','hr'))){snd.ok();toast('✓ Напоминание отправлено: '+k.n)}},
cgt(id){if(!id)return;const m=ccGet();if(m[id])delete m[id];else m[id]=1;LS.set('vip3-cc',m);snd.tap();rList()},
cgall(id){const m={};if(id==='1')cats().forEach(c=>{m[c.id]=1});LS.set('vip3-cc',m);snd.tap();rList()},
purg(id){const t=((DATA.prep||{})[pd]||{})[id];if(!t||!t.ur)return;mut('PATCH',`prep/${pd}/${id}`,{ur:null});snd.tap()},
async tkdel(){const id=tk&&tk.id;if(!id)return;await ACT.pdel(id);if(!dm()[id])$('#dtk').close()},
gstedit(){$('#gsn').value=guestsOf(pd)||'';snd.tap();$('#dgs').showModal();setTimeout(()=>$('#gsn').focus(),60)},
gstsave(){const n=Math.round(Number(String($('#gsn').value).replace(',','.')))||0;if(n>0)mut('PUT',`prepMeta/${pd}/guests`,n);else mut('DELETE',`prepMeta/${pd}/guests`);$('#dgs').close();snd.ok();rPrep()},
wodone(id){const e=((DATA.writeoffs||{})[wd]||{})[id];if(!e)return;mut('PATCH',`writeoffs/${wd}/${id}`,e.done?{done:null,doneAt:null}:{done:true,doneAt:Date.now()});snd.ok()},
qgrp(id){qg=id;snd.tap();rPlan()},
qnewg(){snd.tap();$('#qgn').value='';$('#dq').showModal();$('#qgn').focus()},
qaddg(){const n=$('#qgn').value.trim();if(!n){snd.warn();toast('Введите название группы');return}if(pgroups().some(g=>nt(g.n)===nt(n))){snd.warn();toast('Такая группа уже есть');return}const k='q'+uid();mut('PUT','plan/groups/'+k,{n});qg=k;$('#dq').close();snd.ok();rPlan()},
async qdelg(){const g=pgroups().find(x=>x.id===qg);if(!g||g.id==='main'||g.id==='banq')return;const its=planItems().filter(i=>(i.g||'main')===g.id);if(!await ask('Удалить группу?',`<p>«${esc(g.n)}»${its.length?` и заготовок в ней: ${its.length}`:''} будут удалены.</p>`,'Да, удалить','Нет'))return;its.forEach(i=>mut('DELETE','plan/items/'+i.id));mut('DELETE','plan/groups/'+g.id);qg='main';snd.warn();rPlan()},
qadd(){const t=$('#qt').value.trim().replace(/\s+/g,' '),qn=$('#qq').value.trim(),qu=($('#qu')||{}).value||'',q=qn&&qu&&/^\d+(?:[.,]\d+)?$/.test(qn)?qn+' '+qu:qn;if(!t){snd.warn();toast('Напишите, что приготовить');$('#qt').focus();return}
const g=psec==='banq'?'banq':'main',cu=g==='banq'?bqCur():null,bid=g==='banq'?(cu&&!cu.all?cu.id:''):null;if(g==='banq'&&!bid){snd.warn();toast('Сначала выберите банкет');return}if(Object.values(dm()).some(x=>nt(x.t)===nt(t)&&((x.g==='banq')===(g==='banq'))&&(g!=='banq'||bqOf(x)===bid))){snd.warn();toast(g==='banq'?'Эта заготовка уже есть в этом банкете':'Эта заготовка уже есть на этот день');return}
const old=libFind(t,g),cl=classify(t),ctx=curK();let k,ks;
if(old&&old.ks==='user'&&old.k&&old.k!=='other'){k=old.k;ks='user'}else if(cl.k!=='other'){k=cl.k;ks='auto'}else if(ctx!=='other'){k=ctx;ks='ctx'}else{k='other';ks='?'}
const dur=Math.round(Number(String(($('#qd')||{}).value||'').replace(',','.')))||0;mut('PUT',`prep/${pd}/${uid()}`,{t,q,g,k,ks,...(dur>0&&dur<=600?{dur}:{}),...(bid&&bid!=='0'?{bq:bid}:{}),c:Date.now()});mut('PUT','prepLibrary/'+(old?old.id:libId(t,g)),{t,q,g,k,ks,by:old&&old.by?old.by:null,usedAt:Date.now()});$('#qt').value=$('#qq').value='';if($('#qd'))$('#qd').value='';snd.add();toast(ks==='?'?'✓ Добавлено · выберите категорию (❓)':'✓ Добавлено · '+pcIcon(k)+' '+(catById(k)||[0,0,''])[2]);$('#qt').focus()},
dpopen(id){const el=$('#'+id);if(el)openDp(el)},
dpmon(n){if(!dpk)return;let m=dpk.m+(+n),y=dpk.y;while(m<1){m+=12;y--}while(m>12){m-=12;y++}dpk.y=y;dpk.m=m;snd.tap();rDpk()},
dppick(v){if(!dpk||!RXD.test(String(v)))return;const el=dpk.el;dpk=null;$('#dpk').close();setDp(el,v);el.dispatchEvent(new Event('change',{bubbles:true}));snd.tap()},
dpq(n){ACT.dppick(dAdd(+n))},
dsset(id){if(!isAdmin())return need();const v=+id;if(!(Number.isInteger(v)&&v>=0&&v<=8))return;snd.ok();mut('PUT','plan/cfg/ds',v);toast(v===0?'🌅 Новый день начинается в полночь':'🌅 Новый день начинается в '+String(v).padStart(2,'0')+':00')},
psec(id){if(isObs()&&OBS.nw&&!obsCan(id==='banq'?'bq':'prep'))return;psec=id==='banq'?'banq':'main';LS.set('vip3-psec',psec);lf='all';snd.tap();rPrep();rPlan();rLibrary()},
bqtcopy(){const pool=bqPool(),sel=bqSel(pool),M=bqMerge(sel);if(!M.length){snd.warn();toast('Выберите банкеты с заготовками');return}const gs=bqGuests(sel),L2=['🎉 Итого блюд по банкетам',...sel.map(x=>`• ${bqName(x.b,x.l)} — ${day(x.d)}${x.b.time?', '+x.b.time:''}${x.b.guests?' · 👥 '+x.b.guests:''}`),'',...(gs?[`👥 Гостей всего: ${gs}`,'']:[])];M.forEach(e=>L2.push(`• ${e.name} — ${bqTotQ(e)||'кол-во не указано'}${e.by.length>1?` (${e.by.join(', ')})`:''}`));L2.push('',`Всего: ${M.length} ${rupl(M.length,['блюдо','блюда','блюд'])}`);clip(L2.join('\n')).then(ok=>{if(ok){snd.ok();toast('📋 Итог блюд скопирован')}else{snd.warn();toast('Не удалось скопировать')}})},
bqtpick(id){const k=String(id||'');if(!bqPool().some(x=>bqKey(x)===k))return;if(bsxx.has(k))bsxx.delete(k);else bsxx.add(k);bqSaveSel();snd.tap();vib(10);bqSelRefresh()},
bqtall(){bsxx=new Set();bqSaveSel();snd.tap();bqSelRefresh()},
bqumore(){bqUpMore=!bqUpMore;snd.tap();rBqUp()},
bqtread(){if(!bqSel(bqPool()).length){snd.warn();toast('Отметьте хотя бы один банкет');return}rBqDlg();snd.tap();$('#dbt').showModal()},
bqtnone(){bsxx=new Set(bqPool().map(bqKey));bqSaveSel();snd.tap();bqSelRefresh()},
bqsel(id){bqSelect(id);bqt='';LS.set('vip3-bqt','');snd.tap();rPrep();rPlan();rLibrary();requestAnimationFrame(()=>{try{const e=document.querySelector('#bqbar .on');e&&e.scrollIntoView({inline:'center',block:'nearest'})}catch{}})},
bqnew(){const id='b'+uid();mut('PUT',`prepMeta/${pd}/b/${id}`,{o:Date.now()});bqSelect(id);bqt='info';LS.set('vip3-bqt','info');snd.add();rPrep();setTimeout(()=>{try{$('#bqt').focus()}catch{}},60)},
async bqdel(id){id=id&&id!=='undefined'?String(id):'';if(isObs()){need();return false}const c=id?bqFind(pd,id):bqCur();if(!c||c.all)return false;
const bl=bqList(pd),its=Object.entries(dm()).filter(([,t])=>t&&t.g==='banq'&&bqOf(t)===c.id),tk=bqTk(pd,c.id),
busy=its.filter(([,t])=>isPrepd(t)||isSv(t)).length+tk.filter(x=>x.t.done||x.t.by||x.t.dq>0).length;
if(!await ask('Удалить банкет полностью?',`<p style="margin:0 0 6px"><b>${esc(bqName(c,bl))}</b> · ${esc(day(pd))}</p><p style="margin:0;color:var(--mu)">${its.length?'Будут удалены и заготовки банкета: '+its.length+'.':'Заготовок в нём нет.'}</p>${tk.length?'<p style="margin:6px 0 0;color:var(--mu)">Вместе с ними — заготовки по ТТК: '+tk.length+'.</p>':''}${busy?`<p style="color:var(--rd);margin:8px 0 0">Из них уже с отметками (готово, подано, порции): ${busy}.</p>`:''}${c.src==='pre'?'<p style="margin:8px 0 0;color:var(--mu)">Это предзаказ с сайта предзаказов: если его там изменить, банкет может появиться снова.</p>':''}`,'Да, удалить всё','Нет'))return false;
const cur=bqFind(pd,c.id);if(!cur&&c.id!=='0')return false;
MBATCH=1;try{
its.forEach(([k])=>mut('DELETE',`prep/${pd}/${k}`));
tk.forEach(x=>mut('DELETE',`prep/${x.d}/${x.k}`));
{const tg=((((DATA.prepMeta||{})[pd])||{}).tg)||{},ids=new Set([...its.map(([k])=>k),...tk.map(x=>String(x.t.tks))]);ids.forEach(k=>{const h=fnv36(pd+'|'+c.id+'|'+k);if(tg[h]!==undefined)mut('DELETE',`prepMeta/${pd}/tg/${h}`)})}
if(c.id==='0')['title','time','place','note','guests'].forEach(k=>mut('DELETE',`prepMeta/${pd}/${k}`));else mut('DELETE',`prepMeta/${pd}/b/${c.id}`);
}finally{MBATCH=0}saveL();setSt();flush();
bqSelect('');bqt='';LS.set('vip3-bqt','');snd.warn();toast('Банкет удалён'+(tk.length?' · и заготовки по ТТК':''));rPrep();try{rBq();rPlan();rBqAlert()}catch(e){}return true},
async bkdel(){if(!BKF||BKF.mode!=='edit')return;const bid=BKF.bid;if(await ACT.bqdel(bid)){BKF=null;try{$('#dbk').close()}catch(e){}}},
bqtab(id){bqt=id==='prep'?'prep':'info';LS.set('vip3-bqt',bqt);snd.tap();rBq()},
async bqsave(){const c0=bqCur();if(!c0||c0.all)return;if(!bqWrite()){snd.warn();toast('Время начала: например 18:00');try{$('#bqs').focus()}catch{}return}
const g=bqGuess($('#bqt').value),ak=c0.id+'|'+pd+'|'+g;
if(g&&g!==pd&&!bqAsked.has(ak)){bqAsked.add(ak);if(await ask('Перенести банкет на '+day(g)+'?',`<p>В названии указана дата <b>${esc(day(g))}</b>, а банкет сейчас записан на <b>${esc(day(pd))}</b>.</p>`,'Да, перенести','Нет, оставить здесь')){ACT.bqmove(g);bqt='prep';LS.set('vip3-bqt',bqt);rBq();return}}
bqt='prep';LS.set('vip3-bqt',bqt);snd.ok();toast('✓ Банкет сохранён · теперь заготовки');rBq();try{$('#bqtabs').scrollIntoView({block:'start'})}catch{}},
bqmove(date){const c=bqCur();date=String(date||'');if(!c||c.all||!RXD.test(date)||date===pd)return;const nid=bqMove(c.id,pd,date);if(!nid)return;pd=date;savePd();bqSelect(nid);streams();snd.ok();toast('📅 Банкет перенесён на '+day(pd));rPrep();rPlan();rBqAlert()},
svopen(id){const t=dm()[id];if(!t)return;svd={id};$('#svn').textContent=t.t;$('#svt').value=okTm(t.sv)?t.sv:'';$('#svq').innerHTML=svChips((bqFind(pd,bqOf(t))||{}).time);snd.tap();$('#dsv').showModal()},
svset(v){if(okTm(v)){$('#svt').value=v;snd.tap()}},
svsave(){if(!svd)return;const id=svd.id;if(!dm()[id]){$('#dsv').close();return}const raw=$('#svt').value.trim(),v=normTm(raw);if(raw&&!v){snd.warn();toast('Введите время, например 19:30');return}mut('PATCH',`prep/${pd}/${id}`,{sv:v||null});$('#dsv').close();snd.ok();if(v)toast('🕐 Подача в '+v)},
svclr(){if(!svd)return;const id=svd.id;if(dm()[id])mut('PATCH',`prep/${pd}/${id}`,{sv:null});$('#dsv').close();snd.tap()},
qone(){const t=$('#qt').value.trim().replace(/\s+/g,' '),q=$('#qq').value.trim();if(!t){snd.warn();toast('Напишите название заготовки');$('#qt').focus();return}mut('PUT',`prep/${pd}/${uid()}`,{t,q,g:qg,...bqTag(qg),c:Date.now()});$('#qt').value=$('#qq').value='';if($('#qd'))$('#qd').value='';snd.add();toast('✓ Добавлено в подготовку на этот день')},
async qtog(id){const i=planItems().find(x=>x.id===id);if(!i)return;const t=dm()[id];
if(t){if(isPrepd(t)&&!await ask('Заготовка уже выполнена',`<p>${esc(t.t)} ${t.sd?'уже подана':'отмечена поваром'}. Убрать из дня?</p>`,'Да, убрать','Нет'))return;pxMark(id,t);mut('DELETE',`prep/${pd}/${id}`);snd.tap();return}
mut('PUT',`prep/${pd}/${id}`,{t:i.t,q:i.q||'',g:i.g||'main',...bqTag(i.g),lid:id,c:Date.now()});snd.add()},
qall(){const m=dm();let n=0;planItems().filter(i=>(i.g||'main')===qg&&!m[i.id]).forEach((i,k)=>{mut('PUT',`prep/${pd}/${i.id}`,{t:i.t,q:i.q||'',g:i.g||'main',...bqTag(i.g),lid:i.id,c:Date.now()+k});n++});if(n){snd.ok();toast('✓ Добавлено в день: '+n)}},
qnone(){const m=dm();let n=0;planItems().filter(i=>(i.g||'main')===qg&&m[i.id]&&!m[i.id].done).forEach(i=>{mut('DELETE',`prep/${pd}/${i.id}`);n++});if(n){snd.tap();toast('Убрано из дня: '+n+' (выполненные остаются)')}},
async qdel(id){const i=planItems().find(x=>x.id===id);if(!i||!await ask('Удалить из списка?',`<p>${esc(i.t)}</p><p style="color:var(--mu)">Из уже созданных дней она не удаляется.</p>`,'Да, удалить','Нет'))return;mut('DELETE','plan/items/'+id);snd.warn()},
libnew(){libraryDialog(null)},
libedit(id){const i=libItems().find(x=>x.id===id);if(i)libraryDialog(i)},
libsave(){const raw=$('#llt').value.trim().replace(/\s+/g,' '),q=$('#llq').value.trim().replace(/\s+/g,' '),g=$('#llg').value||'main',oldId=$('#dl').dataset.id||'';if(!raw){snd.warn();toast('Введите название заготовки');$('#llt').focus();return}const duplicate=libItems().find(i=>i.id!==oldId&&nt(i.t)===nt(raw));if(duplicate){snd.warn();toast('Такая заготовка уже есть в истории');return}const old=oldId?libItems().find(i=>i.id===oldId):null,id=oldId||libId(raw,g);const sel=($('#llc')||{}).value||'';let kk,kks;if(sel){kk=sel;kks=old&&old.k===sel&&old.ks?old.ks:'user'}else{const cl=classify(raw);kk=cl.k;kks=cl.ks}mut('PUT','prepLibrary/'+id,{t:raw,q,g,k:kk,ks:kks,...(old&&old.pg?{pg:old.pg,pu:old.pu}:{}),by:old&&old.by?old.by:null,usedAt:old&&old.usedAt||Date.now()});$('#dl').close();snd.ok();toast(old?'Изменения сохранены':'Заготовка добавлена в историю');rLibrary()},
async libdelete(id){const i=libItems().find(x=>x.id===id);if(!i||!await ask('Удалить заготовку из истории?',`<p>${esc(i.t)}</p><p style="color:var(--mu)">Записи в днях подготовки останутся без изменений.</p>`,'Да, удалить','Нет'))return;mut('DELETE','prepLibrary/'+id);snd.warn();toast('Удалено из истории')},
libadd(id){const i=libItems().find(x=>x.id===id);if(i)addFromLib(i,id)}
};
const rAll=()=>{rCooks();rPCooks();rCats();rList();rBar();rShifts();rBqAlert();rPrep();rPlan();rLibrary();rSched();if(tab==='writeoff')rWriteoff();if(tab==='recv')rRecv()};
on('#dh','close',streams);
// 9.9.22: ✕ закрытия — вверху каждого окна (липкий: виден и при прокрутке, не внизу страницы)
// окно открывается как раньше: фокус — на первом поле/кнопке, а не на ✕ (иначе пропадает автофокус и виден контур)
{const P=window.HTMLDialogElement&&HTMLDialogElement.prototype,sm=P&&P.showModal;if(sm&&!sm.__dx){const w=function(){const r=sm.apply(this,arguments);try{const a=document.activeElement;if(a&&a.classList&&a.classList.contains('dx')&&this.contains(a)){const n=[...this.querySelectorAll('input:not([type=hidden]),select,textarea,button')].find(e=>!e.classList.contains('dx')&&!e.disabled&&e.offsetParent!==null);if(n)n.focus({preventScroll:true});else a.blur()}}catch(e){}return r};w.__dx=1;P.showModal=w}}
{const NOX=new Set(['dc','dwho']);document.querySelectorAll('dialog').forEach(d=>{if(NOX.has(d.id)||d.classList.contains('bkd')||d.classList.contains('whog')||d.querySelector('.dx'))return;const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.className='dx';b.dataset.a='dxc';b.dataset.id=d.id;b.setAttribute('aria-label','Закрыть');b.textContent='✕';d.insertBefore(b,d.firstChild)})}
document.addEventListener('click',e=>{const dpb=e.target.closest&&e.target.closest('[data-dp]');if(dpb&&!dpb.disabled)return openDp(dpb);const b=e.target.closest('[data-a]');if(b&&ACT[b.dataset.a]){if(e.target.closest('summary'))e.preventDefault();if(isObs()&&obsBlocked(b.dataset.a))return;ACT[b.dataset.a](b.dataset.id)}else if(e.target.tagName==='DIALOG'&&!/^(dc|dbk|dhr)/.test(e.target.id))e.target.close()});
document.addEventListener('input',e=>{const rv=e.target.dataset.rcv;if(rv&&rcDraft)rcDraft[rv]=e.target.value;if(rcDraft&&(rv==='qty'||e.target.hasAttribute('data-rcunit')))rcFxUpd();const key=e.target.dataset.wovalue;if(key&&woDraft)woDraft[key]=e.target.value;if(e.target.id==='tkgst'||e.target.id==='tkk')tkRes();if(e.target.id==='dxn'){if(xeD)xeD.c='';rcXSug()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
if(t.id==='shdp'){ACT.shd(t.value);return}
if(d.rcunit!==undefined){if(rcDraft){const o=rcDraft.pu||rcDraft.unit,n=t.value,q=$('#rcQty'),v=rcNum(q?q.value:rcDraft.qty),c=cvt(v,o,n);rcDraft.unit=n;rcDraft.pu=n;if(!Number.isNaN(c)){if(q&&v>0){q.value=fmtQ(r3(c));rcDraft.qty=q.value}rcDraft.tape=(rcDraft.tape||[]).map(x=>r3(cvt(x,o,n)));if(rcDraft.tape.some(x=>Number.isNaN(x)))rcDraft.tape=[];}else rcDraft.tape=[];rcTapeUpd()}return}
if(d.rccourier!==undefined){const o=rcCur();if(o){const v=t.value.trim().slice(0,40);mut('PATCH','receipts/'+o.id,{oid:o.id,date:o.date,updated:Date.now(),courier:v||null,...(rcRec(o.id).created?{}:{created:Date.now()})})}return}
if(d.ch){cabEdit(t,d);return}
if(d.ce||d.cn){catEdit(t,d);return}
if(d.pset||d.ph){payChange(t,d);return}
if(t.id==='tkc'){if(tk)tk.kt=1;return}
if(t.id==='tkgu'){tkRes();return}
if(d.wounit){const units=LS.get('vip3-wo-units',{});units[d.wounit]=t.value;LS.set('vip3-wo-units',units);if(woDraft)woDraft.unit=t.value}
else if(d.woreason){if(woDraft)woDraft.reason=t.value;LS.set('vip3-wo-reason',t.value)}
else if(d.woby){if(woDraft)woDraft.byId=t.value}
else if(d.wovalue){if(woDraft)woDraft[d.wovalue]=t.value}
else if(d.q){const i=L.draft.items[d.q],v=fq(t.value);if(!i)return;if(v){i.qty=v;snd.tap()}else{delete L.draft.items[d.q];snd.warn()}saveL();rep(d.q)}
else if(d.un){const i=L.draft.items[d.un];if(i){i.u=t.value;L.lu[d.un]=t.value;saveL();snd.tap();rep(d.un)}}
else if(d.hr){if(!isAdmin())return;const nv=normTm(t.value);if(!nv){snd.warn();toast('Время, например 12:00');rHrs();return}t.value=nv;const o=$('#'+d.hr+'o').value,c=$('#'+d.hr+'c').value;if(okTm(o)&&okTm(c)){mut('PUT','plan/cfg/'+d.hr,o+'-'+c);snd.tap();rShifts()}}
else if(d.sft){if(!isAdmin())return;const nv=normTm(t.value);if(nv){t.value=nv;t.classList.remove('tmempty');setShift(d.sft,nv);snd.tap()}else if(t.value){snd.warn();toast('Время начала, например 14:00');t.value=shiftsFor(shDate()).map[d.sft]||''}else{t.classList.add('tmempty');setShift(d.sft,'');snd.tap()}}
else if(d.by){const k=team().find(x=>x.id===t.value);mut('PATCH',`prep/${pd}/${d.by}`,{by:k?{id:k.id,n:k.n}:null});snd.add()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.dataset&&e.target.dataset.rcv!==undefined){e.preventDefault();ACT.rcsave()}else if(e.key==='Enter'&&e.target.id==='rcq'){e.preventDefault();e.target.blur()}else if(e.key==='Enter'&&e.target.id==='rcAdd'){e.preventDefault();ACT.rctadd()}});
document.addEventListener('focusout',()=>{if(!rcPend)return;setTimeout(()=>{if(rcPend&&!rcTyping())rcRender()},80)});
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.matches&&t.matches('details.pdn')){if(t.id==='pdns')pdnOpenS=t.open;else pdnOpen=t.open}if(t&&t.matches&&t.matches('details.rc-co'))rcCoOpen=t.open?1:0;if(t&&t.matches&&t.matches('details.rc-miss')){const k=t.dataset.oid;if(t.open)rcMissOpen.add(k);else rcMissOpen.delete(k)}},true);
let rf;on('#q','input',e=>{qs=e.target.value;cancelAnimationFrame(rf);rf=requestAnimationFrame(rList)});
let rcrf;on('#rcq','input',e=>{rcSearch=e.target.value;cancelAnimationFrame(rcrf);rcrf=requestAnimationFrame(()=>{const o=rcCur();if(o)$('#rcmain').innerHTML=rcListRows(o,rcLines(o))})});on('#rcq','focus',e=>{const t=e.target;setTimeout(()=>{try{t.select()}catch{}},0)});
let wrf;on('#woq','input',e=>{wq=e.target.value;cancelAnimationFrame(wrf);wrf=requestAnimationFrame(rWoProducts)});
on('#woDate','change',e=>{if(/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)){wd=e.target.value;streams();rWriteoff()}});
on('#date','change',e=>{L.draft.date=e.target.value||dAdd(1);L.draft.man=L.draft.date!==dAdd(1);saveL();sumDn()});
on('#note','input',e=>{L.draft.note=e.target.value;saveL();sumDn();fitNote()});on('#dnbox','toggle',fitNote);
on('#hq','input',rHist);
on('#bqdt','change',e=>{if(RXD.test(e.target.value||''))ACT.bqmove(e.target.value)});
on('#bqinfo','change',e=>{if(e.target&&e.target.id==='bqdt')return;if(bqWrite())snd.tap();else{snd.warn();toast('Время начала: например 18:00')}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='dshh')shPrev();if(t&&t.dataset&&t.dataset.tm!==undefined){const f=tmTyping(t.value);if(f!==t.value)t.value=f;if(t.classList)t.classList.remove('bad')}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.tm!==undefined){const n=normTm(t.value);if(n&&n!==t.value)t.value=n}});
on('#bqinfo','keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur()}});
on('#tkb','change',e=>{$('#tksvb').hidden=!e.target.checked;$('#tkbqb').hidden=!(e.target.checked&&bqList(pd).length>1)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='cabpw')ACT.cablogin()});document.addEventListener('pointerdown',()=>{if(ses)cabTouch()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(hideT);if(ses)hideT=setTimeout(()=>cabLogout(true),30000)}else clearTimeout(hideT)});
on('#pwv','keydown',e=>{if(e.key==='Enter')ACT.pwsave()});
setInterval(()=>{if(document.hidden)return;if(tab==='cab'&&ses&&!busyEdit())refreshAcct();if(tab==='cab'&&isAdmin())loadIn()},8000);on('#libq','input',rLibrary);on('#dbtb','toggle',e=>{if(e.target.classList&&e.target.classList.contains('bqt-fold'))bqFold=e.target.open},true);
const setPd=e=>{if(e.target.value){pd=e.target.value;savePd();streams();rPrep();rPlan()}};on('#pdate','change',setPd);
on('#qt','keydown',e=>{if(e.key==='Enter')ACT.qadd()});
on('#qq','keydown',e=>{if(e.key==='Enter')ACT.qadd()});
on('#qd','keydown',e=>{if(e.key==='Enter')ACT.qadd()});
on('#qgn','keydown',e=>{if(e.key==='Enter')ACT.qaddg()});
on('#daf','submit',e=>{e.preventDefault();ACT.login()});
setInterval(()=>{try{if(document.hidden)return;if(isAdmin()){const mp=(DATA.meta||{}).proposals||0;if(mp!==AP.mp){AP.mp=mp;apLoad(true)}else apLoad()}else if(isObs())obsTick();else if(ROLE==='cook')fnTick()}catch(e){errAdd(e&&e.message,'ap')}},4000);
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();$('#q').focus()}});
addEventListener('online',()=>{retryAt=0;failures=0;ST.wk=Date.now();for(const k in RF)delete RF[k];if(!DBV)detect(true);streams();flush();refreshRoster();carryAll(true)});
// ---------- смена кухонного дня: точный таймер + проверка при любом «пробуждении» приложения ----------
const applyDs=()=>{const v=Number((((DATA.plan||{}).cfg)||{}).ds);if(Number.isInteger(v)&&v>=0&&v<=8&&v!==BDAY_H){BDAY_H=v;LS.set('vip3-ds',v);armDay();dayCheck();rShifts()}rDs()};
const rDs=()=>{document.querySelectorAll('#dsl button').forEach(b=>{const on=+b.dataset.id===BDAY_H;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});document.querySelectorAll('#bqlc button').forEach(b=>{const on=+b.dataset.id===bqLook();b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});{const e=$('#adsD');if(e)e.textContent=d2(BDAY_H)+':00';const f=$('#adsB');if(f)f.textContent='за '+bqLook()+' '+(bqLook()===1?'день':'дня')}rHrs()};
const rHrs=()=>{const c=hrsCfg();[['hw',c.hw],['hf',c.hf]].forEach(([k,v])=>{const o=$('#'+k+'o'),e=$('#'+k+'c'),p=v.split('-');if(o&&document.activeElement!==o)o.value=p[0];if(e&&document.activeElement!==e)e.value=p[1]})};
let curDay=dAdd(0),dayT=0;
const nextBoundary=()=>{const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate(),BDAY_H,0,0,0);if(t.getTime()<=n.getTime())t.setDate(t.getDate()+1);return t.getTime()};
const armDay=()=>{clearTimeout(dayT);dayT=setTimeout(()=>{dayCheck();armDay()},Math.min(Math.max(nextBoundary()-Date.now()+300,1000),2e9))};
function fixDraftDate(quiet){const d=L.draft;if(!d)return;const t1=dAdd(1),t0=dAdd(0);let ch=0;
if(!RXD.test(d.date||'')){d.date=t1;d.man=false;ch=1}
else if(d.man===true){if(d.date<t0){d.date=t1;d.man=false;ch=1}}
else if(d.man===false){if(d.date!==t1){d.date=t1;ch=1}}
else if(d.date<t1){d.date=t1;d.man=false;ch=1}
if(ch){saveL();setDp($('#date'),d.date);sumDn();if(!quiet&&d.items&&Object.keys(d.items).length)toast('📅 Дата поставки обновлена: '+day(d.date))}}
function dayTurn(o,n){if(pd===o){pd=n;savePd()}if(wd===o)wd=n;if(sm===o.slice(0,7)&&n.slice(0,7)!==sm)sm=n.slice(0,7);if(mm===o.slice(0,7)&&n.slice(0,7)!==mm)mm=n.slice(0,7);
fixDraftDate();rAll();streams();refreshRoster();carryAll(true);toast('🌅 Новый день: '+day(n))}
function dayCheck(){try{shCheck()}catch(e){}const n=dAdd(0);if(n===curDay)return false;const o=curDay;curDay=n;dayTurn(o,n);return true}
let hidAt=0;const wake=()=>{ST.wk=Date.now();for(const k in RF)delete RF[k];dayCheck();armDay();fixDraftDate(true);if(hidAt&&Date.now()-hidAt>15000){hidAt=0;restartStreams()}else{streams();setTimeout(sseCheck,400)}flush();refreshRoster();carryAll()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();return}if(!document.hidden){wake();try{navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})}catch{}}});
// 9.9.26: iPhone приближает страницу, если у поля шрифт меньше 16px: поле, получившее фокус с меньшим шрифтом, сразу получает 16px
document.addEventListener('focusin',e=>{const t=e.target;if(!t||!/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)||/^(checkbox|radio|range|file|button|submit|reset|color|image)$/.test(t.type))return;try{if(parseFloat(getComputedStyle(t).fontSize)<16)t.style.fontSize='16px'}catch{}},true);
addEventListener('pageshow',e=>{if(e.persisted)wake()});addEventListener('focus',()=>{if(!dayCheck())carryAll()});document.addEventListener('resume',wake);
setInterval(dayCheck,15000);armDay();setInterval(()=>{if(tab==='order')refreshRoster()},60000);addEventListener('offline',()=>setSt());
setInterval(()=>{if(!DEMO&&!document.hidden&&Date.now()-lastDet>60000&&(!DB||!DBV||Date.now()-(ST.okAt||0)>45000))detect(true).then(ok=>{if(ok){streams();refreshRoster()}setSt()});if(isAdmin()&&L.hold&&L.hold.length&&!L.out.length){L.out.push(...L.hold.splice(0));saveL()}else if(!isAdmin()&&L.hold&&L.hold.length&&!L.out.length){const nw=Date.now(),rt=L.hold.filter(o=>/^prep(Meta)?\//.test(o.p)&&o.at&&nw-o.at<6e5);if(rt.length){L.hold=L.hold.filter(o=>rt.indexOf(o)<0);L.out.push(...rt);saveL()}}flush();if(!document.hidden&&Object.keys(ES).some(k=>ST.open[k]&&Date.now()-(ST.seen[k]||0)>90000))restartStreams()},30000);
setInterval(()=>{if(document.hidden)return;tickN++;const sse=ST.open.meta&&!metaBroken,hasMeta=Object.keys(DATA.meta||{}).length>0;if(sse&&hasMeta&&tickN%12){if(tickN%3===0)sseCheck();return}pollMeta(sse?tickN%12===0:(metaBroken||!hasMeta||tickN%8===0),true)},2500);
// ---- 9.7.2: все объявления ниже стоят ДО первой отрисовки (rAll), иначе const ещё «не создан» (TDZ) ----
let SNDK=0,PWSC=0,EPT=0,PREW=LS.get('vip3-pw',''),PRK=0;const PRA={};
// ---------- 9.9.6: уведомления (Web Push) · таймеры заготовок · режим невидимки · праздник ----------
// Все const ниже стоят до первой отрисовки (см. правило TDZ выше); функции — function-объявления.
const NF={on:false,pub:'',busy:0,busy2:0,tst:0,tr:null,wk:null,net:null,sp:null,log:[],lt:0,seen:(()=>{let s=Number(LS.get('vip3-nseen',0))||0;if(!s){s=Date.now();LS.set('vip3-nseen',s)}return s})()};
const NT={subs:null,cfg:null,t:0,busy:0,to:'cooks'};
const PHD={t:0,c:null,d:null,bad:'',busy:0};
const TM={al:{},cur:null,rep:0,last:0,pt:0},RFH={busy:0,last:0};
const CEL={s:{},tap:0,on:0};
const NTX={h:['✍️ Запишите часы смены','Не забудьте записать свои рабочие часы за сегодня.'],w:['🗑 Запишите списания','Проверьте и внесите списания за сегодня, пока не забыли.'],c:['🔒 Закройте кухню','Перед уходом: выключите технику и газ, уберите продукты, закройте кухню.']};
const NTR=[['sh','⏰','Смена на завтра','каждому — его время смены','18:00'],['h','✍️','Запишите часы','тем, кто сегодня на смене','23:00'],['w','🗑','Запишите списания','тем, кто сегодня на смене','23:30'],['c','🔒','Закройте кухню','тем, кто сегодня на смене','23:45']];
const NTE=[['od','🧾','Новый заказ · шефу'],['bq','🎉','Банкеты · всем'],['ap','🔔','Правки наблюдателя · шефу'],['er','⚠','Ошибки и копия · шефу']];
const nfUid=()=>jwtUid(AU.t||(LS.get('vip3-it',null)||{}).t||'');
const nfBytes=s=>{s=String(s||'').replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const r=atob(s),a=new Uint8Array(r.length);for(let i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a};
const nfB64=b=>{let s='';const a=new Uint8Array(b);for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const nfHid=ep=>{let a=5381,b=52711;for(let i=0;i<ep.length;i++){const c=ep.charCodeAt(i);a=((a<<5)+a^c)>>>0;b=((b<<5)+b^c)>>>0}return'd'+a.toString(36)+b.toString(36)};
const nfIOS=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const nfStandalone=()=>{try{return!!(navigator.standalone||matchMedia('(display-mode: standalone)').matches)}catch(e){return false}};
const nfCan=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
// 9.9.7: что умеет этот телефон — для понятных подсказок и диагностики (никаких «молчаливых» кнопок)
function nfEnv(){const ua=navigator.userAgent||'',n='Notification' in window;let perm='—';try{if(n)perm=Notification.permission}catch(e){}
 return{ios:nfIOS(),sa:nfStandalone(),https:location.protocol==='https:'||location.hostname==='localhost',sw:'serviceWorker' in navigator,pm:'PushManager' in window,no:n,perm,inApp:/fban|fbav|instagram|line\/|telegram|vkclient|whatsapp|; wv\)/i.test(ua),hw:/huawei|honor|hmscore/i.test(ua)}}
function nfWhy(){const e=nfEnv();
 if(e.inApp)return'Сайт открыт внутри другого приложения (мессенджер или соцсеть). Откройте ссылку в Chrome (Android) или Safari (iPhone).';
 if(!e.https)return'Сайт нужно открывать по адресу с https://';
 if(e.ios&&e.sa&&!e.pm)return'На этом iPhone слишком старая iOS. Нужна iOS 16.4 или новее: Настройки → Основные → Обновление ПО.';
 if(!e.sw)return'Браузер не разрешает фоновую службу (возможно, режим инкогнито). Откройте сайт в обычном режиме.';
 if(e.hw)return'Huawei/Honor без сервисов Google: браузер Huawei может не получать уведомления. Откройте сайт в Chrome, если он установлен.';
 if(!e.pm||!e.no)return'Этот браузер не умеет уведомления. Откройте сайт в Chrome (Android) или установите его на экран «Домой» (iPhone, iOS 16.4+).';
 return''}
function nfErr(e,step){const n=String(e&&e.name||''),m=String(e&&e.message||'');
 if(e&&e.sw)return'Фоновая служба приложения ещё не запущена. Закройте приложение полностью, откройте снова (два раза) и повторите.';
 if(e&&(e.status===401||e.status===403))return'Нет доступа к базе: шеф должен опубликовать новые правила Firebase.';
 if(m==='timeout')return step===3?'Телефон не смог связаться с сервисом уведомлений Google/Apple за 60 секунд. Попробуйте по порядку: 1) Wi-Fi вместо LTE и выключить VPN; 2) закрыть приложение и открыть снова; 3) удалить иконку с экрана «Домой», добавить заново и повторить.':'Нет ответа за отведённое время (шаг '+step+'). Закройте приложение полностью, откройте снова и повторите.';
 if(n==='NotAllowedError')return'Разрешение не выдано. Откройте настройки телефона → ВИАЙПИ → Уведомления → разрешить.';
 if(n==='AbortError'||n==='InvalidStateError'||n==='NotSupportedError')return'Не удалось подключиться к сервису уведомлений ('+n+'). Проверьте интернет/VPN и повторите.';
 return'Шаг '+step+': '+(n||'ошибка')+(m?' — '+m.slice(0,90):'')}
// что ответил сервис уведомлений (Google/Apple) на проверку — понятным языком
function nfTrWhy(r){const v=r.v||'сервис уведомлений',c=+r.c||0,w=String(r.w||'').slice(0,90),W=w?' — '+w:'';
 if(r.w==='nosub')return'сервер не нашёл этот телефон в списке: нажмите «↻ Переподключить»';
 if(r.w==='oldkey')return'ключи устарели: нажмите «↻ Переподключить»';
 if(r.w==='wait')return'подождите несколько секунд и нажмите снова';
 if(r.w==='bad-id')return'неверный номер телефона в записи: нажмите «↻ Переподключить»';
 if(r.w==='http')return'Cloudflare Worker вернул ошибку (HTTP '+c+'): возможно, лимит бесплатного тарифа. Откройте Cloudflare → vip-bot → Logs';
 if(r.w==='old')return'на сервере старая версия Worker: вставьте новый worker.js и нажмите Deploy';
 if(r.w==='off')return'нет интернета';
 if(r.w==='net')return'Worker (Cloudflare) не ответил. Откройте его адрес с /setup в браузере: если страница не грузится — Worker остановлен (лимит бесплатного тарифа) или не опубликован (Deploy)';
 if(c===404||c===410)return v+' удалил подписку этого телефона (она устарела): нажмите «↻ Переподключить»';
 if(c===401||c===403)return v+' отклонил подпись сервера (код '+c+W+'): нажмите «↻ Переподключить»; если не поможет — покажите это сообщение разработчику';
 if(c===400)return v+' отклонил запрос (код 400'+W+')';
 if(c===413)return v+': сообщение слишком большое (413)';
 if(c===429)return v+': слишком много запросов (429), повторите через минуту';
 if(c>=500)return v+' временно недоступен (код '+c+'), повторите через минуту';
 return c?v+' ответил кодом '+c+W:'сервер не смог связаться с '+v+W}
function nfMsg(t,err,ok){NF.msg=t?{t:String(t),err:!!err,ok:!!ok}:null;if(dialogOpen('#dn'))rNf()}
const withT=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
const nfReg=()=>withT(navigator.serviceWorker.ready,5000);
// выход из аккаунта: убираем запись об этом телефоне (keepalive — запрос переживает перезагрузку страницы)
function nfBye(){try{const st=LS.get('vip3-nsub',null);if(DEMO||!DB||!st||!st.id||!AU.t)return;fetch(`${DB}/push/subs/${st.id}.json?auth=${AU.t}`,{method:'DELETE',keepalive:true}).catch(()=>{});LS.set('vip3-nsub',null);NF.on=false}catch(e){}}
function nfState(){if(nfIOS()&&!nfStandalone())return'ios';if(!nfCan())return'none';const p=Notification.permission;return p==='denied'?'denied':(p==='granted'&&NF.on)?'on':'off'}
function nfSubKey(sub){try{const k=sub.options&&sub.options.applicationServerKey;return k?nfB64(k):''}catch(e){return''}}
async function nfPub(){if(NF.pub)return NF.pub;let p=null;try{p=await jget('push/cfg/pub')}catch(e){}if(typeof p==='string'&&p.length>80){NF.pub=p;return p}return''}
async function nfSave(sub,pub){const j=sub.toJSON(),k=j.keys||{};if(!j.endpoint||!k.p256dh||!k.auth)throw new Error('sub');await tok();const c=presMe(),id=nfHid(j.endpoint),sig=nfSigOf(id);
 const rec={ep:j.endpoint,k:{p256dh:k.p256dh,auth:k.auth},u:nfUid(),c:c?c.id:'',n:c?String(c.n||'').slice(0,60):'',r:isAdmin()?'adm':'cook',t:Date.now(),pk:pub,ua:uaShort().slice(0,60),v:VER};
 await api('PUT','push/subs/'+id,rec);LS.set('vip3-nsub',{id,sig,at:Date.now(),pk:pub});return id}
const nfSigOf=id=>[id,(presMe()||{}).id||'',isAdmin()?'adm':'cook',nfUid()].join('|');
// тихое обслуживание: подписка жива, ключ тот же, привязка к повару актуальна (после смены кабинета)
// один общий запрос подписки: фоновая проверка при открытии и кнопка «Включить» не толкаются (второй запрос вставал в очередь за зависшим первым)
function nfSubscribe(reg,pub){if(NF.sp)return NF.sp;const p=reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:nfBytes(pub)});NF.sp=p;const clr=()=>{if(NF.sp===p)NF.sp=null};p.then(clr,clr);return p}
async function nfEnsure(force){if(DEMO||!DB||!AU.rt||isObs()||!nfCan()||nfIOS()&&!nfStandalone()||Notification.permission!=='granted'||NF.busy)return;NF.busy=1;
 try{const reg=await nfReg();let sub=await reg.pushManager.getSubscription();const pub=await nfPub();if(!pub){NF.busy=0;return}const st=LS.get('vip3-nsub',null)||{};
  if(sub&&((nfSubKey(sub)&&nfSubKey(sub)!==pub)||(st.pk&&st.pk!==pub))){try{await sub.unsubscribe()}catch(e){}sub=null}
  if(!sub)sub=await withT(nfSubscribe(reg,pub),7e4);
  NF.on=true;const id=nfHid(sub.endpoint);if(force||st.id!==id||st.sig!==nfSigOf(id)||Date.now()-(st.at||0)>12*36e5)await nfSave(sub,pub)}catch(e){}
 NF.busy=0;nfBadge();if(dialogOpen('#dn'))rNf()}
async function nfCheck(){NF.on=false;NF.dg={};try{NF.dg.ctrl=!!(navigator.serviceWorker&&navigator.serviceWorker.controller)}catch(e){}
 if(nfCan()&&Notification.permission==='granted'&&!(nfIOS()&&!nfStandalone())){try{const reg=await nfReg();const sub=await reg.pushManager.getSubscription();NF.on=!!sub;NF.dg.sub=!!sub}catch(e){NF.dg.sub=false}}
 try{if('serviceWorker' in navigator)withT(navigator.serviceWorker.ready,3000).then(r=>{if(r&&r.active)r.active.postMessage({type:'ver'})}).catch(()=>{})}catch(e){}
 nfBadge();if(dialogOpen('#dn'))rNf()}
// доступен ли с этого телефона адрес сервиса уведомлений (без ответа = сеть/VPN его блокирует). Запускается только при открытии 🔔
function nfNet(){const h=nfEnv().ios?'web.push.apple.com':'fcm.googleapis.com';if(NF.net&&NF.net.h===h&&NF.net.ok!==null&&Date.now()-NF.net.t<6e4)return;NF.net={h,ok:null,t:Date.now()};
 try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),7e3);fetch('https://'+h+'/',{mode:'no-cors',cache:'no-store',signal:ac.signal}).then(()=>{NF.net.ok=true},()=>{NF.net.ok=false}).then(()=>{clearTimeout(to);NF.net.t=Date.now();if(dialogOpen('#dn'))rNf()})}catch(e){NF.net.ok=null}}
function nfForMe(x){const to=String(x.to||'').split(','),me=presMe(),uid=nfUid();return to.some(t=>t==='team'?true:t==='all'?x.u!==uid:t==='adm'?isAdmin():t==='cooks'?!isAdmin():t==='me'?x.u===uid:!!(me&&t==='c:'+me.id))}
async function nfLoad(force){if(DEMO||!DB||!AU.rt||isObs()||NF.busy2||(!force&&Date.now()-NF.lt<15e3))return;NF.busy2=1;
 try{const o=await jget('push/log','orderBy=%22t%22&limitToLast=40');NF.log=o&&typeof o==='object'?Object.entries(o).map(([id,v])=>({id,...v})).filter(x=>x&&x.ti&&nfForMe(x)).sort((p,q)=>q.t-p.t):[];NF.lt=Date.now()}catch(e){}
 try{const g=await jget('push/dg');NF.wk=g&&typeof g==='object'?g:null}catch(e){}
 NF.busy2=0;nfBadge();if(dialogOpen('#dn'))rNf()}
function nfBadge(){const b=$('#nbadge'),bt=$('#nbtn');if(!bt)return;const gone=DEMO||isObs(),off=gone||!AU.rt;bt.classList.toggle('gone',gone);bt.hidden=off;if(off)return;const n=NF.log.filter(x=>x.t>NF.seen).length;if(b){b.hidden=!n;b.textContent=n>9?'9+':String(n)}bt.classList.toggle('ring',n>0);bt.classList.toggle('nfoff',nfState()!=='on'&&!n)}
const nfAgo=t=>{const m=Math.round((Date.now()-(Number(t)||0))/6e4);return m<1?'только что':m<60?m+' мин назад':m<1440?Math.floor(m/60)+' ч назад':Math.floor(m/1440)+' дн. назад'};
const nfIc=k=>({tm:'⏱',sh:'⏰',h:'✍️',w:'🗑',c:'🔒',bq:'🎉',od:'🧾',ap:'🔔',er:'⚠'})[k]||'📣';
function nfDg(){const e=nfEnv(),d=NF.dg||{},R=(ok,t)=>`<div class="dgr ${ok===true?'ok':ok===false?'no':''}"><i>${ok===true?'✓':ok===false?'✗':'·'}</i>${esc(t)}</div>`,pm={granted:'выдано',denied:'запрещено',default:'ещё не спрашивали'};
 return`<details class="nfd"><summary>Диагностика</summary>`+R(null,'Версия: приложение '+VER+(NF.swv?' · служба '+NF.swv:''))+(e.ios?R(e.sa,'iPhone: открыто с экрана «Домой»'):'')+R(e.https,'Защищённое соединение (https)')+R(e.sw,'Фоновая служба доступна')+R(e.pm&&e.no,'Браузер умеет уведомления')+R(e.perm==='granted'?true:e.perm==='denied'?false:null,'Разрешение: '+(pm[e.perm]||e.perm))+R(d.ctrl===undefined?null:!!d.ctrl,'Служба управляет страницей')+R(d.sub===undefined?null:!!d.sub,'Подписка на этом телефоне')+R(LS.get('vip3-nsub',null)?true:null,'Телефон записан на сервере')+(NF.net?R(NF.net.ok,NF.net.ok===false?'Нет связи с '+NF.net.h+': сеть или VPN блокирует службу уведомлений — попробуйте Wi-Fi':NF.net.ok?'Связь с '+NF.net.h+' есть':'Проверяю связь с '+NF.net.h+'…'):'')+nfDgW()+`</details>`}
function nfDgW(){const g=NF.wk,T=Date.now(),sec=t=>Math.max(0,Math.round((T-(+t||0))/1e3)),ago=t=>{const x=sec(t);return x<90?x+' с назад':x<5400?Math.round(x/60)+' мин назад':Math.round(x/3600)+' ч назад'};let h='';
 if(!g||!g.hb)h+=`<div class="dgr"><i>·</i>Сервер уведомлений: пока нет данных (Worker не обновлён или ещё не запускался)</div>`;
 else{const alive=T-g.hb<15e4,stuck=g.fin&&g.hb>g.fin&&T-g.hb>8e4;h+=`<div class="dgr ${alive&&!stuck?'ok':'no'}"><i>${alive&&!stuck?'✓':'✗'}</i>${esc('Сервер уведомлений (Cloudflare): запуск '+ago(g.hb)+(stuck?' — не доходит до конца (лимит процессора?)':!alive?' — не запускается, проверьте Cron':''))}</div>`}
 if(g&&g.last&&typeof g.last==='object'){const l=g.last;h+=`<div class="dgr ${l.f?'no':'ok'}"><i>${l.f?'✗':'✓'}</i>${esc('Последняя отправка: '+l.v+' → '+l.c+(l.w?' ('+String(l.w).slice(0,70)+')':'')+' · '+ago(l.t))}</div>`}
 if(NF.tr)h+=`<div class="dgr ${NF.tr.ok?'ok':'no'}"><i>${NF.tr.ok?'✓':'✗'}</i>${esc('Проверка этого телефона: '+(NF.tr.ok?NF.tr.v+' принял ('+NF.tr.c+')':nfTrWhy(NF.tr))+' · '+ago(NF.tr.at))}</div>`;
 return h}
function rNf(){const el=$('#nbox'),li=$('#nlist');if(!el||!li)return;const st=nfState();let h='';
 if(st==='on')h=`<div class="nfc ok"><b>✓ Уведомления включены</b><small>Они придут на этот телефон, даже когда приложение закрыто.</small></div><div class="acts"><button class="p" data-a="nftest">🔔 Проверить</button><button data-a="nfon">↻ Переподключить</button><button class="g" data-a="nfoff">Выключить</button></div>`;
 else if(st==='ios')h=`<div class="nfc"><b>iPhone: сначала добавьте на экран «Домой»</b><small>Так устроен iOS: уведомления работают только у приложения с главного экрана.</small></div><div class="acts"><button class="p" data-a="nfon">Как это сделать</button></div>`;
 else if(st==='none')h=`<div class="nfc er"><b>Здесь уведомления не работают</b><small>${esc(nfWhy()||'Этот браузер не умеет уведомления.')}</small></div>`;
 else if(st==='denied')h=`<div class="nfc"><b>Уведомления запрещены в настройках</b><small>Откройте настройки телефона → уведомления → ВИАЙПИ (или сайта) → разрешить. Потом вернитесь сюда.</small></div>`;
 else h=`<div class="nfc"><b>Уведомления выключены</b><small>Смена на завтра, напоминания шефа и таймеры заготовок — даже при закрытом приложении.</small></div><div class="acts"><button class="p" data-a="nfon">🔔 Включить уведомления</button></div>`;
 el.innerHTML=(NF.msg?`<div class="nfc ${NF.msg.ok?'ok':NF.msg.err?'er':'wt'}" role="status"><b>${NF.msg.ok?'✓ ':NF.msg.err?'⚠ ':'⏳ '}${esc(NF.msg.t)}</b></div>`:'')+h+nfDg();
 li.innerHTML=NF.log.length?NF.log.map(x=>`<div class="nfi${x.t>NF.seen?' nw':''}"><i>${nfIc(x.k)}</i><div><b>${esc(x.ti)}</b>${x.b?`<span>${esc(x.b)}</span>`:''}<small>${esc(nfAgo(x.t))}${x.by&&x.by!=='авто'?' · '+esc(x.by):''}</small></div></div>`).join(''):'<div class="small" style="margin:10px 2px">Пока уведомлений нет.</div>'}
function nfOnPush(d){if(!d||typeof d!=='object')return;const t=String(d.ti||'');
 if(d.k==='tm'){if(Date.now()-TM.last>25e3){TM.last=Date.now();tmBar(t.replace(/^⏱\s*/,'').replace(/\s—\s*готово$/,''),'Время вышло');snd.alarm();vib([400,200,400,200,600])}}
 else if(d.k==='fn'){fnCheck(1).then(n=>{if(!n){snd.notif();vib([60,40,60]);toast(t+(d.b?' — '+d.b:''))}}).catch(()=>{})}
 else{snd.notif();vib([60,40,60]);toast(t+(d.b?' — '+d.b:''))}setTimeout(()=>nfLoad(true),1500)}
// ---- отправка шефом ----
async function ntSend(to,ti,b,k){await tok();const id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 await api('PUT','push/out/'+id,{at:Date.now(),ti:String(ti).slice(0,100),b:String(b||'').slice(0,300),to:String(to).slice(0,1900),k:k||'x',u:nfUid(),by:String((presMe()||{}).n||'Шеф').slice(0,40)});wkPoke();return id}
// ---------- 9.9.23: штраф → повару ----------
// Шеф назначает штраф (сумма + причина) → повар узнаёт в приложении: окно «⚠ Вам назначен штраф». Данные лежат в личном «ящике» ok/<uid>/fn
// (читает только сам повар и шеф — не коллеги) + push только ему (lg:1 — мимо общего журнала). Сам штраф и расчёт — как раньше, в «Кабинете».
async function fnNotify(pc,fid,rec){const r={box:0,deny:0,push:0,uid:0};if(DEMO||!DB)return r;const k=(DATA.team||{})[pc]||{},u=k.uid,cu=CUR();r.uid=u?1:0;
 try{await tok();
  if(u){try{await api('PUT','ok/'+u+'/fn/'+fid,{a:rec.a,d:rec.d,n:rec.n||'',c:String(cu||'₽').slice(0,8),t:rec.t});r.box=1;try{await api('PUT','meta/ok',Date.now())}catch(e){}}catch(e){if(e&&(e.status===401||e.status===403))r.deny=1}}
  let w='';try{w=LS.get('vip3-pw','')}catch(e){}
  if(w){try{const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await api('PUT','push/out/'+id,{at:Date.now(),ti:('⚠ Штраф: −'+mny(rec.a,cu)).slice(0,100),b:((rec.n?'Причина: '+rec.n:'Причина не указана')+(rec.d?' · '+day(rec.d):'')).slice(0,300),to:'c:'+pc,k:'fn',u:nfUid(),by:String((presMe()||{}).n||'Шеф').slice(0,40),lg:1});wkPoke();r.push=1}catch(e){}}
 }catch(e){}return r}
function fnDrop(pc,id){try{const u=((DATA.team||{})[pc]||{}).uid;if(u&&!DEMO&&DB)api('DELETE','ok/'+u+'/fn/'+id).catch(()=>{})}catch(e){}}
const fnSeen=()=>{const a=LS.get('vip3-fnseen',[]);return new Set(Array.isArray(a)?a:[])};
// повар: читает свой ящик; новое (не «увиденное» на этом телефоне и не старше 7 дней) показывает окном. Возвращает 1, если есть новое.
function fnCheck(force){if(ROLE!=='cook'||DEMO||!DB||!AU.rt)return Promise.resolve(0);if(FN.busy)return FN.p||Promise.resolve(0);if(!force&&Date.now()-FN.t<3e4)return Promise.resolve(0);FN.busy=1;FN.t=Date.now();
 FN.p=(async()=>{let n=0;try{const t=await tokSoft(),u=jwtUid(t||AU.t);if(!u)return 0;const d=await jget('ok/'+u+'/fn'),seen=fnSeen(),lim=Date.now()-7*864e5;
  const l=d&&typeof d==='object'?Object.entries(d).filter(([id,v])=>v&&typeof v==='object'&&Number(v.a)>0&&!seen.has(id)&&(Number(v.t)||0)>lim).map(([id,v])=>({id,a:Number(v.a),d:String(v.d||''),n:String(v.n||'').slice(0,60),c:String(v.c||'₽').slice(0,8),t:Number(v.t)||0})).sort((x,y)=>x.t-y.t):[];
  if(l.length){FN.q=l;n=1;fnShow()}}catch(e){}finally{FN.busy=0}return n})();return FN.p}
function fnShow(){const d=$('#dfn');if(!d||!FN.q.length)return 0;if(!d.open&&document.querySelector('dialog[open]'))return 0;const q=FN.q;
 $('#fnh').textContent=q.length>1?'⚠ Новые штрафы: '+q.length:'⚠ Вам назначен штраф';
 $('#fnb').innerHTML=q.map(v=>`<div class="fnc"><b class="fna">−${esc(mny(v.a,v.c))}</b><div class="fnr"><small>Причина</small><span>${v.n?esc(v.n):'<i>не указана</i>'}</span></div>${v.d?`<small class="fnd">за ${esc(day(v.d))}</small>`:''}</div>`).join('')+'<p class="small fnn">Сумма вычтена из начислений за месяц штрафа. Подробности — в «Кабинете» (нужен ваш пароль).</p>';
 if(!d.open){d.showModal();snd.warn();vib([80,60,80])}return 1}
function fnAck(){if(!FN.q.length)return;LS.set('vip3-fnseen',[...fnSeen(),...FN.q.map(x=>x.id)].slice(-80));FN.q=[]}
function fnTick(){if(FN.q.length){if(!document.querySelector('dialog[open]'))fnShow();return}if(!FN.t||Date.now()-FN.t>3e5)fnCheck()}
function fnMeta(){if(ROLE!=='cook')return;const v=(DATA.meta||{}).ok||0;if(FN.mv===undefined){FN.mv=v;return}if(v!==FN.mv){FN.mv=v;fnCheck(1)}}
document.addEventListener('close',e=>{if(e.target&&e.target.id==='dfn')fnAck()},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ROLE==='cook')setTimeout(()=>{try{fnCheck()}catch(e){}},700)});
function ntTo(){const v=($('#ntto')||{}).value||NT.to||'cooks';NT.to=v;if(v==='cooks')return{to:'cooks',n:team().length};
 if(v==='shift'){const ids=Object.keys(shiftsFor(dAdd(0)).map).filter(id=>team().some(c=>c.id===id));return{to:ids.map(i=>'c:'+i).join(','),n:ids.length}}
 return{to:'c:'+v,n:1}}
const ntSub=id=>Object.values(NT.subs||{}).filter(s=>s&&s.c===id).length;
async function ntLoad(force){if(!isAdmin()||DEMO||!DB||NT.busy)return;if(!force&&Date.now()-NT.t<15e3)return;NT.busy=1;
 try{const[s,c]=await Promise.all([jget('push/subs','',true).catch(()=>null),jget('push/cfg','',true).catch(()=>null)]);NT.subs=s&&typeof s==='object'?s:{};NT.cfg=c&&typeof c==='object'?c:{};NT.t=Date.now()}catch(e){}NT.busy=0;rNt()}
function rNt(){const el=$('#ntbox'),sm=$('#adsN');if(!el)return;const fa=document.activeElement;if(fa&&el.contains(fa)&&/^(INPUT|TEXTAREA)$/.test(fa.tagName))return;
 if(NT.subs===null){el.innerHTML='<div class="small">Загружаю…</div>';return}
 const S=NT.subs,C=NT.cfg||{},R=C.rem||{},E=C.ev||{},k=team(),adm=Object.values(S).filter(s=>s&&s.r==='adm').length,withN=k.filter(c=>ntSub(c.id)>0).length;
 if(sm)sm.textContent=k.length?withN+'/'+k.length+' 🔔':'';
 const warn=!C.pub?'<div class="tgw">⚠ Ключи уведомлений ещё не созданы. Обновите Worker (файл worker/worker.js) и откройте его адрес с /setup один раз — см. SETUP-AR.md.</div>':'';
 const opts=`<option value="cooks"${NT.to==='cooks'?' selected':''}>Все повара</option><option value="shift"${NT.to==='shift'?' selected':''}>Кто сегодня на смене</option>`+k.map(c=>`<option value="${esc(c.id)}"${NT.to===c.id?' selected':''}>${esc(c.n)}</option>`).join('');
 el.innerHTML=warn+
 `<div class="lbl f">Кто включил уведомления</div>`+(k.length?k.map(c=>{const n=ntSub(c.id);return`<div class="ntd"><i class="lvd" style="--c:${cookColor(c.id)}"></i><b>${esc(c.n)}</b><span class="tgs ${n?'ok':'no'}">${n?'🔔 включены'+(n>1?' · '+n+' устр.':''):'не включены'}</span></div>`}).join(''):'<div class="small">Повара не добавлены.</div>')+`<div class="small" style="margin-top:6px">Ваши устройства: ${adm}. ${withN<k.length?'Тем, у кого «не включены», нужно открыть приложение и нажать 🔔 вверху.':'Все повара подключены ✓'}</div>`+
 `<div class="lbl f">Отправить сейчас</div><select id="ntto" aria-label="Кому">${opts}</select>`+
 `<div class="chips wrap" style="margin-top:8px"><button class="chip" data-a="ntshift">⏰ Смена на завтра</button><button class="chip" data-a="ntmsg" data-id="h">✍️ Запишите часы</button><button class="chip" data-a="ntmsg" data-id="w">🗑 Запишите списания</button><button class="chip" data-a="ntmsg" data-id="c">🔒 Закройте кухню</button></div>`+
 `<textarea id="ntx" rows="2" maxlength="200" placeholder="Своё сообщение…" style="margin-top:8px"></textarea><div class="acts"><button class="p" data-a="ntcustom">📣 Отправить</button><button data-a="nttest">Тест мне</button></div>`+
 `<div class="lbl f">Каждый день сами</div>`+NTR.map(([id,ic,nm,sub,def])=>{const c=R[id]||{},on=c.on===1,at=/^([01]\d|2[0-3]):[0-5]\d$/.test(c.at||'')?c.at:def;return`<div class="ntr"><button class="chip tgx${on?' on':''}" data-a="ntrem" data-id="${id}" aria-pressed="${on}">${ic} ${nm}</button><input class="nta" data-tm data-k="${id}" inputmode="numeric" maxlength="5" placeholder="чч:мм" enterkeyhint="done" autocomplete="off" value="${at}" aria-label="Время: ${esc(nm)}"><small>${sub}</small></div>`}).join('')+
 `<div class="lbl f">Автоматические уведомления</div><div class="chips wrap">${NTE.map(([id,ic,nm])=>{const on=E[id]!==0;return`<button class="chip tgx${on?' on':''}" data-a="ntev" data-id="${id}" aria-pressed="${on}">${ic} ${nm}</button>`}).join('')}</div>`+
 `<div class="acts"><button data-a="ntref">↻ Обновить</button></div>`}
async function ntDo(p,ok){try{await p;return true}catch(e){snd.warn();toast(e&&(e.status===401||e.status===403)?'Нет доступа: сначала опубликуйте новые правила Firebase (firebase-rules.json)':'Не удалось. Проверьте интернет');return false}}
// ---- телефоны и устройства ----
async function phLoad(force){if(!isAdmin()||DEMO||!DB||PHD.busy)return;if(!force&&Date.now()-PHD.t<15e3)return;PHD.busy=1;const bad=[],g=async n=>{try{return(await jget(n,'',true))||{}}catch(e){bad.push(n+(e&&e.status?' '+e.status:''));return null}};
 let c=null,d=null;try{[c,d]=await Promise.all([g('contacts'),g('devices')])}catch(e){}PHD.busy=0;PHD.t=Date.now();PHD.bad=bad.join(', ');if(c)PHD.c=c;if(d)PHD.d=d;rPh()}
function rPh(){const el=$('#phbox'),sm=$('#adsG');if(!el)return;const fa=document.activeElement;if(fa&&el.contains(fa)&&/^(INPUT|TEXTAREA)$/.test(fa.tagName))return;
 const C=PHD.c||{},D=PHD.d||{},phs=C.phones||{},k=team(),ids=new Set(k.map(x=>x.id)),dvs=Object.values(D).filter(v=>v&&typeof v==='object'&&v.t),dvOf=id=>dvs.filter(v=>v.c&&v.c.id===id).sort((x,y)=>y.t-x.t)[0],
 dvLine=v=>`📱 ${esc(v.u||'?')} · v${esc(v.v||'?')} · ${esc(agoD(v.t))}${v.v&&v.v!==VER?' · <b>⚠ старая версия</b>':''}${v.q>0?' · <b>⚠ не отправлено: '+(+v.q)+'</b>':''}`;
 const rows=k.map(c=>{const ph=String(phs[c.id]||''),dv=dvOf(c.id);return`<div class="tgc"><div class="tgh"><i class="lvd" style="--c:${cookColor(c.id)}"></i><b>${esc(c.n)}</b><small>${esc(c.r)}</small></div><input class="tgph" type="tel" inputmode="tel" data-id="${esc(c.id)}" value="${esc(ph)}" placeholder="Телефон: +7 900 123-45-67" autocomplete="off" aria-label="Телефон: ${esc(c.n)}">${ph&&PHRE.test(ph)?`<div class="acts" style="margin-top:6px"><a class="tgl" href="tel:${esc(ph.replace(/[^\d+]/g,''))}">📞 Позвонить</a></div>`:''}<div class="small">${dv?dvLine(dv):'Телефон пока не заходил в новую версию'}</div></div>`}).join('');
 const oth=dvs.filter(v=>!(v.c&&ids.has(v.c.id))).sort((x,y)=>y.t-x.t).slice(0,8).map(v=>`<div class="small" style="margin:4px 0">${dvLine(v)}${v.c&&v.c.n?' · '+esc(v.c.n):''}</div>`).join('');
 el.innerHTML=(PHD.bad?`<div class="tgw">⚠ Не прочитано: ${esc(PHD.bad)}. Если там 401 или 403 — опубликуйте новые правила (файл firebase-rules.json) и войдите заново.</div>`:'')+`<div class="lbl f">Повара</div>${rows||'<div class="small">Повара не добавлены.</div>'}${oth?`<div class="lbl f">Другие устройства</div>${oth}`:''}<div class="acts"><button data-a="phref">↻ Обновить</button></div>`;
 if(sm)sm.textContent=PHD.c?(Object.keys(phs).filter(i=>ids.has(i)).length+'/'+k.length+' тел.'):''}
// ---- режим невидимки (только шеф): ничего не пишем в «В сети» и «Сейчас набирают заказ»; прежние записи убираем ----
const ghOn=()=>isAdmin()&&!!LS.get('vip3-ghost',0);
function rGhost(){const b=$('#ghbtn');if(!b)return;b.hidden=!isAdmin()||DEMO;const on=ghOn();b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.title=on?'Невидимка включена: вас не видно':'Невидимка выключена'}
async function ghClear(){try{await Promise.all([api('DELETE','meta/pres/'+DEV).catch(()=>{}),api('DELETE','meta/live/'+DEV).catch(()=>{})]);['pres','live'].forEach(n=>{if(DATA.meta&&DATA.meta[n])delete DATA.meta[n][DEV]})}catch(e){}}
// ---- таймеры заготовок ----
const tmFmt=ms=>{const s=Math.max(0,Math.ceil(ms/1e3)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(r).padStart(2,'0')};
function tmChip(t){if(!t||!(t.dur>0)||t.done)return'';if(isObs())return`<span class="tmb ro"><i class="tmi">⏱</i>${+t.dur} мин</span>`;const now=Date.now();
 if(t.tm>now)return`<button class="tmb run${t.tm-now<6e4?' hot':''}" data-a="tmstop" data-id="${esc(t.id)}" aria-label="Остановить таймер"><i class="tmi">⏱</i><span class="tmc" data-end="${t.tm}">${tmFmt(t.tm-now)}</span><em>✕</em></button>`;
 if(t.tm>0)return`<button class="tmb fin" data-a="tmack" data-id="${esc(t.id)}"><i class="tmi">⏰</i>Время вышло<em>ОК</em></button>`;
 return`<button class="tmb" data-a="tmstart" data-id="${esc(t.id)}"><i class="tmi">⏱</i>${+t.dur} мин<em>▶ пуск</em></button>`}
function tmBar(title,sub){let b=document.getElementById('tmbar');if(!b){b=document.createElement('div');b.id='tmbar';b.className='tmbar';b.setAttribute('role','alert');document.body.appendChild(b)}
 b.innerHTML=`<div class="tmbi"><span class="tmbe">⏰</span><div><b>${esc(title)}</b><small>${esc(sub||'Время вышло')}</small></div><button class="p" data-a="tmok">ОК</button></div>`;b.hidden=false;b.classList.remove('out');void b.offsetWidth;b.classList.add('in')}
function tmBarOff(){const b=document.getElementById('tmbar');if(b){b.hidden=true;b.classList.remove('in')}clearInterval(TM.rep);TM.rep=0;TM.cur=null}
function tmAlarm(id,t,d){TM.cur={id,d};TM.last=Date.now();snd.alarm();vib([400,200,400,200,800]);tmBar(t.t,'Время вышло'+(t.dur?' · '+t.dur+' мин':''));clearInterval(TM.rep);let n=0;TM.rep=setInterval(()=>{if(!TM.cur||++n>7){clearInterval(TM.rep);TM.rep=0;return}snd.alarm();vib([300,150,300])},4e3)}
function tmScan(){const now=Date.now(),pr=DATA.prep||{};let nx=0;
 for(const d of[dAdd(-1),dAdd(0),dAdd(1)]){const m=pr[d];if(!m)continue;for(const id in m){const t=m[id];if(!t||!(t.tm>0)||t.done)continue;const k=id+':'+t.tm;if(t.tm<=now&&!TM.al[k]){TM.al[k]=1;if(now-t.tm<45e3)tmAlarm(id,{...t,id},d)}else if(t.tm>now&&(!nx||t.tm<nx))nx=t.tm}}
 // сигнал «секунда в секунду»: ближайший конец ставим отдельным таймером, а не ждём ближайшего тика раз в секунду
 if(nx&&nx-now<=1100){clearTimeout(TM.pt);TM.pt=setTimeout(()=>{try{tmScan()}catch(e){}},nx-now+15)}
 document.querySelectorAll('.tmc').forEach(e=>{const l=(+e.dataset.end)-now,b=e.closest('.tmb');if(l<=0){if(b&&b.classList.contains('run')){b.className='tmb fin';b.dataset.a='tmack';b.innerHTML='<i class="tmi">⏰</i>Время вышло<em>ОК</em>'}}else{e.textContent=tmFmt(l);if(b&&l<6e4)b.classList.add('hot')}})}
function tmDrop(day,id){api('DELETE','push/out/tm_'+day+'_'+id).catch(()=>{});mut('PATCH',`prep/${day}/${id}`,{tm:null,tb:null});if(TM.cur&&TM.cur.id===id)tmBarOff()}
// ---- праздник: банкет завершён / заготовки готовы ----
function celeCheck(){const day=pd,all=Object.values((DATA.prep||{})[day]||{}).filter(t=>t&&t.t),G=[],dl=day?day:'';
 const main=all.filter(t=>t.g!=='banq');if(main.length>=2)G.push(['m|'+day,main.length,main.filter(t=>t.done).length,'🎉 Все заготовки готовы!','Список на '+dayLabelSafe(day)]);
 const bl=bqList(day);bl.forEach(b=>{const its=all.filter(t=>t.g==='banq'&&bqOf(t)===b.id);if(!its.length)return;const nm=bqName(b,bl);G.push(['p|'+day+'|'+b.id,its.length,its.filter(isPrepd).length,'🎉 Банкет «'+nm+'»: всё приготовлено!','Осталось подать гостям']);G.push(['s|'+day+'|'+b.id,its.length,its.filter(isSv).length,'🥂 Банкет «'+nm+'» завершён!','Всё подано. Отличная работа, команда'])});
 for(const[k,tot,dn,ti,sub]of G){const full=tot>0&&dn===tot,prev=CEL.s[k];CEL.s[k]=full;if(prev===false&&full&&Date.now()-CEL.tap<4500)celebrate(ti,sub)}}
const dayLabelSafe=d=>{try{return day(d)}catch(e){return d}};
function celebrate(title,sub){snd.fin();vib([40,60,40,60,160]);const el=document.createElement('div');el.className='cele';el.setAttribute('role','status');el.innerHTML=`<div class="cele-c"><i class="cele-e">🎉</i><b>${esc(title)}</b><small>${esc(sub||'')}</small></div>`;document.body.appendChild(el);confetti();
 setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),500)},3600);el.addEventListener('click',()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)})}
function confetti(){if(CEL.on)return;try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
 const cv=document.createElement('canvas'),W=innerWidth,H=innerHeight,dp=Math.min(devicePixelRatio||1,2);cv.className='cele-cv';cv.width=W*dp;cv.height=H*dp;document.body.appendChild(cv);const x=cv.getContext('2d');if(!x){cv.remove();return}x.scale(dp,dp);CEL.on=1;
 const C=['#f43f5e','#f59e0b','#10b981','#3b82f6','#a855f7','#eab308','#06b6d4'],P=[];for(let i=0;i<120;i++){const a=-Math.PI/2+(Math.random()-.5)*1.5,v=9+Math.random()*13;P.push({x:W/2+(Math.random()-.5)*60,y:H*.72,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:5+Math.random()*7,h:3+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:C[i%C.length]})}
 const t0=performance.now();const step=t=>{const e=t-t0;x.clearRect(0,0,W,H);let live=0;for(const p of P){p.vy+=.42;p.vx*=.992;p.vy*=.992;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;if(p.y<H+20){live++;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=Math.max(0,Math.min(1,(3200-e)/700));x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}}
  if(e<3200&&live)requestAnimationFrame(step);else{cv.remove();CEL.on=0}};requestAnimationFrame(step)}
Object.assign(ACT,{
notif(){try{snd.tap()}catch(e){}const d=$('#dn');try{rNf()}catch(e){try{$('#nbox').innerHTML='<div class="nfc er"><b>⚠ Не удалось показать состояние</b><small>Закройте приложение и откройте снова.</small></div>'}catch(x){}}
 try{if(!d.open)d.showModal()}catch(e){try{d.setAttribute('open','')}catch(x){}}
 try{NF.seen=Date.now();LS.set('vip3-nseen',NF.seen);nfBadge()}catch(e){}try{nfLoad(true)}catch(e){}try{nfCheck()}catch(e){}try{nfNet()}catch(e){}},
async nfon(){const st=nfState();
 if(st==='ios'){await ask('Добавьте на экран «Домой»','<p>На iPhone уведомления работают только у приложения с главного экрана:</p><p>1) В Safari нажмите «Поделиться» ⬆️<br>2) Выберите «На экран Домой»<br>3) Откройте иконку «ВИАЙПИ» и нажмите 🔔 ещё раз.</p>','Понятно','Закрыть');return}
 if(st==='none'){snd.warn();nfMsg(nfWhy()||'Этот браузер не поддерживает уведомления',1);return}
 if(st==='denied'){snd.warn();nfMsg('Уведомления запрещены. Откройте настройки телефона → ВИАЙПИ → Уведомления → разрешить. Потом нажмите 🔔 ещё раз.',1);return}
 if(NF.run)return;NF.run=1;let step=1;
 try{
  let perm=Notification.permission;
  if(perm!=='granted'){nfMsg('1/4 · Разрешите уведомления в окне телефона…');try{perm=await Notification.requestPermission()}catch(e){perm='default'}}
  if(perm!=='granted'){snd.warn();nfMsg(perm==='denied'?'Вы нажали «Запретить». Откройте настройки телефона → ВИАЙПИ → Уведомления → разрешить.':'Разрешение не выдано. Нажмите «Включить» и ответьте «Разрешить».',1);return}
  step=2;nfMsg('2/4 · Проверяю связь с сервером…');
  const pub=await withT(nfPub(),9000).catch(()=>'');if(!pub){snd.warn();nfMsg('Сервер уведомлений не ответил. Шеф: откройте адрес Worker с /setup один раз и проверьте интернет.',1);return}
  step=3;nfMsg('3/4 · Подключаю этот телефон…');
  const reg=await withT(navigator.serviceWorker.ready,9000).catch(()=>{throw Object.assign(new Error('sw'),{sw:1})});let sub=await reg.pushManager.getSubscription();
  if(sub&&nfSubKey(sub)&&nfSubKey(sub)!==pub){try{await sub.unsubscribe()}catch(e){}sub=null}
  if(!sub){const sp=nfSubscribe(reg,pub);   // Apple на LTE иногда отвечает 30–50 с: ждём тот же запрос, а не шлём новый
   try{sub=await withT(sp,25000)}
   catch(e){if(!(e&&e.message==='timeout'))throw e;
    nfMsg('3/4 · Apple отвечает медленно — жду ещё до 35 секунд. Не закрывайте приложение.');
    try{sub=await withT(sp,35000)}catch(e2){sub=await reg.pushManager.getSubscription().catch(()=>null);if(!sub)throw e2}}}
  step=4;nfMsg('4/4 · Записываю на сервере…');
  await withT(nfSave(sub,pub),12000);
  NF.on=true;nfMsg(null);snd.ok();vib(30);toast('🔔 Уведомления включены · отправляю проверку');rNf();nfBadge();try{nfCheck()}catch(e){}
  setTimeout(()=>{try{ACT.nftest()}catch(e){}},700)}
 catch(e){snd.warn();nfMsg(nfErr(e,step),1)}
 finally{NF.run=0}},
async nfoff(){try{const reg=await nfReg(),sub=await reg.pushManager.getSubscription();if(sub){const id=nfHid(sub.endpoint);await sub.unsubscribe();await api('DELETE','push/subs/'+id).catch(()=>{})}NF.on=false;LS.set('vip3-nsub',null);snd.tap();toast('Уведомления выключены');rNf();nfBadge()}catch(e){snd.warn();toast('Не удалось выключить')}},
async nftest(){if(NF.tst)return;NF.tst=1;snd.tap();
 try{await tok();const st=LS.get('vip3-nsub',null);let w='';try{w=LS.get('vip3-pw','')}catch(e){}
  if(!w){try{await preLoadW();w=LS.get('vip3-pw','')}catch(e){}}
  if(!st||!st.id){nfMsg('Этот телефон ещё не записан на сервере. Нажмите «↻ Переподключить».',1);return}
  if(!w||!navigator.onLine){   // адреса Worker нет или нет сети: старый путь через очередь (ответа сервиса не покажет)
   const id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
   if(await ntDo(api('PUT','push/out/'+id,{at:Date.now(),ti:'🔔 Проверка уведомлений',b:'Если вы это видите — всё работает',to:'me',k:'tm',u:nfUid(),by:String((presMe()||{}).n||'').slice(0,40)}))){wkPoke();snd.ok();nfMsg(navigator.onLine?'Отправлено через очередь. Адрес Worker ещё не сохранён: откройте /setup на Cloudflare один раз.':'Нет интернета — проверка отправится, когда он появится.',0)}
   return}
  nfMsg('Отправляю проверку через сервер…');const t0=Date.now();let r=null;
  try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15e3);let x;try{x=await fetch(w+'/test?s='+encodeURIComponent(st.id),{method:'POST',signal:ac.signal})}finally{clearTimeout(to)}
   const tx=await x.text();try{r=JSON.parse(tx)}catch(e){r=null}
   if(!r||typeof r!=='object')r=/VIP push ok/.test(tx)?{ok:false,w:'old'}:{ok:false,w:'http',c:x.status}}
  catch(e){r={ok:false,w:navigator.onLine?'net':'off'}}
  r.at=Date.now();NF.tr=r;const ms=Date.now()-t0;
  if(r.ok){snd.ok();vib(30);const hint=nfEnv().ios?'Если на экране ничего нет: Настройки → Уведомления → ВИАЙПИ, и выключите «Фокусирование».':'Если на экране ничего нет: Настройки → Приложения → ВИАЙПИ (или Chrome) → Уведомления, и отключите «Не беспокоить» и экономию батареи.';
   nfMsg((r.v||'Сервис')+' принял сообщение за '+(ms/1e3).toFixed(1)+' с. Оно должно появиться на экране. '+hint,0,1);toast('✓ '+(r.v||'Сервис')+' принял · смотрите на экран')}
  else{snd.warn();nfMsg('Проверка не прошла: '+nfTrWhy(r),1)}
  setTimeout(()=>nfLoad(true),1200)}
 catch(e){snd.warn();nfMsg('Проверка не выполнена: '+String(e&&e.message||e).slice(0,100),1)}
 finally{NF.tst=0;if(dialogOpen('#dn'))rNf()}},
async ntshift(){if(!isAdmin())return need();const tom=shDate(),s=shiftsFor(tom),ids=Object.keys(s.map).filter(id=>team().some(c=>c.id===id));if(!ids.length){snd.warn();toast('На эту дату никто не отмечен в смене');return}
 const by=new Map(),hide=hrsHid(tom);ids.forEach(id=>{const t=hide?'':String(s.map[id]||'');(by.get(t)||by.set(t,[]).get(t)).push('c:'+id)});
 if(await ntDo((async()=>{for(const[t,to]of by)await ntSend(to.join(','),'⏰ '+(shRelN(tom)>=-1&&shRelN(tom)<=2?shRel(tom)+' ваша смена':'Ваша смена'),day(tom)+(t?' · '+t:' · время уточнит шеф'),'sh')})())){snd.ok();toast('✓ Отправлено: '+ids.length+' '+rupl(ids.length,['повару','поварам','поварам']))}},
async ntmsg(k){if(!isAdmin())return need();const x=NTX[k],r=ntTo();if(!x)return;if(!r.n||!r.to){snd.warn();toast('Некому отправлять: сегодня никто не отмечен в смене');return}if(await ntDo(ntSend(r.to,x[0],x[1],k))){snd.ok();toast('✓ Отправлено')}},
async ntcustom(){if(!isAdmin())return need();const t=(($('#ntx')||{}).value||'').trim();if(!t){snd.warn();toast('Напишите сообщение');return}const r=ntTo();if(!r.n||!r.to){snd.warn();toast('Некому отправлять');return}if(await ntDo(ntSend(r.to,'📣 Сообщение от шефа',t,'x'))){$('#ntx').value='';snd.ok();toast('✓ Отправлено')}},
async nttest(){if(!isAdmin())return need();if(await ntDo(ntSend('me','🔔 Проверка уведомлений','Если вы это видите — всё работает','x'))){snd.ok();toast('Отправлено. Придёт в течение минуты')}},
async ntrem(k){if(!isAdmin())return need();const d=NTR.find(x=>x[0]===k);if(!d)return;const C=NT.cfg||(NT.cfg={}),R=C.rem||(C.rem={}),cur=R[k]||{},on=cur.on===1?0:1,at=/^([01]\d|2[0-3]):[0-5]\d$/.test(cur.at||'')?cur.at:d[4],v={on,at};
 R[k]=v;rNt();snd.tap();if(!await ntDo(api('PUT','push/cfg/rem/'+k,v))){R[k]=cur;rNt()}else toast(on?'✓ Включено: каждый день в '+at:'Выключено')},
async ntev(k){if(!isAdmin())return need();if(!NTE.some(x=>x[0]===k))return;const C=NT.cfg||(NT.cfg={}),E=C.ev||(C.ev={}),nv=E[k]===0?1:0;E[k]=nv;rNt();snd.tap();if(!await ntDo(api('PUT','push/cfg/ev/'+k,nv))){E[k]=nv?0:1;rNt()}},
async ntref(){toast('Обновляю…');ntLoad(true)},
async phref(){toast('Обновляю…');phLoad(true)},
refresh(){const b=$('#rfbtn'),now=Date.now();
 if(RFH.busy)return;
 if(now-RFH.last<2500){RFH.last=0;snd.tap();toast('Перезагружаю…');setTimeout(()=>location.reload(),120);return}
 RFH.last=now;RFH.busy=1;if(b)b.classList.add('spin');try{snd.tap();vib(12)}catch(e){}
 // 1) данные: сбрасываем кэш чтения и заново открываем живые потоки — всё приходит свежим; 2) проверяем новую версию приложения; 3) уведомления
 try{hidAt=Date.now()-16000;wake()}catch(e){}
 try{navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})}catch(e){}
 try{nfLoad(true);nfEnsure()}catch(e){}try{if(isAdmin())ntLoad(true)}catch(e){}
 setTimeout(()=>{RFH.busy=0;if(b)b.classList.remove('spin');toast('✓ Обновлено · нажмите ещё раз — полная перезагрузка')},650)},
ghost(){if(!isAdmin())return need();const on=!ghOn();LS.set('vip3-ghost',on?1:0);rGhost();snd.tap();vib(on?[20,30,20]:15);
 if(on){ghClear();toast('👻 Невидимка: вас не видно в «В сети» и в наборе заказа')}else{toast('Вы снова видны команде');try{presSend(true);liveSoon()}catch(e){}}},
async tmstart(id){const t=((DATA.prep||{})[pd]||{})[id];if(!t||!(t.dur>0)||t.done||isObs())return;const me=presMe(),end=Date.now()+Math.round(t.dur*6e4),day0=pd;
 mut('PATCH',`prep/${day0}/${id}`,{tm:end,tb:me?{id:me.id,n:me.n}:null});snd.ok();vib(25);
 tok().then(()=>api('PUT','push/out/tm_'+day0+'_'+id,{at:end,ti:'⏱ '+String(t.t).slice(0,70),b:'Время вышло ('+t.dur+' мин)'+(me?' · запустил '+String(me.n).slice(0,30):''),to:'team',k:'tm',u:nfUid(),by:me?String(me.n).slice(0,40):''})).then(()=>wkPoke()).catch(()=>{});
 toast('⏱ Таймер '+t.dur+' мин · сигнал получит вся команда'+(NF.on?'':' · включите 🔔 вверху, чтобы сигнал пришёл и вам при закрытом приложении'))},
async tmstop(id){const t=((DATA.prep||{})[pd]||{})[id];if(!t)return;tmDrop(pd,id);snd.tap();toast('Таймер остановлен')},
tmack(id){tmDrop(pd,id);snd.tap()},
tmok(){const c=TM.cur;if(c)tmDrop(c.d||pd,c.id);else tmBarOff();snd.tap();tmBarOff()},
qdset(v){const e=$('#qd');if(!e)return;e.value=String(e.value)===String(v)?'':String(v);snd.tap();vib(8)}});
// ---------- 9.8.0: заказ одним листом A4 (картинка / PDF) для отправки в мессенджер ----------
let ORDCUR=null;const IMG={blob:null,url:'',o:null,fresh:false,name:'',cv:null,pdf:null,tk:0,logo:null};
const A4W=1654,A4H=2339;
const ordGroups=o=>{const cs=[...BASE,...Object.entries(cat0().groups||{}).map(([k,v])=>[k,v.n,'📦'])],seen=new Set(),ug=(a,b)=>(b.urg?1:0)-(a.urg?1:0),G=[];
for(const[id,n,e]of cs){const g=o.items.filter(i=>i.c===id);if(!g.length)continue;g.forEach(i=>seen.add(i.id));G.push({h:e+' '+n,rows:g.slice().sort((a,b)=>ug(a,b)||COL.compare(a.n,b.n))})}
const r=o.items.filter(i=>!seen.has(i.id));if(r.length)G.push({h:'📦 Другое',rows:r.slice().sort(ug)});return G};
const ordExtra=o=>{if(o.date!==dAdd(1))return'';const date=dAdd(0),rows=woRows(date),p=[];if(rows.length)p.push(writeoffMessage(date,rows));const tb=tomorrowBlock();if(tb)p.push(tb);return p.join('\n\n')};
const loadImg=src=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src});
const cvBlob=(cv,type,q)=>new Promise(res=>{try{cv.toBlob(b=>res(b),type,q)}catch(e){res(null)}});
// ---- 9.9.5: лист A4 — всё на одной странице, крупный шрифт, колонки «газетой» ----
function exParse(text){const S=[];let cur=null,sub=null;
const open=h=>{cur={h,subs:[],note:[],foot:'',closed:0};S.push(cur);sub=null};
const mkSub=h=>{sub={h,lines:[]};cur.subs.push(sub);return sub};
String(text||'').split('\n').forEach(raw=>{const t=raw.replace(/\s+$/,'');if(!t.trim())return;
if(t.charAt(0)==='•'){if(!cur)open('');if(!sub)mkSub('');sub.lines.push(t.slice(1).trim());return}
if(/^Всего:/.test(t)){if(!cur)open('');cur.foot=t;cur.closed=1;sub=null;return}
if(/^(📝|💬|🔒)/.test(t)){if(!cur)open('');cur.note.push(t);return}
if(cur&&!cur.closed&&/^⏰/.test(cur.h)){if(!sub)mkSub('');sub.lines.push(t);return}
const named=cur&&!cur.closed&&((!cur.subs.length&&!cur.note.length)||cur.subs.some(s=>s.h));
if(named){mkSub(t);return}open(t)});
return S.filter(s=>s.h||s.subs.length||s.note.length||s.foot)}
async function ordCanvas(o,extra){
const W=A4W,H=A4H,M=84,FF='system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
const ink='#16130f',mu='#6b6258',red='#c81e1e',ln='#cfc6b8',band='#f1eadf';
x.fillStyle='#fff';x.fillRect(0,0,W,H);x.textBaseline='alphabetic';x.textAlign='left';
const logo=IMG.logo||(IMG.logo=await loadImg('logo-ink.png'));let hx=M;if(logo){const lh=118,lw=Math.round(logo.width*lh/logo.height);x.drawImage(logo,M,M-8,lw,lh);hx=M+lw+30}
x.fillStyle=ink;x.font='800 56px '+FF;x.fillText(o.noOrder?'СВОДКА · '+day(dAdd(0)).toUpperCase():'ЗАКАЗ · '+day(o.date).toUpperCase(),hx,M+52);
x.fillStyle=mu;x.font='600 30px '+FF;x.fillText('ВИАЙПИ РЕСТОБАР КУХНЯ',hx,M+96);
x.textAlign='right';x.fillStyle=ink;x.font='700 38px '+FF;x.fillText(String(o.cook&&o.cook.n||''),W-M,M+44);x.fillStyle=mu;x.font='500 28px '+FF;x.fillText((o.cook&&o.cook.r?o.cook.r+' · ':'')+(o.noOrder?'сформировано в ':'оформлен в ')+tm(o.noOrder?Date.now():o.created),W-M,M+88);x.textAlign='left';
x.fillStyle=ink;x.fillRect(M,M+128,W-2*M,5);const top=M+128+5+34;
const wrap=(t,w)=>{const out=[];String(t).split('\n').forEach(par=>{if(!par.trim()){out.push('');return}let line='';par.split(/\s+/).forEach(wd=>{const tr=line?line+' '+wd:wd;if(x.measureText(tr).width>w&&line){out.push(line);line=wd}else line=tr});out.push(line)});return out};
// низ листа: итог, комментарий, закрытие кухни
const nu=o.items.filter(i=>i.urg).length;let foot=[];
if(o.note){x.font='500 30px '+FF;foot=wrap('💬 '+o.note,W-2*M-40)}
const footH=96+(foot.length?foot.length*40+30:0);
const AV=H-M-footH-top-8;
const G=o.noOrder?[]:ordGroups(o),EX=extra?exParse(extra):[];
// --- заказ: колонки с группами ---
const OC=new Map();
const flowO=(fs,cols,T)=>{const lh=Math.round(fs*1.62),hh=Math.round(fs*2.0),cw=(W-2*M-(cols-1)*56)/cols,A=[[]];let y=0,mx=0;
for(const g of G){let first=true,started=false;for(const r of g.rows){if(y+(first?hh+lh:lh)>T&&y>0){mx=Math.max(mx,y);A.push([]);y=0;first=true;if(A.length>cols)return null}
if(first){A[A.length-1].push({k:'h',t:g.h+(started?' (прод.)':''),y});y+=hh;first=false}A[A.length-1].push({k:'r',r,y});y+=lh;started=true}}
mx=Math.max(mx,y);if(mx>T)return null;return{A,lh,hh,cw,fs,H:mx}};
const minO=(fs,cols)=>{const key=fs+'/'+cols;if(OC.has(key))return OC.get(key);let res=null;const inf=flowO(fs,1,1e9);
if(inf){if(cols===1)res=inf;else{let lo=Math.round(fs*3.7),hi=inf.H;while(lo<=hi){const m=(lo+hi)>>1,f=flowO(fs,cols,m);if(f){res=f;hi=m-1}else lo=m+1}}}OC.set(key,res);return res};
// --- справка: заголовки, пункты с «приглушённым» хвостом, 2 колонки ---
const EW=(W-2*M-56)/2,UC=new Map();
const fontK=(k,fe)=>k?'500 '+Math.round(fe*.88)+'px '+FF:'600 '+fe+'px '+FF;
const richRows=(txt,fe,w)=>{const parts=String(txt).split(' · '),main=parts.shift(),ws=main.split(/\s+/).filter(Boolean).map(t=>({t,k:0}));
if(parts.length){parts.join(' · ').split(/\s+/).filter(Boolean).forEach((t,i)=>ws.push(i?{t,k:1}:{t:'· '+t,k:1,s:t}))}
x.font=fontK(0,fe);const sp=x.measureText(' ').width,rows=[];let row=[],cx=0;
for(const wd of ws){x.font=fontK(wd.k,fe);let tt=wd.t,ww=x.measureText(tt).width;if(row.length&&cx+sp+ww>w){rows.push(row);row=[];cx=0}
if(!row.length&&wd.s){tt=wd.s;ww=x.measureText(tt).width}const px=row.length?cx+sp:0;row.push({t:tt,k:wd.k,x:px});cx=px+ww}
if(row.length)rows.push(row);return rows.length?rows:[[]]};
const exUnits=(fe,lim)=>{const key=fe+'/'+(lim||0);if(UC.has(key))return UC.get(key);const U=[],lhE=Math.round(fe*1.36),gI=Math.round(fe*.14),tw=EW-Math.round(fe*.62);
const add=u=>U.push(u);
for(const s of EX){if(s.h){x.font='800 '+fe+'px '+FF;const r=wrap(s.h,EW-28),l1=Math.round(fe*1.25),pad=Math.round(fe*.3);add({k:'h1',rows:r,l:l1,pad,h:pad*2+r.length*l1,keep:1})}
for(const sb of s.subs){if(sb.h){const f2=Math.round(fe*.96);x.font='800 '+f2+'px '+FF;const r=wrap(sb.h,EW-10),l2=Math.round(fe*1.3);add({k:'h2',rows:r,l:l2,f:f2,h:r.length*l2+Math.round(fe*.28),keep:1})}
for(const ln1 of sb.lines){const r=richRows(ln1,fe,tw);add({k:'it',rows:r,l:lhE,h:r.length*lhE+gI})}}
for(const nt of s.note){x.font='500 '+Math.round(fe*.92)+'px '+FF;const r=wrap(nt,EW-8);add({k:'nt',rows:r,l:Math.round(fe*1.3),h:r.length*Math.round(fe*1.3)+gI})}
if(s.foot){if(U.length&&U[U.length-1].k==='it')U[U.length-1].keep=1;x.font='700 '+Math.round(fe*.96)+'px '+FF;const r=wrap(s.foot,EW-8);add({k:'ft',rows:r,l:Math.round(fe*1.3),h:r.length*Math.round(fe*1.3)+Math.round(fe*.2)})}
add({k:'gap',h:Math.round(fe*.62)})}
while(U.length&&U[U.length-1].k==='gap')U.pop();
let out=U;if(lim&&lim<U.length){out=U.slice(0,lim);while(out.length&&(out[out.length-1].k==='gap'||out[out.length-1].keep))out.pop();x.font='600 '+Math.round(fe*.92)+'px '+FF;out.push({k:'nt',rows:['… полный текст — в сообщении'],l:Math.round(fe*1.3),h:Math.round(fe*1.3)+gI})}
UC.set(key,out);return out};
const exFlow=(U,cols,T)=>{const C=[[]];let y=0,mx=0;
for(let i=0;i<U.length;i++){const u=U[i];if(u.k==='gap'){if(y>0&&y+u.h<=T){C[C.length-1].push({u,y});y+=u.h}continue}
let need=u.h;if(u.keep){let j=i+1;while(U[j]&&U[j].k==='gap')j++;if(U[j])need+=U[j].h;if(U[j]&&U[j].keep){let q=j+1;while(U[q]&&U[q].k==='gap')q++;if(U[q])need+=U[q].h}}
if(y>0&&y+need>T){mx=Math.max(mx,y);C.push([]);y=0;if(C.length>cols)return null}
C[C.length-1].push({u,y});y+=u.h}
mx=Math.max(mx,y);if(mx>T)return null;return{C,H:mx}};
const exMin=(U,cols)=>{if(!U.length)return{C:[[]],H:0};let lo=Math.max(...U.map(u=>u.h)),hi=U.reduce((a,u)=>a+u.h,0)+10,best=null;while(lo<=hi){const m=(lo+hi)>>1,f=exFlow(U,cols,m);if(f){best=f;hi=m-1}else lo=m+1}return best};
const GAPS=34,LAB=52;
const pair=(fo,fe,lim)=>{let ex=null,Hx=0;if(EX.length){ex=exMin(exUnits(fe,lim),2);if(!ex)return null;Hx=ex.H}
const lab=G.length&&EX.length?LAB:0,room=AV-(Hx?Hx+(G.length?GAPS+lab:0):0);if(room<0)return null;
let oL=null;if(G.length){for(let c=1;c<=3&&!oL;c++){const r=minO(fo,c);if(r&&r.H<=room)oL=r}if(!oL)return null}
return{fo,fe,oL,ex,Hx,lab}};
let best=null;
if(G.length&&EX.length){for(let s=40;s>=13&&!best;s--)best=pair(Math.min(46,Math.round(s*1.3)),s);
if(best){for(;;){let ch=0,t;if(best.fe+1<=Math.min(best.fo,42)&&(t=pair(best.fo,best.fe+1))&&t.oL.A.length<=best.oL.A.length){best=t;ch=1}if(best.fo+1<=46&&(t=pair(best.fo+1,best.fe))&&t.oL.A.length<=best.oL.A.length){best=t;ch=1}if(!ch)break}
for(let d=1;d<=5&&best.oL.A.length>1;d++){const t=pair(best.fo,best.fe-d);if(t&&t.oL.A.length<best.oL.A.length){best=t;break}}}}
else if(G.length){for(let f=54;f>=12&&!best;f--)best=pair(f,0)}
else if(EX.length){for(let f=46;f>=13&&!best;f--)best=pair(0,f)}
if(!best&&(G.length||EX.length)){const fe=EX.length?14:0,fo=G.length?18:0,n=EX.length?exUnits(fe).length:0;
if(n){for(let lim=n-1;lim>0&&!best;lim--)best=pair(fo,fe,lim)}
if(!best&&G.length){for(let f=17;f>=11&&!best;f--)best=pair(f,fe,EX.length?3:0)}
if(!best&&G.length)best={fo:11,fe:0,oL:flowO(11,3,1e9)||flowO(11,1,1e9),ex:null,Hx:0,lab:0}}
if(best&&best.oL){const{A,lh,hh,cw,fs}=best.oL,bs=Math.round(fs*.74);
A.forEach((col,ci)=>{const cx=M+ci*(cw+56);col.forEach(u=>{const y0=top+u.y;
if(u.k==='h'){x.fillStyle=band;x.fillRect(cx,y0,cw,hh-6);x.fillStyle=ink;x.textAlign='left';let hf=Math.round(fs*.92),ht=u.t;const hw=cw-28;x.font='800 '+hf+'px '+FF;while(hf>Math.round(fs*.6)&&x.measureText(ht).width>hw){hf--;x.font='800 '+hf+'px '+FF}if(x.measureText(ht).width>hw){while(ht.length>2&&x.measureText(ht+'…').width>hw)ht=ht.slice(0,-1);ht+='…'}x.fillText(ht,cx+14,y0+Math.round(hh*.66));return}
const r=u.r,base=y0+Math.round(lh*.7),qty=fmtQ(r.qty)+' '+(r.u||''),urg=!!r.urg;
x.strokeStyle=urg?red:ink;x.lineWidth=3;x.strokeRect(cx+4,base-bs+3,bs,bs);
x.font='800 '+fs+'px '+FF;x.textAlign='right';const qw=x.measureText(qty).width;x.fillStyle=urg?red:ink;x.fillText(qty,cx+cw,base);
x.textAlign='left';x.font=(urg?'800 ':'600 ')+fs+'px '+FF;let nx=cx+bs+22;
if(urg){x.fillStyle=red;x.beginPath();x.arc(nx+fs*.3,base-fs*.32,fs*.3,0,7);x.fill();x.fillStyle='#fff';x.font='900 '+Math.round(fs*.5)+'px '+FF;x.textAlign='center';x.fillText('!',nx+fs*.3,base-fs*.16);x.textAlign='left';x.font='800 '+fs+'px '+FF;nx+=fs*.8}
let nm=String(r.n),mw=cw-(nx-cx)-qw-28;x.fillStyle=urg?red:ink;
if(x.measureText(nm).width>mw){while(nm.length>1&&x.measureText(nm+'…').width>mw)nm=nm.slice(0,-1);nm+='…'}
x.fillText(nm,nx,base);const ew=x.measureText(nm).width;
x.strokeStyle=ln;x.lineWidth=2;x.setLineDash([2,8]);x.beginPath();x.moveTo(nx+ew+12,base-4);x.lineTo(cx+cw-qw-14,base-4);x.stroke();x.setLineDash([])})})}
if(best&&best.ex&&best.ex.C&&best.fe){const fe=best.fe;let ey=top+(best.oL?best.oL.H+GAPS:0);
if(best.oL&&best.lab){x.fillStyle=mu;x.font='800 26px '+FF;x.textAlign='left';const lt='СПРАВКА КУХНИ';x.fillText(lt,M,ey+30);const lw=x.measureText(lt).width;x.strokeStyle=ln;x.lineWidth=2;x.beginPath();x.moveTo(M+lw+18,ey+20);x.lineTo(W-M,ey+20);x.stroke();ey+=best.lab}
best.ex.C.forEach((col,ci)=>{const cx=M+ci*(EW+56);col.forEach(({u,y})=>{const y0=ey+y;x.textAlign='left';
if(u.k==='h1'){x.fillStyle=band;x.fillRect(cx,y0,EW,u.h-4);x.fillStyle=ink;x.font='800 '+fe+'px '+FF;u.rows.forEach((t,i)=>x.fillText(t,cx+14,y0+u.pad+(i+1)*u.l-Math.round(u.l*.24)))}
else if(u.k==='h2'){x.fillStyle=ink;x.font='800 '+u.f+'px '+FF;u.rows.forEach((t,i)=>x.fillText(t,cx+4,y0+(i+1)*u.l-Math.round(u.l*.2)));x.strokeStyle=ln;x.lineWidth=2;x.beginPath();x.moveTo(cx,y0+u.h-3);x.lineTo(cx+EW,y0+u.h-3);x.stroke()}
else if(u.k==='it'){const tx=cx+Math.round(fe*.62);x.fillStyle=ink;x.beginPath();x.arc(cx+Math.round(fe*.16),y0+Math.round(u.l*.55),Math.max(3,Math.round(fe*.1)),0,7);x.fill();
u.rows.forEach((row,ri)=>{const base=y0+ri*u.l+Math.round(u.l*.76);row.forEach(w=>{x.font=fontK(w.k,fe);x.fillStyle=w.k?mu:ink;x.fillText(w.t,tx+w.x,base)})})}
else if(u.k==='nt'){x.fillStyle=mu;x.font='500 '+Math.round(fe*.92)+'px '+FF;u.rows.forEach((t,i)=>x.fillText(t,cx+4,y0+(i+1)*u.l-Math.round(u.l*.22)))}
else if(u.k==='ft'){x.fillStyle=ink;x.font='700 '+Math.round(fe*.96)+'px '+FF;u.rows.forEach((t,i)=>x.fillText(t,cx+4,y0+(i+1)*u.l-Math.round(u.l*.22)))}})})}
// подвал
const fb=H-M-footH+20;x.fillStyle=ink;x.fillRect(M,fb,W-2*M,3);x.font='800 40px '+FF;if(!o.noOrder)x.fillText('Всего: '+o.items.length+' поз.'+(nu?' · срочно: '+nu:''),M,fb+58);
if(o.closed){x.textAlign='right';x.fillStyle=mu;x.font='600 28px '+FF;x.fillText('Кухня закрыта ✓ · проверил: '+(o.cook&&o.cook.n||''),W-M,fb+56);x.textAlign='left'}
if(foot.length){x.fillStyle=ink;x.font='500 30px '+FF;foot.forEach((t,i)=>x.fillText(t,M,fb+104+i*40))}
return cv}
async function pdfFromCanvas(cv){const jb=await cvBlob(cv,'image/jpeg',.92);if(!jb)return null;const jpg=new Uint8Array(await jb.arrayBuffer()),enc=new TextEncoder(),parts=[],offs=[];let len=0;
const add=u=>{parts.push(u);len+=u.length},addS=t=>add(enc.encode(t)),obj=(n,b)=>{offs[n]=len;addS(n+' 0 obj\n'+b+'\nendobj\n')};
addS('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>');
offs[4]=len;addS('4 0 obj\n<</Type/XObject/Subtype/Image/Width '+cv.width+'/Height '+cv.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>\nstream\n');add(jpg);addS('\nendstream\nendobj\n');
const cs='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';obj(5,'<</Length '+cs.length+'>>\nstream\n'+cs+'\nendstream');
const xo=len;let xr='xref\n0 6\n0000000000 65535 f \n';for(let i=1;i<=5;i++)xr+=String(offs[i]).padStart(10,'0')+' 00000 n \n';addS(xr+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+xo+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'})}
const imgDownload=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6000)};
async function imgBuild(o0,sel,orderIn){const dl=$('#dimg'),tk=++IMG.tk;IMG.blob=null;IMG.cv=null;IMG.pdf=null;
$('#imgp').hidden=true;$('#imgbusy').hidden=false;dl.classList.add('busy');if(!dl.open)dl.showModal();
await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(f,0));setTimeout(f,120)});
let cv=null,o=o0;try{if(sel){o=orderIn?{...o0,closed:!!sel.close}:{...o0,items:[],noOrder:true,closed:!!sel.close};cv=await ordCanvas(o,composeExtra(o0,sel))}else cv=await ordCanvas(o,ordExtra(o))}catch(e){errAdd(e&&e.message,'ordCanvas')}
const b=cv&&await cvBlob(cv,'image/png');if(tk!==IMG.tk||!dl.open)return 0;
if(!b){snd.warn();toast('Не удалось создать картинку');dl.classList.remove('busy');try{dl.close()}catch(e){}return 0}
IMG.cv=cv;IMG.blob=b;IMG.o=o;IMG.name=(o.noOrder?'svodka-':'zakaz-')+(o.noOrder?dAdd(0):o.date)+'.png';if(IMG.url)URL.revokeObjectURL(IMG.url);IMG.url=URL.createObjectURL(b);$('#imgp').src=IMG.url;$('#imgp').hidden=false;$('#imgbusy').hidden=true;dl.classList.remove('busy');
setTimeout(()=>{if(IMG.tk===tk&&IMG.cv===cv)pdfFromCanvas(cv).then(p=>{if(IMG.tk===tk&&IMG.cv===cv)IMG.pdf=p},()=>{})},700);return 1}
const ordFinish=o=>{o.copied=true;upsert(o);L.draft=blank(L.draft.cook);saveL();IMG.tk++;try{$('#dimg').close()}catch(e){}try{$('#dsn').close()}catch(e){}try{if($('#dc').open)$('#cn').click()}catch(e){}try{$('#dr').close()}catch(e){}rAll();snd.ok();vib([60,40,60]);toast('✓ Отправлено и сохранено в истории')};
async function imgShareFile(blob,name,type){const f=new File([blob],name,{type});
try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:IMG.o.noOrder?'Сводка кухни · '+day(dAdd(0)):'Заказ на '+day(IMG.o.date)});return 1}}catch(e){if(e&&e.name==='AbortError')return -1;snd.warn();toast('Не удалось открыть «Поделиться». Нажмите «Скачать»');return -1}
imgDownload(blob,name);toast('Файл сохранён — отправьте его из галереи или «Файлов» в мессенджер');return 0}
Object.assign(ACT,{
async ordimg(){if(!ORDCUR)return;IMG.fresh=!!ORDCUR.orderIn;await imgBuild(ORDCUR.o,ORDCUR.sel,ORDCUR.orderIn)},
async himg(id){const o=ords().find(x=>x.id===id);if(!o)return;IMG.fresh=false;await imgBuild(o)},
async snshare(){const S=SN;if(!S.o||S.busy)return;S.busy=1;try{const text=S.build(),title=snTitle();
if(!S.blob){if(navigator.share){try{await navigator.share({text,title});snDone('share')}catch(e){if(!e||e.name!=='AbortError'){snd.warn();toast('Не удалось открыть «Поделиться». Нажмите «Копировать текст»')}}}else{if(await clip(text))snDone('copy');else{snd.warn();toast('Не удалось скопировать')}}return}
const f=new File([S.blob],S.name,{type:'image/png'});let can=0;try{can=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
if(can){try{navigator.clipboard.writeText(text).catch(()=>{})}catch(e){}
try{await navigator.share({files:[f],text,title});snDone('share')}catch(e){if(e&&e.name==='AbortError')return;snd.warn();toast('Не удалось открыть «Поделиться». Нажмите «Копировать текст» или «Скачать картинку»')}return}
const ok=await clip(text);imgDownload(S.blob,S.name);snDone('fallback',ok?'Текст скопирован, картинка сохранена — отправьте их вместе из мессенджера':'Картинка сохранена; текст скопировать не удалось')}finally{S.busy=0}},
async sncopy(){const S=SN;if(!S.o||S.busy)return;S.busy=1;try{const m=S.build();if(!await clip(m)){snd.warn();toast('Не удалось скопировать. Разрешите доступ к буферу');return}
snDone('copy',m.length>4000?`Скопировано (${m.length} симв.). Мессенджеры режут сообщения длиннее ~4000 символов`:'')}finally{S.busy=0}},
async snimgonly(){const S=SN;if(!S.o||!S.blob||S.busy)return;S.busy=1;try{IMG.blob=S.blob;IMG.cv=S.cv;IMG.o=S.oo;IMG.name=S.name;IMG.fresh=S.orderIn;const r=await imgShareFile(S.blob,S.name,'image/png');if(r===1)snDone('img')}finally{S.busy=0}},
async snpdf(){const S=SN;if(!S.o||!S.cv||S.busy)return;S.busy=1;try{IMG.cv=S.cv;IMG.o=S.oo;IMG.name=S.name;IMG.fresh=S.orderIn;let p=S.pdf;if(!p){toast('Готовлю PDF…');p=await pdfFromCanvas(S.cv);S.pdf=p}if(!p){snd.warn();toast('Не удалось создать PDF');return}const r=await imgShareFile(p,S.name.replace(/\.png$/,'.pdf'),'application/pdf');if(r===1)snDone('img')}finally{S.busy=0}},
snsave(){const S=SN;if(!S.blob)return;imgDownload(S.blob,S.name);snd.ok();toast('✓ Картинка сохранена')},
snzoom(){const S=SN;if(!S.blob)return;snd.tap();IMG.tk++;IMG.blob=S.blob;IMG.cv=S.cv;IMG.o=S.oo;IMG.name=S.name;IMG.fresh=S.orderIn;IMG.pdf=S.pdf;if(IMG.url)URL.revokeObjectURL(IMG.url);IMG.url=URL.createObjectURL(S.blob);const dl=$('#dimg');$('#imgp').src=IMG.url;$('#imgp').hidden=false;$('#imgbusy').hidden=true;dl.classList.remove('busy');if(!dl.open)dl.showModal()},
snclose(){snd.tap();const d=$('#dsn');if(d.open)d.close()},
dxc(id){const d=id&&document.getElementById(id);if(!d||!d.open)return;snd.tap();const CK=['close','clno','imgclose','ttlclose','ttsclose','pidno'],alt=[...d.querySelectorAll('button[data-a]')].find(b=>!b.classList.contains('dx')&&CK.includes(b.dataset.a)&&!b.disabled&&!b.closest('[hidden]'));
if(alt){alt.click();return}try{d.dispatchEvent(new Event('cancel',{cancelable:true}))}catch(e){}if(d.open)d.close()},
async imgshare(){if(!IMG.blob)return;const r=await imgShareFile(IMG.blob,IMG.name,'image/png');if(r===1){if(IMG.fresh)ordFinish(IMG.o);else{snd.ok();toast('✓ Готово')}}},
async imgpdf(){if(!IMG.cv)return;let p=IMG.pdf;if(!p){toast('Готовлю PDF…');p=await pdfFromCanvas(IMG.cv)}if(!p){snd.warn();toast('Не удалось создать PDF');return}const r=await imgShareFile(p,IMG.name.replace(/\.png$/,'.pdf'),'application/pdf');if(r===1){if(IMG.fresh)ordFinish(IMG.o);else{snd.ok();toast('✓ Готово')}}},
imgclose(){snd.tap();IMG.tk++;$('#dimg').close()},
imgsave(){if(!IMG.blob)return;imgDownload(IMG.blob,IMG.name);snd.ok();toast('✓ Картинка сохранена')},
async imgcopy(){try{await navigator.clipboard.write([new ClipboardItem({'image/png':IMG.blob})]);snd.ok();toast('✓ Картинка скопирована — вставьте в чат')}catch(e){snd.warn();toast('Этот браузер не копирует картинки. Нажмите «Скачать»')}}});
// ---------- 9.8.0: наблюдатель и утверждения ----------
const AP={dirty:0,g:[],n:0,cfg:null,t:0,busy:0,err:'',mx:-1,mp:null,raw:{},ob:{},obT:0};
// 9.9.6: шеф видит НЕ коды, а «кто / что / сколько / когда». Описание строится у шефа из самих данных (названия, количества, даты).
const APF={t:'название',q:'количество',g:'раздел',k:'категория',dur:'время, мин',title:'название',guests:'гостей',tm:'время',time:'время',note:'заметка',n:'название'};
const apCtxKey=p=>{const a=String(p).split('/');return /^(prep|writeoffs|prepMeta)$/.test(a[0])&&a[1]?a[0]+'/'+a[1]:/^(receipts|orders)$/.test(a[0])&&a[1]?a[0]+'/'+a[1]:''};
function apCtxAt(p){const C=AP.ctx||{},a=String(p).split('/');for(let n=Math.min(a.length,3);n>=1;n--){const k=a.slice(0,n).join('/');if(C[k]!==undefined){let o=C[k];for(const x of a.slice(n)){if(o==null||typeof o!=='object')return null;o=o[x]}return o===undefined?null:o}}return null}
async function apCtxLoad(){const need=new Set();Object.values(AP.raw||{}).forEach(x=>{if(!x||typeof x!=='object')return;const k=apCtxKey(x.p);if(k&&atPath(k)==null&&!(AP.ctx&&AP.ctx[k]!==undefined))need.add(k)});
if(!need.size)return;AP.ctx=AP.ctx||{};await Promise.all([...need].slice(0,16).map(k=>jget(k).then(d=>{AP.ctx[k]=d==null?null:d},()=>{})))}
function apHuman(i){try{
const m=String(i.m||''),p=String(i.p||''),a=p.split('/');let v=null;if(typeof i.v==='string'&&i.v){try{v=JSON.parse(i.v)}catch(e){}}else if(i.v&&typeof i.v==='object')v=i.v;
const old=atPath(p)||apCtxAt(p),nm=o=>o&&typeof o==='object'?String(o.t||o.n||o.title||o.name||'').trim():'',qu=(q,u)=>q===undefined||q===null||q===''?'':fmtQ(q)+(u?' '+u:''),
dS=RXD.test(a[1]||'')?day(a[1]):'',inDay=dS?' · '+dS:'',isO=!!v&&typeof v==='object',nmv=isO?nm(v):'',W=x=>{x=String(x||'');return x.length>60?x.slice(0,59)+'…':x},
diff=(o,vv)=>Object.keys(vv).filter(k=>APF[k]&&vv[k]!==null&&typeof vv[k]!=='object').map(k=>APF[k]+': '+(o&&o[k]!==undefined&&o[k]!==''&&typeof o[k]!=='object'?W(o[k])+' → ':'')+W(vv[k])).join('; ');
switch(a[0]){
case'draft':return String(i.d||'');
case'prep':{if(a.length!==3)break;const ti=nm(old)||nmv||'заготовка';
if(m==='DELETE')return'🗑 Удалил заготовку «'+W(ti)+'»'+inDay;
if(m==='PUT'&&isO)return'➕ Добавил заготовку «'+W(nmv||ti)+'»'+(v.q?' — '+v.q:'')+(v.dur?' · ⏱ '+v.dur+' мин':'')+(v.g==='banq'||v.bq?' · банкет':'')+inDay;
if(m==='PATCH'&&isO){if('done'in v)return v.done?'✅ Отметил выполненной: «'+W(ti)+'»'+(v.by&&v.by.n?' — '+v.by.n:'')+inDay:'↩️ Снял отметку «выполнено»: «'+W(ti)+'»'+inDay;
if('sd'in v)return v.sd?'🍽 Отметил «подано»: «'+W(ti)+'»'+inDay:'↩️ Снял «подано»: «'+W(ti)+'»'+inDay;
if('sv'in v)return v.sv?'🕗 Время подачи «'+W(ti)+'»: '+v.sv+inDay:'🕗 Убрал время подачи «'+W(ti)+'»'+inDay;
if('by'in v&&Object.keys(v).length===1)return v.by&&v.by.n?'👤 Назначил «'+W(ti)+'»: '+v.by.n+inDay:'👤 Снял исполнителя «'+W(ti)+'»'+inDay;
if('tm'in v)return v.tm?'⏱ Запустил таймер «'+W(ti)+'»':'⏱ Остановил таймер «'+W(ti)+'»';
const d=diff(old,v);if(d)return'✏️ Изменил «'+W(ti)+'»: '+d+inDay;return''}
break}
case'receipts':{const o=ords().find(x=>x.id===a[1]),od=o?' · заказ на '+day(o.date):'';let ls=[];try{ls=o?rcLines(o):[]}catch(e){}const lo=iid=>ls.find(x=>x.iid===iid);
if(a.length===2){if(isO&&'courier'in v)return'🚚 Курьер/поставщик: '+(v.courier?'«'+W(v.courier)+'»':'очистил')+od;return''}
if(a[2]==='rows'&&a[4]==='e'){const l=lo(a[3]),n=l?l.it.n:'товар';if(m==='DELETE')return'🗑 Удалил запись приёмки: «'+W(n)+'»'+(old&&old.q?' — '+qu(old.q,old.u):'')+od;
if(isO)return'📦 Принял «'+W(n)+'» — '+qu(v.q,v.u)+(l&&l.qty?' (заказано '+qu(l.qty,l.it.u)+')':'')+(v.nt?' · '+W(v.nt):'')+od;break}
if(a[2]==='rows'&&a.length===4){const l=lo(a[3]),n=l?l.it.n:'товар';if(isO&&'x'in v)return v.x?'🚫 «'+W(n)+'»: остаток не привезут'+od:'↩️ Снял «не привезут»: «'+W(n)+'»'+od;return''}
if(a[2]==='extra'){if(m==='DELETE')return'🗑 Удалил «сверх заказа»: «'+W(nm(old))+'»'+od;if(isO)return'➕ Принято сверх заказа: «'+W(v.n)+'» — '+qu(v.q,v.u)+od}
break}
case'orders':{if(m==='PATCH'&&isO&&v.copied)return'📋 Отметил заказ скопированным';if(m==='PUT'&&isO)return'📨 Отправил заказ'+(v.date?' на '+day(v.date):'');break}
case'writeoffs':{if(a.length!==3)break;const nmw=old&&old.name?old.name:isO&&v.name?v.name:'товар';
if(m==='DELETE')return'🗑 Удалил запись списания: «'+W(nmw)+'»'+(old&&old.qty?' — '+qu(old.qty,old.unit):'')+inDay;
if(m==='PUT'&&isO)return'🗑 Списание: «'+W(v.name)+'» — '+qu(v.qty,v.unit)+(v.reason?' · '+woReason(v.reason):'')+(v.note?' · '+W(v.note):'')+inDay;
if(m==='PATCH'&&isO){if('done'in v)return v.done?'✅ Списание оформлено: «'+W(nmw)+'»'+inDay:'↩️ Снял «оформлено»: «'+W(nmw)+'»'+inDay;if('carried'in v)return'';const d=diff(old,v);return d?'✏️ Списание «'+W(nmw)+'»: '+d:''}break}
case'prepMeta':{if(a[2]==='b'&&a[3]){const bn=nm(old)||nmv||'Банкет';if(m==='DELETE')return'🗑 Удалил банкет «'+W(bn)+'»'+inDay;
if(isO){const d=diff(old,v);if(m==='PUT'&&!d)return'🎉 Создал банкет'+inDay;return'🎉 Банкет «'+W(bn)+'»'+(d?': '+d:'')+inDay}break}
if(a[2]==='guests')return'👥 Гостей'+inDay+': '+(m==='DELETE'||v===null?'очистил':String(v));
if(a[2]==='cf'||a[2]==='px')return'';
if(a.length===3&&isO){const d=diff(old,v);if(d)return'🎉 Банкет: '+d+inDay}break}
case'prepLibrary':{if(m==='DELETE')return'🗑 Удалил из архива заготовок: «'+W(nm(old))+'»';if(m==='PUT'&&isO)return'📚 Сохранил в архив заготовок: «'+W(nmv)+'»';return''}
case'prepPins':return m==='DELETE'?'📌 Открепил':'📌 Закрепил';
case'catalog':{if(a[1]==='custom'){if(m==='DELETE')return'🗑 Удалил товар из каталога: «'+W(nm(old))+'»';if(isO)return'🛒 Товар в каталоге: «'+W(v.n)+'»'+(v.u?' ('+v.u+')':'')}
if(a[1]==='hidden'){let pn='';try{const pr=prods().find(x=>ek(x.id)===a[2]);pn=pr?pr.n:''}catch(e){}return v?'🙈 Скрыл товар «'+W(pn||'товар')+'»':'👁 Вернул товар «'+W(pn||'товар')+'»'}
if(a[1]==='groups'&&isO)return'🗂 Группа каталога: «'+W(v.n)+'»';break}
case'prepCats':{if(isO&&v.n)return'🏷 Категория заготовок: «'+W(v.n)+'»';if(m==='DELETE')return'🗑 Удалил категорию заготовок: «'+W(nm(old))+'»';break}
case'plan':{if(a[1]==='groups'&&isO)return'⚙ Группа плана: «'+W(v.n)+'»';return'⚙ Изменил настройку плана'}
}
const AREA={prep:'Заготовки',prepMeta:'Банкет/гости',prepLibrary:'Архив заготовок',prepPins:'Закрепления',writeoffs:'Списания',plan:'План',orders:'Заказ',receipts:'Приёмка',catalog:'Каталог',prepCats:'Категории'}[a[0]]||a[0];
return'✏️ '+(m==='DELETE'?'Удалил':m==='PATCH'?'Изменил':'Записал')+' · '+AREA+inDay+(nmv?' · «'+W(nmv)+'»':'')}catch(e){return'✏️ Правка · '+String(i&&i.p||'').split('/')[0]}}
function apDesc(m,p,v){let j='';try{j=v===undefined||v===null?'':JSON.stringify(v)}catch(e){}return(apHuman({m,p,v:j})||'🔧 Служебное обновление ('+String(p).split('/')[0]+')').slice(0,200)}
function propose(m,p,v){if(Date.now()-gestT>4000)return;
if((OBS.cfg.mode||'view')!=='edit'||OBS.cfg.on===0){if(Date.now()-OBS.vt>1500){OBS.vt=Date.now();snd.warn();toast('👁 Режим просмотра: правки выключены')}return}
if(!gG||gG.t!==gestT)gG={t:gestT,id:uid()};
const t=Math.max(Date.now(),OBS.last+1);OBS.last=t;const rec={m,p,t,by:String(OBS.cfg.n||'Наблюдатель').slice(0,40),g:gG.id,d:apDesc(m,p,v)};if(OBS.nw)rec.u=myUid();
if(v!==undefined&&v!==null){let j='';try{j=JSON.stringify(v)}catch(e){}if(j.length>30000){toast('Слишком большая правка');return}rec.v=j}
const id=uid();OBS.ls.push({id,g:rec.g,d:rec.d,t});if(OBS.ls.length>60)OBS.ls.shift();LS.set('vip3-myprop',OBS.ls);
mut0('PUT','proposals/'+id,rec);if(DATA&&DATA.proposals)delete DATA.proposals;
if(Date.now()-OBS.nt>1500){OBS.nt=Date.now();snd.ok();toast('✎ Шеф получил: '+String(rec.d||'').replace(/^✏️\s*/,'').slice(0,70)+' — ждёт утверждения')}
rObs()}
function rObs(){const b=$('#obsbar');if(!b)return;const on=isObs();b.hidden=!on;obsShell();if(!on)return;
const e2=(OBS.cfg.mode||'view')==='edit',nn=OBS.nw&&OBS.cfg.n?OBS.cfg.n+' · ':'';b.textContent=(e2?'✎ Наблюдатель · '+nn+'правки идут шефу на утверждение':'👁 Наблюдатель · '+nn+'только просмотр')+(OBS.ls.length?' · ждут: '+OBS.ls.length:'');
const l=$('#obsl');if(l)l.innerHTML=OBS.ls.length?OBS.ls.slice().reverse().map(x=>`<div class="api">${esc(x.d||'')}<small> · ${esc(tm(x.t))}</small></div>`).join(''):'<p class="small">Нет правок, ожидающих утверждения.</p>';
const t=$('#obst');if(t)t.textContent=e2?'Вы можете менять данные: каждая правка уходит шефу и вступает в силу только после его утверждения.':'Сейчас включён режим просмотра: изменить данные нельзя.'}
async function obsTick(force){if(!isObs()||DEMO||!DB||OBS.busy)return;if(!force&&Date.now()-OBS.t<2e4)return;OBS.busy=1;
try{let c;if(OBS.nw){c=await jget('ob/'+myUid());if(!c||typeof c!=='object'){OBS.busy=0;gateOut('Доступ закрыт руководителем');return}c={n:c.n,mode:c.m==='edit'?'edit':'view',on:c.on===0?0:1,v:c.v&&typeof c.v==='object'?c.v:{}}}else{c=await jget('access/obs');c=c&&typeof c==='object'?c:{}}
const was=sig(OBS.cfg);OBS.cfg=c;LS.set('vip3-obscfg',OBS.cfg);OBS.t=Date.now();
if(OBS.cfg.on===0){OBS.busy=0;if(OBS.nw)gateOut('Доступ отключён руководителем');else{toast('Доступ наблюдателя выключен шефом');ACT.logout()}return}
if(sig(OBS.cfg)!==was){OBS.sk='';rObs();try{rAll()}catch(e){}}
if(OBS.ls.length){const d={},fail=new Set();
if(OBS.nw)await Promise.all(OBS.ls.slice(-25).map(async x=>{try{d[x.id]=await jget('proposals/'+x.id,'',true)}catch(e){fail.add(x.id)}}));else Object.assign(d,(await jget('proposals','',true))||{});
const keep=[];let ok=0,no=0;OBS.ls.forEach(x=>{const r=d[x.id];if(fail.has(x.id)){keep.push(x);return}if(r&&r.s==='ok'){ok++;obsSettle(x);return}if(r&&r.s==='no'){no++;obsSettle(x);return}if(!r&&Date.now()-x.t>3e5)return;keep.push(x)});
if(keep.length!==OBS.ls.length){OBS.ls=keep;LS.set('vip3-myprop',keep)}if(ok){snd.ok();toast('✓ Шеф утвердил: '+ok)}else if(no){snd.warn();toast('✕ Шеф отклонил: '+no)}}}catch(e){}
OBS.busy=0;rObs()}
// слой «корзина наблюдателя»: изменения корзины превращаются в запросы шефу; сама корзина ничего не отправляет (кнопок отправки у наблюдателя нет)
const obsNorm=(id,x)=>({id:String(x&&x.id||id).slice(0,60),n:String(x&&x.n||'').slice(0,80),c:String(x&&x.c||'').slice(0,40),u:String(x&&x.u||'').slice(0,16),qty:Math.round((Number(x&&x.qty)||0)*100)/100,...(x&&x.urg?{urg:1}:{}),...(x&&Array.isArray(x.fr)&&x.fr.length?{fr:x.fr.slice(0,20).map(f=>({o:String(f&&f.o||'').slice(0,40),i:String(f&&f.i||'').slice(0,40)}))}:{})});
const obsSnap=()=>{const o={};for(const[id,x]of Object.entries((L.draft&&L.draft.items)||{}))if(x&&Number(x.qty)>0)o[id]=obsNorm(id,x);return{items:o,note:String((L.draft&&L.draft.note)||'').trim().slice(0,200)}};
const obsBase=()=>OBS.base||(L.ob&&L.ob.base)||null;
function obsDraftSoon(){if(!isObs()||DEMO)return;clearTimeout(OBS.dt);OBS.dt=setTimeout(obsDraftFlush,1200)}
function sendDraftProp(m,p,v,d,g,sg){const t=Math.max(Date.now(),OBS.last+1);OBS.last=t;const rec={m,p,t,by:String(OBS.cfg.n||'Наблюдатель').slice(0,40),g,d:String(d).slice(0,200),u:myUid()};
if(v!==undefined&&v!==null){let j='';try{j=JSON.stringify(v)}catch(e){}if(j.length>30000)return 0;rec.v=j}
const id=uid();OBS.ls.push({id,g,d:rec.d,t,p,...(sg?{sg}:{})});if(OBS.ls.length>60)OBS.ls.shift();LS.set('vip3-myprop',OBS.ls);mut0('PUT','proposals/'+id,rec);if(DATA&&DATA.proposals)delete DATA.proposals;return id}
function obsDraftFlush(){OBS.dt=0;if(!isObs()||DEMO||!DB)return;
if(obsRO()||OBS.cfg.on===0){if(Object.keys(L.draft.items||{}).length||L.draft.note){L.draft=blank();OBS.base=null;L.ob=null;LS.set('vip3-local',L);try{rAll()}catch(e){}}return}
const cur=obsSnap(),b=obsBase();if(!b){OBS.base=cur;L.ob={base:cur};LS.set('vip3-local',L);return}
const ops=[],nm=x=>x.n+' — '+fmtQ(x.qty)+' '+x.u+(x.urg?' · 🚨 срочно':'');
for(const[id,x]of Object.entries(cur.items)){const y=b.items[id];if(y&&sig(y)===sig(x))continue;if(!/^[^\/.#$\[\]]{1,60}$/.test(id))continue;ops.push({m:'PUT',p:'draft/item/'+id,v:x,d:(y?'✎ Изменить в заказе: ':'➕ Добавить в заказ: ')+nm(x),sg:sig(x)})}
for(const id of Object.keys(b.items))if(!cur.items[id]&&/^[^\/.#$\[\]]{1,60}$/.test(id))ops.push({m:'DELETE',p:'draft/item/'+id,d:'➖ Убрать из заказа: '+b.items[id].n});
if(cur.note!==b.note)ops.push({m:'PUT',p:'draft/note',v:cur.note,d:'💬 Заметка к заказу: '+(cur.note||'(пусто)').slice(0,80)});
OBS.base=cur;L.ob={base:cur};LS.set('vip3-local',L);if(!ops.length)return;
const g=uid();let n=0;ops.forEach(o=>{if(sendDraftProp(o.m,o.p,o.v,o.d,g,o.sg))n++});if(n){snd.ok();toast('✎ Отправлено шефу на утверждение');rObs()}}
function obsSettle(x){if(!x||typeof x.p!=='string'||x.p.indexOf('draft/item/')!==0)return;const id=x.p.split('/')[2],b=obsBase();if(b&&b.items)delete b.items[id];
const cur=L.draft.items&&L.draft.items[id];if(cur&&x.sg&&sig(obsNorm(id,cur))===x.sg)delete L.draft.items[id];OBS.base=b;L.ob={base:b};LS.set('vip3-local',L);try{rAll()}catch(e){}}
obsDraftHook=()=>{if(ROLE==='obs')obsDraftSoon()};
function obsShell(){const on=isObs(),nw=on&&OBS.nw,ro=on&&obsRO(),k=sig([on,nw,ro,tab,OBS.cfg]);if(OBS.sk===k)return;OBS.sk=k;
const bd=document.body.classList;bd.toggle('obs',on);bd.toggle('obs-ro',ro);bd.toggle('obs-nw',nw);
let st=document.getElementById('obsro');if(ro){if(!st){st=document.createElement('style');st.id='obsro';st.textContent='body.obs-ro :is('+OBS_HIDE.map(a=>'[data-a="'+a+'"]').join(',')+',#padd,#dnbox){display:none!important}body.obs-ro :is('+OBS_LOCK.map(a=>'[data-a="'+a+'"]').join(',')+'){pointer-events:none}';document.head.appendChild(st)}}else if(st)st.remove();
document.querySelectorAll('.tab').forEach(b=>{b.hidden=nw?!obsTabOK(b.dataset.id):false});
const hb=document.querySelector('.top [data-a="hist"]');if(hb)hb.hidden=nw&&!obsCan('ord');
const sb=$('#shbox');if(sb)sb.hidden=nw&&!obsCan('sched');
const ps=$('#psecs');if(ps){ps.querySelectorAll('button').forEach(b=>{b.hidden=nw&&!obsCan(b.dataset.id==='banq'?'bq':'prep')});ps.hidden=nw&&!(obsCan('prep')&&obsCan('bq'))}
if(nw){const wantSec=obsCan('prep')?'main':'banq';if(!obsCan(psec==='banq'?'bq':'prep')&&(obsCan('prep')||obsCan('bq'))){psec=wantSec;LS.set('vip3-psec',psec)}
if(!obsTabOK(tab)){const f=['order','prep','sched','writeoff','recv'].find(obsTabOK);if(f){OBS.sk='';ACT.tab(f)}else toast('Вам пока не открыт ни один раздел. Обратитесь к шефу')}}
try{requestAnimationFrame(placeInd)}catch(e){}}
function obsBlocked(a){if(!isObs())return false;if(OBS_NOSEND.has(a)){snd.warn();toast('Заказ отправляет шеф');return true}
if(OBS.nw&&(a==='cabgo'||a==='cabpick'||a==='cablogin')){snd.warn();return true}
if(obsRO()&&OBS_HIDE.indexOf(a)>=0||obsRO()&&OBS_LOCK.indexOf(a)>=0){if(Date.now()-OBS.vt>1500){OBS.vt=Date.now();snd.warn();toast('👁 Режим просмотра: менять нельзя')}return true}return false}
const DRP=/^draft\/(?:item\/[^\/]+|note)$/;
const apDivOK=(m,p)=>/^(?:PUT|PATCH|DELETE)$/.test(m)&&typeof p==='string'&&p.length<=200&&((DRP.test(p)||OBS_DIV.test(p)&&!OBS_FREE.test(p))&&p.split('/').every(x=>x&&!/[.#$\[\]]/.test(x)));
function applyDraftProp(it){try{const sg=it.p.split('/');if(sg[1]==='note'){L.draft.note=it.m==='DELETE'?'':String(JSON.parse(it.v||'""')||'').slice(0,200)}
else{const id=sg[2];if(it.m==='DELETE'){delete L.draft.items[id]}else{const v=JSON.parse(it.v||'null');if(!v||typeof v!=='object')return 0;const q=Math.round(Number(v.qty)*100)/100;if(!(q>0&&q<=1e5)||!String(v.n||'').trim()||!String(v.u||'').trim())return 0;
const x={id,n:String(v.n).slice(0,80),c:String(v.c||'').slice(0,40),u:String(v.u).slice(0,16),qty:q};if(v.urg)x.urg=1;if(Array.isArray(v.fr)&&v.fr.length)x.fr=v.fr.slice(0,20).filter(f=>f&&typeof f.o==='string'&&typeof f.i==='string').map(f=>({o:f.o.slice(0,40),i:f.i.slice(0,40)}));L.draft.items[id]=x}}
saveL();try{rAll()}catch(e){}return 1}catch(e){return 0}}
const apNow=i=>{if(!i.p||i.p.indexOf('draft/item/')!==0)return'';const c=L.draft.items&&L.draft.items[i.p.split('/')[2]];return c?' (у вас сейчас: '+fmtQ(c.qty)+' '+(c.u||'')+')':''};
function apBuild(){const raw=AP.raw||{},now=Date.now(),by=new Map();let mx=0;
Object.entries(raw).forEach(([id,r])=>{if(!r||typeof r!=='object')return;if(r.s){if(now-(Number(r.dt)||0)>1728e5)api('DELETE','proposals/'+id).catch(()=>{});return}
if(!apDivOK(r.m,r.p)){api('PATCH','proposals/'+id,{s:'no',dt:now}).catch(()=>{});return}
const g=String(r.g||id);let o=by.get(g);if(!o){o={g,t:Number(r.t)||0,by:String(r.by||'Наблюдатель'),items:[]};by.set(g,o)}o.items.push({...r,id});if((Number(r.t)||0)>mx)mx=Number(r.t)||0});
const l=[...by.values()];l.forEach(o=>o.items.sort((a,b)=>((a.t||0)-(b.t||0))||(a.id<b.id?-1:1)));l.sort((a,b)=>a.t-b.t);AP.g=l;AP.n=l.length;
if(AP.mx>=0&&mx>AP.mx){snd.ok();vib(60);const lg=l.length?l[l.length-1]:null;toast('🔔 '+(lg?lg.by:'Наблюдатель')+(lg&&lg.items[0]?' предлагает: '+apFirst(lg):': ждёт утверждения')+(AP.n>1?' (ещё '+(AP.n-1)+')':''))}AP.mx=Math.max(AP.mx,mx)}
// 9.9.22: первая строка «что предложено» — для уведомления шефу
function apFirst(o){try{return String(apHuman(o.items[0])||'🔧 правка').replace(/^✏️\s*/,'').slice(0,90)}catch(e){return'правка'}}
// 9.9.10: один раз выключаем запись старого общего наблюдателя (узел не удаляем: при откате на старые правила он иначе стал бы «включённым»)
async function obsLegacyOff(){if(!isAdmin()||DEMO||!DB||LS.get('vip3-obgone',0))return;try{const c=await jget('access/obs');if(c&&typeof c==='object'&&c.on!==0)mut('PUT','access/obs',{on:0});LS.set('vip3-obgone',1)}catch(e){}}
async function apLoad(force){if(!isAdmin()||DEMO||!DB||AP.busy)return;if(!force&&Date.now()-AP.t<2e4)return;AP.busy=1;try{obsLegacyOff()}catch(e){}
try{const d=(await jget('proposals','',true))||{};AP.raw=d&&typeof d==='object'?d:{};AP.t=Date.now();AP.err='';try{await apCtxLoad()}catch(e){}apBuild();try{const ob=await jget('ob');AP.ob=ob&&typeof ob==='object'?ob:{};AP.obT=Date.now()}catch(e){}}catch(e){AP.t=Date.now();AP.err=e&&e.status?'HTTP '+e.status:'нет связи'}
AP.busy=0;rAp()}
function apLines(o){const M=new Map();o.items.forEach(i=>{const t=(apHuman(i)||'')+(apNow(i)||'');if(!t)return;M.set(t,(M.get(t)||0)+1)});
if(!M.size)return'<div class="api">🔧 Служебное обновление — без видимых изменений</div>';const L=[...M.entries()],sh=L.slice(0,8);
return sh.map(([t,n])=>`<div class="api">${esc(t)}${n>1?` <em class="apx">×${n}</em>`:''}</div>`).join('')+(L.length>8?`<div class="api">…и ещё ${L.length-8}</div>`:'')}
function rAp(){const b=$('#apbadge');if(b){b.hidden=!(AP.n&&isAdmin());b.textContent=AP.n>9?'9+':String(AP.n)}
const sm=$('#adsA');if(sm)sm.textContent=AP.err?'⚠':AP.n?'ждут: '+AP.n:'';
{const bar=$('#apbar'),on=!!(AP.n&&isAdmin());if(bar){bar.hidden=!on;if(on){const lg=AP.g.length?AP.g[AP.g.length-1]:null;bar.textContent='🔔 '+(lg&&lg.by?lg.by+': ':'')+(lg&&lg.items&&lg.items[0]?apFirst(lg)+' · ':'')+(AP.n>1?'ждут утверждения: '+AP.n:'ждёт утверждения')+' — открыть'}}}
if(!dialogOpen('#dt'))return;try{rObl()}catch(e){}const el=$('#apl');if(!el)return;
el.innerHTML=AP.err?`<p class="small apw">Не удалось загрузить (${esc(AP.err)}). Опубликуйте новые правила Firebase — файл firebase-rules.json.</p>`:AP.g.length?AP.g.map(o=>`<div class="apg"><div class="apt"><b>${esc(o.by)}</b> · ${esc(tm(o.t))}</div>${apLines(o)}<div class="acts"><button class="p" data-a="apok" data-id="${esc(o.g)}">✓ Утвердить</button><button class="d" data-a="apno" data-id="${esc(o.g)}">✕ Отклонить</button></div></div>`).join('')+(AP.g.length>1?'<div class="acts"><button data-a="apokall">✓ Утвердить все</button><button class="d" data-a="apnoall">✕ Отклонить все</button></div>':''):'<p class="small">Нет правок на утверждение.</p>';
}
async function apDecide(g,yes,quiet){const o=AP.g.find(x=>x.g===g);if(!o||o.busy)return 0;o.busy=1;let skipped=0,dr=0;
try{if(yes){for(const it of o.items){if(!apDivOK(it.m,it.p)){skipped++;continue}if(it.p.indexOf('draft/')===0){if(applyDraftProp(it))dr++;else skipped++;continue}let v=null;if(typeof it.v==='string'&&it.v){try{v=JSON.parse(it.v)}catch(e){skipped++;continue}}
if(it.m==='PATCH'){let cur;try{cur=await jget(it.p)}catch(e){cur=undefined}if(cur===null){skipped++;continue}}
mut0(it.m,it.p,it.m==='DELETE'?null:v)}}
const dt=Date.now();for(const it of o.items)await api('PATCH','proposals/'+it.id,{s:yes?'ok':'no',dt});
o.items.forEach(it=>{if(AP.raw[it.id])AP.raw[it.id]={...AP.raw[it.id],s:yes?'ok':'no',dt}});apBuild();rAp();
if(!quiet){yes?snd.ok():snd.tap();toast(yes?(skipped?'✓ Утверждено (пропущено: '+skipped+')':dr?'✓ Утверждено · внесено в ваш заказ':'✓ Утверждено'):'✕ Отклонено')}}catch(e){o.busy=0;snd.warn();toast('Не удалось. Проверьте сеть и правила Firebase');return 0}
return 1}
function rObl(){const el=$('#obl');if(!el)return;const es=Object.entries(AP.ob||{}).filter(([u,o])=>o&&typeof o==='object'&&o.n).sort((a,b)=>String(a[1].n).localeCompare(String(b[1].n),'ru'));
el.innerHTML=es.length?es.map(([u,o])=>{const v=o.v||{},secs=OBSEC.filter(k=>v[k]===1).map(k=>OBLAB[k]).join(', ')||'ничего не открыто';return `<button type="button" class="obr${o.on===1?'':' off'}" data-a="obedit" data-id="${esc(u)}"><span class="obn"><b>👁 ${esc(o.n)}</b><small>${o.m==='edit'?'правки — с вашим утверждением':'только просмотр'} · ${esc(secs)}</small></span><i>${o.on===1?'›':'выключен'}</i></button>`}).join(''):'<p class="small">Наблюдателей пока нет. Нажмите «＋ Добавить наблюдателя».</p>'}
Object.assign(ACT,{
obnew(){if(!isAdmin())return need();const d=$('#dobe');d.dataset.id='';{const e=$('#obepc');if(e){e.hidden=true;e.innerHTML=''}}$('#obeh').textContent='Новый наблюдатель';$('#oben').value='';$('#obep').value='';$('#obep').placeholder='Пароль (от 6 символов)';$('#obem').value='view';document.querySelectorAll('#obesec [data-obv]').forEach(c=>{c.checked=false});$('#obeon').checked=true;$('#obedel').hidden=true;snd.tap();d.showModal();setTimeout(()=>{try{$('#oben').focus()}catch(e){}},80)},
obedit(id){if(!isAdmin())return need();const o=(AP.ob||{})[id];if(!o)return;const d=$('#dobe');d.dataset.id=id;$('#obeh').textContent='Наблюдатель: '+o.n;pwvLoad().then(()=>pwShow('#obepc',id),()=>{});pwShow('#obepc',id);$('#oben').value=o.n||'';$('#obep').value='';$('#obep').placeholder='Новый пароль — только если хотите сменить';$('#obem').value=o.m==='edit'?'edit':'view';document.querySelectorAll('#obesec [data-obv]').forEach(c=>{c.checked=!!(o.v&&o.v[c.dataset.obv]===1)});$('#obeon').checked=o.on===1;$('#obedel').hidden=false;snd.tap();d.showModal()},
async obesave(){if(!isAdmin())return need();if(ACT.obb)return;ACT.obb=1;try{const d=$('#dobe'),id=d.dataset.id||'',n=$('#oben').value.trim().replace(/\s+/g,' ').slice(0,40),pw=$('#obep').value,mode=$('#obem').value==='edit'?'edit':'view',on=$('#obeon').checked?1:0,v={};
document.querySelectorAll('#obesec [data-obv]').forEach(c=>{v[c.dataset.obv]=c.checked?1:0});OBSEC.forEach(k=>{if(v[k]!==1)v[k]=0});
if(!n){snd.warn();toast('Введите имя');return}
if(on&&!OBSEC.some(k=>v[k]===1)){snd.warn();toast('Отметьте хотя бы один раздел');return}
const nn=normName(n);if(/^(admin|шеф|руководитель|viewer)$/.test(nn)||nn.indexOf('@')>=0){snd.warn();toast('Это имя занято');return}
if(team().some(k=>normName(k.n)===nn)||Object.entries(AP.ob||{}).some(([u,o])=>u!==id&&o&&normName(o.n)===nn)){snd.warn();toast('Такое имя уже есть (повар или другой наблюдатель)');return}
if((!id||pw)&&pw.length<6){snd.warn();toast('Пароль — минимум 6 символов');return}
let rec,uidN=id;
if(!id||pw){let acc;try{acc=await mkAccount(null,pw,'o')}catch(e){snd.warn();toast(e&&e.msg?e.msg:'Нужна связь с интернетом');return}
rec={n,al:acc.al,m:mode,on,v,t:Date.now()};uidN=acc.uid;mut0('PUT','ob/'+acc.uid,rec);mut0('PUT','pwv/'+acc.uid,pw);if(id){mut0('DELETE','ob/'+id);mut0('DELETE','pwv/'+id)}}
else{const o=AP.ob[id]||{};rec={n,al:o.al,m:mode,on,v,t:o.t||Date.now()};mut0('PUT','ob/'+id,rec)}
AP.ob=AP.ob||{};if(id&&uidN!==id)delete AP.ob[id];AP.ob[uidN]=rec;lkSoon(1);rObl();d.close();snd.ok();toast(!id?'✓ Наблюдатель создан. Сообщите ему имя «'+n+'» и пароль':pw?'✓ Новый пароль установлен. Старые входы закрыты':'✓ Сохранено')}finally{ACT.obb=0}},
async obedel(){if(!isAdmin())return need();const id=$('#dobe').dataset.id,o=(AP.ob||{})[id];if(!o)return;if(!await ask('Удалить наблюдателя?','<p>«'+esc(o.n)+'» потеряет доступ сразу. Его запросы на утверждение останутся в списке.</p>','Да, удалить','Нет'))return;mut0('DELETE','ob/'+id);mut0('DELETE','pwv/'+id);delete AP.ob[id];lkSoon(1);rObl();try{$('#dobe').close()}catch(e){}snd.warn();toast('Наблюдатель удалён — доступ закрыт')},
login(){if(ACT.lgb)return;ACT.lgb=1;return ACT.login0().finally(()=>{ACT.lgb=0})},
async apok(g){await apDecide(g,true)},async apno(g){if(await ask('Отклонить правку?','<p>Изменение не будет применено.</p>','Отклонить'))await apDecide(g,false)},
async apokall(){if(!AP.n)return;let k=0;for(const o of [...AP.g])k+=await apDecide(o.g,true,true);snd.ok();toast('✓ Утверждено: '+k)},
async apnoall(){if(!AP.n)return;if(!await ask('Отклонить все правки?','<p>Ни одно из '+AP.n+' изменений не будет применено.</p>','Отклонить все'))return;let k=0;for(const o of [...AP.g])k+=await apDecide(o.g,false,true);snd.tap();toast('✕ Отклонено: '+k)},
async obspw(){const v=$('#onp').value;if(v.length<6){snd.warn();toast('Пароль — минимум 6 символов');return}
try{const t=await tok();const r=await fetchFast('https://identitytoolkit.googleapis.com/v1/accounts:update?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:t,password:v,returnSecureToken:true})});const j=await r.json();
if(!r.ok){snd.warn();toast(authErr(j.error&&j.error.message||''));return}
AU={t:j.idToken,rt:j.refreshToken,exp:Date.now()+j.expiresIn*1000,ok:true};roleSet(AU.t);LS.set('vip3-rt',AU.rt);try{const uid=j.localId||jwtUid(AU.t);if(uid)mut0('PUT','pwv/'+uid,v)}catch(e){}$('#onp').value='';snd.ok();toast('✓ Пароль изменён')}catch{snd.warn();toast('Не удалось. Проверьте сеть')}},
obs(){snd.tap();rObs();$('#dobs').showModal()}});
// ---- 9.4: резервная копия (напоминание, список узлов), журнал ошибок (вывод), уборка служебных отметок meta
const BK_NODES=['team','catalog','orders','prep','prepMeta','prepLibrary','prepPins','prepCats','ttk','writeoffs','plan','sched','shifts','receipts','payroll'];
const bkDays=()=>{const l=Number(LS.get('vip3-lastbk',0))||0;return l?Math.floor((Date.now()-l)/864e5):-1};
// ---------- Телефоны (9.5): contacts/devices читает только шеф ----------
const agoD=t=>{const m=Math.round((Date.now()-(Number(t)||0))/6e4);return m<1?'только что':m<60?m+' мин назад':m<1440?Math.floor(m/60)+' ч назад':Math.floor(m/1440)+' дн. назад'};
// ---------- 9.9.1: личные пароли · корзина · блюда предзаказа в заготовках ----------
const PWM=new Set();async function pwScan(){if(PWSC||!isAdmin()||DEMO||!DB)return;PWSC=1;try{const d=await jget('payroll','',true);if(d&&typeof d==='object'){put('/payroll',d);dirty('payroll');pwMig()}}catch(e){PWSC=0}}
function pwMig(){if(!isAdmin()||DEMO)return;const P=PAYROLL();if(!Object.keys(P).length){pwScan();return}team().forEach(k=>{if(k.virtual||k.pw||PWM.has(k.id))return;if(P[k.id]&&P[k.id].key){PWM.add(k.id);mut('PATCH','team/'+k.id,{pw:1})}})}
const IDKS=()=>{const o=LS.get('vip3-idk',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}};
const needPw=id=>{if(!DEMO)return false;if(isAdmin())return false;const k=team().find(x=>x.id===id);return!!(k&&k.pw&&!k.virtual&&!IDKS()[id])};
let PIDW=null,IDCK_T=0;
const idAsk=id=>new Promise(res=>{const k=team().find(x=>x.id===id),d=$('#dpid');if(!k||!d){res(!k?false:true);return}
if(PIDW){const r=PIDW.res;PIDW=null;r(false)}
PIDW={id,res,fail:0,lock:0};$('#pidh').textContent='Пароль: '+k.n;$('#pidv').value='';$('#pide').textContent='';$('#pidgo').disabled=false;
d.onclose=()=>{if(PIDW){const r=PIDW.res;PIDW=null;r(false)}};try{d.showModal()}catch{d.setAttribute('open','')}setTimeout(()=>{try{$('#pidv').focus()}catch(e){}},80)});
function whoLead(){
return `<div class="lbl who-or">Руководство</div><div class="who-grid"><button class="who-b who-ld" data-a="admin"><i class="cook-dot"></i><span class="who-t"><b>🔐 Шеф</b><small>Руководитель</small></span></button></div>`}
async function idChk(){if(DEMO||!DB||!navigator.onLine||!Object.keys(DATA.team||{}).length||Date.now()-IDCK_T<6e4)return;IDCK_T=Date.now();
const m=IDKS();let drop=[];for(const id of Object.keys(m)){try{const d=await jget('acct/'+m[id]);if(d===null||d===undefined)drop.push(id)}catch(e){}}
if(drop.length){const n=IDKS();drop.forEach(i=>delete n[i]);LS.set('vip3-idk',n)}
if(chiefOut()){toast('Имя шефа — только по паролю руководителя')}const me=L.me;if(me&&needPw(me.id)){L.me=null;if(L.draft.cook&&L.draft.cook.id===me.id)L.draft.cook=null;saveL();try{rCooks();rPCooks();rShifts()}catch(e){}toast('Нужен пароль — войдите под своим именем');whoOpen()}}
// ---------- 9.9.1: выход шефа = выход со всех телефонов; имя шефа защищено ----------
// Шеф при выходе пишет в access/ep новое число. Каждый телефон помнит число, с которым вошёл (vip3-aep); увидел большее — сам выходит из режима руководителя и просит пароль заново.
const AEP=()=>{const v=LS.get('vip3-aep',null);return typeof v==='number'?v:null};
async function geSync(){if(DEMO||!DB)return;try{const g=await jget('access/ge');LS.set('vip3-age',typeof g==='number'?g:0)}catch(e){}}
async function epSync(){if(DEMO||!DB)return;try{const v=await jget('access/ep');LS.set('vip3-aep',typeof v==='number'?v:0)}catch(e){}}
async function epBump(cr){let t=cr.t;try{if(!t||Date.now()>=cr.exp-6e4){const r=await fetchFast('https://securetoken.googleapis.com/v1/token?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(cr.rt)},9000);const j=await r.json();if(!r.ok||!j.id_token)throw 0;t=j.id_token}
const v=Date.now(),r=await fetchFast(`${DB}/access/ep.json?auth=${encodeURIComponent(t)}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:String(v)},9000);if(!r.ok)throw 0;LS.set('vip3-aep',v);toast('✓ Выход выполнен на всех телефонах')}catch(e){toast('⚠ Нет связи: с других телефонов выйти не удалось — выйдите ещё раз при сети')}}
function chiefOut(){try{const me=L.me;if(me&&!isAdmin()&&!DEMO){const k=team().find(x=>x.id===me.id);if(k&&k.ch){L.me=null;if(L.draft.cook&&L.draft.cook.id===me.id)L.draft.cook=null;saveL();try{rCooks();rPCooks();rShifts()}catch(e){}return true}}}catch(e){}return false}
function epDrop(){if(ROLE==='adm'&&AU.rt){gateOut('Руководитель вышел на другом телефоне. Войдите снова');return}if(chiefOut()){snd.warn();toast('Шеф вышел из приложения — для входа нужен пароль')}}
async function epCheck(force){if(DEMO||!DB)return;if(chiefOut())toast('Имя шефа — только по паролю руководителя');if(!navigator.onLine||(!force&&Date.now()-EPT<15e3))return;EPT=Date.now();
try{const v=await jget('access/ep'),ep=typeof v==='number'?v:0,mine=AEP();if(mine===null)LS.set('vip3-aep',ep);else if(ep>mine){LS.set('vip3-aep',ep);epDrop()}}catch(e){}
if(AU.rt)try{const g=await jget('access/ge'),ge=typeof g==='number'?g:0,m=LS.get('vip3-age',null);if(typeof m!=='number')LS.set('vip3-age',ge);else if(ge>m)gateOut('Руководитель завершил все сессии. Войдите снова')}catch(e){}}
setInterval(()=>{if(!document.hidden)epCheck()},2e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)epCheck(1)});setTimeout(()=>epCheck(1),2500);
// корзина: каждое удаление (по нажатию человека) 60 дней лежит в trash/, шеф возвращает его в админке
const TR={list:[],t:0,busy:0,err:'',parsed:[]};
const TRASH_RX=/^(?:orders|prep|prepMeta|prepLibrary|prepPins|writeoffs|receipts|catalog|prepCats|plan|sched)\/[^/]+/;
function trDesc(p,o){const a=p.split('/'),nm=x=>x&&typeof x==='object'?String(x.t||x.n||x.title||x.name||''):'';
if(a[0]==='orders'&&o&&o.items)return 'Заказ на '+day(o.date)+' · '+((o.cook&&o.cook.n)||'')+' · '+(Array.isArray(o.items)?o.items.length:Object.keys(o.items).length)+' поз.';
if(a[0]==='prep'&&a.length===3)return 'Заготовка · '+day(a[1])+' · «'+nm(o).slice(0,50)+'»';
if(a[0]==='prepMeta'&&a[2]==='b')return 'Банкет · '+day(a[1])+' · «'+String((o&&o.title)||'без названия').slice(0,50)+'»';
if(a[0]==='prepMeta')return 'Данные банкета · '+day(a[1]);
if(a[0]==='writeoffs')return 'Списание · '+(RXD.test(a[1]||'')?day(a[1])+' · ':'')+nm(o).slice(0,50);
if(a[0]==='team')return 'Повар · '+nm(o);
const AREA={prepLibrary:'Архив заготовок',prepPins:'Закрепление',receipts:'Приёмка',catalog:'Каталог',prepCats:'Категория',plan:'План',sched:'График'}[a[0]]||a[0];return AREA+' · '+(nm(o)||a.slice(1).join('/')).slice(0,60)}
function trashCap(m,p,v){if(DEMO||!DB||isObs()||TROFF||Date.now()-gestT>8000)return;const ent=[];
if(m==='PATCH'){if(!v||typeof v!=='object')return;for(const k of Object.keys(v))if(v[k]===null&&TRASH_RX.test(p+'/'+k)){const o=atPath(p+'/'+k);if(o!=null)ent.push([p+'/'+k,o])}}
else if(m==='DELETE'||(m==='PUT'&&v===null)){if(TRASH_RX.test(p)||/^team\/[^/]+$/.test(p)){const o=atPath(p);if(o!=null)ent.push([p,o])}}
if(!ent.length)return;if(!gG||gG.t!==gestT)gG={t:gestT,id:uid()};
for(const[pp,o]of ent){let j='';try{j=JSON.stringify(o)}catch(e){continue}if(!j||j.length>90000||j==='null')continue;
const tid=uid();(UJ.tr[gestT]||(UJ.tr[gestT]=[])).push(tid);mut0('PUT','trash/'+tid,{p:pp,t:Date.now(),d:trDesc(pp,o).slice(0,160),by:String((L.me&&L.me.n)||(isAdmin()?'Шеф':'')).slice(0,40),g:gG.id,v:j})}}
async function trLoad(force){if(!isAdmin()||DEMO||!DB||TR.busy)return;if(!force&&Date.now()-TR.t<15e3)return;TR.busy=1;
try{let d;try{d=await jget('trash','orderBy="t"&limitToLast=400',true)}catch(e){if(e&&e.status===400)d=await jget('trash','',true);else throw e}
TR.list=Object.entries(d&&typeof d==='object'?d:{}).map(([id,v])=>({id,...v})).filter(x=>x&&typeof x.p==='string'&&typeof x.v==='string'&&x.t).sort((a,b)=>b.t-a.t);TR.err='';TR.t=Date.now();
const old=TR.list.filter(x=>Date.now()-x.t>60*864e5).slice(0,40);old.forEach(x=>mut0('DELETE','trash/'+x.id));if(old.length)TR.list=TR.list.filter(x=>!old.includes(x))}
catch(e){TR.err=e&&(e.status===401||e.status===403)?'Нет доступа: сначала опубликуйте новые правила Firebase (firebase-rules.json)':'Нет связи'}TR.busy=0;rTr()}
function trGroups(){const gs=new Map();TR.list.forEach(x=>{const k=x.g||x.id;if(!gs.has(k))gs.set(k,[]);gs.get(k).push(x)});return gs}
function rTr(){const el=$('#trl'),sm=$('#adsR');if(!el)return;const gs=trGroups();if(sm)sm.textContent=gs.size?String(gs.size):'';const mb=$('#trbk');if(mb)mb.innerHTML=TR.err?'':msBar('tr');
if(TR.err){el.innerHTML=`<div class="tgw">${esc(TR.err)}</div>`;return}
if(!gs.size){el.innerHTML='<div class="em">Корзина пуста</div>';return}
el.innerHTML=[...gs.entries()].slice(0,200).map(([k,a])=>{const main=a.slice().sort((x,y)=>x.p.length-y.p.length)[0];
if(MS.k==='tr'){const on=MS.sel.has(k);return `<div class="trg ms${on?' sel':''}" data-a="mssel" data-id="${esc(k)}" role="checkbox" aria-checked="${on}"><span class="msc" aria-hidden="true">${on?'✓':''}</span><b>${esc(main.d||main.p)}${a.length>1?` <span class="small">+ ещё ${a.length-1}</span>`:''}</b><small>${esc(day(iso(new Date(main.t))))}, ${esc(tm(main.t))}${main.by?' · удалил(а): '+esc(main.by):''}</small></div>`}
return `<div class="trg"><b>${esc(main.d||main.p)}${a.length>1?` <span class="small">+ ещё ${a.length-1}</span>`:''}</b><small>${esc(day(iso(new Date(main.t))))}, ${esc(tm(main.t))}${main.by?' · удалил(а): '+esc(main.by):''}</small><div class="acts"><button class="p" data-a="trrest" data-id="${esc(k)}">↩ Вернуть</button><button class="g" data-a="trdel" data-id="${esc(k)}">✕ Убрать</button></div></div>`}).join('')}
// заказы из текста сообщения (мессенджер) или из файла копии
const stripE=s=>String(s||'').replace(/^[^\p{L}\p{N}]+/u,'').trim();
function parseOrders(txt){const out=[],blocks=String(txt||'').split(/(?=🧾\s*Заказ на)/).filter(b=>/🧾\s*Заказ на/.test(b)),tdy=new Date(Date.now()-BDAY_H*36e5),cs=cats(),pr=prods(),tm0=team();
for(const b of blocks){const ls=b.split(/\r?\n/).map(x=>x.trim()),h=ls[0].replace(/^🧾\s*Заказ на\s*/,''),dm=/(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?/.exec(h);if(!dm)continue;
const d=+dm[1],mo=+dm[2];let y=dm[3]?(+dm[3]<100?2000+ +dm[3]:+dm[3]):0;
if(!y){let best=1e18;[tdy.getFullYear()-1,tdy.getFullYear(),tdy.getFullYear()+1].forEach(yy=>{const df=Math.abs(new Date(yy,mo-1,d,12).getTime()-tdy.getTime());if(df<best){best=df;y=yy}})}
const date=y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');if(!RXD.test(date)||mo<1||mo>12||d<1||d>31)continue;
let cook=null,tmv='',note='',closed=false,cur='',inItems=true;const its=[];
for(let i=1;i<ls.length;i++){const l=ls[i];if(!l)continue;
if(/^👨‍🍳/.test(l)){const t=l.replace(/^👨‍🍳\s*/,''),k=t.indexOf(',');cook={n:(k<0?t:t.slice(0,k)).trim(),r:k<0?'':t.slice(k+1).trim()};continue}
const m1=/^🕒\s*оформлен в\s*(\d{1,2}):(\d{2})/.exec(l);if(m1){tmv=m1[1].padStart(2,'0')+':'+m1[2];continue}
if(/^💬/.test(l)){note=l.replace(/^💬\s*/,'').slice(0,300);continue}
if(/^🔒\s*Кухня закрыта/.test(l)){closed=true;continue}
if(/^Всего:/.test(l)||/^(🗑|📋|🎉|🔁|⏰)/.test(l)){inItems=false;continue}
if(!inItems)continue;
if(/^[•·\-]\s*/.test(l)){const t=l.replace(/^[•·\-]\s*/,''),urg=/^🚨\s*/.test(t),t2=t.replace(/^🚨\s*/,''),k=t2.lastIndexOf(' — ');if(k<0)continue;const nm=t2.slice(0,k).trim(),qm=/^(\d+(?:[.,]\d+)?)\s*(.*)$/.exec(t2.slice(k+3).trim());if(!nm||!qm)continue;its.push({n:nm,qty:Number(qm[1].replace(',','.')),u:qm[2]||'',urg,cat:cur});continue}
cur=l}
if(!its.length)continue;
const mm=cook&&tm0.find(x=>nt(x.n)===nt(cook.n)),ck=mm?{id:mm.id,n:mm.n,r:mm.r,u:mm.u||'',color:mm.color||''}:{id:'r'+hashText(nt(cook&&cook.n||'?')).slice(1),n:(cook&&cook.n)||'—',r:(cook&&cook.r)||'',u:'',color:''};
const hh=tmv?+tmv.slice(0,2):12,mi=tmv?+tmv.slice(3):0;let cr=new Date(y,mo-1,d,hh,mi).getTime();if(hh>=12)cr-=864e5;
const items=its.map(it=>{const p=pr.find(x=>nt(x.n)===nt(it.n)),cc=p?p.c:((cs.find(c=>nt(c.n)===nt(stripE(it.cat)))||{}).id||'');return{id:p?p.id:'r'+hashText(nt(it.n)).slice(1),n:p?p.n:it.n,qty:it.qty,u:it.u||(p&&p.u)||'',c:cc||'',...(it.urg?{urg:1}:{})}});
const dup=ords().some(o=>o.date===date&&nt(o.cook&&o.cook.n)===nt(ck.n)&&o.items.length===items.length&&nt((o.items[0]||{}).n)===nt(items[0].n));
out.push({dup,o:{id:'o'+uid(),created:cr,updated:cr,date,cook:ck,note,items,copied:true,...(closed?{closed:true}:{})}})}
return out}
function rTrPv(list,src){const el=$('#trpv');if(!el)return;TR.parsed=list.filter(x=>!x.dup).map(x=>x.o);
if(!list.length){el.innerHTML='<div class="em">Заказов не найдено. Нужен текст, который начинается с «🧾 Заказ на …».</div>';return}
el.innerHTML=`<div class="small" style="margin:6px 0">${src}</div>`+list.map(x=>`<div class="trg"><b>${x.dup?'✓ уже есть · ':'➕ '}Заказ на ${esc(day(x.o.date))}</b><small>${esc(x.o.cook.n)} · ${x.o.items.length} поз.</small></div>`).join('')+(TR.parsed.length?`<div class="acts"><button class="p" data-a="trapply">Вернуть в историю (${TR.parsed.length})</button></div>`:'')}
// блюда предзаказа → заготовки банкета (те же ключи, что у Worker, поэтому дублей не будет)

function preDishes(b){const raw=String(b&&b.pi||'');if(!raw)return[];const pid=String(b.id).replace(/^pre_/,''),m=new Map(),first=new Map();
for(const l0 of raw.split('\n')){let t=l0.replace(/^[•·\-]\s*/,'').trim();if(!t)continue;let nm=t,qty=0,rq='',sv='',nt='';
{const nm0=/\s\(([^()]*)\)\s*$/.exec(t);if(nm0&&/ × /.test(t.slice(0,nm0.index))){nt=nm0[1].trim();t=t.slice(0,nm0.index).trim()}}
const sm=/\s@(\d{2}:\d{2})\s*$/.exec(t);if(sm&&okTm(sm[1])){sv=sm[1];t=t.slice(0,sm.index).trim()}nm=t;
const k=t.lastIndexOf(' × ');
if(k>0){nm=t.slice(0,k).trim();const rest=t.slice(k+3).trim(),qm=/^(\d+(?:[.,]\d+)?)/.exec(rest);if(qm)qty=Number(qm[1].replace(',','.'));else rq=rest.slice(0,20)}
nm=nm.replace(/\s+/g,' ').slice(0,80);if(!nm)continue;const base=fnv36(nm.toLowerCase().replace(/ё/g,'е')),f=first.has(base)?first.get(base):(first.set(base,sv),sv),key='pre_'+pid+'_'+base+(sv===f?'':'_'+fnv36(sv||'-')),u=/(сет|ваз|набор|пицц|торт|бутыл)/i.test(nm)?'шт':'порц',o=m.get(key);
if(o){o.n+=qty>0?qty:0;if(nt&&o.nt.indexOf(nt)<0)o.nt=(o.nt?o.nt+'; ':'')+nt;continue}m.set(key,{key,t:nm,n:qty>0?qty:0,u,sv,nt,raw:qty>0?'':rq})}
return[...m.values()].map(d=>({key:d.key,t:d.t,sv:d.sv,nt:d.nt.slice(0,120),q:d.n>0?(Math.round(d.n*100)/100)+' '+d.u:d.raw}))}
// 9.9.1: блюда предзаказа попадают в «Заготовки» банкета сами (без кнопки). Блюдо, удалённое шефом, помечается в prepMeta/<день>/px и больше не возвращается.
function preAdd(b,force,dy){dy=dy||pd;const have=(DATA.prep||{})[dy]||{},px=((DATA.prepMeta||{})[dy]||{}).px||{},pid=String(b.id).replace(/^pre_/,'');let n=0;
// 9.9.28: PRA — «уже отправлял» живёт 20 с (раньше — навсегда: блюдо убрали из заказа и вернули — в заготовки уже не возвращалось до перезагрузки)
preDishes(b).forEach((d,i)=>{if(have[d.key])return;if(!force&&(px[d.key]||Date.now()-(PRA[dy+d.key]||0)<20000))return;PRA[dy+d.key]=Date.now();const v=d.sv||b.time||'';
mut(force?'PUT':'PATCH',`prep/${dy}/${d.key}`,{t:d.t,q:d.q,oq:d.q,g:'banq',bq:b.id,k:'other',ks:'auto',c:Date.now()+i,src:'pre',pid,...(d.nt?{pn:d.nt}:{}),...(v?{sv:v,svs:v}:{})});if(px[d.key])mut('DELETE',`prepMeta/${dy}/px/${d.key}`);n++});return n}
// 9.9.28: новые блюда заказов попадают в заготовки на ВСЕХ ближайших днях (раньше — только когда шеф открывал карточку именно этого банкета)
const PA={sig:'',at:0};
function preMiss(inclPx){const today=dAdd(0),end=dAdd(BQ_SPAN,today),pm=DATA.prepMeta||{},pr=DATA.prep||{},grp=[];let k=0;
for(const day of Object.keys(pm)){if(!RXD.test(day)||day<today||day>end)continue;const px=(pm[day]&&pm[day].px)||{},have=pr[day]&&typeof pr[day]==='object'?pr[day]:{};
 for(const b of bqList(day)){if(b.src!=='pre'||!b.pi)continue;const m=preDishes(b).filter(d=>!have[d.key]&&(inclPx||!px[d.key]));if(m.length){grp.push([day,b,m.map(d=>d.key)]);k+=m.length}}}
return{grp,k}}
function preAddAll(){if(isObs()||DEMO||!DB||tab!=='prep'||!bqRangeOk||rangePend()||TT.busy||MS.k||!dataFresh()){PA.sig='';return}
const o=preMiss();if(!o.k){PA.sig='';return}
const sig=JSON.stringify(o.grp.map(g=>[g[0],g[1].id,g[2]])),now=Date.now();
if(PA.sig!==sig){PA.sig=sig;PA.at=now;setTimeout(ttSoon,2500);return}
if(now-PA.at<2000){setTimeout(ttSoon,2300-(now-PA.at));return}
PA.sig='';let n=0;MBATCH=1;try{o.grp.forEach(g=>{n+=preAdd(g[1],0,g[0])})}finally{MBATCH=0}saveL();setSt();flush();
if(n){toast('🔗 Новых блюд из заказов в заготовках: '+n);try{rPrep();rBq()}catch(e){}}}
function autoPre(){if(isObs()||DEMO||!DB||tab!=='prep'||rangePend())return;
if(!String(MV.prep||'').startsWith('prep/'+pd+'|')||!String(MV.prepMeta||'').startsWith('prepMeta/'+pd+'|'))return;
let n=0;bqList(pd).forEach(b=>{if(b.src==='pre'&&b.pi)n+=preAdd(b,0)});if(n){try{rPrep()}catch(e){}}}
// 9.9.2: мгновенная связь с сайтом предзаказов. Адрес Worker берётся из публичного access/w (его пишет сам Worker); сайт предзаказов «толкает» Worker сразу после сохранения, а здесь — страховка при открытых «Заготовках».
const preLoadW=async()=>{if(DEMO||!DB||!navigator.onLine)return;try{const w=await jget('access/w');if(typeof w==='string'&&/^https:\/\/[A-Za-z0-9][A-Za-z0-9.-]{2,100}$/.test(w)&&w!==PREW){PREW=w;LS.set('vip3-pw',w)}}catch(e){}};
// 9.9.26: «связь с сайтом предзаказов» — когда Worker в последний раз успешно забрал заказы (notify/pre/info), видно прямо в банкете
let PLI=null,PLAt=0,PLB=0;
const preLinkTxt=()=>{if(!PLI)return'… проверяю связь с сайтом предзаказов';const a=Math.max(0,Date.now()-(Number(PLI.t)||0)),ago=a<9e4?Math.max(1,Math.round(a/1e3))+' с':a<5.4e6?Math.round(a/6e4)+' мин':Math.round(a/36e5)+' ч';
 if(PLI.err)return'⚠ Связь с сайтом предзаказов: ошибка «'+String(PLI.err).slice(0,80)+'» ('+ago+' назад)';if(a>3e5)return'⚠ Сайт предзаказов не обновлялся '+ago+' — проверьте Worker (/setup)';return'● Связь с сайтом предзаказов: на связи · обновлено '+ago+' назад · заказов: '+(Number(PLI.n)||0)};
const preLinkPaint=()=>{const e=document.getElementById('prelink');if(e){const t=preLinkTxt();if(e.textContent!==t)e.textContent=t;e.className='prelink '+(/^⚠/.test(t)?'bad':'ok')}};
async function preLink(force){if(DEMO||!DB||!AU.rt||PLB||(!force&&Date.now()-PLAt<8000))return;PLB=1;PLAt=Date.now();try{const j=await jget('notify/pre/info');PLI=j&&typeof j==='object'?j:{t:0,n:0,err:'нет данных от Worker'}}catch{}PLB=0;preLinkPaint()}
setInterval(()=>{if(document.hidden||tab!=='prep'||!document.getElementById('prelink'))return;preLinkPaint();preLink()},5000);
// 9.9.27: версия приложения всегда видна в углу шапки — по любому скриншоту сразу ясно, что за версия на телефоне
// 9.9.29: номер версии больше не показывается в шапке (он виден только в «Связь и диагностика»)
// 9.9.27: проверка «лежит ли на сайте версия новее» — в обход кэша приложения (раньше телефон мог молча сидеть на старой версии)
let NEWV='',VWB=0;const vNum=v=>String(v).split('.').map(x=>parseInt(x,10)||0),vCmp=(a,b)=>{const x=vNum(a),y=vNum(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
function updBar(){let b=document.getElementById('updbar');if(!NEWV||vCmp(NEWV,VER)<=0){if(b)b.remove();return}
if(!b){b=document.createElement('div');b.id='updbar';b.setAttribute('role','status');document.body.appendChild(b)}
b.innerHTML='<span>⬆ Вышла новая версия <b>'+esc(NEWV)+'</b> (у вас '+esc(VER)+')</span><button class="p" data-a="updnow">Обновить</button>'}
async function verWatch(){if(VWB||DEMO||document.hidden||!navigator.onLine||!/^https?:$/.test(location.protocol))return;VWB=1;
try{const r=await fetchFast('index.html?vh='+Date.now(),{cache:'no-store'},8000);if(r.ok){const m=/name="vip-ver" content="([0-9.]+)"/.exec(await r.text());if(m){NEWV=m[1];updBar();
 if(vCmp(NEWV,VER)>0){let t={};try{t=LS.get('vip3-upd',{})||{}}catch(e){}
  const idle=()=>!L.out.length&&!dialogOpen('#dd')&&!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
  // сам обновляется, когда телефон «свободен» (нет несохранённого и открытых окон) — но не чаще раза в 10 минут на одну версию, чтобы не зациклиться
  if(!(t.v===NEWV&&Date.now()-(t.t||0)<6e5)){setTimeout(()=>{try{if(vCmp(NEWV,VER)>0&&idle()){LS.set('vip3-upd',{v:NEWV,t:Date.now()});window.__vipHeal&&window.__vipHeal('manual')}}catch(e){}},25000)}}}}}catch(e){}VWB=0}
setInterval(verWatch,9e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(verWatch,1500)});setTimeout(verWatch,4000);
const preSync=()=>{if(DEMO||!PREW||!navigator.onLine||Date.now()-PRK<2e4)return;PRK=Date.now();try{fetch(PREW+'/presync',{method:'POST',mode:'no-cors',keepalive:true}).catch(()=>{})}catch(e){}};
setInterval(()=>{if(!document.hidden&&tab==='prep')preSync()},3e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tab==='prep')preSync()});setTimeout(async()=>{await preLoadW();if(tab==='prep')preSync()},3200);
// 9.9.2: «приготовлено частично» — сделано 10 из 20, остаток виден в списке, в сообщении и переносится на следующий день
const qtyN=(t,d)=>{const m=String(qtyText(t,d||pd)||'').match(/^\s*(\d+(?:[.,]\d+)?)\s*(.*)$/);const n=m?Number(m[1].replace(',','.')):0;return n>0?{n,u:(m[2]||'').trim()}:null};
const r2q=v=>Math.round(v*100)/100;
const dqPart=(t,d)=>{if(!t||t.done||!(t.dq>0))return null;const q=qtyN(t,d);if(!q)return null;const dq=Math.min(Number(t.dq),q.n);return{n:q.n,u:q.u,dq,rem:r2q(Math.max(0,q.n-dq)),pc:Math.round(dq/q.n*100)}};
const qtyLeft=(t,d)=>{const p=dqPart(t,d);return p?`осталось ${fmtQ(p.rem)}${p.u?' '+p.u:''} из ${fmtQ(p.n)}${p.u?' '+p.u:''}`:qtyText(t,d)};
const qpillP=t=>{const p=dqPart(t,pd);if(p)return `<i class="qpill part" data-a="dqopen" data-id="${t.id}" role="button" aria-label="Приготовлено ${fmtQ(p.dq)} из ${fmtQ(p.n)}">${fmtQ(p.dq)}/${fmtQ(p.n)}${p.u?' '+esc(p.u):''}</i><span class="dqr">осталось ${fmtQ(p.rem)}</span><span class="dqb"><i style="width:${p.pc}%"></i></span>`;
if(!t.done&&!isSv(t)&&qtyN(t,pd))return `<i class="qpill act" data-a="dqopen" data-id="${t.id}" role="button" aria-label="Отметить, сколько приготовлено">${esc(qtyText(t,pd))}</i>`;return qpill(t,pd)};
const cqf=(t,prev)=>{const p=dqPart(t,prev);return p?{q:`${fmtQ(p.rem)} ${p.u}`.trim()}:{q:t.q||'',...(t.pg?{pg:t.pg,pu:t.pu}:{})}};
let dqS=null;const dqStep=u=>/^(кг|л|kg|l)\b/i.test(u||'')?0.5:1,dqVal=()=>{const v=Number(String($('#dqv').value).replace(',','.'));return isFinite(v)?v:0};
const dqUi=()=>{if(!dqS)return;let v=Math.max(0,Math.min(dqS.n,dqVal()));const rem=r2q(dqS.n-v);$('#dqfill').style.width=Math.round(v/dqS.n*100)+'%';$('#dqr').innerHTML=v>=dqS.n?'✓ Всё готово — заготовка закроется':v<=0?'Ничего не отмечено':`Осталось приготовить: <b>${fmtQ(rem)}${dqS.u?' '+esc(dqS.u):''}</b>`};
{const dv=$('#dqv');if(dv)dv.addEventListener('input',dqUi)}
const pxMark=(id,t)=>{if(t&&t.src==='pre'&&t.pid&&/^pre_/.test(id))mut('PUT',`prepMeta/${pd}/px/${id}`,1)};
Object.assign(ACT,{
dqopen(id){const t=dm()[id];if(!t||t.done||isSv(t))return;const q=qtyN(t,pd);if(!q||!$('#ddq'))return ACT.tkopen(id);const cur=t.dq>0?Math.min(Number(t.dq),q.n):0;dqS={id,n:q.n,u:q.u,st:dqStep(q.u)};$('#dqh').textContent=t.t;$('#dqn').textContent=`Нужно: ${fmtQ(q.n)}${q.u?' '+q.u:''}`+(t.dq>0&&t.dqb&&t.dqa?` · последняя отметка: ${t.dqb.n}, ${tm(t.dqa)}`:'');$('#dqu').textContent=q.u||'';$('#dqv').value=cur?fmtQ(cur):'';
$('#dqch').innerHTML=[[.25,'¼'],[.5,'½'],[.75,'¾'],[1,'Всё']].map(([f,l])=>`<button class="chip" data-a="dqset" data-id="${f}">${l}</button>`).join('')+'<button class="chip" data-a="dqset" data-id="0">Сбросить</button>';dqUi();open('#ddq');setTimeout(()=>{try{$('#dqv').focus();$('#dqv').select()}catch(e){}},80);snd.tap()},
dqinc(){if(!dqS)return;$('#dqv').value=fmtQ(Math.min(dqS.n,r2q(dqVal()+dqS.st)));dqUi();snd.tap()},
dqdec(){if(!dqS)return;$('#dqv').value=fmtQ(Math.max(0,r2q(dqVal()-dqS.st)));dqUi();snd.tap()},
dqset(f){if(!dqS)return;f=Number(f);const v=f>=1?dqS.n:f<=0?0:Math.min(dqS.n,Math.round(dqS.n*f/dqS.st)*dqS.st);$('#dqv').value=v?fmtQ(r2q(v)):'';dqUi();snd.tap()},
dqedit(){if(!dqS)return;const id=dqS.id;$('#ddq').close();ACT.tkopen(id)},
dqsave(){if(!dqS)return;const t=dm()[dqS.id];if(!t||t.done){$('#ddq').close();return}let v=Math.max(0,Math.min(dqS.n,dqVal()));const id=dqS.id,p=`prep/${pd}/${id}`;
if(v<=0){if(t.dq>0)mut('PATCH',p,{dq:null,dqa:null,dqb:null});$('#ddq').close();snd.tap();return}
const w=t.by||L.me;if(!w){snd.warn();vib(80);toast('Сначала выберите повара: справа в строке или вверху «Я работаю»');return}
if(v>=dqS.n){justDone.add(id);if(t.tm>0)tmDrop(pd,id);mut('PATCH',p,{done:true,by:{id:w.id,n:w.n},at:Date.now(),dq:null,dqa:null,dqb:null});rememberPrep(t,w);snd.ok();vib(30);toast('✓ Готово полностью')}
else{mut('PATCH',p,{dq:r2q(v),dqa:Date.now(),dqb:{id:w.id,n:w.n}});snd.ok();toast(`✓ Приготовлено ${fmtQ(r2q(v))} из ${fmtQ(dqS.n)} · осталось ${fmtQ(r2q(dqS.n-v))}`)}
$('#ddq').close()},
async pidgo(){const P=PIDW;if(!P)return;const pw=String($('#pidv').value||'').trim();if(!pw){snd.warn();return}if(Date.now()<P.lock){$('#pide').textContent='Подождите немного и повторите';return}
if(!(window.crypto&&crypto.subtle)){$('#pide').textContent='Браузер не поддерживает защищённый вход';return}
$('#pidgo').disabled=true;try{const key=await acctKey(P.id,pw),d=await jget('acct/'+key);if(PIDW!==P)return;
if(d&&d.n){const m=IDKS();m[P.id]=key;LS.set('vip3-idk',m);PIDW=null;$('#dpid').onclose=null;$('#dpid').close();snd.ok();vib(25);P.res(true);return}
P.fail++;vib(120);snd.warn();$('#pide').textContent='Неверный пароль';if(P.fail>=5){P.lock=Date.now()+3e4;P.fail=0;$('#pide').textContent='Слишком много попыток — подождите 30 секунд'}try{$('#pidv').select()}catch(e){}}
catch(e){snd.warn();$('#pide').textContent='Нет связи — проверить пароль не удалось'}finally{if(PIDW===P)$('#pidgo').disabled=false}},
pidno(){snd.tap();const P=PIDW;PIDW=null;try{$('#dpid').onclose=null;$('#dpid').close()}catch(e){}if(P)P.res(false)},
trload(){snd.tap();trLoad(true)},
async trrest(k){if(!isAdmin())return need();const a=trGroups().get(k);if(!a)return;const ex=a.filter(x=>atPath(x.p)!=null);
if(ex.length&&!await ask('Заменить существующее?',`<p>${ex.length>1?'Часть данных':'Эта запись'} уже есть на месте. Вернуть из корзины и заменить?</p>`,'Да, вернуть','Нет'))return;
let n=0;for(const x of a){let v;try{v=JSON.parse(x.v)}catch(e){continue}if(v===null||v===undefined)continue;mut0('PUT',x.p,v);mut0('DELETE','trash/'+x.id);n++}
TR.list=TR.list.filter(x=>!a.includes(x));rTr();snd.ok();toast(n?'✓ Восстановлено: '+n:'Не удалось восстановить');try{rAll()}catch(e){}},
async trdel(k){if(!isAdmin())return need();const a=trGroups().get(k);if(!a)return;if(!await ask('Убрать из корзины?',`<p>${esc(a[0].d||'')}</p><p class="small">Запись исчезнет навсегда.</p>`,'Да, убрать','Нет'))return;
a.forEach(x=>mut0('DELETE','trash/'+x.id));TR.list=TR.list.filter(x=>!a.includes(x));rTr();snd.warn()},
trparse(){if(!isAdmin())return need();const t=($('#trmsg')||{}).value||'',l=parseOrders(t);rTrPv(l,'Найдено в тексте: '+l.length);snd.tap()},
trfile(){if(!isAdmin())return need();const f=$('#trfi');if(f){f.value='';f.click()}},
trapply(){if(!isAdmin())return need();const a=TR.parsed;if(!a.length)return;a.forEach(o=>mut('PUT','orders/'+o.id,o));TR.parsed=[];const n=a.length;const el=$('#trpv');if(el)el.innerHTML='<div class="small">✓ Возвращено заказов: '+n+'. Они в «История заказов».</div>';const tx=$('#trmsg');if(tx)tx.value='';snd.ok();toast('✓ Заказы возвращены: '+n);try{rAll()}catch(e){}},
prefill(id){if(isObs())return need();const b=bqFind(pd,String(id));if(!b||b.src!=='pre')return;const n=preAdd(b,1);
snd.ok();toast(n?'✓ Блюда добавлены в «Заготовки»: '+n:'Все блюда уже в списке');try{rPrep()}catch(e){}}});
// ===== 9.9.10: массовый выбор и удаление (Списание · Приёмка · История · Корзина). Только шеф.
function msIds(k){try{if(k==='tk')return Object.entries(dm()).filter(([id,t])=>t&&t.t&&t.tk&&t.g!=='banq').map(([id])=>id);if(k==='wo')return woRows(wd).map(v=>v.id);if(k==='rc')return rcShown().map(o=>o.id);if(k==='hist')return histList().map(o=>o.id);if(k==='tr')return [...trGroups().keys()].slice(0,200)}catch(e){}return[]}
function msBar(k){if(!isAdmin()||isObs()||DEMO)return'';const ids=msIds(k);
if(MS.k!==k)return ids.length?`<div class="msbar"><button class="g" data-a="mson" data-id="${k}">☑ Выбрать</button></div>`:'';
const n=ids.filter(i=>MS.sel.has(i)).length,all=ids.length>0&&n===ids.length;
return `<div class="msbar on"><button class="${all?'g':'p'}" data-a="msall" data-id="${k}">${all?'☐ Снять все':'☑ Все'} (${ids.length})</button><span class="msn" aria-live="polite">Выбрано: ${n}</span>${k==='tr'?`<button data-a="msrest"${n?'':' disabled'}>↩ Вернуть</button>`:''}<button class="d" data-a="msdel" data-id="${k}"${n?'':' disabled'}>${k==='tr'?'✕ Убрать навсегда':'🗑 Удалить'}</button><button class="g" data-a="msoff">Готово</button></div>`}
function msRe(k){try{if(k==='wo')rWoLog();else if(k==='rc')rRecv();else if(k==='hist')rHist();else if(k==='tr')rTr();else if(k==='tk')rPrep()}catch(e){}}
function msReset(){const k=MS.k;MS={k:'',sel:new Set()};if(k)msRe(k)}
async function msDel(k){if(!isAdmin())return need();const ids=msIds(k).filter(i=>MS.sel.has(i)),n=ids.length;if(!n){snd.warn();toast('Ничего не выбрано');return}
const li=a=>`<ul class="msl">${a.slice(0,5).map(x=>`<li>${x}</li>`).join('')}${a.length>5?`<li>… и ещё ${a.length-5}</li>`:''}</ul>`;
const permBox=`<label class="msperm"><input type="checkbox" id="msperm"${LS.get('vip3-msperm',0)?' checked':''}> Удалить навсегда — не класть в Корзину</label><p class="small" style="margin:6px 0 0">Если не отмечено, записи лежат в «Корзине» 60 дней, и их можно вернуть.</p>`;
let t,b;
if(k==='wo'){const rs=woRows(wd).filter(v=>ids.includes(v.id));t='Удалить '+n+' '+ruCount(n,'запись','записи','записей')+' списания?';b=`<p style="margin:0">${esc(day(wd))}</p>`+li(rs.map(v=>esc(v.name)+' — '+esc(fmtQ(v.qty))+' '+esc(v.unit||'')))+permBox}
else if(k==='rc'||k==='hist'){const os=ords().filter(o=>ids.includes(o.id));t='Удалить '+n+' '+ruCount(n,'заказ','заказа','заказов')+'?';b=`<p style="margin:0">Заказы вместе с данными приёмки пропадут из «Истории» и «Приёмки» у всех.</p>`+li(os.map(o=>esc(day(o.date))+' · '+esc(o.cook.n)+' · '+o.items.length+' поз.'))+permBox}
else if(k==='tk'){const rs=ids.map(i=>dm()[i]).filter(Boolean);t='Удалить '+n+' '+ruCount(n,'заготовку','заготовки','заготовок')+' по ТТК?';b=`<p style="margin:0">${esc(day(pd))}</p>`+li(rs.map(v=>esc(v.t)+' — '+esc(v.q||'')+(v.tkn?' · '+esc(v.tkn):'')))+permBox}
else{const gs=trGroups();t='Убрать из корзины навсегда: '+n+'?';b=`<p style="margin:0">Эти записи исчезнут <b>навсегда</b> — вернуть их будет нельзя.</p>`+li(ids.map(i=>esc(((gs.get(i)||[{}])[0]).d||'')))}
if(!await ask(t,b,k==='tr'?'Да, убрать навсегда':'Да, удалить','Нет'))return;
const perm=k!=='tr'&&!!(($('#msperm')||{}).checked);if(k!=='tr')LS.set('vip3-msperm',perm?1:0);
TROFF=perm?1:0;
try{if(k==='wo'){const d=wd;ids.forEach(id=>mut('DELETE',`writeoffs/${d}/${id}`))}
else if(k==='rc'||k==='hist'){ids.forEach(id=>{mut('DELETE','orders/'+id);if((DATA.receipts||{})[id])mut('DELETE','receipts/'+id);if(L.draft&&L.draft.editId===id)L.draft.editId=null;if(rcOid===id){rcOid='';rcDraft=null}});saveL()}
else if(k==='tk'){ids.forEach(id=>mut('DELETE',`prep/${pd}/${id}`))}
else{const gs=trGroups();ids.forEach(i=>{const a=gs.get(i)||[];a.forEach(x=>mut0('DELETE','trash/'+x.id));TR.list=TR.list.filter(x=>!a.includes(x))})}}
finally{TROFF=0}
MS={k:'',sel:new Set()};msRe(k);snd.warn();toast('✓ Удалено: '+n)}
async function msRest(){if(!isAdmin())return need();const gs=trGroups(),ks=[...gs.keys()].filter(k=>MS.sel.has(k));if(!ks.length){snd.warn();toast('Ничего не выбрано');return}
const ex=ks.filter(k=>gs.get(k).some(x=>atPath(x.p)!=null)).length;
if(!await ask('Вернуть '+ks.length+' '+ruCount(ks.length,'запись','записи','записей')+'?',ex?`<p>У ${ex} из них на прежнем месте уже есть данные — они будут заменены.</p>`:'<p>Записи появятся на прежних местах.</p>','Да, вернуть','Нет'))return;
let n=0;for(const k of ks){const a=gs.get(k)||[];for(const x of a){let v;try{v=JSON.parse(x.v)}catch(e){continue}if(v===null||v===undefined)continue;mut0('PUT',x.p,v);mut0('DELETE','trash/'+x.id);n++}TR.list=TR.list.filter(x=>!a.includes(x))}
MS={k:'',sel:new Set()};rTr();snd.ok();toast(n?'✓ Восстановлено: '+n:'Не удалось восстановить');try{rAll()}catch(e){}}
Object.assign(ACT,{
mson(k){if(!isAdmin())return need();MS={k:String(k),sel:new Set()};snd.tap();msRe(MS.k)},
msoff(){snd.tap();msReset()},
mssel(id){if(!MS.k)return;if(MS.sel.has(id))MS.sel.delete(id);else MS.sel.add(id);snd.tap();msRe(MS.k)},
msall(k){const ids=msIds(k),all=ids.length>0&&ids.every(i=>MS.sel.has(i));MS.sel=all?new Set():new Set(ids);snd.tap();msRe(k)},
msdel(k){return msDel(k)},
msrest(){return msRest()}});
{const f=ACT.tab;ACT.tab=function(...r){if(MS.k&&MS.k!=='tr')msReset();return f.apply(ACT,r)}}
{const f=ACT.hist;ACT.hist=function(...r){if(MS.k)msReset();return f.apply(ACT,r)}}
{const f=ACT.close;if(typeof f==='function')ACT.close=function(...r){if(MS.k==='hist')MS={k:'',sel:new Set()};return f.apply(ACT,r)}}
// ===== 9.9.10: умная отмена (Undo). Запоминает «было → стало» для каждого действия руки человека (одно нажатие = один шаг).
// Отмена возвращает только то, что до сих пор такое же, как сразу после действия: чужие свежие правки не затираются (такие части пропускаются).
const UJ_RX=/^(orders|prep|prepMeta|prepLibrary|prepPins|prepCats|writeoffs|receipts|catalog|plan|sched|shifts|ttk)\//;
const UJ_AREA={orders:'заказ',prep:'заготовка',prepMeta:'банкет',prepLibrary:'архив заготовок',prepPins:'закрепление',prepCats:'категория',writeoffs:'списание',receipts:'приёмка',catalog:'каталог',plan:'план',sched:'график',shifts:'смена',ttk:'ТТК'};
const UJ_KEEP=30*6e4*1.5;
function ujClone(x){return x==null?null:JSON.parse(JSON.stringify(x))}
function ujSig(x){const f=v=>v===null||typeof v!=='object'?JSON.stringify(v===undefined?null:v):Array.isArray(v)?'['+v.map(f).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+f(v[k])).join(',')+'}';return f(x)}
function ujBefore(m,p,v){if(UJ.off||DEMO||!DB||isObs()||!UJ_RX.test(p)||Date.now()-gestT>2500)return null;const op={m,p};
if(m==='PATCH'){if(!v||typeof v!=='object')return null;op.ks=Object.keys(v);op.b={};for(const k of op.ks)op.b[k]=ujClone(atPath(p+'/'+k))}
else if(m==='PUT'||m==='DELETE')op.b=ujClone(atPath(p));else return null;
if(JSON.stringify(op.b).length>160000)return{big:1};return op}
function ujAfter(op){if(op.big){ujGroup().bad=1;return}
if(op.m==='PATCH'){op.a={};for(const k of op.ks)op.a[k]=ujClone(atPath(op.p+'/'+k));if(op.ks.every(k=>ujSig(op.a[k])===ujSig(op.b[k])))return}
else{op.a=ujClone(atPath(op.p));if(ujSig(op.a)===ujSig(op.b))return}
ujGroup().ops.push(op);ujNotify()}
function ujGroup(){let g=UJ.cur;if(!g||g.gt!==gestT||UJ.st[UJ.st.length-1]!==g){g=UJ.cur={id:uid(),gt:gestT,t:Date.now(),k:'cloud',ops:[]};UJ.st.push(g)}return g}
function ujPrune(){const now=Date.now();UJ.st=UJ.st.filter(s=>now-s.t<UJ_KEEP&&!s.bad&&(s.k!=='cloud'||s.ops.length));if(UJ.st.length>30)UJ.st=UJ.st.slice(-30);if(UJ.cur&&!UJ.st.includes(UJ.cur))UJ.cur=null}
function ujName(o){const x=o.m==='PATCH'?(atPath(o.p)||{}):(o.a||o.b)||{};return String(x&&typeof x==='object'?(x.t||x.n||x.title||x.name||''):'').slice(0,50)}
function ujLabel(s){if(s.k==='draft'||s.lab)return s.lab;const ops=s.ops,dl=ops.filter(o=>o.a==null&&o.m!=='PATCH');
if(dl.length===ops.length){if(ops.length>1)return 'Удалено: '+ops.length+' '+ruCount(ops.length,'запись','записи','записей');let d='';try{d=trDesc(ops[0].p,ops[0].b)}catch(e){}return 'Удалено: '+String(d||ops[0].p).slice(0,60)}
const ar=UJ_AREA[ops[0].p.split('/')[0]]||'данные',nm=ops.length===1?ujName(ops[0]):'';
return (ops.every(o=>o.b==null&&o.m!=='PATCH')?'Добавлено: ':'Изменено: ')+ar+(nm?' · «'+nm+'»':ops.length>1?' ×'+ops.length:'')}
function ujDraft(n,id,before){const it=L.draft.items,after=JSON.stringify(it);if(after===before)return;const nm=String((it[id]||JSON.parse(before)[id]||{}).n||'товар').slice(0,40);
if(!(id in it))n='rm';const lab={add:'Добавлен: ',urg:'Срочно: ',inc:'Количество: ',dec:'Количество: ',rm:'Убран: '}[n]+nm,now=Date.now(),l=UJ.st[UJ.st.length-1];
if(l&&l.k==='draft'&&l.act===n&&l.iid===id&&now-l.t<4000){l.t=now;l.lab=lab;ujNotify();return}
UJ.st.push({id:uid(),k:'draft',t:now,act:n,iid:id,snap:before,lab});ujNotify()}
// 9.9.13: всплывающая плашка «Отменить» — только при удалении; всё остальное отменяется кнопкой ↩ в шапке (плашка не закрывает список после отметок)
function ujBig(s){return !!s&&(s.k==='draft'?(s.act==='clear'||s.act==='rm'):s.ops.some(o=>o.a==null&&o.m!=='PATCH'))}
function ujNotify(){ujPrune();clearTimeout(UJ.tm);UJ.tm=setTimeout(()=>{ujPill(ujBig(UJ.st[UJ.st.length-1])?'auto':'quiet')},140)}
function ujPill(mode){const p=$('#unpill'),f=$('#unfab');if(!p||!f)return;ujPrune();const s=UJ.st[UJ.st.length-1];
if(!s||isObs()||DEMO){p.hidden=true;f.hidden=true;return}
f.hidden=false;const nn=$('#unn');nn.textContent=UJ.st.length>1?String(UJ.st.length):'';nn.hidden=UJ.st.length<2;f.title='Отменить: '+ujLabel(s);f.setAttribute('aria-label','Отменить последнее действие: '+ujLabel(s));if(mode==='auto'||mode==='quiet'){f.classList.remove('pop');void f.offsetWidth;f.classList.add('pop')}
if(mode!=='auto'&&mode!=='ask'){if(!UJ.st.length)p.hidden=true;else $('#unm').textContent=ujLabel(s)+(UJ.st.length>1?' · ещё '+(UJ.st.length-1):'');return}
$('#unm').textContent=ujLabel(s)+(UJ.st.length>1?' · ещё '+(UJ.st.length-1):'');
p.hidden=false;clearTimeout(UJ.hide);UJ.hide=setTimeout(()=>{p.hidden=true},mode==='auto'?8000:12000)}
async function ujUndo(){if(UJ.busy)return;ujPrune();const s=UJ.st[UJ.st.length-1];if(!s){snd.warn();toast('Нечего отменять');ujPill('');return}
UJ.busy=1;let ok=0,skip=0,lab=ujLabel(s);
try{if(s.k==='draft'){L.draft.items=JSON.parse(s.snap);saveL();ok=1;try{rAll();rRev()}catch(e){}}
else{UJ.off=1;
 for(const op of s.ops.slice().reverse()){
  if(op.m==='PATCH'){const inv={};let n=0;for(const k of op.ks){if(ujSig(ujClone(atPath(op.p+'/'+k)))===ujSig(op.a[k])){inv[k]=op.b[k]===undefined?null:op.b[k];n++}else skip++}if(n){mut0('PATCH',op.p,inv);ok++}}
  else{if(ujSig(ujClone(atPath(op.p)))!==ujSig(op.a)){skip++;continue}if(op.b==null)mut0('DELETE',op.p);else mut0('PUT',op.p,op.b);ok++}}
 const tids=UJ.tr[s.gt]||[];if(ok&&tids.length){tids.forEach(t=>mut0('DELETE','trash/'+t));try{TR.list=TR.list.filter(x=>!tids.includes(x.id))}catch(e){}delete UJ.tr[s.gt]}}}
finally{UJ.off=0;UJ.busy=0}
UJ.st.pop();UJ.cur=null;
if(ok){snd.ok();vib(15);if(skip)toast('↩ Отменено частично · пропущено: '+skip+' (уже изменено другими)')}else{snd.warn();toast('Не отменено: данные уже изменены другим человеком')}
try{rAll()}catch(e){}ujPill(UJ.st.length?'quiet':'');{const p=$('#unpill');if(p)p.hidden=true}}
function ujClear(){UJ.st.length=0;UJ.cur=null;UJ.tr={};try{ujPill('')}catch(e){}}
// 9.9.15: меню «⋯» в шапке — тема, невидимка, история (шапка стала спокойной: логотип, название и 3–5 значков)
function hmClose(){const m=$('#hmenu'),b=$('#hmbtn');if(m&&!m.hidden){m.hidden=true;if(b)b.setAttribute('aria-expanded','false')}}
Object.assign(ACT,{hmore(){const m=$('#hmenu'),b=$('#hmbtn');if(!m)return;const o=m.hidden;m.hidden=!o;if(b)b.setAttribute('aria-expanded',String(o));snd.tap()}});
document.addEventListener('click',e=>{const m=$('#hmenu');if(!m||m.hidden)return;const t=e.target;if(t&&t.closest&&t.closest('#hmbtn'))return;hmClose()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hmClose()});
// 9.9.16: диалог «сколько порций приготовлено» — раскладывает готовность блюда на все компоненты и банкеты
var PPS=null;
function ppVal(){const v=Number(String($('#ppv').value).replace(',','.'));return isFinite(v)?v:0}
function ppRows(){const m=dm();return ttIds(PPS.k).map(i=>({id:i,t:m[i]})).filter(z=>z.t&&z.t.t)}
function ppUi(){if(!PPS)return;const M=PPS.M,v=Math.max(0,Math.min(M,ppVal())),rem=Math.round((M-v)*100)/100;$('#ppfill').style.width=Math.round(v/M*100)+'%';
$('#ppr').innerHTML=v>=M?'✓ Всё приготовлено — блюдо закроется':v<=0?'Ничего не отмечено':`Осталось приготовить: <b>${fmtQ(rem)} из ${fmtQ(M)} порций</b>`;
const g=new Map();ppRows().sort((a,b)=>(a.t.c||0)-(b.t.c||0)).forEach(({t})=>{if(t.done)return;const k=nt(t.t);let y=g.get(k);if(!y){y={n:t.t,tot:{},rem:{},ok:1};g.set(k,y)}const q=ttQv(t.q);if(!q){y.ok=0;return}ttBAdd(y.tot,q.u,q.v);ttBAdd(y.rem,q.u,q.v*(1-v/M))});
$('#ppl').innerHTML=v>0&&v<M?[...g.values()].map(y=>`<div class="ppi"><span>${esc(y.n)}</span><b>${y.ok?esc(ttBStr(y.rem)):'—'}</b><small>из ${y.ok?esc(ttBStr(y.tot)):'—'}</small></div>`).join(''):''}
{const pv=$('#ppv');if(pv)pv.addEventListener('input',ppUi)}
Object.assign(ACT,{
ppopen(k){if(isObs()||!$('#dpp'))return;const m=dm(),rows=ttIds(k).map(i=>m[i]).filter(z=>z&&z.t),st=ttPst(rows);if(!st)return;
const bq=new Map();rows.forEach(z=>{const sk=String(z.tkb==null?'':z.tkb)+'|'+String(z.tks||z.id);if(!bq.has(sk))bq.set(sk,{l:ttBqL(z)||'банкет',n:Number(z.tkc)||0})});
PPS={k,M:st.M,st:st.M<=2?.5:1};$('#pph').textContent=rows[0].tkn||rows[0].t;$('#ppn').textContent='Всего порций: '+fmtQ(st.M)+(bq.size>1?' · '+[...bq.values()].map(y=>y.l+' '+fmtQ(y.n)).join(' · '):'');
$('#ppv').value=st.N>0?fmtQ(st.N):'';$('#ppch').innerHTML=[[.25,'¼'],[.5,'½'],[.75,'¾'],[1,'Всё']].map(([f,l])=>`<button class="chip" data-a="ppset" data-id="${f}">${l}</button>`).join('')+'<button class="chip" data-a="ppset" data-id="0">Сбросить</button>';
ppUi();open('#dpp');snd.tap()},
ppinc(){if(!PPS)return;$('#ppv').value=fmtQ(Math.min(PPS.M,Math.round((ppVal()+PPS.st)*100)/100));ppUi();snd.tap()},
ppdec(){if(!PPS)return;$('#ppv').value=fmtQ(Math.max(0,Math.round((ppVal()-PPS.st)*100)/100));ppUi();snd.tap()},
ppset(f){if(!PPS)return;f=Number(f);const v=f>=1?PPS.M:f<=0?0:Math.min(PPS.M,Math.round(PPS.M*f/PPS.st)*PPS.st);$('#ppv').value=v?fmtQ(Math.round(v*100)/100):'';ppUi();snd.tap()},
ppsave(){if(!PPS||isObs())return;const rows=ppRows(),M=ttPM(rows.map(z=>z.t)),k=PPS.k;if(!(M>0)){$('#dpp').close();return}
const v=Math.round(Math.max(0,Math.min(M,ppVal()))*100)/100,me=L.me,ar=rows.filter(z=>!z.t.done);
if(v>0&&ar.some(z=>!z.t.by&&!me)){snd.warn();vib(80);toast('Выберите повара справа или вверху «Я работаю»');return}
const now=Date.now();
if(v>=M){ar.forEach(({id,t},n)=>{const w=t.by||me;justDone.add(id);if(t.tm>0)tmDrop(pd,id);mut('PATCH',`prep/${pd}/${id}`,{done:true,by:{id:w.id,n:w.n},at:now+n,...(t.dq?{dq:null,dqa:null,dqb:null}:{}),...(t.pp!=null?{pp:null}:{})})});TT.open.delete(k);TT.shut.add(k);snd.ok();vib(30)}
else{ar.forEach(({id,t})=>{const q=qtyN(t,pd);if(!q)return;const d=v>0?Math.min(ttPd(q.n,v,M),Math.max(0,Math.round((q.n-.01)*100)/100)):0,cur=Number(t.dq)||0,p=`prep/${pd}/${id}`;
if(d>0){if(Math.abs(d-cur)>=.001||Number(t.pp)!==v){const w=t.by||me;mut('PATCH',p,{dq:d,dqa:now,dqb:{id:w.id,n:w.n},pp:v})}}else if(cur>0||t.pp!=null)mut('PATCH',p,{dq:null,dqa:null,dqb:null,pp:null})});
TT.open.add(k);TT.shut.delete(k);snd.ok();vib(15)}
$('#dpp').close();PPS=null}});
Object.assign(ACT,{undo(){return ujUndo()},unshow(){snd.tap();ujPill('ask')},unclose(){const p=$('#unpill');if(p)p.hidden=true;snd.tap()}});
['whopick','me','logout'].forEach(n=>{const f=ACT[n];if(typeof f!=='function')return;ACT[n]=function(...r){try{ujClear()}catch(e){}return f.apply(ACT,r)}});
['add','urg','inc','dec','rm'].forEach(n=>{const f=ACT[n];if(typeof f!=='function')return;ACT[n]=function(id,...r){if(isObs()||!L||!L.draft||!L.draft.items)return f.call(ACT,id,...r);const b=JSON.stringify(L.draft.items);const x=f.call(ACT,id,...r);try{ujDraft(n,id,b)}catch(e){}return x}});
{const f=ACT.clear;if(typeof f==='function')ACT.clear=async function(...r){if(isObs()||!L||!L.draft||!L.draft.items)return f.apply(ACT,r);const b=JSON.stringify(L.draft.items),nt=L.draft.note||'';const x=await f.apply(ACT,r);try{if(JSON.stringify(L.draft.items)!==b){UJ.st.push({id:uid(),k:'draft',t:Date.now(),act:'clear',iid:'',snap:b,lab:'Список очищен'});ujNotify()}}catch(e){}return x}}
// 9.9.10: в админ-панели открыт один раздел — остальные сворачиваются
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.matches||!d.matches('#dt details.adm')||!d.open)return;document.querySelectorAll('#dt details.adm[open]').forEach(x=>{if(x!==d)x.open=false});setTimeout(()=>{try{d.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}},40)},true);
// ===== 9.9.10: ТТК — технологические карты → расчёт заготовок банкета → «Основные заготовки» (коробки по блюдам)
// Данные: ttk/d/<id> = {n,c,ld,nt,o,i:{<cid>:{n,q,u,o}}}; ttk/al/<хэш названия> = <id блюда>; ttk/on = 0|1 (нет значения = включено).
// Задача-компонент: prep/<дата>/tk_<хэш>_<cid> с полями tk (id блюда), tkn (название), tkb/tkd/tks (банкет · его дата · задача-блюдо), tkc (кол-во блюд), tkq (авто-количество).
// Метка prepMeta/<дата банкета>/tg/<хэш> = дата размещения: «для этого блюда уже считали» — удалённое шефом назад не возвращается.
function ttNorm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"'`“”„()\[\]№#.,;:!?\\|+*—–\/]/g,' ').replace(/(^| )\d+(?:[.,]\d+)?\s*(?:гр|г|кг|мл|л|шт|порц)(?= |$)/g,' ').replace(/\s+/g,' ').trim()}
function ttGen(n){return n.replace(/(^| )(салат|пицца|паста|суп|блюдо)(?= |$)/g,' ').replace(/\s+/g,' ').trim()}
function ttUnit(u){u=String(u||'').toLowerCase().replace(/\.$/,'');return u?(TT_UN[u]||''):''}
function ttCount(t){const m=/^\s*(\d+(?:[.,]\d+)?)/.exec(String(t&&t.q||''));const n=m?Number(m[1].replace(',','.')):0;return n>0&&n<=100000?Math.round(n*100)/100:0}
function ttFmt(v,u){if(!(v>0))return'';let x=v,un=u||'шт';if(un==='г'&&x>=1000){x/=1000;un='кг'}else if(un==='мл'&&x>=1000){x/=1000;un='л'}const f=(un==='г'||un==='мл')?10:100,r=Math.round(x*f)/f;return fmtQ(r)+' '+un}
function ttPlace(D,ld){const L=Math.max(TT_LEAD,Number(ld)||0),p=dAdd(-L,D),t=dAdd(0);return p<t?t:p}
// 9.9.21: один блок на БЛЮДО — одинаковое блюдо из выбранных банкетов (хоть на разные даты) считается вместе, одной суммой
function ttBKey(t){return fnv36(String(t.tk||''))}
// выбор банкетов для общей заготовки: TTX — исключённые («дата|id»). TTXE — действующий набор (если банкет один — исключать нечего)
function ttXk(z){return String(z.tkd||'')+'|'+String(z.tkb==null?'':z.tkb)}
function ttInc(z){return!TTXE.has(ttXk(z))}
function ttxSave(){const lo=dAdd(-2);try{LS.set('vip3-ttx',JSON.stringify([...TTX].filter(k=>k.slice(0,10)>=lo).slice(0,200)))}catch(e){}}
const TTXP=['#0ea5e9','#f97316','#22c55e','#a855f7','#ec4899','#eab308','#14b8a6','#ef4444'];
// банкеты, у которых есть компоненты ТТК в списке: по дате и времени; цвет — по месту среди всех (не меняется при выборе)
function ttBq(all){const m=new Map();all.forEach(z=>{const k=ttXk(z);let y=m.get(k);if(!y){const b=z.tkd&&z.tkb!=null&&z.tkb!==''?bqFind(z.tkd,String(z.tkb)):null;y={k,d:z.tkd||'',id:String(z.tkb==null?'':z.tkb),b,s:new Set(),pt:0,dn:0,n:0,tm:b&&okTm(b.time)?b.time:''};m.set(k,y)}
const sk=String(z.tks||z.id);if(!y.s.has(sk)){y.s.add(sk);y.pt+=Number(z.tkc)||0}y.n++;if(z.done)y.dn++});
const a=[...m.values()].sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:kX(p.tm)-kX(q.tm)||(p.k<q.k?-1:1));a.forEach((y,i)=>{y.col=TTXP[i%TTXP.length];y.gone=!y.b&&ttGhost({tkd:y.d,tkb:y.id})?1:0;y.nm=y.b?ttFio(bqName(y.b,bqList(y.d))):y.gone?'банкет удалён':'банкет'});return a}
function ttPick(bq){if(!bq.length)return'';const nw=x=>'<span class="nw">'+x+'</span>',sub=y=>[nw(esc(day(y.d))),y.tm?nw('🕐 '+y.tm):'',y.b&&Number(y.b.guests)>0?nw('👥 '+esc(String(y.b.guests))):''].filter(Boolean).join(' · ');
// 9.9.24: «призрак» — компоненты банкета, которого точно нет (данные загружены, блюд-источников нет). Если есть живые банкеты — призрак в общий лист не входит и в выбор не попадает
const gh=bq.filter(y=>y.gone),sp=gh.length>0&&gh.length<bq.length,lv=sp?bq.filter(y=>!y.gone):bq,gd=gh.reduce((a,y)=>a+y.dn,0),gn=gh.reduce((a,y)=>a+y.n,0);
const ghH=gh.length?`<div class="ttx-gn" role="note"><span>⚠ ${gh.length>1?'Банкетов':'Банкета'} уже нет в списке, а заготовок по ${gh.length>1?'ним':'нему'} осталось: ${gn} (готово ${gd})${sp?'. В общий лист они не входят.':'.'}</span><button type="button" class="g" data-a="ttghost" data-id="all">🧹 Убрать</button></div>`:'';
const gr=y=>`<div class="ttx-b ttx-g" style="--bc:${y.col}"><span class="ttx-c" aria-hidden="true">⚠</span><span class="ttx-n"><b>${esc(y.nm)}</b><small>${sub(y)}</small></span><span class="ttx-p"><b>${esc(fmtQ(y.pt))}</b><small>порц.</small></span><i class="ttx-r">${y.dn}/${y.n}</i></div>`;
if(lv.length<2){const y=lv[0];return `<div class="ttx1" style="--bc:${y.col}"><i class="bqd"></i><b>${esc(y.nm)}</b><span>${sub(y)}</span></div>`+(sp?`<div class="ttx ttx-gz">${gh.map(gr).join('')}${ghH}</div>`:ghH)}
const on=lv.filter(y=>!TTX.has(y.k)),gu=on.reduce((a,y)=>a+(Number(y.b&&y.b.guests)||0),0);
return `<div class="ttx"><div class="ttx-t"><b>🎯 Готовим для банкетов</b><span>выбрано ${on.length} из ${lv.length}${gu?' · 👥 '+gu:''}</span></div>`+lv.map(y=>{const o=!TTX.has(y.k);return `<button type="button" class="ttx-b${o?' on':''}" data-a="ttx" data-id="${esc(y.k)}" role="checkbox" aria-checked="${o}" style="--bc:${y.col}"><span class="ttx-c" aria-hidden="true">${o?'✓':''}</span><span class="ttx-n"><b>${esc(y.nm)}</b><small>${sub(y)}</small></span><span class="ttx-p"><b>${esc(fmtQ(y.pt))}</b><small>порц.</small></span><i class="ttx-r">${y.dn}/${y.n}</i></button>`}).join('')+(sp?gh.map(gr).join(''):'')+ghH+`<div class="ttx-q"><button type="button" class="g" data-a="ttxall" data-id="all">☑ Все</button><button type="button" class="g" data-a="ttxall" data-id="near">⏱ Только ближайший</button></div></div>`}
function ttList(){const d=DATA.ttk&&typeof DATA.ttk==='object'&&DATA.ttk.d&&typeof DATA.ttk.d==='object'?DATA.ttk.d:{};
return Object.entries(d).filter(([id,v])=>v&&typeof v==='object'&&v.n).map(([id,v])=>({id,n:String(v.n),c:String(v.c||''),ld:Math.max(0,Math.min(14,Math.round(Number(v.ld)||0))),nt:String(v.nt||''),o:Number(v.o)||0,
i:Object.entries(v.i&&typeof v.i==='object'?v.i:{}).filter(([k,x])=>x&&typeof x==='object'&&x.n&&Number(x.q)>0).map(([k,x])=>({id:k,n:String(x.n),q:Number(x.q),u:String(x.u||'шт'),o:Number(x.o)||0})).sort((a,b)=>a.o-b.o||(a.id<b.id?-1:1))})).sort((a,b)=>a.o-b.o||COL.compare(a.n,b.n))}
function ttIdx(list){const ex=new Map(),gn=new Map(),al=DATA.ttk&&DATA.ttk.al&&typeof DATA.ttk.al==='object'?DATA.ttk.al:{};
list.forEach(d=>{const n=ttNorm(d.n);if(!n)return;if(!ex.has(n))ex.set(n,d.id);const g=ttGen(n);if(g){if(!gn.has(g))gn.set(g,d.id);else if(gn.get(g)!==d.id)gn.set(g,'')}const cs=TT_SG[ttNorm(d.c)];if(cs){const k=cs+' '+n;if(!ex.has(k))ex.set(k,d.id)}});
return{ex,gn,al,ids:new Set(list.map(d=>d.id)),by:new Map(list.map(d=>[d.id,d]))}}
function ttMatch(ix,name){const n=ttNorm(name);if(!n)return'';const a=ix.al[fnv36(n)];if(a&&ix.ids.has(a))return a;if(ix.ex.has(n))return ix.ex.get(n);const g=ttGen(n);if(g&&ix.gn.get(g))return ix.gn.get(g);return''}
// блюда одного банкета (задачи g:'banq', созданные предзаказом или вручную) → совпадение с ТТК
function ttScan(D,b,ix){const ds=(DATA.prep||{})[D]||{};
return Object.entries(ds).filter(([id,t])=>t&&t.t&&t.g==='banq'&&!t.tk&&bqOf(t)===b.id).sort((p,q)=>(p[1].c||0)-(q[1].c||0)).map(([id,t])=>{const did=ttMatch(ix,t.t),dish=did?ix.by.get(did):null,n=ttCount(t);return{id,t:t.t,n,did,dish,box:fnv36(D+'|'+b.id+'|'+id)}})}
// ---- 9.9.25: заказ изменили на сайте предзаказов → заготовки меняются сразу, и «тронутые» тоже ----
// количество «число + единица» → в базовых единицах (кг→г, л→мл); f — множитель единицы
function ttQn(s){const m=/^\s*(\d+(?:[.,]\d+)?)\s*(.*)$/.exec(String(s||'').replace(/\u00a0/g,' '));if(!m)return null;const n=Number(m[1].replace(',','.')),f={'кг':1000,'г':1,'л':1000,'мл':1}[m[2].trim()]||1;return n>0?{n,f}:null}
// что записать в «тронутую» заготовку при новом количестве q и числе порций r.n. Уже приготовленное (готово или часть) сохраняется как количество:
// хватает → «готово», не хватает → «приготовлено X, осталось Y»; ничего не приготовлено — просто новые числа
function ttFit(e,q,r){const P={q,tkq:q,tkc:r.n,pn:r.pn,tkn:r.nm},on=ttQn(e.q),nn=ttQn(q);if(!on||!nn)return P;
const had=e.done?on.n*on.f:Math.min(Number(e.dq)||0,on.n)*on.f,nb=nn.n*nn.f;if(!(had>0))return P;
if(had+.011*nn.f>=nb){if(e.done)return P;const w=e.by||e.dqb;
if(w){P.done=true;P.by=w;P.at=Date.now();P.dq=null;P.dqa=null;P.dqb=null;P.pp=null}else P.dq=r2q(Math.max(0,nn.n-.01));return P}
const d=r2q(had/nn.f);
if(e.done){P.done=null;P.at=null;P.dq=d;P.dqa=Date.now();P.dqb=e.by||null;P.pp=null}else if(d!==Number(e.dq))P.dq=d;
return P}
// «приготовлено N из M порций» (pp) хранится на каждой заготовке блюда. После смены чисел: если у всех не готовых есть одно и то же N — общее число порций N сохраняется, доля каждой заготовки пересчитывается
// под новое M (N ≥ M → всё готово); иначе N пересчитывается из самих заготовок: у всех одна и та же доля — pp восстанавливается, нет — сбрасывается (строки всё равно показывают «осталось»)
function ttPpFix(S,W){const pr=DATA.prep||{};
for(const key of S){const i=key.indexOf('|'),day=key.slice(0,i),tk=key.slice(i+1),m=pr[day];if(!m||typeof m!=='object')continue;
const rows=Object.entries(m).filter(([id,t])=>t&&typeof t==='object'&&t.tk===tk&&t.tkd),M=ttPM(rows.map(x=>x[1])),ar=rows.filter(x=>!x[1].done);if(!(M>0)||!ar.length)continue;
const qs=ar.map(([id,t])=>qtyN(t,day));if(qs.some(x=>!x))continue;
const pp=ar.map(([id,t])=>Number(t.pp)||0),w=(ar.find(([id,t])=>t.by||t.dqb)||[])[1],ac=w?(w.dqb||w.by||null):null;
if(pp.every(x=>x>0&&Math.abs(x-pp[0])<.0001)){const N=pp[0];
if(N+.005>=M&&ac){ar.forEach(([id,t])=>W('PATCH',`prep/${day}/${id}`,{done:true,by:t.by||t.dqb||ac,at:Date.now(),dq:null,dqa:null,dqb:null,pp:null}));continue}
ar.forEach(([id,t],k)=>{const d=Math.min(ttPd(qs[k].n,N,M),Math.max(0,r2q(qs[k].n-.01)));if(Math.abs((Number(t.dq)||0)-d)>.0001)W('PATCH',`prep/${day}/${id}`,{dq:d,dqa:Date.now(),...(ac&&!t.dqb?{dqb:ac}:{})})});continue}
let N=0;
if(ar.every(([id,t])=>Number(t.dq)>0)){const c=[Math.round(Number(ar[0][1].dq)*M/qs[0].n*100)/100,Math.round(ar.reduce((a,[id,t],k)=>a+Number(t.dq)*M/qs[k].n,0)/ar.length*100)/100];
for(const x of c){if(x>0&&x<M&&ar.every(([id,t],k)=>Math.abs(Number(t.dq)-ttPd(qs[k].n,x,M))<=.011)){N=x;break}}}
ar.forEach(([id,t])=>{const cur=Number(t.pp)||0;if(N>0){if(Math.abs(cur-N)>.0001)W('PATCH',`prep/${day}/${id}`,{pp:N})}else if(t.pp!=null)W('PATCH',`prep/${day}/${id}`,{pp:null})})}}
function ttRun(o){o=o||{};const list=ttList(),res={made:0,upd:0,mv:0,ok:0,miss:[]};if(!list.length)return res;const ix=ttIdx(list),today=dAdd(0),near=dAdd(3),W=o.raw?mut0:mut,PPF=new Set();
const src=o.d?[{d:o.d,b:bqFind(o.d,o.bid)}]:upBqAll().map(x=>({d:x.d,b:x.b}));
for(const x of src){const D=x.d,b=x.b;if(!b||D<today)continue;const tg=(((DATA.prepMeta||{})[D])||{}).tg||{};
for(const r of ttScan(D,b,ix)){if(o.only&&!o.only.has(r.id))continue;if(o.skip&&o.skip.has(r.id))continue;if(!r.did){res.miss.push({d:D,id:r.id,t:r.t,n:r.n});continue}if(!r.dish.i.length)continue;if(r.n<=0){res.miss.push({d:D,id:r.id,t:r.t,n:0,nq:1});continue}res.ok++;
const P=ttPlace(D,r.dish.ld),mk=typeof tg[r.box]==='string'&&RXD.test(tg[r.box])?tg[r.box]:'';
if(!o.force){if(!mk&&P>near)continue;if(mk&&mk<today)continue}
const locs=[...new Set([mk,P].filter(Boolean))];let any=0;
r.dish.i.forEach((c,ci)=>{const tid='tk_'+r.box+'_'+c.id,q=ttFmt(c.q*r.n,c.u),pn=fmtQ(r.n)+' × '+fmtQ(c.q)+' '+c.u;let at='',e=null;for(const l of locs){const z=((DATA.prep||{})[l]||{})[tid];if(z&&z.t){at=l;e=z;break}}
if(e){const man=e.q!==e.tkq;if(e.kp)W('PATCH',`prep/${at}/${tid}`,{kp:null});
// 9.9.25: заказ изменили — новое число порций получают и «тронутые» заготовки (готово / взято / частично): приготовленное не пропадает, а «осталось» пересчитывается. Количество, исправленное руками, не трогаем — обновляем только число порций
if(e.done||e.by||e.dq>0||man){if(e.tkc===r.n&&(man||e.tkq===q))return;
W('PATCH',`prep/${at}/${tid}`,man?{tkc:r.n,pn,tkn:r.dish.n}:ttFit(e,q,{n:r.n,pn,nm:r.dish.n}));res.upd++;res.tch=(res.tch||0)+1;if(e.tk)PPF.add(at+'|'+e.tk);return}
if(at>P&&at>=today){mut0('DELETE',`prep/${at}/${tid}`);mut0('PUT',`prep/${P}/${tid}`,{...e,q,tkq:q,tkc:r.n,pn,tkn:r.dish.n});res.mv++;any=1;return}
if(e.tkq===q&&e.tkc===r.n)return;W('PATCH',`prep/${at}/${tid}`,{q,tkq:q,tkc:r.n,pn,tkn:r.dish.n});res.upd++;return}
if(mk&&!o.force)return;
W('PUT',`prep/${P}/${tid}`,{t:c.n,q,g:'main',k:'other',ks:'user',c:Date.now()+ci,src:'ttk',tk:r.did,tkn:r.dish.n,tkb:b.id,tkd:D,tks:r.id,tkc:r.n,tkq:q,pn});res.made++;any=1});
if(!mk||(any&&mk!==P))W('PUT',`prepMeta/${D}/tg/${r.box}`,P)}}
if(PPF.size)ttPpFix(PPF,W);
return res}
// ---- 9.9.27: блюда предзаказа сверяются с заказом САМИМ приложением ----
// Раньше число порций, удаление блюда и время подачи менял только Worker; если он не успел/не обновлён — «внутри банкета» блюда новые, а в заготовках старые.
// Теперь тот же расчёт делает и приложение (идемпотентно, одинаково на всех телефонах): oq = «число из заказа, которое мы уже применили», mq = правка вручную.
const PF={sig:'',at:0,tm:0};
// 9.9.27: «данные свежие» — всё, что приложение знает по meta, уже скачано (иначе устаревший телефон мог бы переписать чужие, более новые числа)
const dataFresh=()=>rtFresh('prepUp')&&rtFresh('prepMetaUp')&&(tab!=='prep'||(rtFresh('prep')&&rtFresh('prepMeta')));
const rtFresh=k=>{try{const r=routeMap()[k];if(!r)return false;const m=DATA.meta||{};return MV[k]===r[0]+'|'+(r[1]||'')+'#'+(r[3]==='range'?rangeSig(m):(m[mkey(r[0])]||0))}catch(e){return false}};
function preFitPlan(){const today=dAdd(0),end=dAdd(BQ_SPAN,today),pr=DATA.prep||{},pm=DATA.prepMeta||{},upd=[],del=[];let tc=0;
for(const day of Object.keys(pm)){if(!RXD.test(day)||day<today||day>end)continue;const bm=pm[day]&&pm[day].b;if(!bm||typeof bm!=='object')continue;const tasks=pr[day]&&typeof pr[day]==='object'?pr[day]:{};
 for(const bid of Object.keys(bm)){const b=bqFind(day,bid);if(!b||b.src!=='pre'||!b.pi)continue;const ds=preDishes(b);if(!ds.length)continue;const live=new Map(ds.map(d=>[d.key,d]));
  for(const id of Object.keys(tasks)){const t=tasks[id];if(!t||typeof t!=='object'||t.src!=='pre'||t.g!=='banq'||t.tk||String(t.bq)!==String(b.id))continue;const d=live.get(id);
   if(!d){if(t.kp)continue;if(t.done||t.by||t.dq>0)tc++;del.push(`prep/${day}/${id}`);continue}
   const p={},cq=t.q==null?'':String(t.q),dq=String(d.q||'');
   if(cq===dq){if(t.oq!==dq)p.oq=dq}
   else if(!dq){if(t.oq!==dq)p.oq=dq}
   else if(t.oq!==undefined&&t.oq===dq){/* заказ не менялся, число правили вручную — не трогаем */}
   else if(t.oq===undefined&&(t.mq||t.pg)){p.oq=dq}
   else{p.q=dq;p.oq=dq;if(t.pg){p.pg=null;p.pu=null}if(t.mq)p.mq=null}
   if((t.pn||'')!==(d.nt||''))p.pn=d.nt||null;
   const wsv=d.sv||b.time||'';if(wsv&&(t.svs||'')!==wsv){p.sv=wsv;p.svs=wsv}
   if(Object.keys(p).length)upd.push([`prep/${day}/${id}`,p])}}}
return{upd,del,tc}}
function preFit(){if(isObs()||DEMO||!DB||tab!=='prep'||!bqRangeOk||rangePend()||TT.busy||MS.k||!dataFresh()){PF.sig='';return}
const o=preFitPlan();if(!o.upd.length&&!o.del.length){PF.sig='';return}
const sig=JSON.stringify([o.upd,o.del]),now=Date.now(),need=o.del.length?(o.tc?8000:4000):2000;
// страховка от «устаревших» данных: та же картина должна держаться ≥2 с (удаление — ≥4 с, с отметками — ≥8 с), и данные банкета/заготовок свежие
if(PF.sig!==sig){PF.sig=sig;PF.at=now;clearTimeout(PF.tm);PF.tm=setTimeout(ttSoon,need+400);return}
if(now-PF.at<need){clearTimeout(PF.tm);PF.tm=setTimeout(ttSoon,need+200-(now-PF.at)+300);return}
PF.sig='';TT.busy=1;try{
const ops=o.tc?o.del.map(p=>{const b=ujClone(atPath(p));return{m:'DELETE',p,b:b?{...b,kp:1}:b,a:null}}).filter(x=>x.b!=null):[];
MBATCH=1;try{o.upd.forEach(([p,v])=>mut0('PATCH',p,v));o.del.forEach(p=>mut0('DELETE',p))}finally{MBATCH=0}saveL();setSt();flush();
if(o.tc&&ops.length){UJ.st.push({id:uid(),gt:'pf'+now,t:now,k:'cloud',ops,lab:'Блюдо убрано из заказа · заготовок: '+o.del.length+' (с отметками: '+o.tc+')'});ujNotify()}
const nq=o.upd.filter(x=>'q' in x[1]).length;PF.last=tm(Date.now())+' · порций обновлено '+nq+', блюд убрано '+o.del.length;if(o.del.length||nq)toast('🔗 Заказ изменён: '+(nq?'порций обновлено — '+nq:'')+(nq&&o.del.length?', ':'')+(o.del.length?'блюд убрано — '+o.del.length+(o.tc?' (с отметками: '+o.tc+')':''):''));
try{rPrep();rBq()}catch(e){}}finally{TT.busy=0}}
function ttSoon(){clearTimeout(TTT);TTT=setTimeout(()=>{try{ttSeedAuto()}catch(e){console.error('ttSeed',e)}try{preAddAll()}catch(e){console.error('preAddAll',e)}try{preFit()}catch(e){console.error('preFit',e)}try{ttRelink()}catch(e){console.error('ttRelink',e)}try{ttAdopt()}catch(e){console.error('ttAdopt',e)}try{ttClean()}catch(e){console.error('ttClean',e)}try{autoTtk()}catch(e){console.error('autoTtk',e)}},500)}
function autoTtk(){if(isObs()||DEMO||!DB||tab!=='prep'||rangePend()||!bqRangeOk||TT.busy||!dataFresh())return;
if(!String(MV.ttk||'').startsWith('ttk|')||!(DATA.ttk&&DATA.ttk.d))return;if(!ttAuto())return;
TT.busy=1;try{const r=ttRun({raw:1,skip:ttAdoptPlan().cand});if(r.made||r.upd||r.mv){try{rPrep();rBq()}catch(e){}}}finally{TT.busy=0}}
// ---- 9.9.24: банкет «переехал» (другая дата) → компоненты ТТК переезжают вместе с ним; «банкет удалён» — только когда это точно ----
// данные загружены полностью: диапазон дат пришёл, в пути нет своих записей prep/prepMeta
function ttSure(){return!!(DB&&bqRangeOk&&!rangePend()&&dataFresh()&&String(MV.prepUp||'').startsWith('prep|')&&String(MV.prepMetaUp||'').startsWith('prepMeta|'))}
// компонент ТТК относится к банкету, которого точно нет (ни записи банкета, ни его блюд на этой дате)
function ttGhost(z){const d=z&&z.tkd,b=z&&z.tkb;if(!d||b==null||b==='')return false;if(!ttSure())return false;const t=dAdd(0);if(d<t||d>dAdd(BQ_SPAN,t))return false;return!bqFind(d,String(b))}
// id компонента = tk_<хэш(дата|банкет|блюдо)>_<компонент>, метка prepMeta/<дата>/tg/<хэш> = день, где лежат заготовки. При смене даты/банкета хэш другой — переименовываем и переносим метку,
// иначе автогенерация не найдёт старые и сделает дубли. Возвращает {ops,bad}: bad — сколько компонентов не удалось перенести (формат id чужой / место занято)
function ttMoveOps(L,D2,nb,sMap){const pr=DATA.prep||{},ops=[],hm=new Set(),tch=t=>!!(t&&(t.done||t.by||t.dq>0||t.q!==t.tkq));let bad=0;
for(const x of L){const t=x.t,ob=fnv36(t.tkd+'|'+t.tkb+'|'+t.tks),pre='tk_'+ob+'_';if(!String(x.k).startsWith(pre)||String(x.k).length<=pre.length){bad++;continue}
const ns=String(sMap(String(t.tks))),nx=fnv36(D2+'|'+nb+'|'+ns),nk='tk_'+nx+'_'+String(x.k).slice(pre.length);if(nk===x.k)continue;
let ed=null,ex=null;for(const dd of Object.keys(pr)){const mm=pr[dd];if(mm&&typeof mm==='object'&&mm[nk]){ed=dd;ex=mm[nk];break}}
const nt={...t,tkd:D2,tkb:nb,tks:ns};
if(ex){// на новой дате автогенерация уже успела создать такую же заготовку: если старая «тронута» — отметки переходят в новую, иначе старая просто лишняя
 if(tch(t)&&!tch(ex))ops.push(['PUT',`prep/${ed}/${nk}`,nt],['DELETE',`prep/${x.d}/${x.k}`]);else if(!tch(t))ops.push(['DELETE',`prep/${x.d}/${x.k}`]);else{bad++;continue}}
else ops.push(['PUT',`prep/${x.d}/${nk}`,nt],['DELETE',`prep/${x.d}/${x.k}`]);
if(!hm.has(ob)){hm.add(ob);const tg=((((DATA.prepMeta||{})[t.tkd])||{}).tg)||{},tn=((((DATA.prepMeta||{})[D2])||{}).tg)||{},v=typeof tg[ob]==='string'&&RXD.test(tg[ob])?tg[ob]:x.d;if(tn[nx]===undefined)ops.push(['PUT',`prepMeta/${D2}/tg/${nx}`,v]);if(tg[ob]!==undefined)ops.push(['DELETE',`prepMeta/${t.tkd}/tg/${ob}`])}}
return{ops,bad}}
// при переносе банкета (ACT.bqmove): компоненты и метки уходят на новую дату вместе с блюдами; map: старый id блюда → новый
function ttReloc(from,id,to,nid,map){const L=bqTk(from,id),r=ttMoveOps(L,to,nid,s=>map.get(s)||s),tg=((((DATA.prepMeta||{})[from])||{}).tg)||{},ops=r.ops,had=new Set(ops.filter(o=>o[1].indexOf('/tg/')>0).map(o=>o[1]));
map.forEach((ns,os)=>{const ob=fnv36(from+'|'+id+'|'+os),dp=`prepMeta/${from}/tg/${ob}`;if(tg[ob]===undefined||had.has(dp))return;const v=typeof tg[ob]==='string'&&RXD.test(tg[ob])?tg[ob]:'';if(v)ops.push(['PUT',`prepMeta/${to}/tg/${fnv36(to+'|'+nid+'|'+ns)}`,v]);ops.push(['DELETE',dp])});
return ops}
// куда «переехало» блюдо-источник: то же id блюда лежит на другой дате (однозначно, не копия «с вчера»)
function ttMovedTo(z,pr,today,end){let hit=null;for(const d of Object.keys(pr)){if(d===z.tkd||d<today||d>end||!RXD.test(d))continue;const m=pr[d],t=m&&typeof m==='object'?m[z.tks]:null;
if(!t||typeof t!=='object'||!t.t||t.g!=='banq'||t.tk||t.carryFrom)continue;const nb=bqOf(t);if(!bqFind(d,nb))continue;if(hit)return null;hit={d,b:nb}}return hit}
// план «лечения»: группы компонентов с отсутствующим банкетом, блюда которых нашлись на другой дате целиком и однозначно
function ttRelinkPlan(){const res={groups:[],skip:new Set()};if(!ttSure())return res;
const today=dAdd(0),end=dAdd(BQ_SPAN,today),pr=DATA.prep||{},gm=new Map();
for(const day of Object.keys(pr)){if(!RXD.test(day))continue;const m=pr[day];if(!m||typeof m!=='object')continue;
for(const id of Object.keys(m)){const t=m[id];if(!t||typeof t!=='object'||!t.tk||!t.tkd||!t.tks||t.tkb==null||t.tkb===''||t.tkd<today||t.tkd>end)continue;if(bqFind(t.tkd,String(t.tkb)))continue;
const k=t.tkd+'|'+t.tkb;let g=gm.get(k);if(!g)gm.set(k,g={from:t.tkd,id:String(t.tkb),L:[]});g.L.push({d:day,k:id,t})}}
for(const g of gm.values()){let tgt=null,bad=0;const mem=new Map();
for(const x of g.L){const s=String(x.t.tks);let w=mem.get(s);if(w===undefined){w=ttMovedTo(x.t,pr,today,end);mem.set(s,w)}if(!w)continue;const q=w.d+'|'+w.b;if(tgt&&tgt!==q){bad=1;break}tgt=q}
if(bad||!tgt)continue;const D2=tgt.slice(0,10),nb=tgt.slice(11),r=ttMoveOps(g.L,D2,nb,s=>s);if(r.bad||!r.ops.length)continue;
res.groups.push({from:g.from,id:g.id,to:D2,nid:nb,n:g.L.length,ops:r.ops});g.L.forEach(x=>res.skip.add(x.d+'/'+x.k))}
return res}
var RL={sig:'',at:0,tm:0};
function ttRelink(){if(isObs()||DEMO||!DB||tab!=='prep'||TT.busy||MS.k||!ttSure()){RL.sig='';return}
const pl=ttRelinkPlan();if(!pl.groups.length){RL.sig='';return}
const sig=pl.groups.map(g=>g.from+'|'+g.id+'>'+g.to+'|'+g.nid+'#'+g.n).join(';'),now=Date.now();
// то же самое должно быть видно и через ≥4 с (сайт/другой телефон мог ещё дописывать банкет)
if(RL.sig!==sig){RL.sig=sig;RL.at=now;clearTimeout(RL.tm);RL.tm=setTimeout(ttSoon,4600);return}
if(now-RL.at<4000){clearTimeout(RL.tm);RL.tm=setTimeout(ttSoon,4200-(now-RL.at)+400);return}
RL.sig='';TT.busy=1;try{MBATCH=1;try{pl.groups.forEach(g=>g.ops.forEach(o=>mut0(o[0],o[1],o[2])))}finally{MBATCH=0}saveL();setSt();flush();
const n=pl.groups.reduce((a,g)=>a+g.n,0);toast('🔗 Банкет перенесён — заготовки по ТТК переехали вместе с ним: '+n);try{rPrep();rBq()}catch(e){}}finally{TT.busy=0}}
// ---- 9.9.25: у блюда в заказе поменялся «ключ» (время подачи, название) — заготовки переезжают на новое блюдо вместе с отметками ----
// Осиротевшая группа (банкет есть, блюда-источника нет) ↔ блюдо этого же банкета без своих заготовок и с тем же блюдом ТТК: ровно одно к одному, иначе не трогаем
function ttAdoptPlan(){const res={groups:[],cand:new Set(),skip:new Set()};if(!ttSure())return res;
const list=ttList();if(!list.length)return res;
const ix=ttIdx(list),today=dAdd(0),end=dAdd(BQ_SPAN,today),pr=DATA.prep||{},gm=new Map();
for(const day of Object.keys(pr)){if(!RXD.test(day))continue;const m=pr[day];if(!m||typeof m!=='object')continue;
for(const id of Object.keys(m)){const t=m[id];if(!t||typeof t!=='object'||!t.tk||!t.tkd||!t.tks||t.tkb==null||t.tkb===''||t.tkd<today||t.tkd>end)continue;
const sm=pr[t.tkd];if(sm&&typeof sm==='object'&&sm[t.tks])continue;if(!bqFind(t.tkd,String(t.tkb)))continue;
const k=t.tkd+'|'+t.tkb+'|'+t.tks;let g=gm.get(k);if(!g)gm.set(k,g={d:t.tkd,b:String(t.tkb),tk:t.tk,tks:String(t.tks),L:[]});g.L.push({d:day,k:id,t})}}
if(!gm.size)return res;
const bm=new Map();gm.forEach(g=>{const k=g.d+'|'+g.b;let a=bm.get(k);if(!a)bm.set(k,a=[]);a.push(g)});
for(const gs of bm.values()){const D=gs[0].d,b=bqFind(D,gs[0].b);if(!b)continue;
const has=new Set(bqTk(D,b.id).map(x=>String(x.t.tks))),cs=ttScan(D,b,ix).filter(r=>r.did&&r.dish&&r.dish.i.length&&r.n>0&&!has.has(r.id));
for(const g of gs){const sg=gs.filter(x=>x.tk===g.tk),cc=cs.filter(r=>r.did===g.tk);if(sg.length!==1||cc.length!==1)continue;
const r=ttMoveOps(g.L,D,b.id,()=>cc[0].id);if(r.bad||!r.ops.length)continue;
res.groups.push({d:D,id:b.id,n:g.L.length,ops:r.ops,from:g.tks,to:cc[0].id});res.cand.add(cc[0].id);g.L.forEach(x=>res.skip.add(x.d+'/'+x.k))}}
return res}
var AD={sig:'',at:0,tm:0};
function ttAdopt(){if(isObs()||DEMO||!DB||tab!=='prep'||TT.busy||MS.k||!ttSure()){AD.sig='';return}
const pl=ttAdoptPlan();if(!pl.groups.length){AD.sig='';return}
const sig=pl.groups.map(g=>g.d+'|'+g.id+'|'+g.from+'>'+g.to+'#'+g.n).join(';'),now=Date.now();
if(AD.sig!==sig){AD.sig=sig;AD.at=now;clearTimeout(AD.tm);AD.tm=setTimeout(ttSoon,4600);return}
if(now-AD.at<4000){clearTimeout(AD.tm);AD.tm=setTimeout(ttSoon,4200-(now-AD.at)+400);return}
AD.sig='';TT.busy=1;try{MBATCH=1;try{pl.groups.forEach(g=>g.ops.forEach(o=>mut0(o[0],o[1],o[2])))}finally{MBATCH=0}saveL();setSt();flush();
toast('🔗 Блюдо в заказе изменилось — заготовки и отметки сохранены: '+pl.groups.reduce((a,g)=>a+g.n,0));try{rPrep();rBq()}catch(e){}}finally{TT.busy=0}}
// ---- 9.9.14: «осиротевшие» заготовки — заказ удалён на сайте предзаказов (или банкет/блюдо удалили вручную) ----
// Заготовка ТТК осиротела, если блюда-источника (prep/<дата банкета>/<tks>) больше нет. 9.9.25: убираются сами и нетронутые, и «тронутые» (взяли, отметили, правили), если сам БАНКЕТ на месте —
// значит, блюдо убрали из заказа; на «тронутые» появляется плашка «↩ Вернуть». Если нет и банкета — «призрак»: остаётся с предупреждением, убирает человек (кнопка «🧹 Убрать»).
// Вместе с заготовками уходит метка prepMeta/<дата банкета>/tg/<хэш> — если блюдо вернётся в заказ, заготовки создадутся заново.
var OR={sig:'',at:0,tm:0};
function ttOrph(){const today=dAdd(0),end=dAdd(BQ_SPAN,today),pr=DATA.prep||{},tgs=new Map(),del=[],rl=ttRelinkPlan().skip,ad=ttAdoptPlan().skip;let kept=0,tc=0;
for(const day of Object.keys(pr)){if(!RXD.test(day))continue;const m=pr[day];if(!m||typeof m!=='object')continue;
for(const id of Object.keys(m)){const t=m[id];if(!t||typeof t!=='object'||!t.tk||!t.tkd||!t.tks||t.tkd<today||t.tkd>end)continue;
const sm=pr[t.tkd];if(sm&&typeof sm==='object'&&sm[t.tks])continue;const pa=day+'/'+id;if(rl.has(pa)||ad.has(pa))continue;
if(t.kp){kept++;continue}// «Вернуть» из плашки ставит kp: человек решил оставить — автоматически не убираем (на всех телефонах)
if(t.done||t.by||t.dq>0||t.q!==t.tkq){if(t.tkb==null||t.tkb===''||!bqFind(t.tkd,String(t.tkb))){kept++;continue}tc++}
del.push(`prep/${day}/${id}`);
if(t.tkb!==undefined&&t.tkb!==null){const bx=fnv36(t.tkd+'|'+t.tkb+'|'+t.tks),tg=((((DATA.prepMeta||{})[t.tkd])||{}).tg)||{};if(tg[bx]!==undefined)tgs.set(`prepMeta/${t.tkd}/tg/${bx}`,1)}}}
return{del,tg:[...tgs.keys()],kept,tc}}
function ttClean(){if(isObs()||DEMO||!DB||tab!=='prep'||!bqRangeOk||rangePend()||TT.busy||MS.k||!dataFresh()||!String(MV.prepUp||'').startsWith('prep|')||!String(MV.prepMetaUp||'').startsWith('prepMeta|')){OR.sig='';return}
const o=ttOrph();if(!o.del.length){OR.sig='';return}
const sig=o.del.length+'|'+o.del[0]+'|'+o.del[o.del.length-1]+'|'+o.tc,now=Date.now(),need=o.tc?8000:4000;
// страховка от «ложной сироты»: то же самое должно быть видно и через ≥4 с (для «тронутых» — ≥8 с): данные догрузились, запись не в пути
if(OR.sig!==sig){OR.sig=sig;OR.at=now;clearTimeout(OR.tm);OR.tm=setTimeout(ttSoon,need+600);return}
if(now-OR.at<need){clearTimeout(OR.tm);OR.tm=setTimeout(ttSoon,need+200-(now-OR.at)+400);return}
OR.sig='';TT.busy=1;try{
const ops=o.tc?[...o.del,...o.tg].map(p=>{const b=ujClone(atPath(p));return{m:'DELETE',p,b:b&&p.indexOf('prep/')===0?{...b,kp:1}:b,a:null}}).filter(x=>x.b!=null):[];
MBATCH=1;try{o.del.forEach(p=>mut0('DELETE',p));o.tg.forEach(p=>mut0('DELETE',p))}finally{MBATCH=0}saveL();setSt();flush();
if(o.tc&&ops.length){UJ.st.push({id:uid(),gt:'tt'+now,t:now,k:'cloud',ops,lab:'Блюдо убрано из заказа · заготовок: '+o.del.length+' (с отметками: '+o.tc+')'});ujNotify()}
toast('🧹 Блюдо убрано из заказа — убрано заготовок: '+o.del.length+(o.tc?' (с отметками: '+o.tc+')':''));try{rPrep();rBq()}catch(e){}}finally{TT.busy=0}}
// ---- «Основные заготовки»: коробки по блюдам ----
function ttFio(s){const w=String(s||'').trim().split(/\s+/);return w.length===3&&w.every(q=>/^[А-ЯЁ][а-яё-]+$/.test(q))?w[0]+' '+w[1][0]+'. '+w[2][0]+'.':String(s||'').trim()}
function ttBqL(z){const b=z&&z.tkd&&z.tkb!=null&&z.tkb!==''?bqFind(z.tkd,String(z.tkb)):null;return b?ttFio(bqName(b,bqList(z.tkd))):''}
function ttOpen(k,n,fin){return TT.open.has(k)?true:TT.shut.has(k)?false:TT.def!==null?TT.def:fin?false:n<=4}
function ttIds(k){const kk=String(k),i=kk.indexOf('~'),bk=i<0?kk:kk.slice(0,i),ch=i<0?'':kk.slice(i+1);return Object.entries(dm()).filter(([id,t])=>t&&t.tk&&ttInc(t)&&(bk.startsWith('P_')?'P_'+fnv36(ttPk(t.t))===bk:ttBKey(t)===bk)&&(!ch||fnv36(nt(t.t))===ch)).map(([id])=>id)}
function ttCk(k,fin,ic){return `<button class="ttk-ck${fin?' on':''}" data-a="ttdone" data-id="${k}" aria-pressed="${fin}" aria-label="${fin?'Снять отметку «готово»':'Отметить: всё приготовлено'}">${fin?'✓':''}</button>`}
function ttSelRow(t,pmx){const on=MS.sel.has(t.id);return `<div class="pr ms${on?' sel':''}" data-a="mssel" data-id="${esc(t.id)}" role="checkbox" aria-checked="${on}"><span class="msc" aria-hidden="true">${on?'✓':''}</span><div class="pn"><b>${esc(t.t)}</b><div class="pm">${pmx(t)}</div></div></div>`}
// 9.9.16: «приготовлено N из M порций» — одна отметка на блюдо раскладывает готовность на все компоненты (и на все банкеты)
function ttPM(rows){const s=new Set();let M=0;rows.forEach(z=>{const k=String(z.tkd||'')+'|'+String(z.tkb==null?'':z.tkb)+'|'+String(z.tks||z.id);if(!s.has(k)){s.add(k);M+=Number(z.tkc)||0}});return Math.round(M*100)/100}
function ttPd(n,N,M){return Math.round(n*N/M*100)/100}
function ttPst(rows){const M=ttPM(rows);if(!(M>0))return null;const ar=rows.filter(z=>!z.done&&qtyN(z,pd));if(!ar.length)return null;
let N=0;for(const z of ar){if(Number(z.pp)>0){N=Number(z.pp);break}}if(N>M)N=M;
const ok=ar.every(z=>{const q=qtyN(z,pd);return Math.abs((Number(z.dq)||0)-(N>0?ttPd(q.n,N,M):0))<=0.011});
return{M,N:ok?N:0,mixed:!ok}}
function ttFr(z){if(z.done)return 1;const p=dqPart(z,pd);return p?p.dq/p.n:0}
function ttBoxes(all,r,pmx){if(!all.length)return'';const vw=ttView(),g=new Map(),bq=ttBq(all),gh=bq.filter(y=>y.gone),sp=gh.length>0&&gh.length<bq.length;TTXE=sp?new Set([...gh.map(y=>y.k),...(bq.length-gh.length<2?[]:[...TTX])]):bq.length<2?new Set():TTX;const list=all.filter(ttInc),pick=ttPick(bq);
if(!list.length)return pick+'<div class="em">Отметьте хотя бы один банкет выше.</div>';
list.forEach(t=>{const k=ttBKey(t);let x=g.get(k);if(!x){x={k,t,rows:[]};g.set(k,x)}x.rows.push(t)});
const bs=[...g.values()].sort((a,b)=>(a.t.tkd||'')<(b.t.tkd||'')?-1:(a.t.tkd||'')>(b.t.tkd||'')?1:Math.min(...a.rows.map(z=>z.c||0))-Math.min(...b.rows.map(z=>z.c||0)));
const dBq=new Map();list.forEach(z=>{const d=z.tkd||'';let q=dBq.get(d);if(!q)dBq.set(d,q=new Set());q.add(String(z.tkb==null?'':z.tkb))});const mbd=d=>(dBq.get(d||'')||new Set()).size>1,sel=MS.k==='tk',today=dAdd(0);
const nby=new Map(ttList().map(d=>[d.id,d.nt])),ob=isObs();const tools=`<div class="ttk-tools">${msBar('tk')}${sel?'':ttVt(vw)}<button class="g" data-a="ttall" data-id="open">▾ Раскрыть все</button><button class="g" data-a="ttall" data-id="shut">▸ Свернуть все</button></div>`;if(vw==='p')return pick+ttBoxesP(list,r,pmx,tools,sel);
const fz=x=>x.rows.length>0&&x.rows.every(z=>z.done),bsA=bs.filter(x=>!fz(x)),bsF=bs.filter(fz);
const goneOf=z=>bqRangeOk&&z.tkd&&z.tkd>=today&&!(((DATA.prep||{})[z.tkd]||{})[z.tks]);
const bcl=new Map(bq.map(y=>[y.k,y])),dot=z=>{const y=bq.length>1?bcl.get(ttXk(z)):null;return y?`<i class="bqd" style="--bc:${y.col}"></i>`:''};
const bmsOf=rows=>{const m=new Map();rows.forEach(z=>{const b=String(z.tkb==null?'':z.tkb),mk0=ttXk(z);let y=m.get(mk0);if(!y){y={b,z,n:0,s:new Set(),gone:0};m.set(mk0,y)}const sk=String(z.tks||z.id);if(!y.s.has(sk)){y.s.add(sk);y.n+=Number(z.tkc)||0}if(goneOf(z))y.gone=1});return[...m.values()].sort((a,b)=>String(a.z.tkd||'').localeCompare(String(b.z.tkd||'')))};// 9.9.28: ближайший банкет — первым, независимо от порядка загрузки дней
const lbl=z=>`<div class="ttk-for">${dot(z)||'👤 '}${esc(ttBqL(z)||'банкет')}${z.tkc>0?' · × '+esc(fmtQ(z.tkc)):''}</div>`;
const boxH=x=>{const rows=x.rows.sort((a,b)=>(a.c||0)-(b.c||0)||String(a.tkb).localeCompare(String(b.tkb))||String(a.tks).localeCompare(String(b.tks))),dn=rows.filter(z=>z.done).length,t=x.t,bl=bmsOf(rows),mb=bl.length>1;
// строки-компоненты, которые есть в нескольких банкетах (разные исходные блюда), собираются в одну строку с общим количеством
const us=[];if(sel)rows.forEach(z=>us.push({rows:[z]}));else{const m=new Map();rows.forEach(z=>{const k=nt(z.t);let u=m.get(k);if(!u){u={k,rows:[]};m.set(k,u);us.push(u)}u.rows.push(z)});for(let q=us.length-1;q>=0;q--){const u=us[q];if(u.rows.length>1&&new Set(u.rows.map(z=>String(z.tks||z.id))).size<2)us.splice(q,1,...u.rows.map(z=>({rows:[z]})))}}
const unH=u=>{if(u.rows.length===1){const z=u.rows[0];return (mb?lbl(z):'')+(sel?ttSelRow(z,pmx):r(z))}
const mk=x.k+'~'+fnv36(u.k),on=u.rows.every(z=>z.done),dd=u.rows.filter(z=>z.done).length,tot={};let all=1;u.rows.forEach(z=>{const v=ttQv(z.q);if(v)ttBAdd(tot,v.u,v.v);else all=0});
let pa='';if(!on&&u.rows.some(z=>ttFr(z)>0)){const rem={};let okq=1;u.rows.forEach(z=>{if(z.done)return;const v=ttQv(z.q);if(!v){okq=0;return}ttBAdd(rem,v.u,v.v*(1-ttFr(z)))});if(okq)pa=`<span class="dqr">осталось ${esc(ttBStr(rem))}</span><span class="dqb"><i style="width:${Math.round(u.rows.reduce((a,z)=>a+ttFr(z),0)/u.rows.length*100)}%"></i></span>`}
const ts=all?ttBStr(tot):'',parts=u.rows.map(z=>{const v=ttQv(z.q);return `<span class="ttm-pt">${dot(z)}${esc(ttBqL(z)||'банкет')} ${esc(v?ttFmt(v.v,v.u):(z.q||''))}</span>`}).join('');
return `<details class="ttm${on?' fin':''}" data-mk="${mk}"${TT.mo.has(mk)?' open':''}><summary class="pr${on?' ok':''}">${ob?'':`<button class="ck${on?' on':''}" data-a="ttdone" data-id="${mk}" aria-pressed="${on}" aria-label="${on?'Снять отметку «готово»':'Отметить: приготовлено для всех банкетов'}">${on?'✓':''}</button>`}<div class="pn"><b>${esc(u.rows[0].t)}</b><div class="pm">${ts?`<i class="qpill">${esc(ts)}</i>`:''}<span class="ttm-s">${parts}</span>${pa}</div></div><i class="ttk-p">${dd}/${u.rows.length}</i><span class="ttm-a" aria-hidden="true">›</span></summary><div class="ttm-b">${u.rows.map(z=>lbl(z)+r(z)).join('')}</div></details>`};
const dnU=us.filter(u=>u.rows.every(z=>z.done)).length,tc=bl.reduce((a,y)=>a+y.n,0),pst=ttPst(rows),barW=Math.round(us.reduce((a,u)=>a+u.rows.reduce((b,z)=>b+ttFr(z),0)/u.rows.length,0)/us.length*100);
let tagH='';
if(bq.length>1||mb)tagH='<span class="ttk-bqs">'+bl.map(y=>{const b=y.z.tkd&&y.b!==''?bqFind(y.z.tkd,y.b):null,sv=svOf(y.z);return `<small class="ttk-bq${y.gone?' w':''}">${dot(y.z)}${esc(b?ttFio(bqName(b,bqList(y.z.tkd))):ttGhost(y.z)?'банкет удалён':'банкет')} · ${esc(day(y.z.tkd).replace(',',''))}${sv?' · '+sv:''} · × ${esc(fmtQ(y.n))}${y.gone?' · ⚠ блюда уже нет в банкете':''}</small>`}).join('')+'</span>';
else if(bl.some(y=>y.gone))tagH='<small class="ttk-w">⚠ блюда уже нет в банкете</small>';
if(pst&&pst.N>0)tagH+=`<small class="ttk-pp">🍽 приготовлено ${esc(fmtQ(pst.N))} из ${esc(fmtQ(pst.M))} · осталось ${esc(fmtQ(r2q(pst.M-pst.N)))}</small>`;
const ppH=sel||!pst?'':pst.N>0?`<${ob?'div':'button data-a="ppopen" data-id="'+x.k+'" aria-label="Изменить: сколько порций приготовлено"'} class="ttp on"><span class="ttp-t">🍽 Приготовлено порций</span><b class="ttp-v">${esc(fmtQ(pst.N))} / ${esc(fmtQ(pst.M))}</b>${ob?'':'<span class="ttp-a" aria-hidden="true">›</span>'}<span class="ttp-r">осталось ${esc(fmtQ(r2q(pst.M-pst.N)))}</span><span class="ttp-bar" aria-hidden="true"><i style="width:${Math.round(pst.N/pst.M*100)}%"></i></span></${ob?'div':'button'}>`:ob?'':`<button class="ttp" data-a="ppopen" data-id="${x.k}" aria-label="Отметить, сколько порций приготовлено"><span class="ttp-t">🍽 Отметить готовые порции</span><b class="ttp-v">из ${esc(fmtQ(pst.M))}</b><span class="ttp-a" aria-hidden="true">›</span></button>`;
const n=(mb?tc:Number(t.tkc))>0?`<em class="ttk-n">× ${esc(fmtQ(mb?tc:t.tkc))}</em>`:'',allSel=rows.every(z=>MS.sel.has(z.id));
return `<details class="ttkb${dn===rows.length?' fin':''}" data-k="${x.k}"${ttOpen(x.k,bs.length,dn===rows.length)?' open':''}><summary>${sel?`<button class="msc${allSel?' on':''}" data-a="msbox" data-id="${x.k}" aria-label="Выбрать всё блюдо">${allSel?'✓':''}</button>`:ob?'<span class="ttk-i" aria-hidden="true">🍽</span>':ttCk(x.k,dn===rows.length)}<span class="ttk-h"><b>${esc(t.tkn||t.t)}</b>${n}${tagH}</span><i class="ttk-p">${dnU}/${us.length}</i><span class="ttk-bar" aria-hidden="true"><i style="width:${barW}%"></i></span></summary><div class="plc">${ppH}${nby.get(t.tk)?`<div class="ttk-nt">ℹ ${esc(nby.get(t.tk))}</div>`:''}${us.map(unH).join('')}</div></details>`};
// 9.9.21: общий лист по выбранным банкетам: блюда суммируются, разделы меню с итогом порций, разбивка по банкетам внутри блюда
const svOf=z=>{const q=((DATA.prep||{})[z.tkd]||{})[z.tks];if(q&&okTm(q.sv))return q.sv;const b=z.tkd&&z.tkb!=null&&z.tkb!==''?bqFind(z.tkd,String(z.tkb)):null;return b&&okTm(b.time)?b.time:''};
const dn0=d=>{const v=Date.parse(d+'T00:00:00Z');return v?Math.round(v/864e5):0};
bs.forEach(x=>{const q=((DATA.prep||{})[x.rows[0].tkd]||{})[x.rows[0].tks];x.kk=kOf(q||{t:x.t.tkn||x.t.t});x.xx=Math.min(...x.rows.map(y=>dn0(y.tkd)*2e5+kX(svOf(y))));x.pt=ttPM(x.rows);x.c0=Math.min(...x.rows.map(z=>z.c||0))});
const gRen=l=>{const m=new Map();l.forEach(x=>{let o=m.get(x.kk.k);if(!o)m.set(x.kk.k,o={k:x.kk,a:[],pt:0});o.a.push(x);o.pt+=x.pt});const gs=[...m.values()];gs.forEach(o=>o.a.sort((a,b)=>a.xx-b.xx||a.kk.p-b.kk.p||a.c0-b.c0));return gs.sort((a,b)=>a.k.o-b.k.o)};
const stc=k=>MN_ST.find(x=>x[0]===k.s)||MN_ST[4],gAll=gRen(bs),gA=gRen(bsA),tot=new Map(gAll.map(o=>[o.k.k,o.pt])),totP=gAll.reduce((a,o)=>a+o.pt,0);
const sumH=`<div class="ttx-sum"><div class="ttx-sm"><b>Σ ${esc(fmtQ(totP))}</b><span>${rupl(Math.round(totP),['порция','порции','порций'])} · ${bs.length} ${rupl(bs.length,['блюдо','блюда','блюд'])}</span></div><div class="ttx-cs">${gAll.map(o=>{const s=stc(o.k),dn=!gA.some(q=>q.k.k===o.k.k);return `<button type="button" class="ttx-cb${dn?' fin':''}" data-a="ttjump" data-id="${esc(o.k.k)}" style="--st:${s[3]}"><span aria-hidden="true">${s[1]}</span><b>${esc(fmtQ(o.pt))}</b><small>${esc(o.k.n)}</small></button>`}).join('')}</div></div>`;
const gH=o=>{const s=stc(o.k),T=tot.get(o.k.k)||o.pt;return `<div class="stg ttxg" data-ttg="${esc(o.k.k)}" style="--st:${s[3]}"><div class="stg-h"><b>${s[1]} ${esc(o.k.n)}</b><i>${o.pt===T?esc(fmtQ(o.pt))+' '+rupl(Math.round(o.pt),['порция','порции','порций']):'осталось '+esc(fmtQ(o.pt))+' из '+esc(fmtQ(T))}</i></div>${o.a.map(boxH).join('')}</div>`};
return pick+`<div class="gh">🍽 Заготовки по ТТК · ${bs.length} ${rupl(bs.length,['блюдо','блюда','блюд'])}</div>${sumH}${tools}`+gA.map(gH).join('')+(bsF.length?`<div class="gh ttk-dh">✓ Готово · ${bsF.length}</div>`+gRen(bsF).map(o=>o.a.map(boxH).join('')).join(''):'')}
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.matches&&d.matches('details.ttm')){const k=d.dataset.mk;if(k){if(d.open)TT.mo.add(k);else TT.mo.delete(k)}return}if(!d||!d.matches||!d.matches('details.ttkb'))return;const k=d.dataset.k;if(!k)return;if(d.open){TT.open.add(k);TT.shut.delete(k)}else{TT.shut.add(k);TT.open.delete(k)}},true);
// ---- карточка банкета: что посчитано, чего нет в ТТК, кнопка «добавить» ----
function ttBqHtml(b){if(isObs()||!b)return'';const ds=Object.values(dm()).filter(t=>t&&t.t&&t.g==='banq'&&!t.tk&&bqOf(t)===b.id);if(!ds.length)return'';
const list=ttList();
if(!list.length)return isAdmin()?'<b>📖 ТТК</b><small>ТТК блюд ещё не заполнена, поэтому заготовки банкета не считаются. Вставьте текст ТТК: ⚙ Админ → «Заготовки и банкеты» → «ТТК блюд».</small><button class="g prb" data-a="ttkmgr">📖 Открыть ТТК</button>':'';
const pl=ttPlan(pd,b),auto=ttAuto(),pc=[...pl.places].sort();
const missH=pl.miss.map(r=>`<div class="ttm"><span>⚠ ${esc(r.t)}${r.nq?' — не указано количество':' — нет в ТТК'}</span>${!r.nq&&isAdmin()?`<button class="g" data-a="ttlink" data-id="${esc(r.id)}">Привязать</button>`:''}</div>`).join('');
const lab=pl.need>0?`👁 Посмотреть и добавить · ${pl.need}`:pl.upd>0?`👁 Посмотреть · обновить ${pl.upd}`:'👁 Посмотреть заготовки';
return `<b>📖 Заготовки по ТТК</b><small>Блюд с ТТК: ${pl.ok} из ${pl.total}${auto?' · добавляются сами за '+TT_LEAD+' дня до банкета':' · добавляются после просмотра'}</small>${missH}${pl.have?`<div class="tts">✓ В «Основных»: <b>${pl.have}</b>${pl.exp>pl.have?` из ${pl.exp}`:''} · готово ${pl.done}</div>${pc.length?`<div class="ttd">${pc.map(d=>`<button class="g" data-a="ttshow" data-id="${d}">Открыть · ${esc(day(d))}</button>`).join('')}</div>`:''}`:''}${pl.exp?`<button class="p prb" data-a="ttplan" data-id="${esc(b.id)}">${lab}</button>`:''}${pl.ok?`<button class="g prb" data-a="ttsum" data-id="${esc(b.id)}">🧮 Сводка по продуктам</button>`:''}`}
function ttVt(vw){return `<span class="ttk-vw" role="group" aria-label="Вид"><button class="${vw==='d'?'on':''}" data-a="ttview" data-id="d" aria-pressed="${vw==='d'}">🍽 По блюдам</button><button class="${vw==='p'?'on':''}" data-a="ttview" data-id="p" aria-pressed="${vw==='p'}">🧺 По продуктам</button></span>`}
// ---- 9.9.12: нормализация продуктов (сводка, вид «по продуктам») ----
function ttAuto(){const v=(DATA.ttk||{}).on;return v===undefined||v===null||Number(v)!==0}
function ttBase(n){return String(n||'').replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').split(',')[0].trim()}
function ttPk(n){let s=ttNorm(String(n||'').replace(/\([^)]*\)/g,' ').split(',')[0].split('/')[0]);s=s.replace(/(^| )ростбиф из говядины( |$)/,' ростбиф ').replace(/(^| )в ассортименте( |$)/g,' ');
let w=s.split(' ').filter(x=>x&&!/^свеж(ий|ая|ие|ее|их|его)$/.test(x));if(w.length>1&&w[0]==='сыр')w.shift();w=w.map(x=>TT_SYN[x]||x);if(w.length===1&&w[0]==='черри')w=['помидоры','черри'];
return w.sort().join(' ')||ttNorm(n)||String(n||'').trim().toLowerCase()}
function ttFam(pk){return TT_FAM.find(f=>f.r.test(pk))||TT_FAM[TT_FAM.length-1]}
function ttPw(n){const m=/по\s*(\d+(?:[.,]\d+)?)\s*(кг|гр|г)(?![а-яёa-z])/i.exec(String(n||''));if(!m)return 0;let v=Number(m[1].replace(',','.'));if(/^кг$/i.test(m[2]))v*=1000;return v>0&&v<=20000?v:0}
function ttQv(q){const m=/^\s*(\d+(?:[.,]\d+)?)\s*(кг|мл|г|л|шт)(?![а-яёa-z])/.exec(String(q||'').replace(/\u00a0/g,' '));if(!m)return null;let v=Number(m[1].replace(',','.')),u=m[2];if(u==='кг'){v*=1000;u='г'}else if(u==='л'){v*=1000;u='мл'}return v>0?{v,u}:null}
function ttBu(u,v){u=String(u||'шт');if(u==='кг')return['г',v*1000];if(u==='л')return['мл',v*1000];return[u,v]}
function ttTop(m){let b='',c=0;m.forEach((v,k)=>{if(v>c||(v===c&&k.length<b.length)){b=k;c=v}});return b}
function ttBAdd(t,u,v){t[u]=(t[u]||0)+v}
function ttBStr(t){const ks=Object.keys(t).filter(u=>t[u]>0),o=['г','мл','шт'];return ks.sort((a,b)=>{const x=o.indexOf(a),y=o.indexOf(b);return(x<0?9:x)-(y<0?9:y)}).map(u=>ttFmt(t[u],u)).join(' + ')}
// ---- 9.9.12: план — что и куда ляжет (без записи в базу) ----
function ttPlan(D,b,ix){const res={D,b,rows:[],miss:[],total:0,ok:0,exp:0,have:0,done:0,need:0,upd:0,places:new Set()},list=ttList();if(!list.length)return res;ix=ix||ttIdx(list);
const tg=(((DATA.prepMeta||{})[D])||{}).tg||{},pr=DATA.prep||{};
for(const r of ttScan(D,b,ix)){res.total++;
if(!r.did){res.miss.push(r);continue}
if(!r.dish.i.length)continue;
if(r.n<=0){res.miss.push({...r,nq:1});continue}
res.ok++;
const P=ttPlace(D,r.dish.ld),mk=typeof tg[r.box]==='string'&&RXD.test(tg[r.box])?tg[r.box]:'',locs=[...new Set([mk,P].filter(Boolean))],cnt={new:0,upd:0,mv:0,ok:0,done:0,lock:0,edit:0};
const items=r.dish.i.map(c=>{const tid='tk_'+r.box+'_'+c.id,q=ttFmt(c.q*r.n,c.u);let at='',e=null;for(const l of locs){const z=(pr[l]||{})[tid];if(z&&z.t){at=l;e=z;break}}
let st='new',tch=false;if(e){const man=e.q!==e.tkq;tch=!!(e.done||e.by||e.dq>0||man);
// 9.9.25: изменилось число порций — обновится и «тронутая» заготовка (кроме количества, исправленного руками)
st=(!man&&(e.tkq!==q||e.tkc!==r.n))?'upd':e.done?'done':(e.by||e.dq>0)?'lock':man?'edit':'ok'}
if(!tch&&(st==='ok'||st==='upd')&&at>P&&at>=dAdd(0))st='mv';
cnt[st]++;res.exp++;if(e){res.have++;res.places.add(at)}if(st==='done')res.done++;if(st==='new')res.need++;if(st==='upd'||st==='mv')res.upd++;
return{c,tid,q,at,st,old:e?String(e.q||''):''}});
res.rows.push({id:r.id,box:r.box,t:r.t,n:r.n,dish:r.dish,P,mk,items,cnt,act:cnt.new+cnt.upd+cnt.mv>0})}
return res}
function ttPlBtn(nn,nu,past){const b=$('#ttpgo');if(!b)return;b.hidden=!!past;b.disabled=!(nn+nu);b.textContent=nn?'➕ Добавить · '+nn+(nu?' и обновить '+nu:''):nu?'↻ Обновить · '+nu:'➕ Добавить'}
function ttPlRender(){const el=$('#ttpl'),p=TT.pl;if(!el||!p)return;const b=bqFind(p.d,p.bid);
if(!b){el.innerHTML='<div class="em">Банкет не найден.</div>';ttPlBtn(0,0,1);return}
const pl=ttPlan(p.d,b),today=dAdd(0),past=p.d<today,nm=bqName(b,bqList(p.d)),sub=[past?day(p.d):relDay(dDiff(p.d,today))+' · '+day(p.d),b.time&&'🕐 '+b.time,b.guests&&'👥 '+b.guests].filter(Boolean).join(' · ');
const act=pl.rows.filter(r=>r.act&&!past),pick=act.filter(r=>!p.off.has(r.id)),nn=pick.reduce((s,r)=>s+r.cnt.new,0),nu=pick.reduce((s,r)=>s+r.cnt.upd+r.cnt.mv,0),pls=[...new Set(pick.map(r=>r.P))].sort();
const stl={new:'➕ добавится',upd:'↻ обновится',ok:'✓ уже добавлено',done:'✅ готово',lock:'🔒 взято в работу — не меняется',edit:'✎ изменено вручную — не меняется'};
const row=r=>{const on=r.act&&!past&&!p.off.has(r.id),LD=Math.max(TT_LEAD,r.dish.ld||0),place=(r.P===today?'сегодня':day(r.P))+' · за '+LD+' '+rupl(LD,['день','дня','дней'])+' до банкета',sl={...stl,mv:'📅 переедет на '+(r.P===today?'сегодня':day(r.P))};
return `<div class="tpl-d${on?' on':''}${r.act&&!past?'':' dis'}"><button class="tpl-top" data-a="ttpt" data-id="${esc(r.id)}" aria-pressed="${on}"${r.act&&!past?'':' disabled'}><span class="tpl-c" aria-hidden="true">${on?'✓':''}</span><span class="tpl-h"><b>${esc(r.dish.n)}</b><em>× ${esc(fmtQ(r.n))}</em><small>📅 В заготовки: ${esc(place)}</small></span></button><ul class="tpl-i">${r.items.map(it=>`<li class="st-${it.st}"><span class="tpl-n">${esc(it.c.n)}</span><b>${esc(it.q)}</b>${it.st==='new'?'':`<i>${it.st==='upd'&&it.old?esc(it.old)+' → '+esc(it.q):sl[it.st]}</i>`}</li>`).join('')}</ul></div>`};
const missH=pl.miss.map(r=>`<div class="ttm"><span>⚠ ${esc(r.t)}${r.nq?' — не указано количество':' — нет в ТТК'}</span>${!r.nq&&isAdmin()?`<button class="g" data-a="ttlink" data-id="${esc(r.id)}">Привязать</button>`:''}</div>`).join('');
const pc=[...pl.places].sort();
el.innerHTML=`<div class="tpl-sum"><b>${esc(nm)}</b><small>${esc(sub)}</small></div>`
+(past?'<div class="tpl-st">День уже прошёл — заготовки не добавляются.</div>':`<div class="tpl-st">К добавлению: <b>${nn+nu}</b> ${rupl(nn+nu,['заготовка','заготовки','заготовок'])} · блюд: <b>${pick.length}</b>${pls.length?`<div class="tpl-pl">${pls.map(d=>`<span>📅 ${esc(d===today?'сегодня':day(d))}</span>`).join('')}</div>`:''}</div>`)
+(pl.have?`<div class="tpl-st">✓ Уже в «Основных»: <b>${pl.have}</b> из ${pl.exp} · готово ${pl.done}${pc.length?`<div class="tpl-pl">${pc.map(d=>`<button class="g" data-a="ttshow" data-id="${d}">Открыть · ${esc(day(d))}</button>`).join('')}</div>`:''}</div>`:'')
+(act.length>1?'<div class="tpl-ac"><button class="g" data-a="ttpall" data-id="all">Выбрать все</button><button class="g" data-a="ttpall" data-id="none">Снять все</button></div>':'')
+(pl.rows.length?pl.rows.map(row).join(''):'<div class="em">В банкете нет блюд с ТТК.</div>')+missH;
ttPlBtn(nn,nu,past||!pl.rows.length)}
// ---- 9.9.12: сводка по продуктам (по одному банкету, по выбранным, по периоду) ----
function ttSumPool(){const sm=TT.sm,t0=dAdd(0);
if(sm.sc==='one'&&sm.one){const b=bqFind(sm.one.d,sm.one.id);return b?[{d:sm.one.d,b,l:bqList(sm.one.d),i:dDiff(sm.one.d,t0)}]:[]}
const pool=bqPool();return sm.sc==='sel'?bqSel(pool):sm.sc==='d3'?pool.filter(x=>x.i<=2):sm.sc==='d7'?pool.filter(x=>x.i<=6):pool}
function ttSumCalc(pool){const list=ttList(),out={prods:[],rows:0,ok:0,miss:[],nq:[],bq:pool.length};if(!list.length)return out;
const ix=ttIdx(list),P=new Map();
for(const x of pool){const bn=bqName(x.b,x.l||bqList(x.d));
for(const r of ttScan(x.d,x.b,ix)){out.rows++;
if(!r.did){out.miss.push({d:x.d,bn,t:r.t});continue}
if(!r.dish.i.length)continue;
if(r.n<=0){out.nq.push({d:x.d,bn,t:r.t});continue}
out.ok++;
r.dish.i.forEach(c=>{const pk=ttPk(c.n);let p=P.get(pk);if(!p){p={pk,fam:ttFam(pk),names:new Map(),nk:new Set(),t:{},pcw:0,pcOk:1,sv:0,sb:new Set(),ds:new Map()};P.set(pk,p)}
const bs=ttBase(c.n),nk=r.did+'|'+c.id;if(!p.nk.has(nk)){p.nk.add(nk);p.names.set(bs,(p.names.get(bs)||0)+1)}
const [u,v]=ttBu(c.u,c.q*r.n);ttBAdd(p.t,u,v);
if(u==='шт'){const w=ttPw(c.n);if(w>0)p.pcw+=v*w;else p.pcOk=0}
let d=p.ds.get(r.did);if(!d){d={n:r.dish.n,srv:0,t:{},cn:new Set(),days:new Set(),sb:new Set()};p.ds.set(r.did,d)}
ttBAdd(d.t,u,v);d.cn.add(c.n);d.days.add(x.d);
if(!d.sb.has(r.box)){d.sb.add(r.box);d.srv+=r.n}
if(!p.sb.has(r.box)){p.sb.add(r.box);p.sv+=r.n}})}}
out.prods=[...P.values()].map(p=>{p.name=ttTop(p.names);return p}).sort((a,b)=>a.fam.o-b.fam.o||COL.compare(a.name,b.name));return out}
function ttSumNote(p){return p.t['шт']>0&&p.pcOk&&p.pcw>0?'всего ≈ '+ttFmt((p.t['г']||0)+p.pcw,'г'):''}
function ttSumLabel(){const sm=TT.sm,t0=dAdd(0);
if(sm.sc==='one'&&sm.one){const b=bqFind(sm.one.d,sm.one.id);return b?bqName(b,bqList(sm.one.d))+' · '+day(sm.one.d)+(b.guests?' · 👥 '+b.guests:''):'банкет'}
return sm.sc==='sel'?'Выбранные банкеты':sm.sc==='d3'?'Ближайшие 3 дня':sm.sc==='d7'?'Ближайшие 7 дней':'Все предстоящие банкеты'}
function ttSumText(c,label){const L=['🧮 Сводка по продуктам — '+label,'Банкетов: '+c.bq+' · блюд посчитано: '+c.ok+' из '+c.rows];let cf='';
c.prods.forEach(p=>{if(p.fam.k!==cf){cf=p.fam.k;L.push('',p.fam.e+' '+p.fam.n.toUpperCase())}const nt=ttSumNote(p);L.push('• '+p.name+' — '+ttBStr(p.t)+(nt?' ('+nt+')':''))});
if(c.miss.length||c.nq.length){L.push('','⚠ Не посчитано:');c.miss.forEach(m=>L.push('— '+m.t+' ('+m.bn+', '+day(m.d)+'): нет в ТТК'));c.nq.forEach(m=>L.push('— '+m.t+' ('+m.bn+', '+day(m.d)+'): не указано количество'))}
return L.join('\n')}
function ttSumRender(){const sm=TT.sm;if(!sm||!$('#ttsl'))return;const c=ttSumCalc(ttSumPool());sm.c=c;sm.label=ttSumLabel();
$('#tssc').innerHTML=[['one',sm.one?'Этот банкет':''],['sel','Выбранные'],['d3','3 дня'],['d7','7 дней'],['all','Все']].filter(x=>x[1]).map(([k,n])=>`<button class="chip${sm.sc===k?' on':''}" data-a="ttsc" data-id="${k}" aria-pressed="${sm.sc===k}">${n}</button>`).join('');
$('#tssh').innerHTML=`<b>${esc(sm.label)}</b><br>Банкетов: ${c.bq} · блюд посчитано: ${c.ok} из ${c.rows} · продуктов: ${c.prods.length}`;
const q=ttNorm(sm.q||''),nm=c.miss.length+c.nq.length;
const mh=nm?`<details class="tsm"><summary>⚠ Не посчитано: ${nm}</summary><ul>${c.miss.map(m=>`<li>${esc(m.t)} — нет в ТТК <small>${esc(m.bn)} · ${esc(day(m.d))}</small></li>`).join('')}${c.nq.map(m=>`<li>${esc(m.t)} — не указано количество <small>${esc(m.bn)} · ${esc(day(m.d))}</small></li>`).join('')}</ul></details>`:'';
const prods=q?c.prods.filter(p=>ttNorm(p.name+' '+[...p.names.keys()].join(' ')+' '+[...p.ds.values()].map(d=>d.n).join(' ')).includes(q)):c.prods;
let h=mh,cf='';
if(!c.bq)h+='<div class="em">В этом периоде банкетов нет.</div>';
else if(!c.prods.length)h+='<div class="em">Нет блюд с ТТК, которые можно посчитать.</div>';
else if(!prods.length)h+='<div class="em">Ничего не найдено.</div>';
prods.forEach(p=>{if(p.fam.k!==cf){cf=p.fam.k;h+=`<div class="gh">${p.fam.e} ${esc(p.fam.n)}</div>`}
const nt=ttSumNote(p),op=sm.open.has(p.pk)||!!q,vn=[...p.names.keys()],ds=[...p.ds.values()].sort((a,b)=>b.srv-a.srv||COL.compare(a.n,b.n));
h+=`<details class="tsr" data-k="${esc(p.pk)}"${op?' open':''}><summary><span class="tsn"><b>${esc(p.name)}</b><small>${p.ds.size} ${rupl(p.ds.size,['блюдо','блюда','блюд'])} · на ${esc(fmtQ(Math.round(p.sv*100)/100))} порц.</small></span><span class="tsv">${esc(ttBStr(p.t))}${nt?`<small>${esc(nt)}</small>`:''}</span></summary><div class="tsd">${ds.map(d=>{const cn=[...d.cn].filter(x=>ttBase(x)!==p.name).join(', '),dy=[...d.days].sort().map(x=>day(x)).join(' · ');return `<div class="tsl"><span class="tsl-n">${esc(d.n)}<em>× ${esc(fmtQ(Math.round(d.srv*100)/100))}</em>${cn?`<small>${esc(cn)}</small>`:''}</span><b>${esc(ttBStr(d.t))}</b><small class="tsl-d">${esc(dy)}</small></div>`}).join('')}${vn.length>1?`<small class="tsvar">В ТТК называется: ${esc(vn.join(', '))}</small>`:''}</div></details>`});
setH($('#ttsl'),h)}
function ttSumOpen(sc,one){if(!ttList().length){snd.warn();toast('Сначала заполните ТТК: ⚙ Админ → «Заготовки и банкеты»');return}
TT.sm={sc,one,q:'',open:new Set(),c:null,label:''};const q=$('#tsq');if(q)q.value='';ttSumRender();snd.tap();const d=$('#dtts');if(!d.open)d.showModal();streams()}
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.matches||!d.matches('details.tsr')||!TT.sm)return;const k=d.dataset.k;if(!k)return;if(d.open)TT.sm.open.add(k);else TT.sm.open.delete(k)},true);
function ttView(){return LS.get('vip3-ttv','d')==='p'?'p':'d'}
// ---- 9.9.12: «Основные заготовки» по продуктам: одинаковые продукты разных блюд и банкетов собраны вместе ----
function ttBoxesP(list,r,pmx,tools,sel){const g=new Map(),mbq=new Set(list.map(t=>(t.tkd||'')+'|'+(t.tkb||''))).size>1;
list.forEach(t=>{const pk=ttPk(t.t);let x=g.get(pk);if(!x){x={k:'P_'+fnv36(pk),pk,fam:ttFam(pk),names:new Map(),nk:new Set(),rows:[],tot:{}};g.set(pk,x)}x.rows.push(t);const b=ttBase(t.t),nk=(t.tk||'')+'|'+t.t;if(!x.nk.has(nk)){x.nk.add(nk);x.names.set(b,(x.names.get(b)||0)+1)}const v=ttQv(t.q);if(v)ttBAdd(x.tot,v.u,v.v)});
const bs=[...g.values()].map(x=>{x.name=ttTop(x.names);x.rows.sort((a,b)=>(a.tkd||'')<(b.tkd||'')?-1:(a.tkd||'')>(b.tkd||'')?1:(a.c||0)-(b.c||0));return x}).sort((a,b)=>a.fam.o-b.fam.o||COL.compare(a.name,b.name));
let cf='';
const ob=isObs(),fz=x=>x.rows.length>0&&x.rows.every(z=>z.done),bsA=bs.filter(x=>!fz(x)),bsF=bs.filter(fz);
const boxH=(x,fm)=>{const dn=x.rows.filter(z=>z.done).length,allSel=x.rows.every(z=>MS.sel.has(z.id)),tl=ttBStr(x.tot);
const fh=fm&&x.fam.k!==cf?(cf=x.fam.k,`<div class="ttk-fam">${x.fam.e} ${esc(x.fam.n)}</div>`):'';
return fh+`<details class="ttkb${dn===x.rows.length?' fin':''}" data-k="${x.k}"${ttOpen(x.k,bs.length,dn===x.rows.length)?' open':''}><summary>${sel?`<button class="msc${allSel?' on':''}" data-a="msbox" data-id="${x.k}" aria-label="Выбрать весь продукт">${allSel?'✓':''}</button>`:ob?'<span class="ttk-i" aria-hidden="true">🧺</span>':ttCk(x.k,dn===x.rows.length)}<span class="ttk-h"><b>${esc(x.name)}</b>${tl?`<em class="ttk-n">${esc(tl)}</em>`:''}<small>${x.rows.length} ${rupl(x.rows.length,['заготовка','заготовки','заготовок'])} · блюд: ${new Set(x.rows.map(z=>z.tk)).size}</small></span><i class="ttk-p">${dn}/${x.rows.length}</i><span class="ttk-bar" aria-hidden="true"><i style="width:${Math.round(dn/x.rows.length*100)}%"></i></span></summary><div class="plc">${x.rows.map(z=>{const tag=(z.tkd&&z.tkd!==pd?' · к банкету '+day(z.tkd):'')+(mbq&&ttBqL(z)?' · '+ttBqL(z):'');return `<div class="ttk-for">🍽 ${esc(z.tkn||'')}${z.tkc>0?' × '+esc(fmtQ(z.tkc)):''}${esc(tag)}</div>`+(sel?ttSelRow(z,pmx):r(z))}).join('')}</div></details>`};
return `<div class="gh">🧺 Продукты по ТТК · ${bs.length} ${rupl(bs.length,['продукт','продукта','продуктов'])}</div>${tools}`+bsA.map(x=>boxH(x,1)).join('')+(bsF.length?`<div class="gh ttk-dh">✓ Готово · ${bsF.length}</div>`+bsF.map(x=>boxH(x,0)).join(''):'')}
// ---- разбор вставленного текста ТТК ----
function ttMk(n,q,u){n=String(n||'').replace(/^[\s:;,\-–—=•·*]+/,'').replace(/[\s:;,\-–—=]+$/,'').trim();const v=Number(String(q).replace(',','.'));if(!n||!(v>0)||v>1e6)return null;const un=ttUnit(u);if(u&&!un)return null;return{n:n.slice(0,80),q:Math.round(v*1000)/1000,u:un||'шт'}}
function ttComp(s){s=String(s||'').replace(/\s+/g,' ').trim();if(!s)return null;let m;
if((m=/^(.+?)\s*(?:[—–:=]|\s-\s)\s*(\d+(?:[.,]\d+)?)\s*([A-Za-zА-Яа-яЁё.]*)\s*(?:\(.*\))?$/.exec(s))){const c=ttMk(m[1],m[2],m[3]);if(c)return c}
if((m=/^(\d+(?:[.,]\d+)?)\s*([A-Za-zА-Яа-яЁё.]{1,10})\s+(.+)$/.exec(s))&&TT_UN[m[2].toLowerCase().replace(/\.$/,'')]){const c=ttMk(m[3],m[1],m[2]);if(c)return c}
if((m=/^(.+?)\s+(?:[x×х]\s*)?(\d+(?:[.,]\d+)?)\s*([A-Za-zА-Яа-яЁё.]*)\s*(?:\(.*\))?$/.exec(s))){const c=ttMk(m[1],m[2],m[3]);if(c)return c}
return null}
function ttLd(s){const m=/(\d+)(?:\s*[-–—]\s*(\d+))?\s*(?:дн|сут|день)/i.exec(String(s||''));if(!m)return 0;const a=Number(m[1]),b=m[2]?Number(m[2]):a;return Math.max(0,Math.min(14,Math.min(a,b)))}
function ttParse(txt){const L=String(txt||'').replace(/\r/g,'').replace(/[ ​]/g,' ').split('\n'),out=[],bad=[];let cat='',cur=null;
const peekQty=i=>{for(let j=i+1;j<L.length;j++){const s=L[j].trim();if(!s)continue;return!!ttComp(s.replace(/^(?:[•·▪●○◦■□▫‣⁃*]|[-–—])\s*/,''))}return false};
const start=(n,ld,nt)=>{n=String(n||'').replace(/\s+/g,' ').replace(/^[\s:;\-–—=•·*]+/,'').replace(/[\s:;]+$/,'').trim();if(!n){cur=null;return null}cur={n:n.slice(0,80),c:cat.slice(0,40),ld:ld||0,nt:nt||'',i:[]};out.push(cur);return cur};
for(let i=0;i<L.length;i++){const raw=L[i].replace(/\t/g,'    ');let s=raw.trim();if(!s)continue;const ind=raw.length-raw.trimStart().length;
s=s.replace(/^[\p{Extended_Pictographic}️‍]+\s*/u,'');if(!s)continue;
let m;if((m=/^#{3,6}\s*(.+)$/.exec(s))){start(m[1].replace(/:$/,''),ttLd(m[1]));continue}
if((m=/^#{1,2}\s*(.+)$/.exec(s))||(m=/^\[(.+)\]$/.exec(s))||(m=/^[=\-_*~]{3,}\s*(.+?)\s*[=\-_*~]{3,}$/.exec(s))){cat=m[1].replace(/:$/,'').trim();cur=null;continue}
let bul=false;{const bm=/^(?:[•·▪●○◦■□▫‣⁃*]|[-–—])\s+/.exec(s);if(bm){bul=true;s=s.slice(bm[0].length)}else{const nm=/^\d{1,2}[.)]\s+(?=\D)/.exec(s);if(nm)s=s.slice(nm[0].length)}}
const sc=s.replace(/:$/,'').trim();
if(!bul&&!/\d/.test(sc)&&sc.length<=40){const low=ttNorm(sc);if(TT_CATS.has(low)||(sc===sc.toUpperCase()&&/[A-ZА-ЯЁ]{3}/.test(sc)&&!peekQty(i))){cat=sc;cur=null;continue}}
if(bul||ind>=2){const c=ttComp(s);if(c&&cur){cur.i.push(c);continue}if(c&&!cur){bad.push(raw.trim());continue}if(cur&&/(?:дн|сут|накануне|заранее|заготов)/i.test(s)){const ld=ttLd(s);if(ld)cur.ld=ld;cur.nt=(cur.nt?cur.nt+'; ':'')+s.slice(0,120);continue}bad.push(raw.trim());continue}
if(cur&&/^(?:примечани|заметк|комментари|note)/i.test(s)){cur.nt=(cur.nt?cur.nt+'; ':'')+s.replace(/^[^:]*:\s*/,'').slice(0,120);continue}
if(cur&&/(?:дн|сут|накануне|заранее)/i.test(s)&&!ttComp(s)&&/(?:за|накануне|заранее|до банкета)/i.test(s)&&!/\([^()]*(?:дн|сут)[^()]*\)\s*$/i.test(s)&&s.indexOf('|')<0){const ld=ttLd(s);if(ld)cur.ld=ld;cur.nt=(cur.nt?cur.nt+'; ':'')+s.slice(0,120);continue}
if((m=/^(.+?)\s*[:：]\s*(.+)$/.exec(s))&&!/^\d/.test(m[2])){const parts=m[2].split(/\s*[;,]\s*/).filter(Boolean),cs=parts.map(ttComp);if(cs.length&&cs.every(Boolean)){const d=start(m[1],ttLd(m[1]));if(d)d.i.push(...cs);continue}}
{const c=ttComp(s);if(c&&cur&&!cur.hq){cur.i.push(c);continue}}
{let nm=s,ld=0,nt='';const pm=/\s*[|]\s*(.+)$/.exec(nm);if(pm){nt=pm[1].trim().slice(0,120);nm=nm.slice(0,pm.index)}const par=/\s*\(([^()]*)\)\s*$/.exec(nm);if(par&&/(дн|сут)/i.test(par[1])){ld=ttLd(par[1]);nt=(nt?nt+'; ':'')+par[1].trim();nm=nm.slice(0,par.index)}else if(par&&/^\d[\d.,/\s]*(?:гр|г|мл|шт|порц)\.?$/i.test(par[1].trim())){nt=(nt?nt+'; ':'')+'выход '+par[1].trim();nm=nm.slice(0,par.index)}
if(!ld&&nt)ld=ttLd(nt);let hq=false;{const qc=ttComp(nm);if(qc){nt=(nt?nt+'; ':'')+'выход '+fmtQ(qc.q)+' '+qc.u;nm=qc.n;hq=true}}const d=start(nm,ld,nt);if(d&&hq)d.hq=true}}
const dishes=out.filter(d=>d.n);dishes.forEach(d=>d.i.forEach((c,k)=>{c.id='c'+(k+1).toString(36)}));
return{dishes,bad}}
function ttPrev(p){if(!p||!p.dishes.length)return`<div class="em">Ничего не распознано. Нужны строки вида «Название блюда», а под ним «− компонент 150 г».</div>${p&&p.bad.length?ttBad(p.bad):''}`;
const nc=p.dishes.reduce((a,d)=>a+d.i.length,0),empty=p.dishes.filter(d=>!d.i.length).length,list=ttList(),ix=ttIdx(list),upd=p.dishes.filter(d=>ix.ex.has(ttNorm(d.n))).length;
let last='';
return `<div class="small" style="margin:8px 0"><b>Распознано:</b> блюд ${p.dishes.length}${upd?` (из них обновит существующие: ${upd})`:''} · компонентов ${nc}${empty?` · <span class="ttk-w">без компонентов: ${empty}</span>`:''}${p.bad.length?` · не понято строк: ${p.bad.length}`:''}</div><div class="ttpv">`+p.dishes.map(d=>{let h='';if(d.c!==last){last=d.c;h=`<div class="gh">${esc(d.c||'Без категории')}</div>`}return h+`<div class="ttpd"><b>${esc(d.n)}</b>${d.ld?` <small>за ${d.ld} дн.</small>`:''}${d.i.length?`<ul>${d.i.map(c=>`<li>${esc(c.n)} — ${esc(fmtQ(c.q))} ${esc(c.u)}</li>`).join('')}</ul>`:'<div class="ttk-w">нет компонентов — добавите вручную</div>'}</div>`}).join('')+`</div>${p.bad.length?ttBad(p.bad):''}<div class="acts"><button class="p" data-a="ttisave">💾 Сохранить: ${p.dishes.length} ${rupl(p.dishes.length,['блюдо','блюда','блюд'])}</button></div>`}
function ttBad(a){return `<details class="ttbad"><summary>Не распознано (${a.length})</summary><ul>${a.slice(0,60).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`}
// ---- окна: список ТТК, карточка блюда, привязка ----
function ttRender(){const el=$('#ttkl');if(!el)return;const list=ttList(),q=ttNorm(TT.q),on=ttAuto(),tb=$('#ttkon');
if(tb){tb.textContent=on?'✓ Добавляются сами (авто включено)':'👁 Сначала смотрю, потом добавляю (авто выключено)';tb.classList.toggle('on',on)}
const rows=q?list.filter(d=>ttNorm(d.n+' '+d.c).includes(q)):list;
{const sb=$('#ttkseed');if(sb){const n=ttSeedLeft();sb.hidden=!n;if(n)sb.textContent='📥 ТТК ресторана · '+n+' '+rupl(n,['блюдо','блюда','блюд'])}}
if(!list.length){el.innerHTML='<div class="em">ТТК пока пусто.<br>Нажмите «📥 ТТК ресторана» — загрузятся все блюда. Или «＋ Блюдо» / «📥 Вставить текст ТТК».</div>';return}
let last=null,h='';rows.forEach(d=>{if(d.c!==last){last=d.c;h+=`<div class="gh">${esc(d.c||'Без категории')}</div>`}h+=`<button class="ttrow" data-a="ttkedit" data-id="${esc(d.id)}"><b>${esc(d.n)}</b><small>${d.i.length?d.i.length+' '+rupl(d.i.length,['компонент','компонента','компонентов']):'<span class="ttk-w">нет компонентов</span>'}${d.ld?' · готовится за '+d.ld+' дн.':''}</small></button>`});
el.innerHTML=h||'<div class="em">Ничего не найдено.</div>'}
function ttEdSync(){const e=TT.ed;if(!e||!$('#dttd'))return;const g=id=>($(id)||{}).value||'';e.n=g('#tdn').trim();e.c=g('#tdc').trim();e.nt=g('#tdnt').trim();
document.querySelectorAll('#tdi .tdr').forEach((r,k)=>{const c=e.i[k];if(!c)return;c.n=r.querySelector('.tdn').value;c.q=r.querySelector('.tdq').value;c.u=r.querySelector('.tdu').value})}
function ttEdRender(){const e=TT.ed;if(!e)return;$('#tdn').value=e.n;$('#tdc').value=e.c;$('#tdnt').value=e.nt;
const cats=[...new Set(ttList().map(d=>d.c).filter(Boolean))];$('#tdcl').innerHTML=cats.map(c=>`<option value="${esc(c)}">`).join('');
$('#tdld').innerHTML=[0,1,2,3,4].map(n=>`<button class="chip${e.ld===n?' on':''}" data-a="ttld" data-id="${n}">${n?'за '+n+' дн.':'в день банкета'}</button>`).join('');
$('#tdi').innerHTML=e.i.length?e.i.map((c,k)=>`<div class="tdr"><input class="tdn" maxlength="80" placeholder="Компонент" value="${esc(c.n)}" autocomplete="off"><input class="tdq" inputmode="decimal" placeholder="0" value="${esc(String(c.q===''?'':c.q).replace('.',','))}" autocomplete="off"><select class="tdu" aria-label="Единица">${[...new Set(['г','мл','шт','кг','л','порц',c.u||'г'])].map(u=>`<option${u===c.u?' selected':''}>${esc(u)}</option>`).join('')}</select><button class="g tdx" data-a="ttrm" data-id="${k}" aria-label="Убрать компонент">✕</button></div>`).join(''):'<div class="em">Компонентов пока нет. Нажмите «＋ Компонент».</div>';
$('#tddel').hidden=e.isNew}
function ttEdOpen(e){TT.ed=e;ttEdRender();const d=$('#dttd');if(!d.open)d.showModal()}
function ttLkRender(){const el=$('#ttlk');if(!el||!TT.lk)return;const q=ttNorm(TT.lkq||''),list=ttList().filter(d=>!q||ttNorm(d.n+' '+d.c).includes(q));$('#ttln').textContent=TT.lk.t;
el.innerHTML=list.map(d=>`<button class="ttrow" data-a="ttpick" data-id="${esc(d.id)}"><b>${esc(d.n)}</b><small>${esc(d.c)}</small></button>`).join('')||'<div class="em">Ничего не найдено.</div>'}
function ttNewDish(name,cat){const o=Math.max(0,...ttList().map(d=>d.o))+1;return{id:'d'+uid(),isNew:true,n:name||'',c:cat||'',ld:0,nt:'',o,i:[]}}
async function ttSave(){if(!isAdmin())return need();const e=TT.ed;if(!e)return;ttEdSync();
if(!e.n){snd.warn();toast('Введите название блюда');return}
const rows=[];let bad=0;e.i.forEach(c=>{const n=String(c.n||'').trim().replace(/\s+/g,' '),qs=String(c.q===undefined?'':c.q).trim();if(!n&&!qs)return;const q=Number(qs.replace(',','.'));if(!n||!(q>0)||q>1e6){bad++;return}rows.push({n:n.slice(0,80),q:Math.round(q*1000)/1000,u:String(c.u||'г').slice(0,8),id:c.id})});
if(bad){snd.warn();toast('У компонента нужны название и количество больше нуля');return}
const dup=ttList().find(d=>d.id!==e.id&&ttNorm(d.n)===ttNorm(e.n));if(dup){snd.warn();toast('Блюдо с таким названием уже есть');return}
const used=new Set(),i={};rows.forEach((c,k)=>{let id=/^[A-Za-z0-9]{1,10}$/.test(c.id||'')&&!used.has(c.id)?c.id:'x'+uid().slice(-5);while(used.has(id))id='x'+Math.random().toString(36).slice(2,7);used.add(id);i[id]={n:c.n,q:c.q,u:c.u,o:k+1}});
const v={n:e.n.slice(0,80),o:e.o||1,i};if(e.c)v.c=e.c.slice(0,40);if(e.ld>0)v.ld=e.ld;if(e.nt)v.nt=e.nt.slice(0,200);
mut('PUT','ttk/d/'+e.id,v);TT.ed=null;$('#dttd').close();snd.ok();toast('✓ ТТК сохранена: '+e.n);ttRender();ttSoon()}
async function ttImportSave(){if(!isAdmin())return need();const p=TT.imp;if(!p||!p.dishes.length)return;
const list=ttList(),ix=ttIdx(list),o0=Math.max(0,...list.map(d=>d.o)),map={};let nu=0,nn=0;
for(const [k,d] of p.dishes.entries()){const did=ix.ex.get(ttNorm(d.n))||('d'+uid()+k.toString(36)),old=ix.by.get(did);if(old)nu++;else nn++;
const i={};d.i.forEach((c,j)=>{i[c.id||('c'+(j+1).toString(36))]={n:c.n,q:c.q,u:c.u,o:j+1}});const v={n:d.n,o:old?old.o:o0+k+1,i};if(d.c)v.c=d.c;const ld=d.ld||(old?old.ld:0);if(ld>0)v.ld=ld;const nt=d.nt||(old?old.nt:'');if(nt)v.nt=nt.slice(0,200);map[did]=v}
if(!await ask('Сохранить ТТК?',`<p>Новых блюд: <b>${nn}</b> · обновится существующих: <b>${nu}</b></p><p class="small">У обновляемых блюд состав заменится тем, что в тексте. Остальные блюда не меняются.</p>`,'Да, сохранить','Нет'))return;
mut('PATCH','ttk/d',map);TT.imp=null;$('#dtti').close();snd.ok();toast(`✓ ТТК: новых ${nn}, обновлено ${nu}`);ttRender();ttSoon()}
// ---- 9.9.11: готовая ТТК ресторана. Шеф при первом открытии «Заготовок» (или кнопкой в «ТТК блюд») загружает её сам один раз;
// уже существующие блюда (по названию) не трогаются, правки шефа не затираются. Метка ttk/seed=1 — «загрузку уже делали».
function ttSeedMap(skip,minv){const list=ttList(),o0=Math.max(0,...list.map(d=>d.o)),map={};let k=0;minv=minv||1;
TT_SEED.forEach(s=>{const nn=ttNorm(s[1]);if((s[5]||1)<minv)return;if(skip&&skip.has(nn))return;k++;const i={};s[4].forEach((c,j)=>{i['c'+(j+1).toString(36)]={n:c[0],q:c[1],u:c[2]||'г',o:j+1}});
const v={n:s[1],c:s[0],o:o0+k,i};if(s[2]>0)v.ld=s[2];if(s[3])v.nt=s[3];map['s'+fnv36('ttk|'+nn)]=v});return map}
function ttSeedLeft(){const have=new Set(ttList().map(d=>ttNorm(d.n)));return TT_SEED.filter(s=>!have.has(ttNorm(s[1]))).length}
function ttSeedRun(minv){if(!isAdmin()||isObs()||DEMO||!DB)return 0;const have=new Set(ttList().map(d=>ttNorm(d.n))),map=ttSeedMap(have,minv),n=Object.keys(map).length;
if(n)mut0('PATCH','ttk/d',map);mut0('PUT','ttk/seed',TT_SV);return n}
function ttSeedAuto(){if(!isAdmin()||isObs()||DEMO||!DB||TT.sd)return;
if(!String(MV.ttk||'').startsWith('ttk|')){if(TT.sr++<12)setTimeout(()=>{try{ttSeedAuto()}catch(e){}},1500);return}
const k=DATA.ttk&&typeof DATA.ttk==='object'?DATA.ttk:{},sv=Number(k.seed)||0;if(sv>=TT_SV){TT.sd=1;return}
if(sv<1&&ttList().length){TT.sd=1;return}
TT.sd=1;const n=ttSeedRun(sv<1?1:sv+1);if(n){toast('✓ ТТК загружена: '+n+' '+rupl(n,['блюдо','блюда','блюд']));try{rPrep();rBq();ttRender()}catch(e){}ttSoon()}}
Object.assign(ACT,{
ttkmgr(){if(!isAdmin())return need();TT.q='';const q=$('#ttkq');if(q)q.value='';ttRender();$('#dttk').showModal();snd.tap();streams();TT.sr=0;try{ttSeedAuto()}catch(e){}},
async ttkseed(){if(!isAdmin())return need();const n=ttSeedLeft();if(!n){toast('Все блюда ТТК ресторана уже в списке');return}
if(!await ask('Загрузить ТТК ресторана?',`<p>Добавится блюд: <b>${n}</b> из ${TT_SEED.length}.</p><p class="small">Блюда, которые уже есть в списке (по названию), не меняются.</p>`,'Да, загрузить','Нет'))return;
const c=ttSeedRun();snd.ok();toast('✓ ТТК: добавлено '+c+' '+rupl(c,['блюдо','блюда','блюд']));ttRender();ttSoon()},
ttkauto(){if(!isAdmin())return need();const on=ttAuto();mut('PUT','ttk/on',on?0:1);snd.tap();toast(on?'Автодобавление выключено — заготовки добавляются после просмотра':'✓ Автодобавление включено — заготовки добавляются сами');ttRender()},
ttknew(){if(!isAdmin())return need();snd.tap();ttEdOpen(ttNewDish('',''))},
ttkedit(id){if(!isAdmin())return need();const d=ttList().find(x=>x.id===id);if(!d)return;snd.tap();ttEdOpen({id:d.id,isNew:false,n:d.n,c:d.c,ld:d.ld,nt:d.nt,o:d.o,i:d.i.map(c=>({id:c.id,n:c.n,q:c.q,u:c.u}))})},
ttld(n){const e=TT.ed;if(!e)return;ttEdSync();e.ld=Math.max(0,Math.min(14,Number(n)||0));snd.tap();ttEdRender()},
ttadd(){const e=TT.ed;if(!e)return;ttEdSync();e.i.push({id:'x'+uid().slice(-5),n:'',q:'',u:'г'});snd.tap();ttEdRender();setTimeout(()=>{const a=document.querySelectorAll('#tdi .tdn');if(a.length)a[a.length-1].focus()},30)},
ttrm(k){const e=TT.ed;if(!e)return;ttEdSync();e.i.splice(Number(k),1);snd.tap();ttEdRender()},
ttdsave(){return ttSave()},
async ttkdel(){if(!isAdmin())return need();const e=TT.ed;if(!e||e.isNew)return;if(!await ask('Удалить блюдо из ТТК?',`<p>${esc(e.n)}</p><p class="small">Уже добавленные заготовки не пропадут. Вернуть можно кнопкой «↩ Отменить».</p>`,'Да, удалить','Нет'))return;mut('DELETE','ttk/d/'+e.id);TT.ed=null;$('#dttd').close();snd.warn();ttRender()},
ttkimp(){if(!isAdmin())return need();TT.imp=null;$('#ttip').innerHTML='';snd.tap();$('#dtti').showModal()},
ttiparse(){if(!isAdmin())return need();const p=ttParse(($('#ttit')||{}).value||'');TT.imp=p.dishes.length?p:null;$('#ttip').innerHTML=ttPrev(p);snd.tap()},
ttisave(){return ttImportSave()},
ttlink(id){if(!isAdmin())return need();const t=dm()[id];if(!t)return;TT.lk={id,t:t.t};TT.lkq='';const q=$('#ttlq');if(q)q.value='';ttLkRender();snd.tap();$('#dttl').showModal()},
ttpick(did){if(!isAdmin())return need();const l=TT.lk;if(!l||!ttList().some(d=>d.id===did))return;mut('PUT','ttk/al/'+fnv36(ttNorm(l.t)),did);TT.lk=null;$('#dttl').close();snd.ok();toast('✓ Название привязано к ТТК');setTimeout(()=>{try{rBq()}catch(e){}try{if(dialogOpen('#dttp'))ttPlRender();if(dialogOpen('#dtts'))ttSumRender()}catch(e){}ttSoon()},80)},
async ttmk(){if(!isAdmin())return need();const l=TT.lk;if(!l)return;const nm=String(l.t).trim().slice(0,80),d=ttNewDish(nm,'');TT.lk=null;$('#dttl').close();snd.tap();ttEdOpen(d)},
ttgo(id){if(isObs())return need();const b=bqFind(pd,String(id));if(!b)return;if(!ttList().length){snd.warn();toast('Сначала заполните ТТК: ⚙ Админ → «Заготовки и банкеты»');return}
const r=ttRun({force:1,d:pd,bid:b.id});snd.ok();toast(r.made||r.upd||r.mv?`✓ Заготовки по ТТК: добавлено ${r.made}${r.upd?', обновлено '+r.upd:''}${r.mv?', перенесено '+r.mv:''}`:(r.ok?'Всё уже добавлено — менять нечего':'В банкете нет блюд с ТТК'));try{rPrep()}catch(e){}},
ttshow(dt){if(!RXD.test(String(dt||'')))return;['#dttp','#dtts'].forEach(i=>{try{$(i).close()}catch(e){}});pd=dt;savePd();psec='main';LS.set('vip3-psec','main');lf='all';streams();snd.tap();rPrep();rPlan();rLibrary();window.scrollTo({top:0,behavior:'smooth'})},
ttall(m){TT.open=new Set();TT.shut=new Set();TT.def=m==='open';snd.tap();rPrep()},
ttdone(k){if(isObs())return;if(MS.k==='tk')return;const m=dm(),ids=ttIds(k).filter(i=>m[i]&&m[i].t);if(!ids.length)return;const all=ids.every(i=>m[i].done),kk=String(k);
if(all){ids.forEach(i=>mut('PATCH',`prep/${pd}/${i}`,{done:null,at:null}));if(kk.indexOf('~')<0)TT.shut.delete(kk);snd.tap();return}
const me=L.me;if(ids.some(i=>!m[i].done&&!m[i].by&&!me)){snd.warn();vib(80);toast('Выберите повара справа или вверху «Я работаю»');return}
const now=Date.now();ids.forEach((i,n)=>{const t=m[i];if(t.done)return;const w=t.by||me;justDone.add(i);if(t.tm>0)tmDrop(pd,i);mut('PATCH',`prep/${pd}/${i}`,{done:true,by:{id:w.id,n:w.n},at:now+n,...(t.dq?{dq:null,dqa:null,dqb:null}:{}),...(t.pp!=null?{pp:null}:{})})});
if(kk.indexOf('~')<0){TT.open.delete(kk);TT.shut.add(kk)}else TT.mo.delete(kk);snd.ok();vib(30)},
msbox(key){if(MS.k!=='tk')return;const kk=String(key),ids=Object.entries(dm()).filter(([id,t])=>t&&t.tk&&ttInc(t)&&(kk.startsWith('P_')?'P_'+fnv36(ttPk(t.t))===kk:ttBKey(t)===kk)).map(([id])=>id);if(!ids.length)return;const all=ids.every(i=>MS.sel.has(i));ids.forEach(i=>all?MS.sel.delete(i):MS.sel.add(i));snd.tap();rPrep()}});
on('#ttkq','input',e=>{TT.q=e.target.value;ttRender()});
on('#ttlq','input',e=>{TT.lkq=e.target.value;ttLkRender()});
Object.assign(ACT,{
ttplan(id){if(isObs())return need();const b=bqFind(pd,String(id));if(!b)return;if(!ttList().length){snd.warn();toast('Сначала заполните ТТК: ⚙ Админ → «Заготовки и банкеты»');return}
TT.pl={d:pd,bid:b.id,off:new Set()};ttPlRender();snd.tap();const d=$('#dttp');if(!d.open)d.showModal();streams()},
ttpt(id){const p=TT.pl;if(!p)return;const k=String(id);if(p.off.has(k))p.off.delete(k);else p.off.add(k);snd.tap();ttPlRender()},
ttpall(m){const p=TT.pl;if(!p)return;if(m==='none'){const b=bqFind(p.d,p.bid);if(b)ttPlan(p.d,b).rows.forEach(r=>p.off.add(r.id))}else p.off=new Set();snd.tap();ttPlRender()},
ttplgo(){if(isObs())return need();const p=TT.pl;if(!p)return;const b=bqFind(p.d,p.bid);if(!b){try{$('#dttp').close()}catch(e){}return}
if(p.d<dAdd(0)){snd.warn();toast('День уже прошёл — заготовки не добавляются');return}
const pl=ttPlan(p.d,b),pick=pl.rows.filter(r=>r.act&&!p.off.has(r.id));if(!pick.length){snd.warn();toast('Нечего добавлять — отметьте блюда');return}
const r=ttRun({force:1,d:p.d,bid:b.id,only:new Set(pick.map(x=>x.id))});snd.ok();toast(r.made||r.upd||r.mv?`✓ Заготовки по ТТК: добавлено ${r.made}${r.upd?', обновлено '+r.upd:''}${r.mv?', перенесено '+r.mv:''}`:'Менять нечего');try{rPrep()}catch(e){}ttPlRender()},
ttsum(id){if(isObs())return need();const b=bqFind(pd,String(id));if(!b)return;ttSumOpen('one',{d:pd,id:b.id})},
ttsumall(){if(isObs())return need();ttSumOpen('sel',null)},
ttsumb(){if(isObs())return need();const p=TT.pl;if(!p)return;ttSumOpen('one',{d:p.d,id:p.bid})},
ttsc(k){const sm=TT.sm;if(!sm)return;if(!['one','sel','d3','d7','all'].includes(k)||(k==='one'&&!sm.one))return;sm.sc=k;snd.tap();ttSumRender()},
async tscopy(){const sm=TT.sm;if(!sm||!sm.c)return;const ok=await clip(ttSumText(sm.c,sm.label));if(ok){snd.ok();toast('✓ Сводка скопирована')}else{snd.warn();toast('Не удалось скопировать')}},
ttsclose(){snd.tap();try{$('#dtts').close()}catch(e){}},
ttlclose(){snd.tap();try{$('#dttl').close()}catch(e){}},
ttview(m){LS.set('vip3-ttv',m==='p'?'p':'d');snd.tap();rPrep()},
ttx(k){k=String(k||'');if(!k||k==='undefined')return;if(TTX.has(k))TTX.delete(k);else TTX.add(k);ttxSave();snd.tap();rPrep()},
ttxall(m){const a=ttBq(Object.values(dm()).filter(t=>t&&t.tk)),l=a.filter(y=>!y.gone),b=l.length?l:a;if(m==='near'&&b.length)TTX=new Set(b.slice(1).map(y=>y.k));else TTX=new Set();ttxSave();snd.tap();rPrep()},
async ttghost(){if(isObs()){need();return}if(!ttSure()){toast('Данные ещё загружаются — подождите секунду');return}
const a=ttBq(Object.values(dm()).filter(t=>t&&t.tk)).filter(y=>y.gone);if(!a.length){rPrep();return}
const gs=a.map(y=>({y,L:bqTk(y.d,y.id)})),tot=gs.reduce((q,x)=>q+x.L.length,0),dn=gs.reduce((q,x)=>q+x.L.filter(c=>c.t.done||c.t.by||c.t.dq>0).length,0);
if(!tot){rPrep();return}
if(!await ask('Убрать заготовки удалённого банкета?',`<p style="margin:0 0 6px">${gs.map(x=>`<b>${esc(day(x.y.d))}</b> · ${esc(fmtQ(x.y.pt))} порц. · заготовок: ${x.L.length}`).join('<br>')}</p><p style="margin:0;color:var(--mu)">Самого банкета и его блюд на этой дате уже нет — эти заготовки никуда не ведут.</p>${dn?`<p style="color:var(--rd);margin:8px 0 0">С отметками (готово, взято, порции): ${dn}.</p>`:''}`,'Да, убрать','Нет'))return;
if(!ttSure())return;
MBATCH=1;try{for(const x of gs){const cur=bqTk(x.y.d,x.y.id);if(bqFind(x.y.d,x.y.id))continue;const tg=((((DATA.prepMeta||{})[x.y.d])||{}).tg)||{},hs=new Set();
cur.forEach(c=>{mut('DELETE',`prep/${c.d}/${c.k}`);const h=fnv36(x.y.d+'|'+x.y.id+'|'+c.t.tks);if(tg[h]!==undefined&&!hs.has(h)){hs.add(h);mut('DELETE',`prepMeta/${x.y.d}/tg/${h}`)}})}}finally{MBATCH=0}
saveL();setSt();flush();snd.warn();toast('🧹 Убрано заготовок: '+tot);rPrep();try{rBq()}catch(e){}},
ttjump(k){const e=[...document.querySelectorAll('[data-ttg]')].find(x=>x.dataset.ttg===String(k));if(e)e.scrollIntoView({behavior:'smooth',block:'start'});snd.tap()}});
on('#tsq','input',e=>{if(TT.sm){TT.sm.q=e.target.value;ttSumRender()}});

function ttCarry(t){const o={};['tk','tkn','tkb','tkd','tks','tkc','pn'].forEach(k=>{if(t[k]!==undefined&&t[k]!==null&&t[k]!=='')o[k]=t[k]});o.src='ttk';return o}
['whopick','pick','me'].forEach(n=>{const f=ACT[n];if(typeof f!=='function')return;ACT[n]=function(id,...r){const kk=team().find(x=>x.id===id);if(kk&&kk.ch&&!isAdmin()&&!DEMO){snd.warn();toast('Имя шефа — только по паролю руководителя');try{$('#dwho').close()}catch(e){}ACT.loginrole('adm');$('#ap').value='';$('#da').showModal();setTimeout(()=>{try{$('#ap').focus()}catch(e){}},60);return}if(needPw(id)){idAsk(id).then(ok=>{if(ok)f.call(ACT,id,...r)});return}return f.call(ACT,id,...r)}});
{const f=ACT.admin;ACT.admin=function(...r){if(MS.k==='tr')MS={k:'',sel:new Set()};const x=f.apply(ACT,r);try{if(isAdmin())trLoad(true)}catch(e){}return x}}
on('#sdck','change',()=>ACT.sdcook());
on('#pidf','submit',e=>{e.preventDefault();ACT.pidgo()});
on('#adR','toggle',()=>{const d=$('#adR');if(d&&d.open)trLoad(true)});
on('#trfi','change',async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>40e6){toast('Файл слишком большой');return}
try{const j=JSON.parse(await f.text()),od=j&&j.data&&j.data.orders;if(!od||typeof od!=='object'){toast('В файле нет заказов');return}
const have=DATA.orders||{},l=Object.entries(od).filter(([id,o])=>o&&typeof o==='object'&&o.id&&o.cook&&o.date&&RXD.test(o.date)&&/^[A-Za-z0-9_-]{1,40}$/.test(id)).map(([id,o])=>({dup:!!have[id],o:{...o,id}}));
rTrPv(l,`В файле заказов: ${l.length} · уже есть в базе: ${l.filter(x=>x.dup).length}`)}catch(er){toast('Не удалось прочитать файл')}});
setTimeout(()=>{try{idChk()}catch(e){}},4500);
setTimeout(()=>{try{pwMig()}catch(e){}},6500);
addEventListener('visibilitychange',()=>{if(!document.hidden){try{idChk()}catch(e){}}});
const PHRE=/^\+?[0-9 ()\-]{5,20}$/;
const rBk=()=>{const e=$('#bkinfo'),s=$('#adsK'),t=$('#txinfo'),x=$('#errinfo');if(!e)return;const dd=bkDays(),old=dd<0||dd>7;
e.textContent=(old?'⚠ ':'')+(dd<0?'Копия ещё не делалась':dd===0?'Последняя копия: сегодня':'Последняя копия: '+dd+' дн. назад')+'. Файл можно сохранить в «Файлы» или отправить себе в мессенджер.';e.classList.toggle('bkw',old);
if(s)s.textContent=old?'⚠ сделайте копию':'';
if(t)t.textContent='Сегодня скачано примерно '+txFmt()+' (оценка до сжатия, только этот телефон). Бесплатный лимит Firebase — 10 ГБ в месяц на все телефоны вместе.';
if(x)x.textContent='На этом телефоне записано ошибок: '+ERRS.length+'. Журнал всех телефонов — кнопка «Показать».'};
const bkNag=()=>{if(!isAdmin())return;const dd=bkDays();if(dd>=0&&dd<=7)return;const td=txDay();if(LS.get('vip3-bkn','')===td)return;LS.set('vip3-bkn',td);setTimeout(()=>toast(dd<0?'💾 Сделайте первую резервную копию: Админ-панель → Данные и копия':'💾 Копия не делалась '+dd+' дн.: Админ-панель → Данные и копия'),3200)};
const errFmt=d=>{const rows=[];Object.entries(d||{}).forEach(([dev,o])=>{if(o&&typeof o==='object')Object.values(o).forEach(x=>{if(x&&typeof x==='object'&&x.t)rows.push({dev,...x})})});rows.sort((a,b)=>b.t-a.t);if(!rows.length)return'Ошибок нет 👍';
return rows.slice(0,60).map(x=>new Date(x.t).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' · v'+(x.v||'?')+' · '+(x.k||'?')+' · '+(x.w||'?')+(x.n>1?' · ×'+x.n:'')+' · …'+String(x.dev).slice(-4)+'\n  '+x.m+(x.s?'  ('+x.s+')':'')).join('\n')};
// ===== 9.9.10: самоочистка кэша. Каждые 30 минут, тихо и без перезагрузки на глазах.
// 1) сбрасывает кэш чтения и заново открывает живые потоки (данные приходят свежие); 2) проверяет, нет ли новой версии приложения;
// 3) проверяет, что набор файлов в кэше целый и одной версии — если нет, лечит (только когда телефон свободен); 4) удаляет старые версии кэша и временный мусор.
const CT={ms:30*6e4,last:Number(LS.get('vip3-ct',0))||0,busy:0,ok:0};
const verCmp=(x,y)=>{const a=String(x).split('.').map(Number),b=String(y).split('.').map(Number);for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
function ctIdle(){if(document.hidden)return true;if(document.querySelector('dialog[open]'))return false;const e=document.activeElement;if(e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName||''))return false;return Date.now()-gestT>45000}
async function cacheTend(force){if(DEMO||CT.busy)return;if(!force){if(!navigator.onLine||Date.now()-CT.last<CT.ms-5000||!ctIdle())return}
CT.busy=1;let heal=0,swNew=0;
try{for(const k in RF)delete RF[k];try{if(!document.hidden)restartStreams()}catch(e){}
 try{if(navigator.serviceWorker){const r=await navigator.serviceWorker.getRegistration();if(r)await r.update().catch(()=>{})}}catch(e){}
 try{if(window.caches&&navigator.serviceWorker&&navigator.serviceWorker.controller){const ks=(await caches.keys()).filter(k=>/^vip-restobar-/.test(k)),cur='vip-restobar-'+VER;
  if(ks.length&&!ks.includes(cur))swNew=1;
  else if(ks.includes(cur)){const c=await caches.open(cur),M={'./index.html':'name="vip-ver" content="'+VER+'"','./app.js':"const VER='"+VER+"'",'./styles.css':'--vip-ver:"'+VER+'"'};
   for(const f of Object.keys(M)){const x=await c.match(f);if(!x){heal=1;break}const t=await x.clone().text();if(t.indexOf(M[f])<0){heal=1;break}}}
  await Promise.all(ks.filter(k=>k!==cur&&verCmp(k.slice(13),VER)<0).map(k=>caches.delete(k)))}}catch(e){}
 try{LS.set('vip3-obsn',null);LS.set('vip3-obscfg-old',null)}catch(e){}
 CT.last=Date.now();CT.ok=1;LS.set('vip3-ct',CT.last)}
catch(e){}
CT.busy=0;
if((heal||swNew)&&ctIdle()){try{if(heal&&window.__vipHeal)window.__vipHeal('auto');else location.reload()}catch(e){}}}
const pruneMeta=async()=>{if(DEMO||!DB||!navigator.onLine||document.hidden)return;const last=Number(LS.get('vip3-prune',0))||0;if(Date.now()-last<20*36e5)return;const meta=DATA.meta||{};if(!Object.keys(meta).length)return;
const cut=dAdd(-45),now=Date.now(),del={};
Object.keys(meta).forEach(k=>{const m=/^(?:prep|prepMeta|writeoffs|shifts)_(\d{4}-\d{2}-\d{2})$/.exec(k);if(m&&m[1]<cut)del[k]=null});
for(const key of['live','pres']){const lv=meta[key];if(lv&&typeof lv==='object')Object.keys(lv).forEach(k=>{const v=lv[k];if(!v||typeof v!=='object'||now-(Number(v.t)||0)>864e5)del[key+'/'+k]=null})}
const ks=Object.keys(del);if(!ks.length){LS.set('vip3-prune',now);return}
try{for(let i=0;i<ks.length;i+=100){const part={};ks.slice(i,i+100).forEach(k=>part[k]=null);await api('PATCH','meta',part)}
ks.forEach(k=>{const m=/^(live|pres)\/(.+)$/.exec(k);if(m){if(DATA.meta&&DATA.meta[m[1]])delete DATA.meta[m[1]][m[2]]}else if(DATA.meta)delete DATA.meta[k]});LS.set('vip3-prune',now)}catch(e){if(e&&[400,401,403,404].includes(e.status))LS.set('vip3-prune',now)}};
const EMO=['🥩','🍗','🥓','🐟','🦐','🥚','🧀','🥛','🥬','🥕','🍅','🧅','🍄','🍎','🍋','🌶️','🧂','🫒','🍞','🥐','🍝','🍚','🥫','🍰','🍦','🍫','🥤','🍹','🍺','☕','🧴','🥡','🍢','🍔','🍕','🌯','🥗','🍲','🔥','📦'],emoH=a=>EMO.map(e=>`<button type="button" data-a="${a}" data-id="${e}" aria-label="${e}">${e}</button>`).join('');{const ga=$('#gemo'),gc=$('#cemo');if(ga)ga.innerHTML=emoH('emog');if(gc)gc.innerHTML=emoH('emoc')}
try{const u=$('#qu');if(u){const v=String(LS.get('vip3-qu','')||'');if(v&&[...u.options].some(o=>o.value===v||o.text===v))u.value=v;u.addEventListener('change',()=>LS.set('vip3-qu',u.value))}}catch(e){errAdd(e&&e.message,'init')}
try{fixDraftDate(true)}catch(e){errAdd(e&&e.message,'init')}try{syncDraft()}catch(e){errAdd(e&&e.message,'init')}try{rAll()}catch(e){errAdd(e&&e.message,'rAll')}setSt();try{placeInd()}catch(e){errAdd(e&&e.message,'init')}addEventListener('load',placeInd);addEventListener('resize',placeInd);addEventListener('orientationchange',()=>setTimeout(placeInd,200));Promise.resolve().then(()=>{streams();flush();carryAll(true);if(!DBV)detect().then(()=>setSt())});
L.hold=(L.hold||[]).filter(o=>!o.at||Date.now()-o.at<3*864e5);if(L.hold.length){L.out.push(...L.hold.splice(0));saveL()}
{const g=$('#dwho');if(g)g.addEventListener('cancel',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden)whoHidAt=Date.now();else if(whoHidAt&&Date.now()-whoHidAt>30*6e4){try{sessionStorage.removeItem('vip3-who')}catch{}whoOpen()}});if(whoNeeded())whoOpen()}
if(AU.rt&&!DEMO)tok().then(()=>{epCheck(1);ensureTeamColors();try{bkNag()}catch(e){}ui();try{obsTick(true);apLoad(true)}catch(e){}if(L.out.length){retryAt=0;flush()}}).catch(()=>{if(!AU.rt&&LS.get('vip3-was','')){toast('Сессия закончилась — войдите снова');try{ACT.admin()}catch(e){}}});setInterval(()=>{if(!document.hidden)rSync()},2000);setInterval(()=>{try{liveBeat();presBeat();devSend();liveCheck();presCheck();if(tab==='order')rLive()}catch(e){}},6e4);setInterval(()=>{try{presCheck()}catch(e){}},2e4);setTimeout(()=>{try{presSend(true);devSend()}catch(e){}},7e3);
setInterval(()=>{try{if(isAdmin()&&dialogOpen('#dt')&&!document.hidden){if($('#adG').open)phLoad();if($('#adN').open)ntLoad()}}catch(e){}},3e4);
{const g=$('#adG');if(g)g.addEventListener('toggle',()=>{if(g.open)phLoad(true)})}{const g=$('#adN');if(g)g.addEventListener('toggle',()=>{if(g.open)ntLoad(true)})}
{const b=$('#phbox');if(b)b.addEventListener('change',async e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('tgph')||!isAdmin())return;const id=t.dataset.id,v=t.value.trim();if(!/^[\w-]{1,60}$/.test(id||''))return;if(v&&!PHRE.test(v)){snd.warn();toast('Телефон, например: +7 900 123-45-67');return}try{if(v)await api('PUT','contacts/phones/'+id,v);else await api('DELETE','contacts/phones/'+id);const c=PHD.c||(PHD.c={}),p=c.phones||(c.phones={});if(v)p[id]=v;else delete p[id];snd.ok();toast(v?'✓ Телефон сохранён':'Телефон удалён');rPh()}catch(er){snd.warn();toast('Не удалось сохранить телефон')}})}
{const b=$('#ntbox');if(b)b.addEventListener('change',async e=>{const t=e.target;if(!t)return;if(t.id==='ntto'){NT.to=t.value;return}if(t.classList&&t.classList.contains('nta')&&isAdmin()){const k=t.dataset.k,v=normTm(t.value);if(!v){snd.warn();toast('Время в формате чч:мм, например 23:30');rNt();return}t.value=v;const C=NT.cfg||(NT.cfg={}),R=C.rem||(C.rem={}),cur=R[k]||{on:0},nv={on:cur.on===1?1:0,at:v};R[k]=nv;if(await ntDo(api('PUT','push/cfg/rem/'+k,nv))){snd.ok();toast('✓ Время: '+v)}}})}
setTimeout(pruneMeta,2e4+Math.random()*2e4);setInterval(pruneMeta,18e5);
// самоочистка кэша: проверка раз в минуту (после сна телефона сработает сама), выполнение — раз в 30 минут, когда приложение свободно
setTimeout(()=>{try{cacheTend()}catch(e){}},9e4);setInterval(()=>{try{cacheTend()}catch(e){}},6e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>{try{cacheTend()}catch(e){}},4000)});try{if(ERRS.length&&ERRS.some(x=>x.t>(Number(LS.get('vip3-errsent',0))||0)))errSoon()}catch(e){}
// 9.9.6: уведомления, таймеры, праздник
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data;if(!d||typeof d!=='object')return;try{if(d.type==='vip-push')nfOnPush(d.d);else if(d.type==='vip-resub')nfEnsure(true);else if(d.type==='vip-ver'){NF.swv=String(d.v||'').slice(0,12);if(dialogOpen('#dn'))rNf()}else if(d.type==='vip-open')ACT.notif()}catch(x){}});
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{CEL.tap=Date.now()},{passive:true,capture:true}));
setInterval(()=>{try{if(!document.hidden)tmScan()}catch(e){}},1000);
addEventListener('visibilitychange',()=>{if(!document.hidden){try{tmScan();nfCheck();nfEnsure();nfLoad()}catch(e){}}});
setTimeout(()=>{try{nfCheck();nfEnsure();nfLoad(true);rGhost();nfBadge()}catch(e){}},2500);
setInterval(()=>{try{if(!document.hidden){nfEnsure();nfLoad()}}catch(e){}},3e5);
// ---------- установка на главный экран ----------
{const b=$('#instb');if(b){const UA=navigator.userAgent||'',iOS=/iphone|ipad|ipod/i.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),AND=/android/i.test(UA),
safari=iOS&&/safari/i.test(UA)&&!/crios|fxios|edgios|opios|gsa\/|fban|fbav|instagram|line\/|telegram|yabrowser/i.test(UA),
inApp=/fban|fbav|instagram|line\/|telegram|vkclient|whatsapp|; wv\)/i.test(UA),
standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true}catch(e){return false}},
hid=()=>(Date.now()-(Number(LS.get('vip-inst-x',0))||0))<14*864e5;let dp=window.__dp||null;
const show=()=>{const ok=!standalone()&&!hid()&&(iOS||AND||!!dp);b.hidden=!ok;if(ok){$('#instgo').textContent=dp?'Установить':'Как?';$('#insub').textContent=dp?'Иконка на главном экране — открывается как приложение':'Покажем, как добавить на главный экран'}};
const SH='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',AD='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>';
const copyBtn='<div class="acts" style="margin-top:8px"><button class="p" data-i="copy">📋 Скопировать ссылку</button></div>';
const stepsHTML=()=>{if(iOS)return (safari?'':`<div class="inote">⚠️ Сейчас страница открыта не в Safari. На iPhone добавить на экран «Домой» надёжно можно только из <b>Safari</b>: скопируйте ссылку, откройте Safari и вставьте её в адресную строку.${copyBtn}</div>`)+`<ol class="ist"><li><span>Нажмите кнопку «Поделиться» ${SH} — внизу экрана (на iPad — вверху справа).</span></li><li><span>Прокрутите меню вниз и выберите <b>«На экран “Домой”»</b> ${AD}.</span></li><li><span>Нажмите <b>«Добавить»</b> в правом верхнем углу — иконка появится на главном экране.</span></li></ol>`;
if(AND)return (inApp?`<div class="inote">⚠️ Страница открыта внутри другого приложения. Откройте её в <b>Chrome</b>: скопируйте ссылку и вставьте в Chrome.${copyBtn}</div>`:'')+`<ol class="ist"><li><span>Нажмите меню браузера <b>⋮</b> (три точки) — вверху справа.</span></li><li><span>Выберите <b>«Установить приложение»</b> (или «Добавить на главный экран»).</span></li><li><span>Подтвердите — иконка появится на главном экране.</span></li></ol><div class="small">Если такого пункта нет, откройте страницу в Chrome.</div>`;
return `<ol class="ist"><li><span>В Chrome или Edge нажмите значок установки ${AD} в правой части адресной строки.</span></li><li><span>Или откройте меню <b>⋮</b> → «Установить приложение».</span></li></ol>`};
const openInst=()=>{$('#dih').textContent=iOS?'Добавить на экран «Домой»':'Установить приложение';$('#dib').innerHTML=stepsHTML();if(!$('#di').open)$('#di').showModal()};
const copyLink=async()=>{const u=location.href.split('#')[0];try{await navigator.clipboard.writeText(u);toast('✓ Ссылка скопирована')}catch(e){const t=document.createElement('textarea');t.value=u;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();try{document.execCommand('copy');toast('✓ Ссылка скопирована')}catch(_){toast(u)}t.remove()}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;window.__dp=e;show()});
addEventListener('appinstalled',()=>{dp=null;b.hidden=true;LS.set('vip-inst-x',Date.now()+3650*864e5);toast('✓ Приложение установлено')});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-i]');if(!t)return;const a=t.dataset.i;snd.tap();
if(a==='x'){LS.set('vip-inst-x',Date.now());b.hidden=true}
else if(a==='copy')copyLink();
else if(a==='go'){if(standalone()){toast('Приложение уже установлено ✓');return}if(dp){const d=dp;dp=null;window.__dp=null;try{d.prompt();Promise.resolve(d.userChoice).then(r=>{if(r&&r.outcome==='accepted')b.hidden=true;else show()}).catch(()=>show())}catch(err){openInst()}}else openInst()}});
show()}}

// ---------- 9.9.4: ВХОД ДЛЯ ВСЕХ ----------
// Экран входа закрывает всё приложение; данные не загружаются, пока человек не вошёл со своим именем и паролем. Каждый повар — отдельный аккаунт Firebase; база сама отклоняет запросы без входа (firebase-rules.json).
const normName=v=>String(v||'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
async function lkHash(name){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('vip-lk:'+normName(name)));return Array.from(new Uint8Array(d)).slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('')}
const GT={busy:0,fails:0,until:0};
const gateLock=on=>{document.documentElement.classList.toggle('locked',!!on)};
function gateOut(why){if(DEMO)return;nfBye();try{ujClear()}catch(e){}if(ROLE==='obs'){try{L.draft=blank();L.ob=null}catch(e){}}AU={t:'',rt:'',exp:0,ok:false};['vip3-rt','vip3-it','vip3-was','vip3-ak'].forEach(k=>LS.set(k,''));LS.set('vip3-role','adm');LS.set('vip3-age',null);LS.set('vip3-aep',null);LS.set('vip3-cache',{});L.me=null;if(L.draft)L.draft.cook=null;L.hold=[];try{saveL()}catch(e){}try{sessionStorage.setItem('vip3-gmsg',why||'')}catch(e){}gateLock(true);try{location.reload()}catch(e){}}
const sleepMs=ms=>new Promise(r=>setTimeout(r,ms));
const gateErr=(m,shake)=>{const e=$('#ge');if(e)e.textContent=m||'';if(shake){const c=document.querySelector('.gcard');if(c){c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}try{vib(90)}catch(x){}}};
async function gateLogin(){if(GT.busy)return;const nm=$('#gn').value,pw=$('#gp').value,btn=$('#gb'),BAD='Неверное имя или пароль';
if(!normName(nm)){gateErr('Введите имя',1);$('#gn').focus();return}if(!pw){gateErr('Введите пароль',1);$('#gp').focus();return}
if(Date.now()<GT.until){gateErr('Подождите '+Math.ceil((GT.until-Date.now())/1000)+' с и повторите',1);return}
if(!navigator.onLine){gateErr('Нет связи с интернетом',1);return}
GT.busy=1;btn.disabled=true;btn.classList.add('busy');gateErr('');
const fail=m=>{GT.fails++;GT.until=Date.now()+Math.min(15000,600*Math.pow(2,Math.min(GT.fails,5)));gateErr(m,1);$('#gp').select()};
try{const n=normName(nm);let email;
if(n.indexOf('@')>0)email=n;else if(/^(admin|шеф|руководитель)$/.test(n))email=String(CFG.adminEmail).toLowerCase();
else{const h=await lkHash(n),r=await fetchFast(`${DB}/lk/${h}.json`,{},9000);if(!r.ok)throw new Error('net');const al=await r.json();if(typeof al!=='string'||!/^[a-z0-9]{3,40}$/.test(al)||al==='viewer'){await sleepMs(500+Math.random()*400);fail(BAD);return}email=al==='admin'?String(CFG.adminEmail).toLowerCase():al+'@vip.local'}
const r=await fetchFast('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pw,returnSecureToken:true})},12000),j=await r.json();
if(!r.ok){const c=(j.error&&j.error.message)||'';fail(/TOO_MANY/.test(c)?'Слишком много попыток. Подождите минуту':/USER_DISABLED/.test(c)?'Аккаунт отключён. Обратитесь к руководителю':BAD);return}
const prev=AU;AU={t:j.idToken,rt:j.refreshToken,exp:Date.now()+j.expiresIn*1000,ok:true};roleSet(AU.t);
let me=null;
if(ROLE==='cook'){let o=null,ne=0;try{o=await jget('ok/'+jwtUid(AU.t))}catch(e){ne=1}
if(!o||!o.id){AU={t:'',rt:'',exp:0,ok:false};ROLE='adm';LS.set('vip3-role','adm');if(ne)gateErr('Нет связи. Проверьте интернет и повторите',1);else{gateErr('Доступ не выдан. Обратитесь к руководителю',1);GT.fails++}return}me={id:String(o.id),n:String(o.n||nm),r:String(o.r||'')}}
else if(ROLE==='obs'&&OBS.nw){let o=null,ne=0;try{o=await jget('ob/'+jwtUid(AU.t))}catch(e){ne=1}
if(!o||o.on!==1){AU={t:'',rt:'',exp:0,ok:false};ROLE='adm';OBS.nw=0;LS.set('vip3-role','adm');LS.set('vip3-obnw',0);if(ne)gateErr('Нет связи. Проверьте интернет и повторите',1);else{gateErr(o&&o.on===0?'Доступ отключён. Обратитесь к руководителю':'Доступ не выдан. Обратитесь к руководителю',1);GT.fails++}return}
OBS.cfg={n:String(o.n||nm),mode:o.m==='edit'?'edit':'view',on:1,v:o.v&&typeof o.v==='object'?o.v:{}};LS.set('vip3-obscfg',OBS.cfg)}
else if(ROLE==='adm'){const c=team().find(x=>x.ch);me={id:c?c.id:'chef-hossam',n:c?c.n:'Хоссам',r:'Шеф'}}
let ge=null;try{const g=await jget('access/ge');ge=typeof g==='number'?g:0}catch(e){}
try{if(ROLE==='cook'&&me&&window.crypto&&crypto.subtle)LS.set('vip3-ak',{id:me.id,key:await acctKey(me.id,pw)});else LS.set('vip3-ak',null)}catch(e){}
LS.set('vip3-rt',AU.rt);LS.set('vip3-it',{t:AU.t,exp:AU.exp});LS.set('vip3-was',ROLE);LS.set('vip3-age',ge);LS.set('vip3-gate',GATE_V);LS.set('vip3-lastname',nm.trim());
if(ROLE==='adm')await epSync();
L.me=me;if(me&&L.draft)L.draft.cook=me;L.hold=[];saveL();credStore(nm.trim(),pw);persistAsk();try{sessionStorage.setItem('vip3-gmsg','')}catch(e){}
$('#gp').value='';location.reload()}
catch(e){fail('Нет связи. Проверьте интернет и повторите')}
finally{GT.busy=0;btn.disabled=false;btn.classList.remove('busy')}}
// Аккаунт повара: имя-ключ (lk) → случайный логин в Firebase; список допущенных (ok/<uid>) пишет только руководитель
const rnd36=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a).map(b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('')};
async function mkAccount(k,pw,pre){for(let i=0;i<4;i++){const al=(pre||'c')+rnd36(13);let r,j;try{r=await fetchFast('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:al+'@vip.local',password:pw,returnSecureToken:true})},12000);j=await r.json()}catch(e){throw{msg:'Нужна связь с интернетом: аккаунт повара не создан'}}
if(r.ok&&j.localId)return{al,uid:j.localId};const m=(j.error&&j.error.message)||'';if(/EMAIL_EXISTS/.test(m))continue;if(/OPERATION_NOT_ALLOWED/.test(m))throw{msg:'В Firebase выключен вход по Email/паролю: Authentication → Sign-in method'};if(/WEAK_PASSWORD/.test(m))throw{msg:'Пароль слишком простой — минимум 6 символов'};throw{msg:'Не удалось создать аккаунт ('+m.slice(0,40)+')'}}throw{msg:'Не удалось создать аккаунт. Повторите'}}
let lkBusy=0,lkTm=0,lkDue=0,lkAgain=0;const lkSoon=now=>{const at=Date.now()+(now?300:4000);if(lkTm&&lkDue<=at)return;clearTimeout(lkTm);lkDue=at;lkTm=setTimeout(()=>{lkTm=0;lkSync()},at-Date.now())};
async function lkSync(){if(DEMO||!isAdmin()||!navigator.onLine)return;if(L.out.some(o=>/^ob\//.test(o.p))){lkSoon();return}if(lkBusy){lkAgain=1;return}lkBusy=1;try{const want={},add=async(name,al)=>{if(normName(name)&&al)want[await lkHash(name)]=al};
for(const k of team()){const raw=(DATA.team||{})[k.id];if(raw&&raw.al)await add(k.n,raw.al)}
const ch=team().find(x=>x.ch);if(ch)await add(ch.n,'admin');
{const obl=await jget('ob');if(obl&&typeof obl==='object')for(const o of Object.values(obl))if(o&&o.on===1&&o.n&&o.al)await add(o.n,o.al)}
const cur=(await jget('lk'))||{};for(const[h,a]of Object.entries(want))if(cur[h]!==a)mut0('PUT','lk/'+h,a);for(const h of Object.keys(cur))if(!(h in want))mut0('DELETE','lk/'+h)}catch(e){try{errAdd(e&&e.message||String(e),'lkSync')}catch(x){}}lkBusy=0;if(lkAgain){lkAgain=0;lkSoon(1)}}
function accLabel(){return ROLE==='adm'?'Руководитель':ROLE==='obs'?(OBS.nw&&OBS.cfg.n?OBS.cfg.n:'Наблюдатель'):(L.me&&L.me.n)||'Повар'}
const rAccStrip=()=>{try{rGhost();nfBadge()}catch(x){}const e=$('#accs');if(!e)return;if(DEMO||!AU.rt){e.hidden=true;e.innerHTML='';return}e.hidden=false;e.innerHTML=`<span class="accn"><i aria-hidden="true">👤</i><span class="acct"><b>${esc(accLabel())}</b><small>${ROLE==='adm'?'руководитель':ROLE==='obs'?'наблюдатель':esc((L.me&&L.me.r)||'повар')}</small></span><button type="button" class="d" data-a="gout">Выйти</button></span>`};
Object.assign(ACT,{gpeek(){const i=$('#gp'),b=document.querySelector('.gpeek');if(!i)return;const sh=i.type==='password';i.type=sh?'text':'password';if(b){b.setAttribute('aria-pressed',String(sh));b.textContent=sh?'🙈':'👁'}try{i.focus()}catch(e){}}});
{const gf=$('#gf');if(gf)gf.addEventListener('submit',e=>{e.preventDefault();gateLogin()});
if(DEMO||!$('#gate'))gateLock(false);else if(!AU.rt){gateLock(true);let m='';try{m=sessionStorage.getItem('vip3-gmsg')||'';sessionStorage.removeItem('vip3-gmsg')}catch(e){}if(m)gateErr(m,0);const ln=LS.get('vip3-lastname','');if(ln&&$('#gn')){$('#gn').value=String(ln)}setTimeout(()=>{try{($('#gn').value?$('#gp'):$('#gn')).focus()}catch(e){}},120)}else gateLock(false)}

// ===== 9.9.19: бланк банкета (меню → заготовки) и менеджер меню =====
// Бланк создаёт то же, что раньше создавал сайт предзаказов: банкет prepMeta/<день>/b/<id> и блюда prep/<день>/mi_<банкет>_<блюдо> (g:'banq', bq, q «N порц», sv — время подачи, st — цех).
// Дальше всё работает как раньше: ТТК-компоненты, «Осталось подать», порции, уведомления.
let BKF=null,MNO=new Set(),MNQ='',bkQT=0;
function bkUnit(n){return /(сет|ваз|набор|пицц|торт|бутыл)/i.test(n)?'шт':'порц'}
function bkQ(q){const m=/^\s*(\d+(?:[.,]\d+)?)\s*(.*)$/.exec(String(q||'')),n=m?Math.round(Number(m[1].replace(',','.'))*100)/100:0;return n>0?{n,u:m[2].trim()}:null}
function bkEnt(it){return{key:'mi_'+BKF.bid+'_'+it.id,iid:it.id,t:it.n,n:0,u:bkUnit(it.n),sv:'',nt:'',st:it.st,ex:0,o:null}}
function bkGet(id){if(!BKF)return null;return BKF.sel[id]||Object.values(BKF.sel).find(x=>x.iid===id)||null}
function bkStOrd(s){const i=MN_ST.findIndex(x=>x[0]===s);return i<0?9:i}
function bkTot(){const a=Object.values(BKF.sel);return{n:a.length,q:Math.round(a.reduce((s,x)=>s+(x.n||0),0)*100)/100}}
function bkSum(){if(!BKF)return;const t=bkTot();$('#bksum').innerHTML=t.n?`<b>${t.n}</b> ${rupl(t.n,['блюдо','блюда','блюд'])} · Σ <b>${fmtQ(t.q)}</b>`:'Блюда не выбраны';$('#bkcn').textContent=t.n?' '+t.n:''}
function bkRowH(it,e,tt){const n=e?e.n:0;return `<div class="bki${n?' on':''}" data-bki="${esc(it.id)}" style="--st:${stCol(it.st)}"><button type="button" class="bkn" data-a="bkinc" data-id="${esc(it.id)}"><b>${esc(it.n)}</b>${tt?'<small title="Есть ТТК">📋</small>':''}</button><div class="bkq"><button type="button" class="g bkm${n?'':' off'}" data-a="bkdec" data-id="${esc(it.id)}" aria-label="Меньше">−</button><input inputmode="decimal" data-bkq="${esc(it.id)}" value="${n?fmtQ(n):''}" placeholder="0" autocomplete="off" aria-label="Количество: ${esc(it.n)}"><button type="button" class="g" data-a="bkinc" data-id="${esc(it.id)}" aria-label="Больше">＋</button></div><input class="bkt" data-tm data-bkt="${esc(it.id)}" inputmode="numeric" maxlength="5" value="${e&&e.sv?esc(e.sv):''}" placeholder="${okTm(BKF&&BKF.time)?BKF.time:'🕐'}" autocomplete="off" aria-label="Время подачи: ${esc(it.n)}"></div>`}
function stCol(s){const x=MN_ST.find(v=>v[0]===s);return x?x[3]:'#94a3b8'}
function bkRenderMenu(){if(!BKF)return;const m=mnu(),q=nt(BKF.q||''),ix=ttIdx(ttList()),cats=m.cats.filter(c=>c.items.some(i=>!i.h));
$('#bkch').innerHTML=cats.length?`<button type="button" class="chip${BKF.cat?'':' on'}" data-a="bkcat" data-id="">Все</button>`+cats.map(c=>`<button type="button" class="chip${BKF.cat===c.id?' on':''}" data-a="bkcat" data-id="${esc(c.id)}">${esc(c.n)}</button>`).join(''):'';
let h=cats.filter(c=>!BKF.cat||BKF.cat===c.id).map(c=>{const its=c.items.filter(i=>!i.h&&(!q||nt(i.n).includes(q)));return its.length?`<div class="bkc"><div class="bkc-h">${esc(c.n)}</div>${its.map(i=>bkRowH(i,bkGet(i.id),!!ttMatch(ix,i.n))).join('')}</div>`:''}).join('');
if(q&&!Object.values(m.byId).some(i=>nt(i.n)===q))h=`<button type="button" class="chip addcat bkcust" data-a="bkcustom">＋ «${esc(BKF.q.trim().slice(0,60))}» — добавить своё блюдо</button>`+h;
if(!h)h=m.count?'<div class="em">Ничего не найдено.</div>':'<div class="em">Меню пусто.'+(isAdmin()?'<br>Откройте «⚙ Меню» и добавьте блюда.':'')+'</div>';
$('#bkml').innerHTML=h}
function bkRenderSel(){if(!BKF)return;const arr=Object.values(BKF.sel).sort((a,b)=>{const x=okTm(a.sv),y=okTm(b.sv);if(x&&y&&a.sv!==b.sv)return svKey(a.sv)-svKey(b.sv);if(x!==y)return x?-1:1;return bkStOrd(a.st)-bkStOrd(b.st)||COL.compare(a.t,b.t)});
const ph=okTm(BKF.time)?BKF.time:'🕐';
$('#bksel').innerHTML=arr.length?`<div class="bkdef"><span>🕐 Всем без времени</span><input id="bkdef" data-tm inputmode="numeric" maxlength="5" placeholder="19:30" autocomplete="off" aria-label="Время подачи для блюд без времени"><button type="button" class="g" data-a="bkdef">Применить</button></div>`+arr.map(e=>{const s=MN_ST.find(x=>x[0]===e.st)||MN_ST[4];return `<div class="bkr" data-bkr="${esc(e.key)}" style="--st:${s[3]}"><div class="bkr-t"><i class="stdot" title="${esc(s[2])}"></i><b>${esc(e.t)}</b><button type="button" class="g bkx2" data-a="bkrm" data-id="${esc(e.key)}" aria-label="Убрать блюдо">✕</button></div><div class="bkr-c"><div class="bkq"><button type="button" class="g bkm" data-a="bkdec" data-id="${esc(e.key)}" aria-label="Меньше">−</button><input inputmode="decimal" data-bkq="${esc(e.key)}" value="${e.n===null?'':fmtQ(e.n)}" placeholder="${e.n===null?'—':'0'}" autocomplete="off" aria-label="Количество"><button type="button" class="g" data-a="bkinc" data-id="${esc(e.key)}" aria-label="Больше">＋</button></div><input class="bkt" data-tm data-bkt="${esc(e.key)}" inputmode="numeric" maxlength="5" value="${esc(e.sv)}" placeholder="${esc(ph)}" autocomplete="off" aria-label="Время подачи"><input class="bkno" data-bkn="${esc(e.key)}" maxlength="60" value="${esc(e.nt)}" placeholder="Заметка" autocomplete="off" aria-label="Заметка к блюду"></div></div>`}).join(''):'<div class="em">Блюда не выбраны.<br>Откройте «Меню» и нажимайте на блюда.</div>';bkSum()}
function bkUpd(e){if(!BKF)return;BKF.dirty=1;const row=e.iid?document.querySelector(`#bkml [data-bki="${e.iid}"]`):null;
if(row){const q=row.querySelector('[data-bkq]'),mn=row.querySelector('.bkm'),tt=row.querySelector('.bkt');row.classList.toggle('on',e.n>0);if(q&&document.activeElement!==q)q.value=e.n?fmtQ(e.n):'';if(mn)mn.classList.toggle('off',!e.n);if(tt&&document.activeElement!==tt)tt.value=e.sv||''}
if(BKF.tab==='sel'){const r=document.querySelector(`#bksel [data-bkr="${e.key}"]`),q=r&&r.querySelector('[data-bkq]');if(q){if(document.activeElement!==q)q.value=e.n===null?'':fmtQ(e.n)}else bkRenderSel()}bkSum()}
function bkDrop(e){delete BKF.sel[e.key];if(e.ex&&BKF.rm.indexOf(e.key)<0)BKF.rm.push(e.key);BKF.dirty=1;
if(e.iid){const row=document.querySelector(`#bkml [data-bki="${e.iid}"]`);if(row){const q=row.querySelector('[data-bkq]'),mn=row.querySelector('.bkm'),tt=row.querySelector('.bkt');row.classList.remove('on');if(q)q.value='';if(mn)mn.classList.add('off');if(tt)tt.value=''}}
if(BKF.tab==='sel')bkRenderSel();bkSum()}
function bkTabSet(t){BKF.tab=t==='sel'?'sel':'menu';document.querySelectorAll('#bktabs button').forEach(b=>{const on=b.dataset.id===BKF.tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});$('#bkmt').hidden=$('#bkml').hidden=BKF.tab!=='menu';$('#bksel').hidden=BKF.tab!=='sel';if(BKF.tab==='sel')bkRenderSel();else bkRenderMenu();bkSum()}
function bkFill(){const b=BKF;$('#bkt').value=b.title;$('#bks').value=b.time;$('#bkg').value=b.guests||'';$('#bkp').value=b.place;$('#bkn').value=b.note;$('#bkq').value='';setDp($('#bkdt'),b.date);$('#bkdt').disabled=b.mode==='edit';$('#bkdtn').hidden=b.mode!=='edit';$('#bkh').textContent=b.mode==='edit'?'🍽 Состав банкета':'🍽 Бланк банкета';$('#bksv').textContent=b.mode==='edit'?'Сохранить изменения':'Сохранить и в заготовки';$('#bkmg').hidden=!isAdmin();$('#bkdel').hidden=!(b.mode==='edit'&&isAdmin());const mo=$('#bkmore');if(mo)mo.open=!!(b.place||b.note);document.querySelectorAll('#dbk .bad').forEach(x=>x.classList.remove('bad'))}
function bkRead(){return{title:$('#bkt').value.trim().replace(/\s+/g,' ').slice(0,80),guests:(()=>{const g=Math.round(Number(String($('#bkg').value).replace(',','.')))||0;return g>0&&g<=100000?g:0})(),timeRaw:$('#bks').value.trim(),place:$('#bkp').value.trim().replace(/\s+/g,' ').slice(0,60),note:$('#bkn').value.trim().slice(0,400)}}
Object.assign(ACT,{
bkopen(id){if(isObs())return need();const edit=id&&id!=='undefined'?bqFind(pd,String(id)):null;if(id&&!edit)return;
BKF={mode:edit?'edit':'new',bid:edit?edit.id:'b'+uid(),date:pd,title:edit?edit.title:'',time:edit?edit.time:'',guests:edit?edit.guests:0,place:edit?edit.place:'',note:edit?edit.note:'',tab:'menu',cat:'',q:'',sel:{},rm:[],dirty:0,src:edit?edit.src:''};
if(edit){const m=mnu();Object.entries(dm()).forEach(([k,t])=>{if(!t||!t.t||t.g!=='banq'||t.tk||bqOf(t)!==edit.id)return;const q=bkQ(t.q),it=(t.mi&&m.byId[t.mi])||m.byName[nt(t.t)]||null;
BKF.sel[k]={key:k,iid:it?it.id:'',t:t.t,n:q?q.n:null,u:q&&q.u?q.u:bkUnit(t.t),sv:okTm(t.sv)?t.sv:'',nt:t.pn||'',st:stOf(t),ex:1,o:{n:q?q.n:null,u:q&&q.u?q.u:bkUnit(t.t),sv:okTm(t.sv)?t.sv:'',nt:t.pn||''}}})}
bkFill();snd.tap();$('#dbk').showModal();bkTabSet(edit&&Object.keys(BKF.sel).length?'sel':'menu');
if(!edit)setTimeout(()=>{try{$('#bkt').focus()}catch(e){}},120)},
async bkclose(){if(!BKF){$('#dbk').close();return}if(BKF.dirty&&!await ask('Закрыть бланк?','<p style="margin:0">Введённое не сохранится.</p>','Да, закрыть','Продолжить'))return;snd.tap();BKF=null;$('#dbk').close()},
bktab(id){if(!BKF)return;snd.tap();bkTabSet(id)},
bkcat(id){if(!BKF)return;BKF.cat=String(id||'');snd.tap();bkRenderMenu()},
bkinc(id){if(!BKF)return;let e=bkGet(id);if(!e){const it=mnu().byId[id];if(!it)return;e=bkEnt(it);BKF.sel[e.key]=e}e.n=e.n===null?1:Math.min(999,Math.round((e.n+1)*100)/100);bkUpd(e);snd.tap();vib(8)},
bkdec(id){if(!BKF)return;const e=bkGet(id);if(!e||e.n===null)return;e.n=Math.round((e.n-1)*100)/100;if(e.n<=0){bkDrop(e);snd.tap();return}bkUpd(e);snd.tap()},
bkrm(id){if(!BKF)return;const e=BKF.sel[id];if(e){bkDrop(e);snd.tap()}},
bkcustom(){if(!BKF)return;const t=BKF.q.trim().replace(/\s+/g,' ').slice(0,80);if(!t)return;const it=mnu().byName[nt(t)];let e=it?bkGet(it.id):Object.values(BKF.sel).find(x=>nt(x.t)===nt(t));
if(!e){e=it?bkEnt(it):{key:'mi_'+BKF.bid+'_x'+fnv36(nt(t)),iid:'',t,n:0,u:bkUnit(t),sv:'',nt:'',st:mnStGuess(t),ex:0,o:null};BKF.sel[e.key]=e}e.n=e.n===null?1:Math.min(999,Math.round(((e.n||0)+1)*100)/100);BKF.q='';$('#bkq').value='';bkRenderMenu();bkUpd(e);snd.ok();toast('＋ '+e.t)},
bkdef(){if(!BKF)return;const raw=$('#bkdef').value.trim(),v=normTm(raw);if(!v){snd.warn();$('#bkdef').classList.add('bad');toast('Введите время, например 19:30');return}let n=0;Object.values(BKF.sel).forEach(e=>{if(!e.sv){e.sv=v;n++}});BKF.dirty=1;bkRenderSel();snd.ok();if(!n)toast('У всех блюд уже есть время')},
async bksave(){if(!BKF||isObs())return;const b=BKF,f=bkRead(),list=Object.values(b.sel);
const tv=f.timeRaw?normTm(f.timeRaw):'';if(f.timeRaw&&!tv){snd.warn();$('#bks').classList.add('bad');toast('Время начала: например 18:00');try{$('#bks').focus()}catch(e){}return}
if(!RXD.test(b.date||'')){snd.warn();toast('Выберите дату банкета');return}
if(b.mode==='new'&&!list.length&&!f.title){snd.warn();toast('Выберите блюда или напишите название');return}
const bad=list.find(e=>e.sv&&!okTm(e.sv));if(bad){snd.warn();bkTabSet('sel');toast('Проверьте время подачи');return}
const date=b.mode==='edit'?pd:b.date,bid=b.bid,dd=((DATA.prep||{})[date])||{};
const rmIds=b.rm.filter(k=>dd[k]),rmBusy=rmIds.filter(k=>{const t=dd[k];return t&&(t.done||t.sd||t.dq>0)});
if(rmIds.length){const nm=rmIds.slice(0,6).map(k=>'• '+esc(dd[k].t)).join('<br>')+(rmIds.length>6?'<br>…':'');if(!await ask('Убрать блюда из банкета?',`<p style="margin:0 0 6px"><b>${rmIds.length}</b> ${rupl(rmIds.length,['блюдо','блюда','блюд'])}:</p><p style="margin:0">${nm}</p>${rmBusy.length?`<p style="color:var(--rd);margin:8px 0 0">Из них уже отмечено как готовое или поданное: ${rmBusy.length}.</p>`:''}`,'Да, убрать','Нет, вернуться'))return}
if(BKF!==b)return;
const mk=(e,i)=>{const sv=e.sv||tv||'',q=e.n>0?fmtQ(e.n)+' '+(e.u||bkUnit(e.t)):'';return{t:e.t,...(q?{q}:{}),g:'banq',...(bid!=='0'?{bq:bid}:{}),k:'other',ks:'auto',c:Date.now()+i,src:'own',...(e.iid?{mi:e.iid}:{}),st:e.st||'o',...(sv?{sv,svs:sv}:{}),...(e.nt?{pn:e.nt}:{})}};
MBATCH=1;try{
if(b.mode==='new'){const meta={o:Date.now()};if(f.title)meta.title=f.title;if(f.guests)meta.guests=f.guests;if(tv)meta.time=tv;if(f.place)meta.place=f.place;if(f.note)meta.note=f.note;mut('PUT',`prepMeta/${date}/b/${bid}`,meta);
list.forEach((e,i)=>{if(e.n>0||e.n===null)mut('PUT',`prep/${date}/${e.key}`,mk(e,i))})}
else{const cur=bqFind(date,bid)||{},pth=bqP(date,bid),w=(k,v,old)=>{const nv=v===0?'':String(v);if(nv===String(old||''))return;mut(nv===''?'DELETE':'PUT',`${pth}/${k}`,nv===''?undefined:v)};
w('title',f.title,cur.title);w('guests',f.guests,cur.guests||'');w('time',tv,cur.time);w('place',f.place,cur.place);w('note',f.note,cur.note);
b.rm.forEach(k=>{const t=dd[k];if(!t)return;pxMark(k,t);mut('DELETE',`prep/${date}/${k}`)});
list.forEach((e,i)=>{if(!e.ex){if(e.n>0||e.n===null)mut('PUT',`prep/${date}/${e.key}`,mk(e,i));return}const o=e.o||{},t=dd[e.key];if(!t)return;const p={};
if(e.n!==null&&(e.n!==o.n||e.u!==o.u))p.q=fmtQ(e.n)+' '+(e.u||bkUnit(e.t));
if(e.sv!==o.sv)p.sv=e.sv||null;if(e.nt!==o.nt)p.pn=e.nt||null;if(Object.keys(p).length)mut('PATCH',`prep/${date}/${e.key}`,p)})}
}finally{MBATCH=0}saveL();setSt();flush();
const isNew=b.mode==='new',n=list.length;BKF=null;$('#dbk').close();
if(isNew||pd!==date){pd=date;savePd()}psec='banq';LS.set('vip3-psec','banq');bqSelect(bid);bqt='prep';LS.set('vip3-bqt','prep');streams();
snd.ok();vib([20,30,20]);toast(isNew?`✓ Банкет сохранён · ${n} ${rupl(n,['блюдо','блюда','блюд'])} → заготовки`:'✓ Состав банкета обновлён');
rPrep();rPlan();rLibrary();try{rBqAlert()}catch(e){}ttSoon();window.scrollTo({top:0,behavior:'smooth'})},
bgrp(id){bgrp=id==='t'?'t':'st';LS.set('vip3-bgrp',bgrp);snd.tap();rPrep()}
});
{const bb=$('#bqbar');if(bb){const tc=()=>{bqTouch=Date.now()};bb.addEventListener('touchmove',tc,{passive:true});bb.addEventListener('wheel',tc,{passive:true})}}
// поля бланка: количество, время, заметка (без перерисовки — чтобы не терять фокус)
document.addEventListener('input',e=>{const t=e.target;if(!BKF||!t||!t.dataset||!t.closest||!t.closest('#dbk'))return;const d=t.dataset;BKF.dirty=1;
if(t.id==='bks'){const v=normTm(t.value)||'';BKF.time=v;const ph=v||'🕐';document.querySelectorAll('#dbk .bkt').forEach(x=>{x.placeholder=ph});return}
if(t.id==='bkq'){BKF.q=t.value;clearTimeout(bkQT);bkQT=setTimeout(()=>{if(BKF)bkRenderMenu()},120);return}
if(d.bkn!==undefined){const x=BKF.sel[d.bkn];if(x)x.nt=t.value.slice(0,60);return}
if(d.bkq!==undefined){const v=Number(String(t.value).replace(',','.'));if(v>0&&v<=999){let x=bkGet(d.bkq);if(!x){const it=mnu().byId[d.bkq];if(!it)return;x=bkEnt(it);BKF.sel[x.key]=x;const row=t.closest('.bki');if(row)row.classList.add('on')}x.n=Math.round(v*100)/100;const mn=t.parentNode.querySelector('.bkm');if(mn)mn.classList.remove('off');bkSum()}}});
document.addEventListener('change',e=>{const t=e.target;if(!BKF||!t||!t.dataset||!t.closest||!t.closest('#dbk'))return;const d=t.dataset;
if(d.bkt!==undefined){const x=bkGet(d.bkt);if(!x)return;const raw=t.value.trim(),v=normTm(raw);if(raw&&!v){t.classList.add('bad');snd.warn();return}t.classList.remove('bad');x.sv=v;if(v&&t.value!==v)t.value=v;BKF.dirty=1;return}
if(d.bkq!==undefined){const x=bkGet(d.bkq),v=Number(String(t.value).replace(',','.'));if(!(v>0)){if(x)bkDrop(x);t.value='';return}if(x)t.value=fmtQ(x.n)}});
{const dm2=$('#dmn');if(dm2)dm2.addEventListener('close',()=>{if(BKF)try{bkRenderMenu()}catch(e){}});const dl=$('#dbk');if(dl){dl.addEventListener('cancel',e=>{e.preventDefault();ACT.bkclose()});dl.addEventListener('close',()=>{if(BKF&&!document.querySelector('#dpk[open]'))BKF=null})}
const dt=$('#bkdt');if(dt)dt.addEventListener('change',e=>{if(BKF&&RXD.test(e.target.value||'')){BKF.date=e.target.value;BKF.dirty=1}})}
// ----- менеджер меню (только руководитель) -----
function mnKey(s){return String(s||'').replace(/[.#$\[\]\/\s]/g,'_').slice(0,40)}
function mnEnsure(){const m=mnu();if(m.own)return;const o={c:{},i:{}};m.cats.forEach(c=>{o.c[c.id]={n:c.n,o:c.o,s:c.s};c.items.forEach(i=>{o.i[i.id]={n:i.n,c:c.id,o:i.o}})});mut('PUT','plan/menu',o)}
function mnRender(){const m=mnu(),ix=ttIdx(ttList());
const so=(v,inh)=>(inh?`<option value=""${v===''?' selected':''}>как у раздела</option>`:'')+MN_ST.map(s=>`<option value="${s[0]}"${v===s[0]?' selected':''}>${s[1]} ${esc(s[2])}</option>`).join('');
const q=nt(MNQ);
$('#mnl').innerHTML=(m.cats.length?m.cats.map(c=>{const its=c.items.filter(i=>!q||nt(i.n).includes(q));if(q&&!its.length)return'';const open=q||MNO.has(c.id);
return `<details class="mnc" data-mc="${esc(c.id)}"${open?' open':''} style="--st:${stCol(c.s)}"><summary><i class="stdot"></i><b>${esc(c.n)}</b><small>${c.items.length}</small></summary><div class="mnc-s"><input data-mcn="${esc(c.id)}" value="${esc(c.n)}" maxlength="40" aria-label="Название раздела"><select data-mcs="${esc(c.id)}" aria-label="Цех раздела">${so(c.s,0)}</select><button type="button" class="d" data-a="mncdel" data-id="${esc(c.id)}" aria-label="Удалить раздел">🗑</button></div>
${its.map(i=>`<div class="mni${i.h?' off':''}"><input data-min="${esc(i.id)}" value="${esc(i.n)}" maxlength="80" aria-label="Название блюда">${ttMatch(ix,i.n)?'<small title="Есть ТТК">📋</small>':''}<select data-mis="${esc(i.id)}" aria-label="Цех блюда">${so(i.s,1)}</select><button type="button" class="g" data-a="mnhid" data-id="${esc(i.id)}" aria-label="${i.h?'Показать':'Скрыть'}">${i.h?'🙈':'👁'}</button><button type="button" class="d" data-a="mnidel" data-id="${esc(i.id)}" aria-label="Удалить блюдо">✕</button></div>`).join('')}
<div class="mni add"><input data-mia="${esc(c.id)}" maxlength="80" placeholder="＋ Новое блюдо в «${esc(c.n)}»" autocomplete="off" enterkeyhint="done"><button type="button" class="g" data-a="mniadd" data-id="${esc(c.id)}">Добавить</button></div></details>`}).join(''):'<div class="em">Разделов нет. Добавьте ниже.</div>')+
`<div class="mni add mnca"><input id="mncn" maxlength="40" placeholder="＋ Новый раздел (например, Напитки)" autocomplete="off" enterkeyhint="done"><button type="button" class="g" data-a="mncadd">Добавить</button></div>`;
$('#mninfo').textContent=`${m.count} ${rupl(m.count,['блюдо','блюда','блюд'])} · ${m.cats.length} ${rupl(m.cats.length,['раздел','раздела','разделов'])} · без цен`+(m.own?'':' · стандартное меню')}
function mnImp(txt){let j;try{j=JSON.parse(txt)}catch(e){return{err:'Файл не читается (не JSON)'}}if(!j||!Array.isArray(j.categories)||!Array.isArray(j.menu))return{err:'Это не резервная копия сайта предзаказов'};
const cur=mnu(),byN={},byI={};cur.cats.forEach(c=>{byN[nt(c.n)]=c;c.items.forEach(i=>{byI[nt(i.n)]=i})});const o={c:{},i:{}},cm={};
j.categories.forEach((c,k)=>{if(!c||!c.name)return;let id=mnKey(c.id)||'k'+k;while(o.c[id])id+='_';const n=String(c.name).trim().slice(0,40),ex=byN[nt(n)];o.c[id]={n,o:Number(c.sort)||k,s:ex?ex.s:mnStGuess(n)};cm[String(c.id)]=id});
let k2=0;j.menu.forEach((x,k)=>{if(!x||!x.name||!cm[String(x.cat)])return;let id=mnKey(x.id)||'m'+k;while(o.i[id])id+='_';const n=String(x.name).trim().slice(0,80),ex=byI[nt(n)],it={n,c:cm[String(x.cat)],o:Number(x.sort)||k};if(x.active===false)it.h=1;if(ex&&ex.s)it.s=ex.s;o.i[id]=it;k2++});
if(!Object.keys(o.c).length||!k2)return{err:'В файле нет блюд'};return{o,nc:Object.keys(o.c).length,ni:k2}}
Object.assign(ACT,{
mnmgr(){if(!isAdmin())return need();MNQ='';$('#mnq').value='';mnRender();snd.tap();$('#dmn').showModal()},
mnclose(){snd.tap();$('#dmn').close();if(BKF)bkRenderMenu();try{rPrep()}catch(e){}},
mncadd(){if(!isAdmin())return need();const el=$('#mncn'),n=el.value.trim().replace(/\s+/g,' ').slice(0,40);if(!n){snd.warn();el.focus();return}mnEnsure();const id='k'+uid();mut('PUT',`plan/menu/c/${id}`,{n,o:Date.now(),s:mnStGuess(n)});MNO.add(id);snd.add();mnRender()},
async mncdel(id){if(!isAdmin())return need();const c=mnu().cats.find(x=>x.id===id);if(!c)return;if(!await ask('Удалить раздел?',`<p style="margin:0"><b>${esc(c.n)}</b> и ${c.items.length} ${rupl(c.items.length,['блюдо','блюда','блюд'])} в нём.</p><p style="color:var(--mu);margin:6px 0 0">Созданные банкеты не изменятся.</p>`,'Да, удалить','Нет'))return;mnEnsure();MBATCH=1;try{c.items.forEach(i=>mut('DELETE',`plan/menu/i/${i.id}`));mut('DELETE',`plan/menu/c/${id}`)}finally{MBATCH=0}saveL();setSt();flush();snd.warn();mnRender()},
mniadd(id){if(!isAdmin())return need();const el=document.querySelector(`[data-mia="${id}"]`),n=el?el.value.trim().replace(/\s+/g,' ').slice(0,80):'';if(!n){snd.warn();if(el)el.focus();return}mnEnsure();mut('PUT',`plan/menu/i/m${uid()}`,{n,c:id,o:Date.now()});MNO.add(id);snd.add();mnRender();const e2=document.querySelector(`[data-mia="${id}"]`);if(e2)try{e2.focus()}catch(e){}},
async mnidel(id){if(!isAdmin())return need();const i=mnu().byId[id];if(!i)return;if(!await ask('Удалить блюдо?',`<p style="margin:0"><b>${esc(i.n)}</b></p><p style="color:var(--mu);margin:6px 0 0">Из меню уйдёт. Созданные банкеты не изменятся. Чтобы просто спрятать — нажмите 👁.</p>`,'Да, удалить','Нет'))return;mnEnsure();mut('DELETE',`plan/menu/i/${id}`);snd.warn();mnRender()},
mnhid(id){if(!isAdmin())return need();const i=mnu().byId[id];if(!i)return;mnEnsure();mut(i.h?'DELETE':'PUT',`plan/menu/i/${id}/h`,i.h?undefined:1);snd.tap();mnRender()},
mnimp(){if(!isAdmin())return need();$('#mnfile').click()},
async mnreset(){if(!isAdmin())return need();if(!mnu().own){toast('Уже стандартное меню');return}if(!await ask('Вернуть стандартное меню?','<p style="margin:0">Ваши правки меню будут сброшены. Созданные банкеты не изменятся.</p>','Да, вернуть','Нет'))return;mut('DELETE','plan/menu');snd.warn();mnRender()}
});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.closest||!t.closest('#dmn'))return;const d=t.dataset;if(!isAdmin())return;
if(d.min!==undefined){const n=t.value.trim().replace(/\s+/g,' ').slice(0,80),i=mnu().byId[d.min];if(!i)return;if(!n){t.value=i.n;return}if(n===i.n)return;mnEnsure();mut('PUT',`plan/menu/i/${d.min}/n`,n);snd.tap();return}
if(d.mcn!==undefined){const n=t.value.trim().replace(/\s+/g,' ').slice(0,40),c=mnu().cats.find(x=>x.id===d.mcn);if(!c)return;if(!n){t.value=c.n;return}if(n===c.n)return;mnEnsure();mut('PUT',`plan/menu/c/${d.mcn}/n`,n);snd.tap();return}
if(d.mcs!==undefined){mnEnsure();mut('PUT',`plan/menu/c/${d.mcs}/s`,mnStId(t.value));snd.tap();const dt=t.closest('details');if(dt)dt.style.setProperty('--st',stCol(t.value));return}
if(d.mis!==undefined){mnEnsure();if(t.value)mut('PUT',`plan/menu/i/${d.mis}/s`,mnStId(t.value));else mut('DELETE',`plan/menu/i/${d.mis}/s`);snd.tap()}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||!t||!t.closest||!t.closest('#dmn')||!t.dataset)return;if(t.dataset.mia!==undefined){e.preventDefault();ACT.mniadd(t.dataset.mia)}else if(t.id==='mncn'){e.preventDefault();ACT.mncadd()}else if(t.tagName==='INPUT'){e.preventDefault();t.blur()}});
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('mnc')&&t.dataset.mc){if(t.open)MNO.add(t.dataset.mc);else MNO.delete(t.dataset.mc)}},true);
{const q=$('#mnq');if(q)q.addEventListener('input',()=>{MNQ=q.value;clearTimeout(bkQT);bkQT=setTimeout(mnRender,120)});
const f=$('#mnfile');if(f)f.addEventListener('change',async()=>{const file=f.files&&f.files[0];f.value='';if(!file||!isAdmin())return;if(file.size>2e6){snd.warn();toast('Файл слишком большой');return}let txt='';try{txt=await file.text()}catch(e){snd.warn();toast('Файл не читается');return}
const r=mnImp(txt);if(r.err){snd.warn();toast(r.err);return}const cur=mnu();if(!await ask('Заменить меню из файла?',`<p style="margin:0 0 6px">В файле: <b>${r.ni}</b> ${rupl(r.ni,['блюдо','блюда','блюд'])} в <b>${r.nc}</b> ${rupl(r.nc,['разделе','разделах','разделах'])}. Цены не переносятся.</p><p style="margin:0;color:var(--mu)">Сейчас в меню: ${cur.count}. Они будут заменены. Созданные банкеты не изменятся.</p>`,'Да, заменить','Нет'))return;mut('PUT','plan/menu',r.o);snd.ok();toast('✓ Меню загружено: '+r.ni);mnRender()})}

// ===== 9.9.29: часы смены — повар обязан подтвердить свои часы (иначе приложение не отпускает) =====
// Часы пишутся в личный кабинет повара (acct/<ключ>/in/<дата> {h,t}) — так же, как «Записать смену» в кабинете. h=0 — «не работал(а)».
// Ключ кабинета считается из имени и пароля при входе (на этом телефоне хранится только производный ключ, не пароль).
const HR={busy:0,at:0,miss:[],wk:[],cur:'',key:'',acct:null,fail:0,off:0,sh:{}};
const hrAk=()=>{const k=LS.get('vip3-ak',null);return k&&typeof k==='object'&&k.id&&k.key&&L.me&&k.id===L.me.id?k:null};
const hrEnd=d=>{const h=hoursFor(d),c=h.c.split(':').map(Number),o=h.o.split(':').map(Number);let t=new Date(d+'T'+h.c+':00').getTime();if(c[0]*60+c[1]<=o[0]*60+o[1])t+=864e5;return t};
const hrWorked=async(id,d)=>{if(isWork(((DATA.sched||{})[id]||{})[d]))return true;let r=HR.sh[d];if(!r){const own=(DATA.shifts||{})[d];if(own&&typeof own==='object'&&own[id]!==undefined&&own[id]!==null)return true;try{r=await jget('shifts/'+d)}catch(e){return false}r=r&&typeof r==='object'?r:{};if(d<dAdd(-1,calToday()))HR.sh[d]=r}return r[id]!==undefined&&r[id]!==null};
async function hrPut(key,id,val){if(!DB)return{ok:0,st:0};try{const tk=await tokSoft(),au=tk?'?auth='+encodeURIComponent(tk):'',r=await fetchFast(`${DB}/acct/${key}/in/${id}.json${au}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(val)},9000);if(!r.ok)return{ok:0,st:r.status};fetchFast(`${DB}/meta/cabinet.json${au}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(Date.now())},6000).catch(()=>{});return{ok:1,st:200}}catch(e){return{ok:0,st:0}}}
function hrOpen(mode){const d=$('#dhr');if(!d)return;const pw=mode==='pw';$('#dhru').hidden=!pw;$('#dhrf').hidden=pw;$('#dhrl').hidden=!(pw||HR.fail>0);
 if(pw){HR.cur='';$('#dhrd').textContent='Подтвердите вход';$('#dhrs').textContent='Вы были на смене ('+(HR.wk||[]).map(x=>day(x)).join(', ')+'). Введите свой пароль один раз — и приложение будет само спрашивать часы после каждой смены.'}
 else{const dt=HR.miss[0];HR.cur=dt;const ac=HR.acct||{},ins=Object.keys(ac.in||{}).filter(x=>x<dt).sort(),pv=ins.length?Number((ac.in[ins[ins.length-1]]||{}).h):0,def=Number(ac.dh)||(pv>0?pv:0)||10;
  $('#dhrd').textContent=fmtLong(dt);$('#dhrs').textContent='Сколько часов вы отработали в этот день?'+(HR.miss.length>1?' Осталось дней: '+HR.miss.length+'.':'');$('#dhrh').value=fmtH(def);
  $('#dhrq').innerHTML=[...new Set([8,10,12,14,16,Number(ac.dh)||0].filter(x=>x>0))].sort((x,y)=>x-y).map(v=>`<button type="button" class="chip" data-a="hrset" data-id="${v}">${fmtH(v)} ч</button>`).join('')}
 if(!d.open){try{d.showModal()}catch(e){d.setAttribute('open','')}}}
async function hrCheck(force){
 if(DEMO||!DB||!AU.rt||ROLE!=='cook'||!L.me||hrChief(L.me.id)||!navigator.onLine||HR.off||HR.busy||document.hidden)return;
 if(dialogOpen('#dhr'))return;
 if(!force&&Date.now()-HR.at<9e5)return;
 if(document.querySelector('dialog[open]')){HR.at=Date.now()-84e4;return}
 HR.busy=1;HR.at=Date.now();
 try{const id=L.me.id,t0=calToday(),days=[];for(let k=-6;k<=0;k++){const d=dAdd(k,t0);if(hrEnd(d)<=Date.now())days.push(d)}
  const w=[];for(const d of days)if(await hrWorked(id,d))w.push(d);
  if(!w.length)return;
  const ak=hrAk();HR.wk=w;
  if(!ak){hrOpen('pw');return}
  const d=await jget('acct/'+ak.key);
  if(!d||!d.n){HR.off=1;return}
  HR.key=ak.key;HR.acct=d;HR.miss=w.filter(x=>!((d.in||{})[x])&&!((d.ex||{})[x]));
  if(HR.miss.length)hrOpen('in')}
 catch(e){}finally{HR.busy=0}}
async function hrWrite(h){const dt=HR.cur;if(!dt||!HR.key)return;const v={h,t:Date.now()},r=await hrPut(HR.key,dt,v);
 if(!r.ok){HR.fail++;$('#dhrl').hidden=false;snd.warn();vib(80);toast(r.st===401||r.st===403?'Нет прав записи — шефу нужно опубликовать новые правила Firebase':'Не сохранено — нет связи');if(r.st===401||r.st===403)HR.off=1;return}
 HR.acct.in=HR.acct.in||{};HR.acct.in[dt]=v;HR.miss=HR.miss.filter(x=>x!==dt);snd.ok();
 if(HR.miss.length){toast(h>0?'✓ Записано · '+fmtH(h)+' ч':'✓ Записано: не работали');hrOpen('in')}else{try{$('#dhr').close()}catch(e){}toast('✓ Спасибо! Часы внесены'+(h>0?' · '+fmtH(h)+' ч':''))}}
Object.assign(ACT,{
hrstep(n){const v=Number(String($('#dhrh').value).replace(',','.'))||0;$('#dhrh').value=fmtH(Math.min(24,Math.max(0,Math.round((v+ +n)*100)/100)));snd.tap()},
hrset(n){$('#dhrh').value=fmtH(+n);snd.tap()},
async hrsave(){if(ACT.hrb)return;const raw=String($('#dhrh').value||'').trim().replace(',','.'),h=Number(raw);if(raw===''||!(h>0)||h>24){snd.warn();vib(60);toast('Часы: от 0,5 до 24');return}ACT.hrb=1;try{await hrWrite(Math.round(h*100)/100)}finally{ACT.hrb=0}},
async hrno(){if(ACT.hrb||!HR.cur)return;if(!await ask('Не работали в этот день?','<p style="margin:0">'+esc(fmtLong(HR.cur))+' — запишем «не работал(а)», часы не начислятся.</p>','Да, не работал(а)','Нет'))return;ACT.hrb=1;try{await hrWrite(0)}finally{ACT.hrb=0}},
async hrunlock(){if(ACT.hrb||!L.me)return;const p=($('#dhrp')||{}).value||'';if(!p){snd.warn();return}if(!(window.crypto&&crypto.subtle)){toast('Браузер не поддерживает защищённый вход');return}ACT.hrb=1;
 try{const key=await acctKey(L.me.id,p),d=await jget('acct/'+key);if(!d||!d.n){HR.fail++;snd.warn();vib(100);toast(HR.fail>=3?'Кабинет не открылся. Скажите шефу':'Неверный пароль, или кабинет ещё не настроен шефом');if(HR.fail>=3){HR.off=1;try{$('#dhr').close()}catch(e){}}return}
  LS.set('vip3-ak',{id:L.me.id,key});$('#dhrp').value='';HR.key=key;HR.acct=d;HR.miss=(HR.wk||[]).filter(x=>!((d.in||{})[x])&&!((d.ex||{})[x]));snd.ok();if(HR.miss.length)hrOpen('in');else{try{$('#dhr').close()}catch(e){}}}
 catch(e){snd.warn();toast('Нет связи')}finally{ACT.hrb=0}},
hrlater(){snd.tap();HR.at=Date.now()-6e5;try{$('#dhr').close()}catch(e){}}});
{const dh=$('#dhr');if(dh)dh.addEventListener('cancel',e=>e.preventDefault())}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>{hrCheck().catch(()=>{})},1500)});
setInterval(()=>{hrCheck().catch(()=>{})},120000);setTimeout(()=>{hrCheck(1).catch(()=>{})},6000);
window.__vipBoot=1;
})();


if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){const had=!!navigator.serviceWorker.controller;addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||window.__rl)return;window.__rl=1;const idle=()=>document.hidden||(!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''));if(idle()){location.reload();return}const t=setInterval(()=>{if(idle()){clearInterval(t);location.reload()}},1500)})}


