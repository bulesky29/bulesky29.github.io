/* Reader state and reusable controls. All private work stays in this browser. */
window.Desk=(()=>{
  'use strict';
  const $=(q,el=document)=>el.querySelector(q), all=(q,el=document)=>Array.from(el.querySelectorAll(q));
  const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const pad=n=>String(n).padStart(2,'0');
  const glyphs={
    play:'M7 4v16l13-8Z',pause:'M7 4h3v16H7zM15 4h3v16h-3z',stop:'M5 5h14v14H5z',
    back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',down:'m5 9 7 7 7-7',
    left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',external:'M5 19 19 5M6 5h13v13',
    music:'M8 17V6l12-3v12M8 10l12-3M8 17a3.5 2.5 0 1 1-7 1 3.5 2.5 0 1 1 7-1M20 15a3.5 2.5 0 1 1-7 1 3.5 2.5 0 1 1 7-1',
    wave:'M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4',
    books:'M3 4v16M7 4v16m4-16v16M15 5l5 14M2 20h20',
    book:'M12 6c-3-2-6-2-10-2v14q6-1 10 2 4-3 10-2V4q-6 0-10 2v14',
    notes:'M5 4h8M4 4v16h16v-9M9 15l1-4L19 2l3 3-9 9-4 1',
    cue:'M5 22V3m0 1q4-3 8-1t7 0v10q-3 2-7 0t-8 1',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
    tune:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h3m4 0h11M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    x:'m5 5 14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',check:'m4 12 5 5L20 6',
    keys:'M2 4h20v16H2zM6 4v9h2V4m7 0v9h2V4M7 13v7m5-16v16m4-7v7',
    mark:'M6 3h12v18l-6-4-6 4z',grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
    list:'M4 6h1m5 0h10M4 12h1m5 0h10M4 18h1m5 0h10',repeat:'m15 2 4 4-4 4M4 12v-2a4 4 0 0 1 4-4h11M9 22l-4-4 4-4m11-2v2a4 4 0 0 1-4 4H5',
    undo:'M4 5v7h7M5 11q12-14 16 4v3',redo:'M20 5v7h-7m6-1Q7-3 3 15v3',
    save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-7h9v7',
    export:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',import:'M12 16V3M7 8l5-5 5 5M4 15v6h16v-6',
    copy:'M8 8h13v13H8zM4 16H3V3h13v1',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
    restart:'M5 4v16M19 4 7 12l12 8z',ear:'M3 16v-5a9 9 0 0 1 18 0v5M3 13h4v7H4l-1-2zm18 0h-4v7h3l1-2z',
    voice:'M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14',
    shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c6 0 7-12 13-12h3m-3-3 3 3-3 3',
    info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6m0-10v.2'
  };
  const icon=(key,size=17)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" class="ic" fill="${['play','pause','stop'].includes(key)?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${glyphs[key]}"/></svg>`;
  const btn=(cmd,label,cls='',title='')=>`<button type="button" data-do="${esc(cmd)}" class="${cls}"${title?` title="${esc(title)}" aria-label="${esc(title)}"`:''}>${label}</button>`;
  const ib=(cmd,key,title,cls='')=>btn(cmd,icon(key),`square ${cls}`,title);
  const link=(href,label,cls='',title='')=>`<a href="${esc(href)}" class="${cls}"${title?` title="${esc(title)}" aria-label="${esc(title)}"`:''}>${label}</a>`;
  const options=(vals,sel)=>Object.entries(vals).map(([k,label])=>`<option value="${esc(k)}"${String(sel)===String(k)?' selected':''}>${esc(label)}</option>`).join('');
  const select=(id,values,sel,label)=>`<select id="${id}" aria-label="${esc(label)}" title="${esc(label)}">${options(values,sel)}</select>`;
  const list=BOOK.lessons, lesson=n=>list.find(l=>l.n===+n), isListen=BOOK.key==='c';
  const unit=l=>BOOK.units.findLast(u=>u.start<=l.n);
  const unitName=l=>l.n===0?'导读':l.n>BOOK.count?'附录':unit(l).name;
  const number=l=>l.n===0?'导读':l.n>BOOK.count?'附录':`第 ${pad(l.n)} ${isListen?'章':'课'}`;
  const labName=isListen?'聆听室':'创作台',srcName=isListen?'导读索引':'页码索引';
  const ref=p=>`PDF ${p}${!isListen&&p>BOOK.offset+1&&p<=(BOOK.key==='h'?222:168)?' · 书页 '+(p-BOOK.offset):''}`;
  const cards=[],byId=new Map();
  let l;
  for(const row of COURSE.trim().split('\n')){
    if(!row.trim())continue;
    const cells=row.split('|');
    if(row.startsWith('#')){
      l=lesson(cells[0].slice(1));
      l.hook=cells[1];l.task=cells[2];l.cards=[];
    }else{
      const [page,title,body,question,...answers]=cells;
      const i=l.cards.length+1;
      const c={id:l.n+'-'+i,n:l.n,i,page:+page,title,body,question,answers};
      l.cards.push(c);cards.push(c);byId.set(c.id,c);
    }
  }
  const dataKey='workshop.'+BOOK.key+'.v1';
  function normalize(raw={}) {
    const o={};
    for(const k of ['seen','passed','wrong','stars']){
      o[k]=Array.isArray(raw[k])?[...new Set(raw[k].filter(v=>byId.has(v)))]:[];
    }
    o.done=Array.isArray(raw.done)?list.map(l=>l.n).filter(n=>raw.done.includes(n)):[];
    o.last=byId.has(raw.last)?raw.last:'';
    o.page=Number.isInteger(raw.page)?Music.clamp(raw.page,1,BOOK.total):1;
    o.scale=[90,100,110,120,130].includes(raw.scale)?raw.scale:100;
    o.theme=['system','light','dark'].includes(raw.theme)?raw.theme:'light';
    o.hidden=raw.hidden===true;
    o.notes={};o.work={};o.edits={};o.drafts=[];o.cues={};
    for (const c of cards)if(typeof raw.notes?.[c.id]==='string')o.notes[c.id]=raw.notes[c.id].slice(0,8000);
    for(const l of list){
      if(typeof raw.work?.[l.n]==='string')o.work[l.n]=raw.work[l.n].slice(0,16000);
      for (const side of ['A','B']) {
        const k=l.n+side;
        if(raw.edits?.[k])o.edits[k]=Music.validate(raw.edits[k]);
      }
    }
    if(Array.isArray(raw.drafts))for(const d of raw.drafts){
      if(!lesson(d.n)||typeof d.title!=='string'||!Number.isSafeInteger(d.date))throw Error('找不到对应的练习');
      o.drafts.push({n:+d.n,title:d.title.slice(0,48),date:d.date,score:Music.validate(d.score)});
    }
    for(const [k,points] of Object.entries(raw.cues||{})){
      if(!/^(demo|local)\d+[-AB]\w*$/.test(k) || !Array.isArray(points))continue;
      o.cues[k]=points.filter(p=>p&&Number.isFinite(p.t)&&p.t>=0&&typeof p.label==='string').map(p=>({t:p.t,label:p.label.slice(0,140)}));
    }
    return o;
  }
  let toastTimer;
  function toast(msg,duration=2600){
    const el=$('#toast')||document.createElement('div');
    el.id='toast';el.setAttribute('role','status');
    const parent=$('#dialog').open?$('#dialog'):document.body;
    if(el.parentNode!==parent)parent.append(el);
    el.textContent=msg;el.hidden=false;
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{el.hidden=true;},duration);
  }
  let stored;
  try{stored=normalize(JSON.parse(localStorage.getItem(dataKey)||'{}'));}catch{stored=normalize();toast('本地记录未能读取。当前会话仍可学习和导出。',5000);}
  const state=stored;
  function save(){
    try{localStorage.setItem(dataKey,JSON.stringify(state));return true;}
    catch{toast('当前浏览器无法继续保存。请在阅读设置中导出进度备份。',6000);return false;}
  }
  function toggle(arr,x,val=!arr.includes(x)){
    const i=arr.indexOf(x);
    if(i<0&&val)arr.push(x);
    if(i>=0&&!val)arr.splice(i,1);
    return val;
  }
  function shuffle(arr){
    const out=arr.slice();
    for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
    return out;
  }
  const progress=l=>l.cards.filter(c=>state.passed.includes(c.id)).length;
  const resume=()=>byId.get(state.last)||lesson(1).cards[0];
  const nextCard=l=>l.cards.find(c=>!state.passed.includes(c.id))||l.cards[0];
  const url=c=>`#lesson/${c.n}/${c.i}`;
  const example=n=>Examples[BOOK.key][n];
  function download(name,value,type='application/json'){
    const blob=new Blob([type==='application/json'?JSON.stringify(value,null,2):value],{type});
    const u=URL.createObjectURL(blob),a=document.createElement('a');
    a.download=name;a.href=u;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
  }
  function choose(accept,fn){
    const f=document.createElement('input');f.type='file';f.accept=accept;
    f.onchange=async()=>{try{if(f.files[0])await fn(f.files[0]);}catch(e){toast(e.message||'文件无法读取',4500);}};
    f.click();
  }
  async function readJSON(file){
    if(file.size>30000000)throw Error('文件超出 30 MB，请选择导出的 JSON 备份');
    try{return JSON.parse(await file.text());}catch{throw Error('文件无法解析，请检查是否为 JSON 格式');}
  }
  const dlg=$('#dialog');
  function modal(title,html,cls=''){
    const pop=$('#toast',dlg);if(pop){pop.hidden=true;document.body.append(pop);}
    dlg.className=cls;
    dlg.innerHTML=`<div class="dialogHead between"><h2 id="modal-title">${esc(title)}</h2>${ib('close','x','关闭','plain')}</div><div class="dialogBody">${html}</div>`;
    if(!dlg.open)dlg.showModal();
    dlg.scrollTop=0;
  }
  function close(){dlg.close();}
  dlg.addEventListener('close',()=>{const el=$('#toast',dlg);if(el)document.body.append(el);});
  dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();}});
  const root=document.documentElement;
  function appearance(){
    root.dataset.theme=state.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):state.theme;root.dataset.book=BOOK.key;
    root.style.setProperty('--reading-size',state.scale/100+'rem');
  }
  appearance();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',appearance);
  return {$,all,esc,pad,icon,btn,ib,link,options,select,list,lesson,unit,unitName,number,labName,isListen,srcName,ref,
    cards,byId,dataKey,state,normalize,save,toggle,shuffle,progress,resume,nextCard,url,example,download,choose,readJSON,
    modal,close,dlg,toast,appearance};
})();
