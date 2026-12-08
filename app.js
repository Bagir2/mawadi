{
const KEY='mawadi-v2';
const COLORS=['#ff6b5e','#ffb340','#ffd84d','#5ee07a','#4fd1e8','#5aa9ff','#c58cff','#ff7aa8'];
const SEED=[['Simulation Techniques',5],['Heat Transfer',0],['Mass Transfer',4],['Multiphase Flow',6],['Entrepreneurship',3]];
const TYPES={exam:'اختبار',due:'تسليم',study:'مذاكرة'};
const DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* every value read from storage or a backup is cleaned before use */
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const okId=v=>typeof v==='string'&&/^[a-z0-9]{1,24}$/i.test(v)?v:uid();
const okDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';
const okTime=v=>typeof v==='string'&&/^\d{2}:\d{2}$/.test(v)?v:'';
const okColor=v=>COLORS.includes(v)?v:COLORS[0];
function clean(d){
  if(!d||!Array.isArray(d.courses))return null;
  return{courses:d.courses.slice(0,50).filter(c=>c&&typeof c==='object').map(c=>({id:okId(c.id),name:str(c.name,80)||'مادة',color:okColor(c.color),
    items:(Array.isArray(c.items)?c.items:[]).slice(0,500).filter(i=>i&&typeof i==='object').map(i=>({id:okId(i.id),type:TYPES[i.type]?i.type:'study',title:str(i.title,140)||'—',date:okDate(i.date),time:okTime(i.time),weight:str(i.weight,8).replace(/[^0-9.]/g,''),note:str(i.note,200),done:i.done===true}))}))};
}
let data=null;
try{const s=localStorage.getItem(KEY);if(s)data=clean(JSON.parse(s))}catch(e){}
if(!data)data={courses:SEED.map(([n,c],k)=>({id:'c'+k,name:n,color:COLORS[c],items:[]}))};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){toast('ما قدرت أحفظ!')}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const diff=s=>Math.round((pd(s)-today())/864e5);
const fmt=s=>{const d=pd(s);return `${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`};
const t12=t=>{if(!t)return'';let[h,m]=t.split(':').map(Number);const p=h<12?'ص':'م';h=h%12||12;return m?`${h}:${String(m).padStart(2,'0')} ${p}`:`${h} ${p}`};
const cd=s=>{const n=diff(s);if(n<0)return{t:n===-1?'أمس':`قبل ${-n} يوم`,k:'past'};if(n===0)return{t:'اليوم',k:'hot'};if(n===1)return{t:'بكرة',k:'hot'};if(n===2)return{t:'بعد يومين',k:'hot'};return{t:n<=10?`${n} أيام`:`${n} يوم`,k:n<=7?'hot':''}};
const key=i=>(i.date||'9999')+(i.time||'99');
const all=()=>data.courses.flatMap(c=>c.items.map(i=>({c,i})));
const findC=id=>data.courses.find(c=>c.id===id);

let state={tab:'up',course:null};
const app=document.getElementById('app');
const tick='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

function rowHTML({c,i},showCourse){
  const p=i.date?cd(i.date):null;
  const meta=[showCourse?`<span class="dot"></span>${esc(c.name)}`:'',i.type!=='study'?`<span class="badge">${TYPES[i.type]}</span>`:'',i.date?fmt(i.date):'',i.time?t12(i.time):'',i.weight?esc(i.weight)+'%':'',i.note?esc(i.note):''].filter(Boolean).join(' · ');
  return `<div class="row${i.done?' done':''}" style="--c:${c.color}"><button class="chk${i.done?' on':''}${i.type==='exam'?' exam':''}" data-tg="${c.id}|${i.id}" aria-label="تم">${tick}</button><button class="rb" data-ei="${c.id}|${i.id}"><span class="t">${esc(i.title)}</span>${meta?`<span class="m">${meta}</span>`:''}</button>${p&&!i.done?`<span class="pill ${p.k}">${p.t}</span>`:''}</div>`;
}
function heroHTML(x,label){
  if(!x)return `<div class="hero none">ما في اختبار قادم. اضغط + وأضف أول اختبار.</div>`;
  const n=diff(x.i.date);const num=n===0?'اليوم':n===1?'بكرة':n;const unit=n>1?(n<=10?'أيام':'يوم'):'';
  return `<button class="hero" style="background:linear-gradient(135deg,${x.c.color},color-mix(in srgb,${x.c.color} 60%,#000));color:#000;text-align:start;width:100%" data-ei="${x.c.id}|${x.i.id}"><div><div class="lab">${label} · ${esc(x.c.name)}</div><div class="ttl">${esc(x.i.title)}</div></div><div class="hrow"><div><span class="num" style="${typeof num==='string'?'font-size:44px':''}">${num}</span> <span class="unit">${unit}</span></div><div class="when">${fmt(x.i.date)}${x.i.time?'<br>'+t12(x.i.time):''}${x.i.weight?'<br>'+esc(x.i.weight)+'%':''}</div></div></button>`;
}
function topHTML(title,btn){const d=today();return `<div class="top"><div><h1>${title}</h1><div class="date">${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}</div></div>${btn||''}</div>`}

function vUp(){
  const L=all().filter(x=>!x.i.done);
  const dated=L.filter(x=>x.i.date&&diff(x.i.date)>=0).sort((a,b)=>key(a.i).localeCompare(key(b.i)));
  const late=L.filter(x=>x.i.date&&diff(x.i.date)<0).sort((a,b)=>key(a.i).localeCompare(key(b.i)));
  const nextExam=dated.find(x=>x.i.type==='exam')||dated[0];
  const groups=[['هالأسبوع',x=>diff(x.i.date)<=7],['الأسبوعين الجاية',x=>diff(x.i.date)>7&&diff(x.i.date)<=21],['بعدين',x=>diff(x.i.date)>21]];
  const todayAll=all().filter(x=>x.i.date&&diff(x.i.date)===0).sort((a,b)=>(a.i.done-b.i.done)||key(a.i).localeCompare(key(b.i)));
  const tdn=todayAll.filter(x=>x.i.done).length;
  let h=topHTML('القادم',`<button class="round" data-act="backup" aria-label="نسخة احتياطية"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg></button>`);
  h+=`<div class="sec" style="margin-top:4px">اليوم${todayAll.length?` · ${tdn}/${todayAll.length}`:''}</div>`+(todayAll.length?`<div class="list">${todayAll.map(x=>rowHTML(x,1)).join('')}</div>`:'<div class="empty" style="padding:16px">ما في شي محدد لليوم. اضغط + واختر «اليوم».</div>');
  h+='<div style="height:18px"></div>';
  h+=heroHTML(nextExam,nextExam&&nextExam.i.type==='exam'?'الاختبار الجاي':'الجاي');
  if(late.length)h+=`<div class="sec" style="color:var(--red)">فاتت ولم تنجز</div><div class="list">${late.map(x=>rowHTML(x,1)).join('')}</div>`;
  for(const[t,f]of groups){const g=dated.filter(f).filter(x=>x!==nextExam&&diff(x.i.date)!==0);if(g.length)h+=`<div class="sec">${t}</div><div class="list">${g.map(x=>rowHTML(x,1)).join('')}</div>`}
  const study=L.filter(x=>!x.i.date);
  if(study.length)h+=`<div class="sec">للمذاكرة (بدون تاريخ)</div><div class="list">${study.map(x=>rowHTML(x,1)).join('')}</div>`;
  if(!L.length)h+=`<div class="sec"></div><div class="empty">كل شي خالص 👌<br>أضف اختبار أو مهمة من زر +</div>`;
  return h;
}
function vCourses(){
  let h=topHTML('المواد');
  h+=`<div class="grid">${data.courses.map(c=>{
    const n=c.items.length,d=c.items.filter(i=>i.done).length,p=n?Math.round(d/n*100):0;
    const nx=c.items.filter(i=>!i.done&&i.date&&diff(i.date)>=0).sort((a,b)=>key(a).localeCompare(key(b)))[0];
    const q=nx?cd(nx.date):null;
    return `<button class="tile" style="--c:${c.color}" data-open="${c.id}"><span class="bar"></span><span class="nm">${esc(c.name)}</span><span class="nx">${nx?`<b class="${q.k}">${q.t}</b>${esc(nx.title)}`:'ما في شي قادم'}</span><span class="ring"><span class="track"><i style="width:${p}%"></i></span>${d}/${n}</span></button>`}).join('')}<button class="tile add" data-act="newcourse">+ مادة</button></div>`;
  return h;
}
function vCourse(c){
  const items=[...c.items];
  const n=items.length,d=items.filter(i=>i.done).length;
  const dated=items.filter(i=>i.type!=='study').sort((a,b)=>(a.done-b.done)||key(a).localeCompare(key(b)));
  const study=items.filter(i=>i.type==='study').sort((a,b)=>(a.done-b.done)||key(a).localeCompare(key(b)));
  const nx=items.filter(i=>!i.done&&i.date&&diff(i.date)>=0).sort((a,b)=>key(a).localeCompare(key(b)))[0];
  let h=`<div style="height:calc(var(--sat) + 8px)"></div><div class="chead" style="background:${c.color}"><div class="nav"><button class="round" data-act="back" aria-label="رجوع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button><button class="round" data-ec="${c.id}" aria-label="تعديل المادة"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></div><h2>${esc(c.name)}</h2><div class="st"><div><b>${nx?cd(nx.date).t:'—'}</b>الجاي</div><div><b>${d}/${n}</b>منجز</div><div><b>${items.filter(i=>i.type==='exam').length}</b>اختبارات</div></div></div>`;
  h+=`<div class="sec">الاختبارات والتسليمات</div>${dated.length?`<div class="list">${dated.map(i=>rowHTML({c,i},0)).join('')}</div>`:'<div class="empty">ما في اختبارات مضافة</div>'}`;
  h+=`<div class="sec">للمذاكرة</div>${study.length?`<div class="list">${study.map(i=>rowHTML({c,i},0)).join('')}</div>`:'<div class="empty">أضف المواضيع أو الشباتر اللي تذاكرها</div>'}`;
  return h;
}
function render(){
  const c=state.course&&findC(state.course);
  if(state.course&&!c)state.course=null;
  app.innerHTML=`<div class="view">${c?vCourse(c):state.tab==='up'?vUp():vCourses()}</div>`;
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',!c&&t.dataset.tab===state.tab));
}

/* sheet */
const sheet=document.getElementById('sheet'),scrim=document.getElementById('scrim');
function openSheet(html){sheet.innerHTML='<div class="grab"></div>'+html;scrim.classList.add('on');sheet.classList.add('on')}
function closeSheet(){scrim.classList.remove('on');sheet.classList.remove('on')}
scrim.onclick=closeSheet;
let ty=null;sheet.addEventListener('touchstart',e=>{ty=sheet.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
sheet.addEventListener('touchend',e=>{if(ty!==null&&e.changedTouches[0].clientY-ty>90)closeSheet();ty=null},{passive:true});
let tt;function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1800)}

function itemSheet(cid,item){
  let sel={cid:cid||state.course||data.courses[0]?.id,type:item?.type||'exam'};
  if(!data.courses.length){courseSheet();return}
  const draw=()=>{
    openSheet(`<div class="shd"><button class="lnk" data-s="x">إلغاء</button><h3>${item?'تعديل':'إضافة'}</h3><button class="lnk go" data-s="ok">حفظ</button></div>
    <div class="chips">${data.courses.map(c=>`<button class="chip${c.id===sel.cid?' on':''}" style="--c:${c.color}" data-cid="${c.id}"><span class="dot" style="--c:${c.color}"></span>${esc(c.name)}</button>`).join('')}</div>
    <div class="seg">${Object.entries(TYPES).map(([k,v])=>`<button data-ty="${k}" class="${k===sel.type?'on':''}">${v}</button>`).join('')}</div>
    <div class="fld"><input id="f-t" maxlength="140" placeholder="${sel.type==='study'?'مثلاً Chapter 3 + فلاش كارد':'مثلاً AspenTech Exam'}" value="${esc(item?.title||'')}" autocomplete="off" enterkeyhint="done"></div>
    <div class="chips" id="dq">${DQ.map(([k,l])=>`<button class="chip k${dqKey(item?.date||'')===k?' on':''}" data-dq="${k}">${l}</button>`).join('')}</div>
    <div class="fld"><label class="ln"><span>${sel.type==='study'?'يوم المذاكرة':'التاريخ'}</span><input id="f-d" type="date" value="${esc(item?.date||'')}"></label><label class="ln"><span>الوقت</span><input id="f-h" type="time" value="${esc(item?.time||'')}"></label>${sel.type!=='study'?`<label class="ln"><span>الوزن %</span><input id="f-w" maxlength="8" inputmode="decimal" placeholder="—" value="${esc(item?.weight||'')}"></label>`:''}</div>
    <div class="fld"><input id="f-n" maxlength="200" placeholder="ملاحظة (المكان، المواضيع…)" value="${esc(item?.note||'')}" autocomplete="off"></div>
    ${item&&item.id&&!item.done?'<button class="btn" data-s="tmr">أجّلها يوم</button>':''}
    ${item?'<button class="del" data-s="del">حذف</button>':''}`);
    document.getElementById('f-d').onchange=e=>markDQ(e.target.value);
  };
  draw();
  sheet.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.cid){const v=collect();sel.cid=b.dataset.cid;draw();restore(v)}
    else if(b.dataset.ty){const v=collect();sel.type=b.dataset.ty;draw();restore(v)}
    else if(b.dataset.dq){const d=b.dataset.dq==='none'?'':dqDate(+b.dataset.dq);document.getElementById('f-d').value=d;markDQ(d)}
    else if(b.dataset.s==='tmr'){item.date=dqDate(diff(item.date||iso(today()))>=1?diff(item.date)+1:1);save();render();closeSheet();toast('انتقلت لـ '+fmt(item.date))}
    else if(b.dataset.s==='x')closeSheet();
    else if(b.dataset.s==='del'){const c=data.courses.find(c=>c.items.includes(item));if(c)c.items=c.items.filter(x=>x!==item);save();render();closeSheet();toast('انحذف')}
    else if(b.dataset.s==='ok'){
      const v=collect();if(!v.t.trim()){document.getElementById('f-t').focus();return}
      const rec={type:sel.type,title:v.t.trim().slice(0,140),date:v.d,time:v.h,weight:sel.type==='study'?'':(v.w||'').replace(/[^0-9.]/g,'').slice(0,8),note:v.n.trim().slice(0,200)};
      const target=findC(sel.cid);
      if(item&&item.id){const from=data.courses.find(c=>c.items.includes(item));Object.assign(item,rec);if(from&&from!==target){from.items=from.items.filter(x=>x!==item);target.items.push(item)}}
      else target.items.push({id:uid(),done:false,...rec});
      save();render();closeSheet();toast(item&&item.id?'تم التعديل':'انضاف')}
  };
}
const DQ=[['0','اليوم'],['1','بكرة'],['2','بعد بكرة'],['none','بدون تاريخ']];
const dqDate=n=>{const d=today();d.setDate(d.getDate()+n);return iso(d)};
const dqKey=v=>{if(!v)return 'none';const n=diff(v);return n>=0&&n<=2?String(n):''};
const markDQ=v=>{const k=dqKey(v);document.querySelectorAll('#dq .chip').forEach(c=>c.classList.toggle('on',c.dataset.dq===k))};
const collect=()=>{const g=k=>document.getElementById('f-'+k)?.value??'';return{t:g('t'),d:g('d'),h:g('h'),w:g('w'),n:g('n')}};
const restore=v=>{for(const k in v){const el=document.getElementById('f-'+k);if(el)el.value=v[k]}markDQ(v.d)};

function courseSheet(c){
  let color=c?.color||COLORS[data.courses.length%COLORS.length],armed=false;
  openSheet(`<div class="shd"><button class="lnk" data-s="x">إلغاء</button><h3>${c?'تعديل المادة':'مادة جديدة'}</h3><button class="lnk go" data-s="ok">حفظ</button></div>
  <div class="fld"><input id="c-n" maxlength="80" placeholder="اسم المادة" value="${esc(c?.name||'')}" autocomplete="off"></div>
  <div class="colors">${COLORS.map(x=>`<button class="sw${x===color?' on':''}" style="--c:${x}" data-col="${x}" aria-label="لون"></button>`).join('')}</div>
  ${c?`<button class="btn" data-s="up">نقل المادة لفوق</button><button class="del" data-s="del">حذف المادة</button><p class="hint" id="c-h"></p>`:''}`);
  sheet.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.col){color=b.dataset.col;sheet.querySelectorAll('.sw').forEach(s=>s.classList.toggle('on',s===b))}
    else if(b.dataset.s==='x')closeSheet();
    else if(b.dataset.s==='up'){const i=data.courses.indexOf(c);if(i>0){data.courses.splice(i,1);data.courses.splice(i-1,0,c);save();render();toast('تم النقل')}}
    else if(b.dataset.s==='del'){if(!armed){armed=true;b.textContent='اضغط مرة ثانية للتأكيد';document.getElementById('c-h').textContent=`بينحذف كل اللي تحت المادة (${c.items.length}).`;return}data.courses=data.courses.filter(x=>x!==c);state.course=null;save();render();closeSheet();toast('انحذفت المادة')}
    else if(b.dataset.s==='ok'){const n=document.getElementById('c-n').value.trim();if(!n){document.getElementById('c-n').focus();return}if(c){c.name=n;c.color=color}else data.courses.push({id:uid(),name:n.slice(0,80),color,items:[]});save();render();closeSheet()}
  };
}
function backupSheet(){
  const txt=JSON.stringify(data);
  openSheet(`<div class="shd"><span></span><h3>نسخة احتياطية</h3><button class="lnk go" data-s="x">تم</button></div>
  <p class="hint" style="margin:0 4px 12px">بياناتك محفوظة في التلفون بس. خذ نسخة كل كم يوم واحفظها في الملفات أو الملاحظات.</p>
  <button class="btn pri" data-s="file">حفظ النسخة كملف</button><button class="btn" data-s="copy">نسخ النص</button>
  <div class="sec">استرجاع</div>
  <label class="btn" style="display:grid;place-items:center">اختيار ملف نسخة<input type="file" accept=".json,application/json,text/plain" id="b-f" hidden></label>
  <div class="fld" style="margin-top:8px"><textarea id="b-t" placeholder="أو الصق النص هنا"></textarea></div>
  <button class="btn" data-s="paste">استرجاع من النص</button>`);
  const load=s=>{try{const d=clean(JSON.parse(s));if(!d)throw 0;data=d;save();state.course=null;render();closeSheet();toast('تم الاسترجاع')}catch(e){toast('هذي مب نسخة صحيحة')}};
  document.getElementById('b-f').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(load)};
  sheet.onclick=async e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.s==='x')closeSheet();
    else if(b.dataset.s==='file'){const f=new File([txt],`mawadi-${iso(today())}.json`,{type:'application/json'});
      try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(err){if(err.name==='AbortError')return}
      const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()}
    else if(b.dataset.s==='copy'){try{await navigator.clipboard.writeText(txt);toast('انسخ')}catch(err){toast('ما قدرت أنسخ')}}
    else if(b.dataset.s==='paste')load(document.getElementById('b-t').value);
  };
}

/* events */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tg],[data-ei],[data-open],[data-act],[data-ec],[data-tab]');if(!b||sheet.contains(b))return;
  const d=b.dataset;
  if(d.tg){const[c,i]=d.tg.split('|');const it=findC(c)?.items.find(x=>x.id===i);if(it){it.done=!it.done;save();render()}}
  else if(d.ei){const[c,i]=d.ei.split('|');const it=findC(c)?.items.find(x=>x.id===i);if(it)itemSheet(c,it)}
  else if(d.open){state.course=d.open;render();scrollTo(0,0)}
  else if(d.ec){courseSheet(findC(d.ec))}
  else if(d.tab){state.tab=d.tab;state.course=null;render();scrollTo(0,0)}
  else if(d.act==='back'){state.course=null;render()}
  else if(d.act==='newcourse')courseSheet();
  else if(d.act==='backup')backupSheet();
});
document.getElementById('fab').onclick=()=>itemSheet(state.course);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
