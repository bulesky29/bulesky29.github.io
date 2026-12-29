(() => {
'use strict';
const $ = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>Array.from(root.querySelectorAll(q));
const root=document.documentElement, book=root.dataset.book;
const info={
  boasting:{name:'男人的吹术',author:'憨氏 编著',subject:'批判性阅读 · 1993 年版',source:'阅读提要',
    lead:'夸张什么时候是幽默，什么时候让人误判？先读作者的主张，记下自己的立场，再对照另一种解读。'},
  thinking:{name:'思考，快与慢',author:'丹尼尔 · 卡尼曼',subject:'认知心理学',source:'阅读提要',
    lead:'直觉给出的第一个答案，值得相信吗？从一张脸、一道算术题开始，观察两种思维怎样影响判断。'},
  evolution:{name:'进化心理学',author:'戴维 · 巴斯',subject:'心理的新科学 · 第 4 版',source:'阅读提要',
    lead:'从生存、择偶到合作，追踪一个假设如何变成可检验的预测。再看看，还有哪些解释同样说得通？'},
  defense:{name:'社会工程',author:'克里斯托弗 · 哈德纳吉',subject:'安全体系中的人性漏洞 · 防护篇',source:'防护笔记',
    lead:'收到紧急请求时，下一步该找谁核实？从日常情境出发，练习保护信息、拒绝不当请求和及时求助。'}
}[book];
const main=$('#main'),popup=$('#popup'),key='library.'+book+'.v1';
const critical=book==='boasting',scan=critical||book==='evolution', defense=book==='defense';
const chapters=window.EDITION.chapters, labs=window.LABS, sources=window.EDITION.sources;
const extras=window.EXTRAS||[];
const cards=chapters.flatMap(ch=>ch.cards);
const cardMap=new Map(cards.map(card=>[card.id,card]));
const chapterCards=chapters.map((c,i)=>cards.filter(x=>x.ci===i));
const first=cards[0].id;
const added=cards.filter(c=>c.kind);
const diagrams=cards.filter(c=>c.kind==='f');
const lists={new:added,figures:diagrams};
let mode='';
const pathTo=(c,m=mode)=>'read/'+c.id+(m?'/'+m:'');
const activeList=()=>lists[mode]||cards;
const activeGroup=i=>mode?activeList().filter(x=>x.ci===i):chapterCards[i];
const parts=[...new Set(chapters.map(ch=>ch.part))];
const glyphs={
 shelf:'M4 4v16M9 4v16m5-15 6 14',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 lab:'M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
 review:'M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v5l3 2',
 search:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 settings:'M3 7h7m4 0h7M3 17h12m4 0h2M10 5h4v4h-4zM15 15h4v4h-4z',
 right:'M5 12h14m-6-6 6 6-6 6',left:'M19 12H5m6-6-6 6 6 6',
 next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',
 close:'M5 5l14 14M5 19 19 5',check:'m4 13 5 5L20 6',
 mark:'M6 3h12v18l-6-4-6 4z',note:'M4 4h10M4 4v16h16V10M9 15l1-4L18 3l3 3-8 8z',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q3 4 0 8m3-11q5 7 0 14',
 stop:'M5 5h14v14H5z',list:'M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12',
 more:'M4 12h16M12 4v16',less:'M4 12h16',sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 arrow:'M5 19 19 5H7m12 0v12',down:'M4 17v4h16v-4M12 3v13m-5-5 5 5 5-5',
 play:'M6 4v16l14-8Z',home:'M3 11l9-8 9 8v10H3zM9 21v-7h6v7'
};
function icon(name,n=18){
 return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" class="symbol"><path d="${glyphs[name]}"/></svg>`;
}
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const num=(x,min,max,fallback=min)=>Number.isInteger(+x)&&+x>=min&&+x<=max?+x:fallback;
const unique=a=>[...new Set(a)];
const act=(cmd,label,cls='',title='')=>`<button type="button" class="${cls}" data-action="${cmd}" ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''}>${label}</button>`;
const tool=(cmd,image,label,cls='')=>act(cmd,icon(image,20),'square '+cls,label);
const link=(route,label,cls='')=>`<a class="btn ${cls}" href="#${route}">${label}</a>`;
const bar=(n,t)=>`<progress value="${n}" max="${t}" aria-label="完成 ${n} / ${t}"></progress>`;
const chapterTitle=i=>`第 ${i+1} 章　${esc(chapters[i].title)}`;
const shuf=arr=>{
 let res=arr.slice();
 for(let i=res.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[res[i],res[j]]=[res[j],res[i]]}
 return res;
};
function normalized(d={}){
 const ids=a=>unique(Array.isArray(a)?a.filter(id=>cardMap.has(id)):[]);
 const notes=Object.fromEntries(Object.entries(d.notes||{}).filter(([id,text])=>cardMap.has(id)&&typeof text==='string').map(([id,text])=>[id,text.slice(0,5000)]));
 const passed=ids(d.passed);
 const views=Object.fromEntries(Object.entries(d.views||{}).filter(([id,n])=>cardMap.has(id)&&[1,2,3].includes(n)));
 return {views,mode:Object.hasOwn(lists,d.mode)&&lists[d.mode].some(x=>x.id===d.last)?d.mode:'',last:cardMap.has(d.last)?d.last:'',passed,wrong:ids(d.wrong).filter(id=>!passed.includes(id)),saved:ids(d.saved),
  notes,night:!!d.night,scale:num(d.scale,0,2,1),speed:num(d.speed,7,16,10),source:typeof d.source==='string'&&/^source\/\d+(\/\d+)?$/.test(d.source)?d.source:'',
  list:!!d.list,hide:!!d.hide};
}
let state=normalized(), storageOk=true;
try{state=normalized(JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOk=false}
function save(){
 try{ localStorage.setItem(key,JSON.stringify(state));storageOk=true; }
 catch{storageOk=false;toast('浏览器未能保存，请导出进度备份')}
}
function appearance(){
 root.classList.toggle('night',state.night);
 root.style.setProperty('--size',[16,18,21][state.scale]+'px');
}
let toastTimer;
function toast(t){
 const box=$('#notice');box.textContent=t;box.classList.add('up');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('up'),2700);
}
function modal(title,content,style=''){
 popup.className=style;
 popup.innerHTML=`<div class="row between modal-top"><h2 id="modal-title">${esc(title)}</h2>${tool('close','close','关闭')}</div><div class="modal-content">${content}</div>`;
 if(!popup.open)popup.showModal();
 popup.scrollTop=0;
}
popup.addEventListener('click',e=>{
 if(e.target===popup&&e.clientX>0){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)popup.close()}
});
let page,filter='',session=null,current=null,answered=false,labCleanup=null,zoom=1;
function header(){
 const section=({audit:'home',read:'home',test:'review',lab:'labs'})[page]||page;
 const nav=[['home','grid','章节'],['labs','lab','实验室'],['source','book',info.source],['review','review','我的复习']];
 $('#top').innerHTML=`<div class="wrap topbar">
 <a class="brand" title="回到我的书架" href="../../index.html">${icon('shelf',24)}<span>我的书架</span></a>
 <span class="divider"></span><a class="bookname" href="#home">${info.name}</a>
 <nav>${nav.map(([path,img,label])=>`<a href="#${path==='source'&&state.source?state.source:path}" ${section===path?'aria-current="page"':''}>${icon(img)}${label}</a>`).join('')}</nav>
 <div class="tools">${tool('search','search','搜索（⌘ K 或 Ctrl K）')}${tool('settings','settings','阅读设置与进度备份')}</div></div>`;
}
function go(path){
 if(location.hash==='#'+path)render();else location.hash=path;
}
function sectionHead(title,aside='',eyebrow=info.name){
 return `<div class="heading row between"><div><small>${esc(eyebrow)}</small><h1>${esc(title)}</h1></div>${aside}</div>`;
}
function home(){
 const resume=state.last||first,n=state.passed.length;
 const intro=state.last?'上次读到　'+chapterTitle(cardMap.get(state.last).ci):info.lead;
 main.innerHTML=`<section class="hero">
  <div class="hero-text"><small>${info.subject}　/　${info.author}</small>
  <h1>${info.name}</h1><p>${intro}</p>
  <div class="row">${link(pathTo(cardMap.get(resume),state.mode),(state.last?'继续学习':'开始学习')+icon('right'),'primary') }
  ${critical?act('preface',icon('book')+'读前短笺','btn secondary preface-link'):link('labs',icon('lab')+'做个实验','secondary')}</div></div>
  <img class="hero-art" alt="" src="../../shelf/${book}.svg"></section>
  <section class="row overview"><strong>${chapters.length} 章</strong><span>${cards.length} 张精读卡</span><span>${labs.length} 个实验</span>
  <div class="row overall">${bar(n,cards.length)}<span>已掌握 ${n} / ${cards.length}</span></div></section>
  <div class="row between audit-link">
   <a href="#audit">${icon('book')}逐章核对<span>新增 ${added.length} 张</span>${icon('next',16)}</a>
   ${link(pathTo(nextNew(added),'new'),'只读新增'+icon('right',16),'plain')}
  </div>
  <div class="row between catalog"><h2>章节目录</h2>
   <div class="row switches">
    <select aria-label="筛选篇章" id="parts"><option value="">全部章节</option>${parts.map((p,i)=>`<option value="${i}" ${filter===String(i)?'selected':''}>${esc(p)}</option>`).join('')}</select>
    ${tool('layout','list','列表视图',state.list?'chosen':'') }${tool('grid','grid','网格视图',state.list?'':'chosen')}
   </div>
  </div><div id="chapter-grid"></div>`;
 $('#parts').onchange=e=>{filter=e.target.value;catalog()};
 catalog();
}
function catalog(){
 const el=$('#chapter-grid');el.className=state.list?'list':'grid';
 el.innerHTML=chapters.map((c,i)=>{
  if(filter!==''&&parts[Number(filter)]!==c.part)return '';
  const group=chapterCards[i],n=group.filter(x=>state.passed.includes(x.id)).length;
  const next=group.find(x=>x.id===state.last)||group.find(x=>!state.passed.includes(x.id))||group[0];
  return `<a class="chapter panel" href="#read/${next.id}">
  <div class="row ch-head"><span class="number">${pad(i+1)}</span><small>${esc(c.part)}</small>${icon('arrow')}</div>
  <div class="copy"><h3>${esc(c.title)}</h3><p>${esc(c.intro)}</p></div>
  <div class="row ch-progress">${bar(n,group.length)}<span>${n} / ${group.length} 张</span></div></a>`;
 }).join('');
}
const cls=x=>state.passed.includes(x.id)?'ok':state.wrong.includes(x.id)?'wrong':'';
function nextNew(group){
 return group.find(c=>c.id===state.last&&!state.passed.includes(c.id))||group.find(c=>!state.passed.includes(c.id))||group[0];
}
function audit(){
 const done=added.filter(x=>state.passed.includes(x.id)).length;
 main.innerHTML=`<div class="narrow">
 ${sectionHead('逐章核对',link('home',icon('grid')+'全部章节'))}
 <div class="panel audit-summary">
 <h2>原有 ${cards.length-added.length} 张，新增 ${added.length} 张</h2>
 <p>${defense?'依原书各节整理防护判断，出处链接到原创防护笔记。':critical?'按原书次序核对每组条目。每张卡都分开呈现书中主张、评析和另一种表达。':'按原书小节、论证与图表核对。读图题配有文字说明，原始图版请按出处查阅。'} 已掌握新增卡 ${done} / ${added.length}。</p>
 ${bar(done,added.length)}
 <div class="row">${link(pathTo(nextNew(added),'new'),'只读新增'+icon('right'),'primary')}
 ${diagrams.length?link(pathTo(nextNew(diagrams),'figures'),'只看图表 · '+diagrams.length):''}
 ${act('test:new','自测新增卡')}</div></div>
 <div class="panel audit-details">
 ${chapters.map((ch,i)=>{
  const group=chapterCards[i],plus=group.filter(c=>c.kind),figs=plus.filter(c=>c.kind==='f');
  return `<section class="audit-chapter">
   <small>第 ${i+1} 章　原有 ${group.length-plus.length} 张 · 新增 ${plus.length} 张${figs.length?'（含 '+figs.length+' 张读图题）':''}</small>
   <h3>${esc(ch.title)}</h3><p>${esc(ch.audit)}</p>
   <div class="row">${plus.length?link(pathTo(nextNew(plus),'new'),'补读本章'+icon('next',15)):' '}
   ${figs.length?link(pathTo(figs[0],'figures'),'本章图表','plain'):''}
   ${link(pathTo(group[0]),'全章 '+group.length+' 张','plain')}</div>
   <details><summary>查看新增卡和出处</summary>
    ${plus.map(c=>`<a class="extra-link" href="#${pathTo(c,'new')}"><span>${esc(c.title)}</span><small>${scan?'PDF '+c.at+' · ':''}${esc(c.ref)}</small></a>`).join('')}
   </details>
  </section>`;
 }).join('')}</div></div>`;
}
function figure(c){
 if(c.kind!=='f')return '';
 return '<div class="claim-label">图表研读　'+esc(c.ref)+'</div><small>根据下方的中文描述练习。原始图版请对照自备书页。</small>';
}
function outline(c){
 return `<div class="row between"><small>第 ${c.ci+1} 章</small>${link('home',icon('grid')+'目录','plain')}</div>
 <h3>${esc(chapters[c.ci].title)}</h3>
 <div class="topics">${activeGroup(c.ci).map((x,j)=>`<a href="#${pathTo(x)}" class="${c===x?'current':''}"><span class="dot ${cls(x)}">${state.passed.includes(x.id)?icon('check',13):j+1}</span><span>${x.kind?'<b class="tag">'+(x.kind==='f'?'图':'补')+'</b>':''}${esc(x.title)}</span></a>`).join('')}</div>
 ${labs.map((lab,i)=>lab.chapter===c.ci+1?link('lab/'+i,icon('lab')+esc(lab.title),'lab-tag'):'').join('')}`;
}
function ref(c){return scan?'source/'+c.at:'source/'+(c.unit||c.ci+1)+'/'+c.at}
const sensitive={3:'疾病与生存风险',7:'亲子冲突与伤害',10:'攻击与暴力',11:'性冲突与性侵犯'};
let accepted=new Set();
function read(c,test=false){
 current=c;answered=false;
 const group=activeGroup(c.ci),groupId=c.ci+1,pool=activeList();
 if(!test){state.last=c.id;state.mode=mode;save()}
 const pos=test?session.i+1:group.indexOf(c)+1, total=test?session.ids.length:group.length;
 const toolbar=`<div class="row tools">
 ${canSpeak?tool('speak','sound','朗读卡片'):''}
 ${tool('bookmark','mark','收藏',state.saved.includes(c.id)?'chosen':'')}
 ${tool('note','note','笔记',state.notes[c.id]?'chosen':'')}</div>`;
 main.innerHTML=`<div class="reader ${test?'test':''}">
  ${test?'':`<aside class="panel">${outline(c)}</aside>`}
  <section class="study">
   <div class="row between path">${test?link('review',icon('left')+'结束自测','plain'):act('outline',icon('list')+'本章目录','mobile plain')}
    <span>${test?'闭卷自测':'第 '+groupId+' 章'}　${pos} / ${total}</span>${toolbar}</div>
   ${mode?`<div class="row between focus-mode">${link('audit',icon('left',14)+(mode==='new'?'只读新增':'只看图表')+' · 逐章核对','plain')}${link(pathTo(c,''),'切回全章','plain')}</div>`:''}
   ${bar(pos,total)}
   <article class="panel card" id="study">
    <small>${esc(chapters[c.ci].title)}${c.kind==='s'?'　/　补读':c.kind==='f'?'　/　读图':''}</small>
    <h1>${esc(c.title)}</h1>
    ${book==='evolution'&&sensitive[groupId]&&!accepted.has(groupId)?`<div class="caution">本章涉及${sensitive[groupId]}。进化解释不能替代伦理判断。<div class="row">${act('allow','继续本章') }${test?act('skip','跳过此题'):link(pool.find(x=>x.ci>c.ci)?pathTo(pool.find(x=>x.ci>c.ci)):'review','跳到下一章')}</div></div>`:''}
    <div class="lesson">
    ${figure(c)}
    <section id="explain" ${test||state.hide?'hidden':''}>
     ${critical?'<div class="claim-label">原书观点 · 据原文概述</div>':''}
     <p class="bodytext">${esc(c.body)}</p>
     <a class="reference" href="#${ref(c)}">${icon('book',16)}${defense?'防护笔记':scan?'原书 · PDF 第 '+c.at+' 页':'阅读提要'}　${esc(c.ref)} ${icon('next',15)}</a>
     ${critical?interpret(c):''}
    </section>
    ${test?'':act('reveal',state.hide?'显示讲解':'遮住讲解','plain small')}
    <div class="quiz"><h3>${esc(c.q)}</h3>
     <div class="answers">${shuf(c.choices.map((v,i)=>[v,i])).map(([v,i],j)=>act('answer:'+i,`<b>${String.fromCharCode(65+j)}</b><span>${esc(v)}</span>`,'choice')).join('')}</div>
     <div id="feedback" aria-live="polite"></div>
    </div>
    </div>
   </article>
   <div class="row between steps" ${test?'hidden':''}>
   ${c===pool[0]?link(mode?'audit':'home',icon('left')+'目录'):act('prev',icon('left')+'上一张')}
   ${act('next',(c===pool[pool.length-1]?'查看复习':pos===total?'下一章':'下一张')+icon('right'),'primary')}</div>
   <div id="mynote">${noteBlock(c)}</div>
  </section>
 </div>`;
 if($('.caution')){$('.lesson').hidden=true;$('.steps').hidden=true}
 const active=$('aside .current');
 if(active) $('aside').scrollTop=Math.max(0,active.offsetTop-160);
}
const positions=['认同','视情况而定','不认同'];
function stance(c){
 return positions.map((label,i)=>act('stance:'+(i+1),label,state.views[c.id]===i+1?'chosen':'')).join('');
}
function interpret(c){
 return `<div class="opinion">
 <strong>你怎么看？</strong>
 <div class="row stance">${stance(c)}</div>
 <small>个人判断不计分。${act('note','写下理由','plain')}</small>
 <details class="critique"><summary>查看批判性解读</summary>
 <p class="bodytext">${esc(c.critique)}</p>
 <strong>换一种表达或做法</strong>
 <p class="bodytext">${esc(c.alternative)}</p></details></div>`;
}
function noteBlock(c){return state.notes[c.id]?`<div class="panel mynote"><div class="row between"><strong>我的笔记</strong>${act('note','编辑','plain')}</div><p>${esc(state.notes[c.id])}</p></div>`:''}
function answer(n){
 if(answered||!current||!$('.answers')||$('.lesson').hidden)return;
 answered=true;
 const c=current,correct=n===0;
 state.passed=state.passed.filter(id=>id!==c.id);
 state.wrong=state.wrong.filter(id=>id!==c.id);
 (correct?state.passed:state.wrong).push(c.id);save();
 if(page==='test'&&correct)session.score++;
 $$('.choice').forEach(el=>{
  el.disabled=true;
  const k=Number(el.dataset.action.split(':')[1]);
  if(k===0||k===n){el.classList.add(k===0?'yes':'no');el.insertAdjacentHTML('beforeend',icon(k===0?'check':'close',19))}
 });
 if($('aside'))$('aside').innerHTML=outline(c);
 $('#feedback').innerHTML=`<div class="feedback ${correct?'':'again'}"><strong>${correct?'回答正确':'已加入错题本'}</strong><p>${esc(c.why)}</p>
 ${page==='test'?act('next',session.i+1===session.ids.length?'查看结果':'下一题','primary'):''}</div>`;
 if(page==='test')$('#explain').hidden=false;
 $('#feedback').scrollIntoView({block:'nearest'});
}
function step(delta){
 if(page==='test'){
  if(!answered||delta<0||!session)return;
  stopSpeech();
  if(++session.i===session.ids.length){
   current=null;
   main.innerHTML=`<div class="panel result"><small>本轮自测${session.skipped?' · 跳过 '+session.skipped+' 题':''}</small><h1>答对 ${session.score} / ${session.ids.length-session.skipped} 题</h1><p>答错的题已收入错题本，重答正确后会自动移出。</p><div class="row">${link('review','我的复习','primary')}${act('test:'+(Object.hasOwn(tabs,session.scope)&&!entries(session.scope).length?'all':session.scope),'再来一组')}</div></div>`;
   session=null;window.scrollTo(0,0);return;
  }
  stopSpeech();read(cardMap.get(session.ids[session.i]),true);window.scrollTo(0,0);return;
 }
 const pool=activeList(),x=pool[pool.indexOf(current)+delta];
 go(x?pathTo(x):delta===1?'review':mode?'audit':'home');
}

const labScope=lab=>book==='thinking'&&lab.title==='逐节要点回想'?'全书练习':'第 '+lab.chapter+' 章';
function experiments(index){
 if(!labs[index]){
  main.innerHTML=sectionHead('互动实验室')+`<div class="grid labs">${labs.map((lab,i)=>`<a class="panel chapter" href="#lab/${i}">
    <div class="row ch-head"><span class="number">${pad(i+1)}</span><small>${labScope(lab)}</small>${icon('lab',23)}</div>
    <div class="copy"><h3>${esc(lab.title)}</h3><p>${esc(lab.desc)}</p></div>
    <span class="row accent">进入实验 ${icon('right')}</span></a>`).join('')}</div>`;
  return;
 }
 const lab=labs[index];
 main.innerHTML=`<div class="narrow lab">
  <div class="row between subhead">${link('labs',icon('left')+'实验室','plain')}${act('reset-lab',icon('review')+'重置实验','plain')}</div>
  <div class="panel lab-card"><small>实验 ${pad(index+1)}　/　${labScope(lab)}</small><h1>${esc(lab.title)}</h1>
  <p>${esc(lab.desc)}</p><div id="interactive"></div></div>
  <div class="row between steps">${labScope(lab)==='全书练习'?link('home',icon('book')+'全部章节'):link('read/'+lab.chapter+'-1',icon('book')+'学习相关章节')}${link('lab/'+((index+1)%labs.length),'下一个实验'+icon('right'),'primary')}</div></div>`;
 const clean=lab.mount($('#interactive'));
 if(typeof clean==='function')labCleanup=clean;
}
const tabs={wrong:'错题本',saved:'收藏',notes:'笔记',passed:'已掌握'};
if(critical)tabs.views='我的判断';
function entries(name){return name==='views'?Object.keys(state.views):name==='notes'?Object.keys(state.notes):state[name]}
function item(c,extra=''){
 return `<a class="entry" href="#read/${c.id}"><div><small>第 ${c.ci+1} 章 · ${esc(chapters[c.ci].title)}</small><h3>${esc(c.title)}</h3>${extra?`<p>${esc(extra)}</p>`:''}</div>${icon('next')}</a>`;
}
function review(t){
 const tab=Object.hasOwn(tabs,t)?t:'wrong';
 const a=entries(tab).slice().reverse();
 const labels={views:'先在精读卡的原书观点下选择你的立场，再回来对照。',wrong:'还没有待复习的错题。',saved:'阅读时点书签即可收藏卡片。',notes:'在精读页点笔记图标，记下自己的例子。',passed:'答对情境题后，掌握的卡片会出现在这里。'};
 main.innerHTML=`<div class="narrow">
 ${sectionHead('我的复习',act('backup',icon('down')+'进度备份'))}
 <section class="panel review-stats">
  <div><small>精读卡掌握进度</small><h2>${state.passed.length} / ${cards.length}</h2>${bar(state.passed.length,cards.length)}</div>
  <div class="row"><select id="scope" aria-label="自测范围">
  <option value="all">全书随机抽题</option><option value="new">只测新增卡</option>${diagrams.length?'<option value="figures">只测读图题</option>':''}${chapters.map((c,i)=>`<option value="${i}">第 ${i+1} 章　${esc(c.title)}</option>`).join('')}</select>
  ${act('test:scope','闭卷自测'+icon('play',16),'primary')}</div>
 </section>
 <div class="tabs row">${Object.entries(tabs).map(([id,name])=>link('review/'+id,name+' '+entries(id).length,id===tab?'chosen':'plain')).join('')}</div>
 <section class="panel results">${a.length?`<div class="row between resulttop"><strong>${tabs[tab]} · ${a.length} 张</strong>${act('test:'+tab,'复习这一组'+icon('right'),'plain')}</div>`+
   a.map(id=>item(cardMap.get(id),tab==='notes'?state.notes[id]:tab==='views'?positions[state.views[id]-1]+'　'+(state.notes[id]||''):'')).join(''):`<p class="empty">${labels[tab]}</p>`}</section>
 </div>`;
}
function quiz(type){
 const scope=type==='scope'?$('#scope').value:type;
 const ids=Object.hasOwn(tabs,type)?entries(type):(scope==='all'?cards:lists[scope]||chapterCards[+scope]).map(c=>c.id);
 if(!ids.length)return;
 session={scope,ids:shuf(ids).slice(0,10),score:0,i:0,skipped:0};go('test');
}
// Source indices stay stable across file:// and HTTP. Only the requested scan loads.
const textUnits=scan?[]:[
 ...chapters.map((ch,i)=>({title:'第 '+(i+1)+' 章　'+ch.title,lines:sources[i]})),
 ...extras.map(x=>({title:x.title,lines:x.paragraphs}))
];
function sourcePage(id,offset){
 const pageNo=scan?num(id,1,sources.length,chapters[0].start):num(id,1,textUnits.length);
 const ci=scan?chapters.findIndex(c=>pageNo>=c.start&&pageNo<=c.end):pageNo-1;
 const lines=scan?[sources[pageNo-1]]:textUnits[ci].lines;
 const at=scan?pageNo:num(offset,0,lines.length-1);
 const title=scan?(ci>=0?chapterTitle(ci):'第 '+pageNo+' 页'):esc(textUnits[ci].title);
 const matches=scan?chapterCards[ci]||[]:cards.filter(x=>(x.unit||x.ci+1)===pageNo);
 const linked=matches.filter(c=>c.at===at);
 const nearest=matches.slice().sort((a,b)=>Math.abs(a.at-at)-Math.abs(b.at-at))[0];
 const last=cardMap.get(state.last||first);
 const target=matches.includes(last)&&last.at===at?last:(nearest||last);
 const len=scan?sources.length:textUnits.length;
 const nav=`<div class="row pagers">
 ${pageNo>1?link('source/'+(pageNo-1),icon('prev')+(scan?'上一页':'上一篇')):'<span></span>'}
 ${pageNo<len?link('source/'+(pageNo+1),(scan?'下一页':'下一篇')+icon('next')):''}</div>`;
 state.source='source/'+pageNo+(scan?'':'/'+at);save();header();
 const selector=scan?`<select id="toc" aria-label="章节跳转"><option value="">跳到章节</option>
 <option value="1">封面</option><option value="5">前言</option><option value="${critical?6:15}">目录</option>
 ${chapters.map((c,i)=>`<option value="${c.start}">${chapterTitle(i)}</option>`).join('')}
 ${critical?'':'<option value="481">参考文献</option><option value="518">索引</option>'}</select>
 <form class="row" id="to-page"><input aria-label="PDF 页码" type="number" id="page-num" min="1" max="${len}" required value="${pageNo}"><span>/ ${len}</span><button>跳页</button></form>`:
 `<select id="toc" aria-label="选择篇章">${textUnits.map((x,i)=>`<option value="${i+1}" ${pageNo===i+1?'selected':''}>${esc(x.title)}</option>`).join('')}</select>`;
 main.innerHTML=`<div class="narrow source">
 <div class="row between subhead">${link(pathTo(target,target===last?state.mode:''),icon('left')+'关联精读','plain')}<strong>${info.source}</strong>${tool('search','search','搜索全书')}</div>
 <div class="row source-tools panel">${selector}
 <div class="tools">${canSpeak?tool('speak','sound','朗读当前内容'):''}</div></div>
 <article class="panel source-body"><div class="row between"><small>${scan?'学习索引 · PDF 第 '+pageNo+' 页':defense?'按章节整理的原创防护笔记':'章节提要 · 原文请查阅自备版本'}</small>${nav}</div><h2>${title}</h2>
 ${scan?`<div class="ocr"><p>本页提供课程提要与学习卡。原始图文请查阅自备版本。</p><div style="white-space:pre-line">${esc(lines[0]||'本页未单独设卡。可按章节菜单定位，或翻到相邻书页。')}</div></div>`:
  (window.EDITION.noteOrder[ci]||lines.map((_,i)=>i)).map((i,index)=>{
   const text=lines[i];
   if(!text)return '';
   const body=esc(text);
   return `<div class="para ${i===at&&offset!==undefined?'highlight':''}" id="s${i}"><a class="p-num" title="定位此段" href="#source/${pageNo}/${i}">${index+1}</a><div>${body}</div></div>`;
  }).join('')}
 ${linked.length?`<div class="source-links"><small>此${scan?'页':'段'}的精读卡</small><div class="row">${linked.map(c=>link(pathTo(c,c===last?state.mode:''),esc(c.title),'small')).join('')}</div></div>`:''}
 ${nav}</article></div>`;
 $('#toc').onchange=e=>{if(e.target.value)go('source/'+e.target.value)};
 if(scan){
  $('#to-page').onsubmit=e=>{e.preventDefault();go('source/'+$('#page-num').value)};
 }else if(offset!==undefined){
  const highlight=$('#s'+at);
  if(highlight)requestAnimationFrame(()=>highlight.scrollIntoView({block:'center'}));
 }
}
const searchData=cards.map(c=>[c,[chapters[c.ci].title,c.title,c.body,c.critique,c.alternative,c.q,c.why,c.ref,...c.choices].join(' ').toLowerCase()]);
const flatText=scan?sources.map((s,i)=>['source/'+(i+1),'PDF 第 '+(i+1)+' 页',s]):
 textUnits.flatMap((x,i)=>x.lines.map((text,k)=>['source/'+(i+1)+'/'+k,x.title,text]));
function search(){
 modal('搜索全书',`<label class="search-input">${icon('search')}<input type="search" placeholder="输入关键词或章节名" aria-label="关键词" id="query"></label>
 <div id="matches" class="results"></div>`,'search-dialog');
 const input=$('#query'),out=$('#matches');
 const excerpt=(s,index,q)=>esc(s.slice(Math.max(0,index-22),index))+`<mark>${esc(s.slice(index,index+q.length))}</mark>`+esc(s.slice(index+q.length,index+q.length+45));
 function find(){
  const q=input.value.trim().toLowerCase();
  if(!q){out.innerHTML=`<p class="hint">可检索精读卡、实验、个人笔记与${defense?'防护笔记':scan?'逐页提要':'章节提要'}。</p>`;return}
  const hits=[];
  for(const [c,text] of searchData){
   const note=state.notes[c.id]||'',i=note.toLowerCase().indexOf(q),j=text.indexOf(q);
   if(i>=0||j>=0)hits.push(['read/'+c.id,c.title,excerpt(i>=0?note:text,i>=0?i:j,q)]);
  }
  labs.forEach((l,i)=>{if((l.title+l.desc).toLowerCase().includes(q))hits.unshift(['lab/'+i,'实验 · '+l.title,esc(l.desc)])});
  const raw=[];
  for(const [path,name,text] of flatText){
   const ix=text.toLowerCase().indexOf(q);if(ix>=0)raw.push([path,name,excerpt(text,ix,q)]);
  }
  function group(name,rows){
   if(!rows.length)return '';
   return `<details open><summary>${name} · ${rows.length}</summary>${rows.slice(0,60).map(([url,label,s])=>`<a href="#${url}" class="hit"><strong>${esc(label)}</strong><p>${s}</p></a>`).join('')}
   ${rows.length>60?'<p class="hint">仅显示前 60 条，可输入更长的关键词。</p>':''}</details>`;
  }
  out.innerHTML=group('学习内容',hits)+group(info.source,raw)||'<p class="empty">没有匹配内容，试试更短的关键词。</p>';
 }
 input.oninput=find;input.focus();find();
}
function settings(){
 modal('阅读设置',`<div class="row between setting"><span>夜间模式</span>${act('night',icon('sun')+(state.night?'切回日间':'开启夜间'))}</div>
 <div class="row between setting"><span>正文字号</span><div class="row">${['小','中','大'].map((n,i)=>act('size:'+i,n,i===state.scale?'chosen':'')).join('')}</div></div>
 <div class="row between setting"><span>默认遮住讲解</span>${act('mask',state.hide?'已开启':'已关闭',state.hide?'chosen':'')}</div>
 ${canSpeak?`<label class="row between setting">跟读语速<select id="speed">${[7,9,10,12,14,16].map(v=>`<option value="${v}" ${v===state.speed?'selected':''}>${v/10} ×</option>`).join('')}</select></label>`:''}
 <p class="hint">朗读仅使用浏览器提供的本机中文语音。不同浏览器和设备的支持情况会有差异。</p>
 <div class="row between setting"><span>本书进度</span>${act('backup',icon('down')+'导出或导入')}</div>`);
 if($('#speed'))$('#speed').onchange=e=>{state.speed=Number(e.target.value);save()};
}
const recallKey='library.thinking.recall.v1';
function normalizeRecall(data){
 if(book!=='thinking'||!window.thinkingPrompts||!data)return;
 const allowed=new Set(window.thinkingPrompts().map(p=>p.id));
 const clean=a=>Array.isArray(a)?unique(a.filter(id=>allowed.has(id))):[];
 const seen=clean(data.seen);
 return {seen,again:clean(data.again).filter(id=>!seen.includes(id)),last:allowed.has(data.last)?data.last:''};
}
function recallData(){
 try{return book==='thinking'?normalizeRecall(JSON.parse(localStorage.getItem(recallKey))):undefined}
 catch{return undefined}
}
function backup(){
 modal('进度备份',`<p>进度、错题、收藏和笔记保存在此浏览器。${critical?'备份包含你对原书的判断。':book==='thinking'?'备份包含逐节回想记录。':''}移动书籍或更换设备前，请导出一份 JSON 文件。</p>
 <p>已掌握 ${state.passed.length} 张，错题 ${state.wrong.length} 道，收藏 ${state.saved.length} 张，笔记 ${Object.keys(state.notes).length} 条。</p>
 <div class="row">${act('export',icon('down')+'导出进度','primary')}${act('import','导入进度')}<input id="file" type="file" accept=".json" hidden></div>
 <div id="preview"></div>`);
 $('#file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   if(file.size>16*1024*1024)throw new Error();
   const data=JSON.parse(await file.text()),d=data.state;
   if(data.key!==key||!d||!['passed','wrong','saved'].every(k=>Array.isArray(d[k])&&d[k].every(id=>cardMap.has(id)))||!d.notes||typeof d.notes!=='object')throw new Error();
   const next=normalized(d),recall=normalizeRecall(data.recall);
   $('#preview').innerHTML=`<p>将用备份中的 ${next.passed.length} 张已掌握卡、${next.wrong.length} 道错题和 ${Object.keys(next.notes).length} 条笔记覆盖本地记录。${recall?'同时恢复要点回想进度。':''}</p><button id="confirm" class="primary">确认恢复</button>`;
   $('#confirm').onclick=()=>{if(recall){try{localStorage.setItem(recallKey,JSON.stringify(recall))}catch{$('#preview').textContent='存储空间不足，无法恢复回想进度。';return}}
    state=next;save();appearance();popup.close();go('home');if(storageOk)toast('进度已恢复')};
  }catch{$('#preview').textContent='无法导入，请选用本书导出的完整备份。'}
 };
}
function download(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({key,state,recall:recallData()})],{type:'application/json'}));
 a.href=url;a.download=info.name+'-学习进度.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function note(){
 modal('我的笔记',`<p>${esc(current.title)}</p><textarea maxlength="5000" rows="6" aria-label="笔记内容" placeholder="写下你的例子或疑问…">${esc(state.notes[current.id])}</textarea>
 <div class="row between">${act('close','取消')}${act('save-note','保存笔记','primary')}</div>`);
 $('textarea',popup).focus();
}


const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
let speechToken=0,talking=false;
function speechButton(){
 const el=$('[data-action=speak]');
 if(el){
  el.innerHTML=icon(talking?'stop':'sound',20);el.classList.toggle('chosen',talking);
  el.title=talking?'停止朗读':'本机朗读';el.setAttribute('aria-label',el.title);
 }
}
function stopSpeech(){
 speechToken++;
 if(talking){talking=false;speechSynthesis.cancel();speechButton()}
}
function speak(){
 if(!canSpeak)return;
 if(talking){stopSpeech();return}
 const voices=speechSynthesis.getVoices().filter(v=>v.localService&&/^zh/i.test(v.lang));
 const voice=voices.find(v=>/CN|Hans/i.test(v.lang))||voices[0];
 if(!voice){toast('没有可用的本机中文语音，请在系统中安装后重试');return}
 const text=page==='source'?(scan?$('.ocr div').textContent:$$('.para').slice(Math.max(0,$$('.para').findIndex(p=>p.classList.contains('highlight')))).map(p=>$('div',p).textContent).join('。')):
  [current.title,$('#explain').hidden?'':[current.body,$('.critique[open]')?'批判性解读。'+current.critique+'。换一种做法。'+current.alternative:''].join('。'),current.q,...$$('.choice').map(x=>x.textContent),answered?current.why:''].join('。');
 const queue=text.match(/[^。！？\n]{1,130}[。！？]?/g)||[];
 const token=++speechToken;
 function next(){
  if(token!==speechToken)return;
  if(!queue.length){talking=false;speechButton();return}
  const u=new SpeechSynthesisUtterance(queue.shift());
  u.lang=voice.lang;u.voice=voice;u.rate=state.speed/10;u.onend=next;
  u.onerror=()=>{if(token===speechToken){stopSpeech();toast('本机语音暂不可用')}};
  speechSynthesis.speak(u);
 }
 talking=true;speechButton();next();
}
if(canSpeak)speechSynthesis.getVoices();
function preface(){
 modal('听者会当真吗？',`
 <div class="editorial">
  <small>读前短笺　·　以下为我的解读，例子为虚构</small>
  <p>这本 1993 年的书把玩笑、应酬、推销和自我介绍都放在了“吹”这个字下面。我读它，最想保留的是作者对人在尴尬时刻如何接话的观察。至于一种说法值不值得用，我会先想一想，听者会据此做什么决定。</p>
  <h3>“这活儿交给我，闭着眼睛都能做。”</h3>
  <p>同一句话，换个听者试试。</p>
  <div class="row">${['熟悉的朋友','刚入职的同事','正在签约的客户'].map((t,i)=>act('angle:'+i,t,'angle'+(i===0?' chosen':''))).join('')}</div>
  <div class="angle-answer" aria-live="polite"></div>
  <p>另一个值得留心的地方，是书里有些经验把个人偏好写成了性别规律。判断对方想要什么，直接听对方的回答，比把人套进一种角色更可靠。</p>
  <p>每张卡片都把原书观点和解读分开。你可以先表态，也可以读完例子再改主意。立场没有标准答案，情境题会单独计分。</p>
  <div class="row">${link('audit','阅读各章提要') }${link('read/'+(state.last||first),'进入精读'+icon('right'),'primary')}</div>
 </div>`,'preface');
 angle(0);
}
function angle(i){
 const choices=[
  '朋友知道你的水平，也知道你在逗大家笑。这里的夸张可能只是给紧张的气氛松松绑。换成两个人都熟悉的笑话，意思还在。',
  '新人可能把它听成“不用检查”，以为提问会显得自己不够能干。我会补一句：“这类活我做过几次，咱们一起过一遍最容易漏的两步。”',
  '客户可能把这句话当成工期和质量的保证。要是对方按这个承诺安排预算，我愿意说得更具体：“类似项目我做过两次，周三能交样稿，验收条件咱们现在定。”'
 ];
 $$('.angle',popup).forEach((button,n)=>{button.classList.toggle('chosen',n===i);button.setAttribute('aria-pressed',String(n===i))});
 $('.angle-answer',popup).textContent=choices[i];
}
function handle(cmd,el){
 const [action,val]=cmd.split(':');
 switch(action){
  case 'inspect':{
   const preview=$('.fig-preview').cloneNode(true);
   $('small',preview).remove();
   modal(current.ref,`<button data-action="magnify" class="fig-zoom" aria-label="进一步放大" aria-pressed="false">${preview.innerHTML}</button>`,'fig-view');
   break;
  }
  case 'magnify':{
   const expanded=el.classList.toggle('expanded');
   el.setAttribute('aria-label',expanded?'适应窗口':'进一步放大');
   el.setAttribute('aria-pressed',String(expanded));
   break;
  }
  case 'close':popup.close();break;
  case 'search':search();break;
  case 'settings':settings();break;
  case 'preface':preface();break;
  case 'angle':angle(Number(val));break;
  case 'backup':backup();break;
  case 'export':download();break;
  case 'import':$('#file').click();break;
  case 'night':state.night=!state.night;save();appearance();settings();break;
  case 'size':state.scale=+val;save();appearance();settings();break;
  case 'mask':state.hide=!state.hide;save();settings();break;
  case 'grid':case 'layout':
   state.list=action==='layout';save();catalog();
   $$('.switches button').forEach(btn=>btn.classList.toggle('chosen',btn===el));break;
  case 'outline':modal('本章目录',outline(current));break;
  case 'skip':session.skipped++;answered=true;step(1);break;
  case 'allow':accepted.add(current.ci+1);$('.caution').remove();$('.lesson').hidden=false;$('.steps').hidden=page==='test';break;
  case 'reveal':{
   const box=$('#explain');box.hidden=!box.hidden;el.textContent=box.hidden?'显示讲解':'遮住讲解';break;
  }
  case 'speak':if(!$('.caution'))speak();break;
  case 'bookmark':{
   const id=current.id,on=!state.saved.includes(id);
   state.saved=on?[...state.saved,id]:state.saved.filter(x=>x!==id);
   save();el.classList.toggle('chosen',on);el.setAttribute('aria-pressed',String(on));toast(on?'已收藏':'已取消收藏');break;
  }
  case 'stance':{
   const id=current.id;
   if(state.views[id]===Number(val))delete state.views[id];else state.views[id]=Number(val);
   save();$('.stance').innerHTML=stance(current);break;
  }
  case 'note':note();break;
  case 'save-note':{
   const text=$('textarea',popup).value.trim();
   if(text)state.notes[current.id]=text;else delete state.notes[current.id];
   save();popup.close();$('#mynote').innerHTML=noteBlock(current);$('[data-action=note]').classList.toggle('chosen',!!text);toast(text?'笔记已保存':'笔记已清空');break;
  }
  case 'answer':answer(+val);break;
  case 'next':step(1);break;
  case 'prev':step(-1);break;
  case 'test':quiz(val);break;
  case 'reset-lab':render();break;
  case 'zoomin':case 'zoomout':{
   zoom=Math.min(4,Math.max(1,zoom+(action==='zoomin'?.5:-.5)));
   $('#sheet').style.width=zoom*100+'%';toast('缩放 '+(zoom*100)+'%');break;
  }
 }
}
function render(){
 stopSpeech();popup.close();
 if(labCleanup){labCleanup();labCleanup=null}
 current=null;answered=false;
 const [name,id,offset]=location.hash.slice(1).split('/');
 page=name||'home';
 mode=page==='read'&&Object.hasOwn(lists,offset)&&lists[offset].includes(cardMap.get(id))?offset:'';
 if(page!=='test')session=null;
 if(page==='test'&&!session)page='review';
 header();main.className='wrap '+page;
 if(page==='read')read(cardMap.get(id)||cardMap.get(first));
 else if(page==='labs'||page==='lab')experiments(page==='lab'?num(id,0,labs.length-1):undefined);
 else if(page==='audit')audit();
 else if(page==='review')review(id);
 else if(page==='test')read(cardMap.get(session.ids[session.i]),true);
 else if(page==='source')sourcePage(id,offset);
 else home();
 document.title=(current?current.title+' · ':'')+info.name+' · 交互式书房';
 window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 if(e.target.closest('#interactive'))return;
 const button=e.target.closest('[data-action]');
 if(button){handle(button.dataset.action,button);return}
 const a=e.target.closest('a[href^="#"]');
 if(a&&!(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)){
  if(popup.open)popup.close();
  if(a.hash===location.hash){e.preventDefault();render()}
 }
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.target.closest('#interactive,textarea,input,select,[contenteditable]'))return;
 if(e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey)){e.preventDefault();search();return}
 if(e.metaKey||e.ctrlKey||popup.open||$('.caution'))return;
 if(current){
  if(['1','2','3','4'].includes(e.key))$$('.choice')[Number(e.key)-1]?.click();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(e.key==='ArrowRight'?1:-1);
 }else if(page==='source'&&['ArrowLeft','ArrowRight'].includes(e.key)){
  $('.pagers').children[e.key==='ArrowRight'?1:0]?.click();
 }
});
window.addEventListener('pagehide',stopSpeech);
window.addEventListener('hashchange',render);
appearance();render();
if(!storageOk)toast('本机存储不可用，请及时导出学习进度');
})();
