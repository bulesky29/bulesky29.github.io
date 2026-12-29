'use strict'
window.Impro=(()=>{
 const $=(s,d=document)=>d.querySelector(s), $$=(s,d=document)=>Array.from(d.querySelectorAll(s))
 const h=x=>String(x??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]))
 const pad=n=>String(n).padStart(2,'0')
 const all=LESSONS.flatMap((s,u)=>s.cards.map(([id,p,title,idea,q,...answers],j)=>({id,p,title,idea,q,answers,s,u,j})))
 const by=new Map(all.map((c,i)=>{c.i=i;return [c.id,c]}))
 const parts=[
 ['导言','Introduction','一次五十秒的写作，能让人对自己的想象力改观吗？'],
 ['关于我自己','Notes on Myself','从看见颜色到走进教室，找出哪些训练让人开始怕错。'],
 ['地位','Status','抢话、等待、自嘲、沉默。每个动作都在重新安排关系。'],
 ['自发性','Spontaneity','接住对方的前提，试着不把第一个念头立刻筛掉。'],
 ['叙事技巧','Narrative Skills','先生成材料，再回头给旧线索一件新工作。'],
 ['面具与恍惚','Masks and Trance','看人、道具和观众怎样合力写出角色，分清经验与解释。'],
 ['附录','Appendix','用两份笔记读一个角色，用三个梦检查叙事里的价值反转。']
 ].map(([name,en,desc],i)=>({name,en,desc,i,cards:all.filter(c=>c.s.part===i),units:LESSONS.filter(s=>s.part===i)}))
 const glyphs={
 back:'M19 12H5m6-6-6 6 6 6',next:'M4 12h16m-6-6 6 6-6 6',arrow:'M6 18 18 6M7 6h11v11',down:'m6 9 6 6 6-6',
 search:'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 book:'M2 5q5-2.5 10 1 5-3.5 10-1v15q-5-2.5-10 1-5-3.5-10-1V5Zm10 1v15',shelf:'M3 4v16M7 4v16M11 7v13m3-15 3-1 4 15-3 1-4-15Z',
 heart:'M12 20 4 12C-2 5 7-1 12 6c5-7 14-1 8 6z',save:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
 tune:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m5 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 mic:'M3 10v4h4l5 4V6l-5 4Zm13-2q4 4 0 8m3-11q7 7 0 14',
 close:'m5 5 14 14M5 19 19 5',check:'m4 12 5 5L20 6',again:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .7 6',
 stage:'m3 4 18 0v16H3ZM3 4q0 8 6 9l-6 7m18-16q0 8-6 9l6 7M9 13l-6 1m12-1 6 1',pin:'M4 4h16v12H9l-5 4V4Zm4 5h8m-8 3h5',
 pen:'m5 15 12-12 4 4-12 12-6 2Zm9-9 4 4M4 21h16',deck:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
 play:'m7 4 13 8-13 8z',plus:'M12 4v16M4 12h16',tick:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0m4.5 0 2.5 2.5 4.5-5',
 dot:'M12 2v20M2 12h20M6 6l12 12M6 18 18 6',clock:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0m9-5v5l3 2',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',upload:'M12 3v12M7 8l5-5 5 5M4 16v5h16v-5',
 swap:'M4 8h16l-4-4m4 12H4l4 4',menu:'M4 6h16M4 12h16M4 18h16',chat:'M7 5h11q3 0 3 3v6q0 3-3 3h-7l-6 4v-4q-2 0-2-3V8q0-3 4-3ZM8 10h8m-8 3h5'
 }
 const ic=(name,c='')=>`<svg class="i ${c}" aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[name]}"/></svg>`
 const btn=(act,label,klass='',attr='')=>`<button type="button" class="${klass}" data-do="${act}" ${attr}>${label}</button>`
 const link=(route,label,klass='',attr='')=>`<a class="${klass}" href="#${route}" ${attr}>${label}</a>`
 const ib=(act,icon,label,klass='')=>btn(act,ic(icon),'ib '+klass,`aria-label="${h(label)}" title="${h(label)}"`)
 const key='impro.rehearsal.v1', empty=()=>({v:1,passed:[],wrong:[],saved:[],seen:[],notes:{},last:2,drafts:{},history:[],run:null,quiz:null,settings:{size:1,night:false,hidden:false,rate:1,clock:false,hints:false}})
 const st=empty()
 function clean(input,strict=false){
  if(!input||input.v!==1||typeof input!=='object'||!Array.isArray(input.passed)||!Array.isArray(input.history)||typeof input.notes!=='object')throw Error('备份格式不匹配')
  const x=empty()
  for(const k of ['passed','wrong','saved','seen']){x[k]=[...new Set((Array.isArray(input[k])?input[k]:[]).filter(i=>by.has(i)))]}
  x.passed=x.passed.filter(i=>!x.wrong.includes(i))
  x.last=by.has(input.last)?input.last:2
  for(const [k,v] of Object.entries(input.notes||{}))if(by.has(+k)&&typeof v==='string')x.notes[+k]=v.slice(0,3500)
  for(const [k,v] of Object.entries(input.drafts||{}))if(/^(journal-[a-z]+|work-[0-5]-[0-9]+|[0-9]{1,3}-task)$/.test(k)&&typeof v==='string')x.drafts[k]=v.slice(0,2500)
  if(input.settings){
   const o=input.settings
   for(const k of ['night','hidden','clock','hints'])x.settings[k]=o[k]===true
   if([0.9,1,1.15,1.3].includes(o.size))x.settings.size=o.size
   if([0.8,1,1.2,1.5].includes(o.rate))x.settings.rate=o.rate
  }
  const valid=(r,complete)=>Theatre.valid(r,complete)
  const entry=r=>({id:r.id,aim:r.aim,steps:r.steps.map(a=>({k:a.k,t:a.t,own:a.own||''})),at:Number.isSafeInteger(r.at)&&r.at>0&&r.at<8e15?r.at:Date.now()})
  x.history=input.history.filter(r=>valid(r,true)).map(entry).slice(0,60)
  if(valid(input.run,false)){
   x.run=entry(input.run)
   if(valid(input.run.base,true)&&input.run.base.id===x.run.id)x.run.base=entry(input.run.base)
  }
  const q=input.quiz
  if(q&&Array.isArray(q.ids)&&q.ids.length>0&&q.ids.length<=20&&q.ids.every(i=>by.has(i))&&Array.isArray(q.results)&&q.results.length<=q.ids.length&&q.results.every(i=>[0,1,2].includes(i)))x.quiz={ids:q.ids,results:q.results,view:!!q.view,done:!!q.done&&q.results.length===q.ids.length}
  if(strict&& (['passed','wrong','saved','seen'].some(k=>!Array.isArray(input[k])||x[k].length!==input[k].length)||!input.notes||input.run&&!valid(input.run,false)||input.quiz&&!x.quiz||x.history.length!==Math.min(60,input.history.length)||x.seen.length!==input.seen?.length))throw Error('备份中有无效记录')
  return x
 }
 let ephemeral=false,timeout,where=[],voice=false,answer=null,reveal=false,searchKind='all',pending=null,dialogFocus=null
 try{const prev=localStorage.getItem(key);if(prev)Object.assign(st,clean(JSON.parse(prev)))}catch{ephemeral=true}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(st));ephemeral=false}catch{ephemeral=true;toast('当前无法保存，请到设置导出备份。')}}
 const mark=(field,id,on=true)=>{st[field]=st[field].filter(x=>x!==id);if(on)st[field].push(id)}
 const saveDraft=(id,val)=>{if(val.trim())st.drafts[id]=val;else delete st.drafts[id];save()}
 const draft=(id,holder='',rows=3)=>`<textarea data-draft="${id}" rows="${rows}" maxlength="2500" placeholder="${h(holder)}" aria-label="${h(holder||'我的草稿')}">${h(st.drafts[id]||'')}</textarea>`
 const correct=c=>st.passed.includes(c.id), wrong=c=>st.wrong.includes(c.id), pct=(n,d)=>d?Math.round(100*n/d):0
 const count=cs=>cs.filter(correct).length,progress=(n,d)=>`<span class="progress" aria-label="完成 ${pct(n,d)}%"><i style="width:${pct(n,d)}%"></i></span>`
 function toast(txt){let box=$('#msg');box.textContent=txt;box.hidden=false;clearTimeout(timeout);timeout=setTimeout(()=>box.hidden=true,2900)}
 function modal(title,body,kind=''){
  const d=$('#dialog')
  if(!d.open)dialogFocus=document.activeElement
  d.className=kind;d.innerHTML=`<div class="dialog-head row"><h2 id="dialog-title">${title}</h2>${ib('close','close','关闭')}</div><div class="dialog-body">${body}</div>`
  if(!d.open)d.showModal()
  d.scrollTop=0;$('.dialog-body').scrollTop=0
 }
 function close(){if($('#dialog').open)$('#dialog').close()}
 const stop=()=>{if(voice&&'speechSynthesis'in window)speechSynthesis.cancel();voice=false;$$('[data-speaking]').forEach(el=>{el.removeAttribute('data-speaking');el.setAttribute('aria-pressed','false')})}
 function speak(text,lang='zh',el){
  const same=el&&el.hasAttribute('data-speaking')
  stop();if(same)return
  if(!('speechSynthesis'in window))return toast('当前浏览器没有系统朗读功能')
  const vs=speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(lang))
  if(!vs.length)return toast('没有可用的本机'+(lang==='zh'?'中文':'英文')+'语音，可在系统设置中添加')
  voice=true;if(el){el.setAttribute('data-speaking','');el.setAttribute('aria-pressed','true')}
  const chunks=text.match(/[\s\S]{1,155}(?:[。？！.?!\s]|$)|[\s\S]{1,155}/g)||[]
  const v=vs.find(v=>/zh[-_]CN|en[-_]US/i.test(v.lang))||vs[0]
  chunks.forEach((t,i)=>{
   const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=st.settings.rate
   u.onerror=e=>{if(voice&&e.error!=='canceled'&&e.error!=='interrupted'){stop();toast('本机语音暂不可用')}}
   if(i===chunks.length-1)u.onend=()=>{voice=false;if(el){el.removeAttribute('data-speaking');el.setAttribute('aria-pressed','false')}}
   speechSynthesis.speak(u)
  })
 }
 const mix=arr=>{const seq=arr.slice();for(let i=seq.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[seq[i],seq[j]]=[seq[j],seq[i]]}return seq}
 function theme(){document.documentElement.dataset.night=String(st.settings.night);document.documentElement.style.setProperty('--scale',st.settings.size)}
 const band=(en,title,desc,tools='')=>`<div class="band"><div><div class="eyebrow">${en}</div><h1>${title}</h1><p>${desc}</p></div>${tools}</div>`
 const heading=(en,title,extra='')=>`<div class="section-title row"><div><div class="eyebrow">${en}</div><h2>${title}</h2></div>${extra}</div>`
 const groupTabs=(i,go)=>`<div class="tabs scroller">${parts.map(c=>link(go+'/'+c.i,`<i>${pad(c.i)}</i>${c.name}`,c.i===i?'selected':'' )).join('')}</div>`
 const partOf=c=>parts[c.s.part]
 const status=c=>correct(c)?'done':wrong(c)?'error':st.seen.includes(c.id)?'seen':''
 const badge=c=>correct(c)?ic('check'):wrong(c)?'!':String(c.i+1)
 const cardRow=(c,extra='')=>link('read/'+c.id,`<i class="ord ${status(c)}">${badge(c)}</i><span><strong>${h(c.title)}</strong>${extra?`<small>${h(extra)}</small>`:''}</span><small class="meta">${st.saved.includes(c.id)?ic('save','filled'):''}${st.notes[c.id]?ic('pen'):''}p. ${c.p}</small>`,'card-row')
 const emptyList=text=>`<p class="blank">${h(text)}</p>`
 const home=()=>{
  const cur=by.get(st.last),done=count(all),next=st.run&&st.run.steps.length<3?st.run.id:'meeting'
  return `<section class="hero homehero"><div class="copy"><div class="mast"><span>KEITH JOHNSTONE</span><span>IMPRO</span></div>
   <h1>即兴剧场</h1><p class="subtitle" lang="en">Improvisation and the Theatre</p>
   <p class="blurb">「${Theatre.scene(next).line}」</p><p class="hero-note">${next==='meeting'?'会议桌上，所有人都在等你接下一句。':Theatre.scene(next).where+' · 接着排练「'+Theatre.scene(next).label+'」'}</p>
   <div class="actions">${link('play/'+next,ic('play')+(next==='meeting'&&(!st.run||st.run.steps.length===3)?(st.history.some(r=>r.id==='meeting')?'重看会议与复盘':'试演这场会议'):'继续上次的对话'),'btn bright')}${link('read/'+cur.id,(st.seen.length?'继续精读':'从导言读起')+ic('next'),'btn ghost')}</div></div>
   <img class="theatre-art" src="cover.svg" alt="两张舞台面具一笑一颦，悬在倾斜的跷跷板上"></section>
  <div class="dash grid3">${[['stage','sim','社交模拟器','15 场对话','换个回应，比较两条走向'],['book','contents/'+cur.s.part,'逐节精读','566 张卡','42 个单元，从原书读到现场'],['deck','work','练习室','4 项实验','接话、读脸、改写结尾']].map(([g,r,t,n,d])=>link(r,`<span class="stamp">${ic(g)}</span><div><strong>${t}</strong><small>${n} · ${d}</small></div>${ic('arrow')}`,'hub')).join('')}</div>
  ${st.seen.length||st.history.length?`<div class="resume row"><div><b>${st.seen.length?'上次读到':'从导言开始'}　${h(cur.title)}</b><small>掌握 ${done} / ${all.length} 张卡 · 走过 ${new Set(st.history.map(r=>r.id)).size} / 15 个场景</small>${progress(done,all.length)}</div><div class="actions">${link('review','学习记录','btn pale') }${link('read/'+cur.id,'接着读 '+ic('next'),'btn')}</div></div>`:''}
  ${heading('FIELD NOTES','从哪一幕开始？',link('sim','全部场景 '+ic('arrow'),'textlink'))}
  <div class="grid3">${['scope','joke','date'].map(id=>Impro.stage.preview(Theatre.scene(id))).join('')}</div>
  ${heading('THE BOOK','按原书顺序读',link('contents/0','查看目录 '+ic('next'),'textlink'))}
  <section class="chapters">${parts.map(p=>link('contents/'+p.i,`<i>${pad(p.i)}</i><div><strong>${p.name}</strong> <em>${p.en}</em><p>${p.desc}</p></div><div class="partprogress"><small>${count(p.cards)} / ${p.cards.length} 张</small>${progress(count(p.cards),p.cards.length)}</div>${ic('next')}`,'chapter')).join('')}</section>
  <p class="credit">依据 Keith Johnstone 的 <em>Impro</em> 整理。中文精读为独立讲解，社交剧本和练习是面向日常沟通的延伸。导言由 Irving Wardle 撰写。${link('source/1',window.PAGES?'对照英文原书':'原书对照说明','textlink')}</p>`
 }
 function contents(idx,u){
  const p=parts[+idx]||parts[by.get(st.last).s.part],current=p.units.find(s=>s===LESSONS[+u])||p.units.find(s=>s===by.get(st.last).s)||p.units[0]
  return band('CLOSE READING　/　42 UNITS','逐节精读','从问题出发，答完就能看到理由、现实边界和书中位置。',btn('quiz:part-'+p.i,ic('deck')+' 抽测这部分','btn'))+groupTabs(p.i,'contents')+`<div class="toc-head"><div class="row"><h2>${p.name} <em>${p.en}</em></h2><small>${p.units.length} 单元 · ${p.cards.length} 张卡</small></div><p>${p.desc}</p></div>
   <div class="units">${p.units.map(s=>{let u=LESSONS.indexOf(s),cs=all.filter(c=>c.s===s);return `<details class="unit" id="u${u}" ${s===current?'open':''}><summary><i>${pad(u+1)}</i><span><strong>${s.label}</strong><small>${s.original} · pp. ${s.span.join('–')}</small></span><small class="meta">${count(cs)} / ${cs.length}</small>${ic('down')}</summary>
    <div class="unit-intro"><p>${s.point}</p><div class="actions">${link('read/'+(cs.find(c=>!correct(c))||cs[0]).id,'进入单元 '+ic('next'),'btn small') }${btn('quiz:unit-'+u,'单元抽测','textlink')}</div></div><div class="toc-grid">${cs.map(c=>cardRow(c)).join('')}</div></details>`}).join('')}</div>`
 }
 const orderCache=new Map()
 function shuffled(id,quiz){
  const key=(quiz?'q':'r')+id
  if(!orderCache.has(key))orderCache.set(key,mix([0,1,2]))
  return orderCache.get(key)
 }
 const choices=(c,selected,isQuiz=false)=>{
  const done=Number.isInteger(selected)
  return `<div class="answers">${shuffled(c.id,isQuiz).map((a,i)=>btn((isQuiz?'test':'answer')+':'+a,`<kbd>${i+1}</kbd><span>${h(c.answers[a])}</span>${done&&!a?ic('check'):done&&a===selected?ic('close'):''}`,'choice '+(done?(!a?'right':a===selected?'miss':''):''),done?'disabled':'' )).join('')}</div>
  ${done?`<div class="feedback ${selected===0?'correct':'oops'}" role="status"><b>${selected===0?'答对了':'再看一眼'} </b>${selected===0?'这张卡已记入掌握。':'建议选「'+h(c.answers[0])+'」。已加入错题，可重新练习。'}<p>${h(c.idea)}</p></div>`:''}`
 }
 const turnLink=(c,n)=>all[c.i+n]?link('read/'+all[c.i+n].id,n<0?ic('back')+' 上一张':'下一张 '+ic('next'),'btn '+(n<0?'pale':'')):link(n<0?'contents/0':'review',n<0?'返回目录':'去复习','btn pale')
 function read(id){
  const c=by.get(+id)||by.get(st.last),s=c.s,p=partOf(c),n=c.j+1,has=st.saved.includes(c.id)
  st.last=c.id;mark('seen',c.id);save()
  const answered=answer!==null,show=!st.settings.hidden||reveal
  const assoc=Theatre.scenes.filter(a=>Object.values(a.moves).some(m=>m.a===c.id))
  const lab=({0:2,1:1,2:0,3:1,4:2,5:3,6:2})[p.i]
  return `<div class="crumb row"><div class="path">${link('contents/'+p.i+'/'+c.u,ic('menu')+' '+p.name)}<span>/</span>${s.label}</div><div class="actions">${ib('speak:'+c.id,'mic','朗读讲解') }${ib('bookmark:'+c.id,'save',has?'取消收藏':'收藏',has?'marked':'')}</div></div>
  <div class="read-grid"><div class="read-col"><article class="sheet reading">
    <div class="row"><span class="eyebrow">CARD　${String(c.i+1).padStart(3,'0')} / ${all.length}</span>${link('source/'+c.id,'原书 p. '+c.p+ic('arrow'),'source-link')}</div>
    <h1>${h(c.title)}</h1>
    <div class="row reveal-line"><span>原书观点与例子</span>${btn('hideidea',st.settings.hidden?'恢复讲解':'遮住讲解','textlink','aria-pressed="'+st.settings.hidden+'"')}</div>
    ${!answered?(show?`<p class="lead">${h(c.idea)}</p>`:btn('reveal','先回想，再点此查看讲解','veil')):''}
    <div class="question"><small>情境题 · 单选</small><h2>${h(c.q)}</h2>${choices(c,answer)}</div>
    <div class="row read-controls">${turnLink(c,-1)}${answered?btn('again','重答','textlink'):`<small>${n} / ${s.cards.length}</small>`}${turnLink(c,1)}</div>
  </article>
  <section class="sheet memo"><div class="row"><h3>${ic('pen')} 我的笔记</h3><small id="note-state">${st.notes[c.id]?'已保存在本机':'只在本机保存'}</small></div><textarea id="note" maxlength="3500" rows="3" placeholder="如果是我，下一句怎么说？" aria-label="我的笔记">${h(st.notes[c.id])}</textarea></section></div>
  <aside class="notes-side"><section class="aside-block"><span class="eyebrow">UNIT　${pad(c.u+1)}</span><h3>${s.label}</h3><p>${s.point}</p>${progress(count(s.cards.map(r=>by.get(r[0]))),s.cards.length)}
  <div class="rail">${s.cards.map(([a,_,t],j)=>link('read/'+a,j+1,(a===c.id?'current ':status(by.get(a))),`title="${h(t)}" aria-label="${h(t)}"`)).join('')}</div>
  ${btn('quiz:unit-'+c.u,ic('deck')+' 本单元抽测','textlink')}</section>
  <section class="aside-block boundary"><h3>换到现实里</h3><p>${s.lens}</p></section>
  <section class="aside-block"><h3>单元练习</h3><p>${s.task}</p>${draft(c.u+'-task','这次试出的差别',2)}<div class="stack">${assoc.slice(0,2).map(a=>link('play/'+a.id,ic('stage')+' '+a.label+ic('arrow'),'textlink')).join('')}${link('work/'+lab,'进练习室 '+ic('next'),'textlink')}</div></section></aside></div>`
 }
 const sourceRef=i=>all.findLast(c=>c.id<=i&&c.s.part===window.PAGES?.[i-1]?.[1])||all.find(c=>c.id>=i)||all.at(-1)
 function source(id){
  const n=Math.max(1,Math.min(2313,parseInt(id)||1)),from=by.get(n)||by.get(st.last)
  if(!window.PAGES)return `<div class="source-page">${band('ENGLISH TEXT','对照英文原书','公开版保留学习卡、所有练习和原书定位。选择与精读卡匹配的英文 EPUB，即可在本页查阅与搜索原段。')}
   <article class="sheet"><h2>在本机选择《Impro》</h2><p>Keith Johnstone · <em>Impro: Improvisation and the Theatre</em></p><p>原书只在当前页面的内存中解开，不会上传或写入学习备份。刷新或关闭会清除已载入的原文。其他排版版本仍可按卡上的印刷页码手动翻阅。</p>
   <div class="actions"><label class="btn file">${ic('book')} 选择英文 EPUB<input type="file" id="epub" accept=".epub"></label>${link('read/'+from.id,'返回精读','btn pale')}</div><p id="importmsg" role="status"></p></article></div>`
  const rows=window.PAGES, [p,j]=rows[n-1],pages=[...new Set(rows.map(r=>r[0]))],pg=pages.indexOf(p)
  const jump=m=>rows.findIndex(r=>r[0]===m)+1
  const pp=pages[pg-1],pn=pages[pg+1],text=rows.map(([a,b,k,t],i)=>a!==p?'':`<p id="para${i+1}" class="eng k${k} ${n===i+1?'highlight':''}" lang="en"><button data-do="quote:${i+1}" title="从第 ${i+1} 段找精读卡" aria-label="段落 ${i+1} 的相关学习卡">${i+1}</button>${h(t)}</p>`).join('')
  return `<div class="source-page"><div class="crumb row">${link('read/'+sourceRef(n).id,ic('back')+' 相关精读卡','textlink')}<div class="actions">${ib('sourcetts:'+p,'mic','朗读这一页') }${btn('search:source',ic('search')+' 搜原文','textlink')}</div></div>
  <div class="sheet"><div class="row"><span class="eyebrow">IMPRO　/　${parts[j].en}</span><label class="page-chooser">p. <select id="pg" aria-label="选择印刷页码">${pages.map(x=>`<option value="${jump(x)}" ${x===p?'selected':''}>${x}</option>`).join('')}</select></label></div>
  <div class="prose">${text}</div><div class="row read-controls">${pp?link('source/'+jump(pp),ic('back')+' 上页','btn pale'):'<span></span>'}${link('read/'+st.last,'回到阅读进度','textlink')}${pn?link('source/'+jump(pn),'下页 '+ic('next'),'btn'):'<span></span>'}</div></div><p class="credit">原书自带页码 · 英文段落取自本机版本，跨页内容按页分开。点段号找附近的精读卡。${window.LOCAL_IMPORT?btn('forgetbook','移除本次载入的原文','textlink'):''}</p></div>`
 }

 const groups=[
  ['wrong','错题','答错的题会留在这里。重新答对后自动移出。'],
  ['saved','收藏','在卡片上点书签，留下想再读的内容。'],
  ['notes','笔记','精读时写下的笔记会出现在这里。'],
  ['seen','最近阅读','打开一张卡，从头开始。'],
  ['fresh','未掌握','所有卡片都已答对，可以来轮随机抽测。'],
  ['history','试演记录','完整走过三轮对话，就能回来看分支和结局。']
 ]
 function pool(id){
  const [part,n]=id.split('-')
  if(part==='unit')return all.filter(c=>c.u===+n)
  if(part==='part')return parts[+n]?.cards||[]
  if(part==='notes')return all.filter(c=>st.notes[c.id])
  if(part==='fresh')return all.filter(c=>!correct(c))
  if(['seen','saved','wrong'].includes(id))return st[id].slice().reverse().map(i=>by.get(i))
  return all
 }
 function review(section){
  const chosen=groups.find(g=>g[0]===section)||groups[st.wrong.length?0:st.history.length?5:3],t=chosen[0],cards=pool(t),n=count(all),k=st.quiz
  return band('RECALL　/　NOTES','复习与记录','每张卡最近一次答对时计入掌握。各台设备的进度独立，可用备份接着学。',btn('settings',ic('download')+' 备份与迁移','btn pale'))+
   `<section class="stats"><div><small>已掌握</small><strong>${n} <em>/ 566</em></strong>${progress(n,all.length)}</div><div><small>走过的场景</small><strong>${new Set(st.history.map(r=>r.id)).size} <em>/ 15</em></strong><small>按最近 60 次试演统计</small></div><div class="actions">${k&&!k.done?link('quiz','继续抽测 '+k.results.length+'/'+k.ids.length,'btn'):btn('quiz:all',ic('deck')+' 随机抽测 10 题','btn') }${st.wrong.length?btn('quiz:wrong','重练错题','textlink'):''}</div></section>
   <div class="tabs scroller">${groups.map(([id,name])=>link('review/'+id,name+' <i>'+ (id==='history'?st.history.length:pool(id).length)+'</i>',t===id?'selected':'')).join('')}</div>
   ${t==='history'?Impro.stage.history():cards.length?`<div class="review-head row"><small>${chosen[1]} · 共 ${cards.length} 张</small>${btn('quiz:'+t,'抽测这一组 '+ic('next'),'textlink')}</div><section class="sheet review-list">${cards.map(c=>cardRow(c,t==='notes'?st.notes[c.id].slice(0,160):c.s.label)).join('')}</section>`:emptyList(chosen[2])}
   ${st.history.length||t==='history'?'':link('sim','去社交模拟器 '+ic('next'),'textlink')}`
 }
 function startTest(p){
  const cards=pool(p)
  if(!cards.length)return toast('这组还没有卡片')
  orderCache.clear();st.quiz={ids:mix(cards).slice(0,10).map(c=>c.id),results:[],view:false,done:false}
  save();close();go('quiz')
 }
 function quiz(){
  const q=st.quiz
  if(!q)return band('RECALL','随堂抽测','每次最多抽十道题，不重复。错误的会自动进入错题本。',btn('quiz:all','开始抽测','btn'))
  const n=q.ids.length,l=q.results.length,cs=q.ids.map(id=>by.get(id))
  if(q.done||(!q.view&&l===n)){
   const good=q.results.filter(a=>a===0).length
   return `<div class="narrow">${band('RECALL　/　RESULT','答对 '+good+' / '+n+' 题',good===n?'本轮全对。试试把其中一个动作放到今天的对话里。':'再看一眼当时选了什么，点标题可以回到精读。')}<article class="sheet">${cs.map((c,i)=>cardRow(c,q.results[i]===0?'已答对':'原选「'+c.answers[q.results[i]]+'」 · 建议「'+c.answers[0]+'」')).join('')}<div class="actions read-controls">${good!==n?btn('retrytest','重练本轮错题','btn'):btn('quiz:all','再抽十道','btn')}${link('review','学习记录','btn pale')}</div></article></div>`
  }
  const show=q.view&&l>0,i=show?l-1:l,c=cs[i]
  return `<div class="narrow"><div class="crumb row">${link('review',ic('back')+' 暂停，返回复习','textlink')}<span class="eyebrow">RECALL　${pad(i+1)} / ${pad(n)}</span></div><section class="sheet reading">${progress(l,n)}<p class="meta-line">${partOf(c).name}　/　${c.s.label}</p><h2>${h(c.q)}</h2>${choices(c,show?q.results[i]:null,true)}${show?`<div class="row read-controls">${link('read/'+c.id,'回看精读 '+ic('arrow'),'textlink')}${btn('nexttest',(l===n?'查看结果':'下一题')+ic('next'),'btn')}</div>`:''}</section></div>`
 }
 const settings=()=>{
  const switches=[['night','夜间配色'],['hidden','默认遮住精读讲解'],['clock','模拟器每轮提示 15 秒'],['hints','提前显示回应策略']]
  modal('偏好与学习备份',`<section class="prefs">${[['size','阅读字号',[0.9,1,1.15,1.3]],['rate','本机语速',[0.8,1,1.2,1.5]]].map(([k,t,list])=>`<div class="row"><label for="${k}">${t}</label><select id="${k}" data-pref="${k}">${list.map(v=>`<option value="${v}" ${st.settings[k]===v?'selected':''}>${k==='size'?Math.round(v*100)+'%':v+' ×'}</option>`).join('')}</select></div>`).join('')}
   ${switches.map(([k,t])=>`<label class="row">${t}<input type="checkbox" data-pref="${k}" ${st.settings[k]?'checked':''}></label>`).join('')}</section>
   <section class="transfer"><h3>换一台电脑继续学</h3><p>本站不自动同步。在这里导出《Impro》的进度、笔记、试演和偏好，到另一台电脑导入同一份 JSON。请把含私人记录的文件放在安全的位置。</p><div class="actions">${btn('export',ic('download')+' 导出备份','btn')}<label class="btn pale file">${ic('upload')} 导入备份<input type="file" id="backup" accept="application/json,.json"></label></div><p role="status" id="backupmsg"></p></section>
   <details><summary>快捷键与朗读</summary><p>数字键选择回答，方向键切换精读卡，⌘ / Ctrl + K 打开搜索，Esc 关闭弹窗。朗读仅调用标明在本机运行的系统语音。</p></details>`,'settings')
 }
 function download(name,content,mime='text/plain;charset=utf-8'){
  const url=URL.createObjectURL(new Blob([content],{type:mime})),a=document.createElement('a')
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function backup(){download('Impro-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(st,null,2),'application/json')}
 async function restore(file){
  const box=$('#backupmsg')
  try{
   if(!file||file.size>12000000)throw Error()
   pending=clean(JSON.parse(await file.text()),true)
   if(!box.isConnected||!$('#dialog').open)return
   modal('确认导入这份记录？',`<p>${h(file.name)}</p><div class="callout">已掌握 ${pending.passed.length} 张卡 · ${Object.keys(pending.notes).length} 条笔记 · ${pending.history.length} 次试演</div><p>导入会替换这台设备上《Impro》的现有记录。可先${btn('export','导出当前记录','textlink')}。</p><div class="actions">${btn('restore','确认替换','btn') }${btn('close','取消','btn pale')}</div>`)
  }catch{pending=null;box.textContent='没有导入。请选用本课程导出的完整 JSON 文件。'}
 }
 const searchNames={all:'全部',card:'精读卡',scenes:'场景',notes:'笔记',source:'英文原文'}
 function search(kind){
  searchKind=kind||'all'
  modal('查找内容',`<div class="find-bar">${ic('search')}<input type="search" id="find" autocomplete="off" placeholder="如 地位、会议、Status 或页码" aria-label="查找内容"></div><div class="tabs scroller">${Object.keys(searchNames).filter(k=>k!=='source'||window.PAGES).map(k=>btn('scope:'+k,searchNames[k],k===searchKind?'selected':'')).join('')}</div><div id="hits"></div>`,'finder')
  $('#find').focus();find()
 }
 function find(){
  const query=$('#find').value.trim().toLowerCase(),scope=k=>searchKind===k||searchKind==='all'
  let links=[],total=0
  const add=fn=>{if(++total<=80)links.push(fn())}
  const match=(...txt)=>txt.some(t=>String(t??'').toLowerCase().includes(query))
  if(!query&&searchKind==='all'){$('#hits').innerHTML='<p class="credit">搜一个问题，或从这些主题开始。</p><div class="actions">'+['地位','开玩笑','接纳','搭档','讲故事','面具'].map(t=>btn('term:'+t,t,'chip')).join('')+'</div>';return}
  if(scope('scenes'))for(const s of Theatre.scenes)if(match(s.label,s.kind,s.line,s.setup,s.context,...s.aims,...Object.values(s.moves).map(m=>m.line)))add(()=>link('play/'+s.id,`<i class="ord">${ic('stage')}</i><span><strong>${h(s.label)}</strong><small>${h(s.line)}</small></span>`,'card-row'))
  for(const c of all){
   const note=scope('notes')&&st.notes[c.id]&&match(st.notes[c.id])
   if(note||scope('card')&&(match(c.title,c.idea,c.q,c.s.label,c.s.original,partOf(c).en,partOf(c).name,...c.answers)||+query===c.p))add(()=>cardRow(c,note?st.notes[c.id]:c.idea))
  }
  if(window.PAGES&&scope('source'))window.PAGES.forEach(([p,j,k,t],i)=>{
   if(!match(t)&&+query!==p)return
   add(()=>{let at=Math.max(0,t.toLowerCase().indexOf(query)-25);return link('source/'+(i+1),`<span><strong>${parts[j].en} · p. ${p}</strong><small lang="en">${at?'…':''}${h(t.slice(at,at+155))}</small></span>`,'card-row')})
  })
  $('#hits').innerHTML=`<p class="hint" role="status">${total?'找到 '+total+' 项'+(total>80?'，显示前 80 项，输入更多文字可缩小范围。':''):'没有结果，可以试试更短的词。'}</p>${links.join('')}`
 }


 const here=()=>location.hash.slice(1).split('/').filter(Boolean)
 const go=route=>{if(location.hash==='#'+route)draw();else location.hash='#'+route}
 function draw(stay=false){
  const lastY=scrollY
  stop();Impro.stage.cleanup();Impro.workshop.cleanup()
  if(!stay){answer=null;reveal=false;close()}
  theme();where=here()
  const [page='home',id,param]=where,current=by.get(st.last)
  const nav=[['home','首页'],['sim','社交模拟器'],['contents/'+current.s.part,'逐节精读'],['work','练习室'],['review','复习']]
  const tab={read:'contents',source:'contents',quiz:'review',play:'sim'}[page]||page
  const items=nav.map(([r,name])=>link(r,name,r.split('/')[0]===tab?'active':'',r.split('/')[0]===tab?'aria-current="page"':'')).join('')
  $('#top').innerHTML=`<div class="wrap bar"><a class="brand" href="../../index.html" aria-label="返回总书架" title="返回总书架">${ic('shelf')}<span>书架</span></a>${link('home',`<img src="mark.svg" alt="">即兴剧场`,'wordmark')}<nav aria-label="课程导航">${items}</nav><div class="tools">${ib('search','search','搜索 ⌘ / Ctrl + K') }${ib('settings','tune','偏好与学习备份')}</div></div>`
  const routes={home,read,source,contents,review,quiz,sim:Impro.stage.lobby,play:Impro.stage.play,work:Impro.workshop.work}
  const main=$('#main')
  main.className='wrap '+(Object.hasOwn(routes,page)?page:'home')
  main.innerHTML=(Object.hasOwn(routes,page)?routes[page]:home)(id,param)
  $('#end').innerHTML=`<div class="row wrap"><small>Impro　/　Keith Johnstone · 中文学习手册</small>${btn('settings',ephemeral?'暂时无法保存 · 请导出':'进度保存在此浏览器 · 管理备份','textlink')}</div>`
  document.title=(main.querySelector('h1')?.textContent||'即兴剧场')+' · Impro | 交互式书房'
  if(!stay){
   main.focus({preventScroll:true})
   scrollTo(0,0)
   const spot=page==='source'?$('.highlight'):page==='contents'&&param!=null?$('.unit[open]'):null
   if(spot&&spot.getBoundingClientRect().top>innerHeight*.55)spot.scrollIntoView({block:'center'})
   const selected=$('.tabs .selected',main);if(selected)selected.parentElement.scrollLeft=Math.max(0,selected.offsetLeft-selected.parentElement.offsetLeft-34)
  }else scrollTo(0,lastY)
  Impro.stage.ready();Impro.workshop.ready()
 }
 function grade(id,value){
  mark('passed',id,value===0);mark('wrong',id,value!==0);mark('seen',id);save()
 }
 function act(a,args,el){
  const v=args[0],n=Number(v),q=st.quiz
  if(a==='close')close()
  else if(a==='settings')settings()
  else if(a==='export')backup()
  else if(a==='restore'&&pending){
   Object.assign(st,pending);pending=null;save();close();Impro.stage.reset();Impro.workshop.reset();go('review');if(!ephemeral)toast('已恢复这份学习记录')
  }else if(a==='search')search(v)
  else if(a==='term'){$('#find').value=v;find()}
  else if(a==='scope'){
   searchKind=v;$$('.finder .tabs button').forEach(e=>e.classList.toggle('selected',el===e));find();$('#find').focus()
  }else if(a==='bookmark'){
   mark('saved',n,!st.saved.includes(n));save();draw(true);toast(st.saved.includes(n)?'已加入收藏':'已移出收藏')
  }else if(a==='speak'){
   const c=by.get(n);speak(c.title+'。'+c.idea+' '+c.q,'zh',el)
  }else if(a==='sourcetts')speak(window.PAGES.filter(r=>r[0]===n).map(r=>r[3]).join(' '),'en',el)
  else if(a==='forgetbook'){delete window.PAGES;delete window.LOCAL_IMPORT;draw()}
  else if(a==='quote')go('read/'+sourceRef(n).id)
  else if(a==='hideidea'){st.settings.hidden=!st.settings.hidden;reveal=false;save();draw(true)}
  else if(a==='reveal'){reveal=true;draw(true)}
  else if(a==='again'){orderCache.delete('r'+st.last);answer=null;reveal=false;draw(true)}
  else if(a==='answer'&&answer===null){answer=n;grade(st.last,n);draw(true);showFeedback()}
  else if(a==='quiz'){
   if(q&&!q.done)modal('有一轮抽测还没做完',`<p>共 ${q.ids.length} 题，已答 ${q.results.length} 题。已完成的题目会保留掌握和错题记录。</p><div class="actions">${link('quiz','继续上次抽测','btn')}${btn('replacequiz:'+v,'换一轮','btn pale')}</div>`)
   else startTest(v)
  }else if(a==='replacequiz')startTest(v)
  else if(a==='test'&&q&&!q.view&&q.results.length<q.ids.length){
   const id=q.ids[q.results.length];q.results.push(n);q.view=true;grade(id,n);draw(true);showFeedback()
  }else if(a==='nexttest'&&q&&q.view){
   q.done=q.results.length===q.ids.length;q.view=false;save();draw()
  }else if(a==='retrytest'&&q&&q.done){
   orderCache.clear();st.quiz={ids:q.ids.filter((_,i)=>q.results[i]!==0),results:[],view:false,done:false};save();draw()
  }else if(!Impro.stage.action(a,args,el))Impro.workshop.action(a,args,el)
 }
 function showFeedback(){const e=$('.read-controls');if(e&&e.getBoundingClientRect().bottom>innerHeight)e.scrollIntoView({block:'end'})}
 document.addEventListener('click',e=>{
  const tag=e.target.closest('a')
  if(e.target===$('#dialog')&&e.target.getBoundingClientRect){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}
  if(tag&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&tag.hash){
   if(tag.hash==='#main'){e.preventDefault();$('#main').focus();return}
   close()
   if(tag.hash===location.hash){e.preventDefault();draw()}
   return
  }
  const el=e.target.closest('[data-do]');if(!el||el.disabled)return
  const [a,...args]=el.dataset.do.split(':');act(a,args,el)
 })
 document.addEventListener('input',e=>{
  const el=e.target
  if(el.id==='note'){if(el.value.trim())st.notes[st.last]=el.value;else delete st.notes[st.last];save();$('#note-state').textContent=ephemeral?'暂未保存':'已保存至本机'}
  if(el.dataset.draft)saveDraft(el.dataset.draft,el.value)
  if(el.id==='find')find()
 })
 document.addEventListener('change',e=>{
  const el=e.target,pref=el.dataset.pref
  if(el.id==='pg')go('source/'+el.value)
  if(el.id==='backup'&&el.files[0])restore(el.files[0])
  if(pref){st.settings[pref]=el.type==='checkbox'?el.checked:Number(el.value);save();draw(true)}
 })
 document.addEventListener('keydown',e=>{
  if(e.isComposing||e.repeat)return
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();return}
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.target.closest('input,select,textarea,[contenteditable]')||$('#dialog').open)return
  if(/^[1-4]$/.test(e.key))$$('.answers button:not(:disabled),.replies button:not(:disabled)')[+e.key-1]?.click()
  if(where[0]==='read'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const c=all[by.get(st.last).i+(e.key==='ArrowRight'?1:-1)];if(c)go('read/'+c.id)}
  if(where[0]==='quiz'&&e.key==='ArrowRight')$('[data-do=nexttest]')?.click()
 })
 if('speechSynthesis'in window)speechSynthesis.getVoices()
 if('scrollRestoration'in history)history.scrollRestoration='manual'
 window.addEventListener('pagehide',stop)
 window.addEventListener('hashchange',()=>draw())
 window.addEventListener('DOMContentLoaded',()=>{
  $('#dialog').addEventListener('close',()=>{if(dialogFocus?.isConnected)dialogFocus.focus({preventScroll:true})})
  draw()
 })
 return {$,$$,h,pad,ic,btn,link,ib,by,all,parts,st,save,draft,saveDraft,toast,modal,close,speak,go,here,draw,band,heading,emptyList,download,progress,mix,clean}
})()
