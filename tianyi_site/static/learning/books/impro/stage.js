'use strict'
Impro.stage=(()=>{
 const {$,$$,h,pad,ic,btn,link,ib,by,st,save,draft,toast,modal,close,speak,go,here,draw,band,heading,emptyList,download}=Impro
 const {scene,scenes,lanes,words,tones,calc,ordered}=Theatre
 const index=s=>pad(1+scenes.indexOf(s)),colors=['#f39876','#edbc63','#8fcbbc','#c5a3da','#ecaf9c','#b1bfea']
 const kinds=[...new Set(scenes.map(s=>s.kind))]
 const cat=s=>kinds.indexOf(s.kind),color=s=>colors[cat(s)]
 const copy=r=>({id:r.id,aim:r.aim,steps:r.steps.map(x=>({...x})),at:r.at})
 const fresh=s=>({id:s.id,aim:0,steps:[],at:Date.now()})
 const date=t=>new Date(t).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
 let tone=0,interval=null,tickBase=0,activeStep='',activeText='',locked=0,unstarted=null
 function reset(){tone=0;activeStep='';activeText='';unstarted=null;locked=0;cleanup()}
 function cleanup(){clearInterval(interval);interval=null}
 function ready(){
  const clock=$('#beat')
  if(!clock)return
  const tick=()=>{const n=Math.max(0,15-Math.floor((Date.now()-tickBase)/1000));clock.textContent=n?n+' 秒':'慢慢想';if(!n)cleanup()}
  tick();if(clock.textContent!=='慢慢想')interval=setInterval(tick,350)
 }
 const toneName=k=>tones[k][0]
 const cardLink=id=>{const c=by.get(id);return c?link('read/'+id,ic('book')+h(c.title)+' · p. '+c.p,'textlink'):''}
 // A pair of paper silhouettes. Tilt and brow are stage cues, not a reading of real faces.
 function profile(n,heat=3,side=false,tint='#ffda95',tilt=0){
  const hair=['M24 72Q8 32 21 18Q46-4 86 15L76 27 49 31 43 51Q35 41 30 49L36 65Z','M10 89Q2 69 14 27Q22-4 59 7Q71 8 80 29L49 20Q41 42 38 55Q30 41 28 55L34 83Z','M19 70Q5 60 12 47Q4 38 17 29Q14 15 34 15Q43 0 58 12Q81 8 80 28L64 26 57 34 41 34 39 54Q24 35 29 58Z','M15 80Q28 60 16 41Q9 19 25 9Q39-1 66 13L85 11Q86 22 69 25L50 39 43 36 39 58 27 59 34 78Z'][Math.abs(n)%4]
  const fill=side?'#46345c':'#242036',brow=heat>3?5:heat<2?-3:1
  return `<g transform="translate(${side?105:0} 0) scale(${side?-1:1} 1)"><path d="M-5 117Q8 82 34 80L55 78Q79 83 94 117Z" fill="${side?'#f3b866':tint}"/><g transform="rotate(${tilt} 49 58)">
   <path d="M29 82 30 48Q19 13 51 13Q73 11 73 35L85 53 76 56 73 71Q72 76 55 75L56 89 34 94Z" fill="${side?'#f88869':'#ffe1ac'}"/>
   <path d="${hair}" fill="${fill}"/><path d="M38 50Q28 43 28 53Q28 60 35 62" fill="${side?'#f88869':'#ffe1ac'}"/>
   <path d="M55 35l13 ${brow}M62 ${heat<3?62:65}q5 ${heat<3?5:heat===3?0:-5} 13 0" fill="none" stroke="${fill}" stroke-linecap="round" stroke-width="2.4"/><circle cx="65" cy="45" r="2.8" fill="${fill}"/>
   ${n%3===0?`<g fill="none" stroke="${fill}" stroke-width="2"><path d="m37 44 18 1"/><circle cx="64" cy="45" r="9"/></g>`:''}
   <path d="m35 80 18 10-12 8z" fill="${fill}"/></g><path d="M16 114 29 89m-6 28 10-21" stroke="#302842" stroke-width="2" opacity=".34"/></g>`
 }
 function face(s,val=s.base){
  return `<svg viewBox="0 0 110 112" class="face" aria-hidden="true">${profile(scenes.indexOf(s),val[1],false,color(s),(val[0]-3)*2)}</svg>`
 }
 function balance(val,s=scenes[0]){
  const rise=(val[0]-3)*4.6
  return `<svg viewBox="0 0 260 125" class="seesaw" aria-hidden="true">
  <path d="M14 120H246" stroke="currentColor" stroke-dasharray="2 5" opacity=".28"/>
  <path d="M110 119 130 88l20 31Z" fill="#d7a549"/><circle cx="130" cy="96" r="4" fill="#ffebb7"/>
  <g transform="translate(19 ${9+rise}) scale(.72)">${profile(scenes.indexOf(s),val[1],false,color(s),(val[0]-3)*2)}</g>
  <g transform="translate(165 ${9-rise}) scale(.72)">${profile(1,Math.max(0,val[1]-1),true,'',-(val[0]-3)*2)}</g>
  <path d="M14 ${93+rise*1.55} 246 ${93-rise*1.55}" stroke="currentColor" stroke-linecap="round" stroke-width="5"/>
  <path d="M127 25h7m-4-4v8M112 40h4m-2-2v4M147 45h5m-2-2v4" stroke="currentColor" opacity=".5" stroke-width="2"/></svg>`
 }
 function preview(s){
  const done=st.history.filter(r=>r.id===s.id).length,curr=st.run?.id===s.id&&st.run.steps.length<3
  return link('play/'+s.id,`<div class="ticket-top"><small><i></i>　${s.kind}　/　${index(s)}</small><span>${curr?'进行中':done?'已试演 '+done+' 次':s.where}</span></div><h3>${s.label}</h3><p>「${s.line}」</p><div class="ticket-end"><b>${curr?'继续第 '+(st.run.steps.length+1)+' 轮':done?'查看复盘':'进入场景'} ${ic('next')}</b>${face(s)}</div>`,'ticket','style="--tag:'+color(s)+'"')
 }
 function history(){
  return !st.history.length?emptyList('还没完成整场试演。完整走过三轮，随时可以回来看。')+link('sim','去社交模拟器 '+ic('next'),'btn'):`<section class="sheet history">${st.history.map((r,i)=>{
    const d=calc(r),s=d.s
    return `<div class="record row"><div><small>${date(r.at)} · ${s.kind}</small><h3>${s.label}</h3><p>${d.record.map(x=>words[x.m.style]).join(' → ')}</p></div>${btn('record:'+i,'看复盘 '+ic('next'),'btn pale small')}</div>`
   }).join('')}</section>`
 }
 function lobby(group){
  const k=+group||0,selected=kinds[k-1],list=selected?scenes.filter(s=>s.kind===selected):scenes,r=st.run
  return band('SOCIAL REHEARSAL　/　15 SCENES','社交模拟器','下一句你怎么接？选措辞和语气，走过三轮，再回到某一句换个说法。',btn('rules',ic('stage')+' 玩法与局限','btn pale'))+
   (r&&r.steps.length<3?`<div class="resume row"><div><strong>${scene(r.id).label}</strong><small>上次停在第 ${r.steps.length+1} 轮</small></div>${link('play/'+r.id,'继续试演 '+ic('play'),'btn')}</div>`:'')+
   `<div class="row scene-filters"><div class="tabs scroller">${['全部',...kinds].map((v,j)=>link(j?'sim/'+j:'sim',v+' <i>'+scenes.filter(s=>!j||s.kind===v).length+'</i>',j===(selected?k:0)?'selected':'')).join('')}</div>${link('review/history',ic('clock')+' 试演记录','textlink')}</div><div class="grid3 tickets">${list.map(preview).join('')}</div><p class="credit">剧本原创，借用书中关于地位、接受和叙事的观察。你随时可以停下或重演。在现实里，拒绝和离开都是可行选择。</p>`
 }
 function rules(){
  modal('一场三轮，随时重演',`<div class="explain"><h3>先给自己一个目标</h3><p>选最想照顾的事，复盘时检查收尾有没有回应它。目标不改动剧本，也不会合成一个社交分数。</p>
  <h3>选说法，再看反应</h3><p>措辞决定对方的下一句和后续选项。语气会改变舞台动作和局势，同一句话可能显得从容、犹豫或轻慢。输入自己的话后，请自己挑最接近的选项，程序只按所选剧本推演。</p>
  <h3>四个角度放在一起看</h3><p>谁掌握话轮、现场紧张程度、在场者怎么理解、以后合作是否顺手。标记是编写剧本时设定的相对位置，移动到端点就停。多拿话权也可能让合作更难。独处时，旁观视角是当事人事后的印象。</p>
  <h3>看看另一种可能</h3><p>结束后可从任意轮再走一遍。想观察语气，就维持措辞不变。复盘会标出第一次分岔及两条路径的差异。</p><p class="callout">人物与反应都是虚构的。台词用来排练，现实中的人不一定这样回应。遇到威胁、羞辱或强迫，优先保护自己的安全和边界。</p></div>`)
 }
 function meters(v,prior){
  return `<div class="meters">${lanes.map(([name,left,right,caption],j)=>{
    const n=v[j],before=prior?.[j],moved=before!=null&&before!==n
    return `<div class="meter m${j}"><div class="row"><b>${name}</b><span>${caption[n]} ${moved?' <i title="上轮'+caption[before]+'">'+(n>before?'→':'←')+'</i>':''}</span></div>
    <div class="gauge" aria-hidden="true">${moved?'<i class="prior" style="left:'+before*100/6+'%"></i>':''}<i class="dot" style="left:${n*100/6}%"></i></div>
    <div class="ends row"><span>${left}</span><span>${right}</span></div></div>`
   }).join('')}</div>`
 }
 const crowd=d=>d.last?.crowd||d.s.crowd[d.val[2]===3?1:d.val[2]<3?0:2]
 function pulse(d){
  const v=d.val,last=d.last
  if(!last)return ''
  const signals=lanes.map(([name,,,labels],i)=>{
   const n=v[i],shift=n-last.prev[i]
   return '<span><small>'+['话轮','气氛','印象','合作'][i]+'</small>'+labels[n]+(shift?(shift>0?' →':' ←'):'')+'</span>'
  }).join('')
  return btn('pulse',signals+ic('arrow'),'pulse','aria-label="查看本轮四项变化与旁观者反应"')
 }
 function panel(d){
  const {s,val,last}=d
  return `<aside class="board"><div class="row"><b>现场观察</b>${btn('rules','怎么看？','textlink')}</div>
   <div class="seesaw-box">${balance(val,s)}<div class="row"><span>${s.who}</span><span>你</span></div></div>
   ${meters(val,last?.prev)}
   <div class="crowd"><small>${ic('chat')} ${s.watch}</small><p>${crowd(d)}</p></div>
   <small class="caption">剧本推演 · 空心标记是上一轮位置</small></aside>`
 }
 const crumb=(s,r,done)=>`<div class="crumb row"><div class="path">${link('sim',ic('back')+' 全部场景')}<span>/</span>${s.kind}　${index(s)}</div><div class="actions">${r.steps.length&&!done?btn('undo',ic('again')+' 退一轮','textlink'):''}${btn('rules','玩法','textlink')}${ib('settings','tune','语气提示与计时设置')}</div></div>`
 function analysis(x){
  const {m,ref,reason,step}=x
  return `<div class="analysis"><p><b>${words[m.style]}</b>　${m.why}</p><p><b>${toneName(step.t)}</b>　${reason}</p><div class="actions">${cardLink(m.a)}${step.t&&ref!==m.a?cardLink(ref):''}</div></div>`
 }
 function beat(x,s,full=false){
  const {m,step}=x
  return `<article class="beat"><div class="turn-title row"><small>第 ${x.ix+1} 轮　·　${words[m.style]}</small>${btn((full?'redo:':'backto:')+x.ix,ic('again')+' 从这里重演','textlink')}</div>
   <p class="their"><b>${s.who}</b>${x.prompt}</p>${step.own?`<p class="mydraft"><b>草稿</b>${h(step.own)}</p>`:''}
   <p class="myline"><b>你 · ${toneName(step.t)}</b>${m.line}</p>
   <p class="their"><b>${s.who}</b>${m.npc}</p>${x.cue?`<p class="cue">${x.cue}</p>`:''}
   ${analysis(x)}<details><summary>查看这一轮的四项变化</summary><div class="mini-meters">${meters(x.val,x.prev)}</div><p>${s.watch} · ${x.crowd}</p></details></article>`
 }


 function session(s){
  if(st.run?.id===s.id)return st.run
  if(unstarted?.id===s.id)return unstarted
  const last=st.history.find(r=>r.id===s.id)
  if(last)return copy(last)
  return unstarted=fresh(s)
 }
 function play(id){
  const s=scene(id)
  if(!s)return lobby()
  const r=session(s),d=calc(r),n=r.steps.length,{last}=d
  if(d.final)return debrief(r,d)
  const key=[id,r.at,...r.steps.map(t=>t.k+t.t)].join(':')
  if(activeStep!==key){activeStep=key;tone=r.base?.steps[n]?.t??0;activeText=r.base?.steps[n]?.own||'';tickBase=Date.now()}
  const opts=ordered(s,r.steps),was=r.base?.steps[n]
  return crumb(s,r,false)+`<div class="stage-grid"><div class="stage-col">
    <div class="stage-head row"><div><div class="eyebrow">${s.where}</div><h1>${s.label}</h1></div><div class="counter"><div>${[0,1,2].map(j=>`<i class="${n>j?'past':n===j?'on':''}"></i>`).join('')}</div>第 ${n+1} / 3 轮</div></div>
    ${n?`<details class="recap"><summary>本场情境与前面 ${n} 轮对话</summary><p>${s.setup} ${s.context}</p>${d.record.map(x=>beat(x,s)).join('')}</details>`:
     `<p class="setup">${s.setup} ${s.context}</p>`}
    <div class="aim-row">${ic('pin')}<label for="aim">这次想</label><select aria-label="本场目标" id="aim">${s.aims.map((a,i)=>`<option value="${i}" ${i===r.aim?'selected':''}>${a}</option>`).join('')}</select></div>
    ${last?`<p class="echo"><b>你 · ${toneName(last.step.t)}</b>${last.m.line}</p>`:''}
    <section class="speech" style="--tag:${color(s)}">${face(s,d.val)}<div><div class="row"><small>${s.who}</small>${ib('listenline','mic','朗读对方台词')}</div><h2>${last?last.m.npc:s.line}</h2>${last?.cue?`<p>${last.cue}</p>`:''}</div></section>
    ${pulse(d)}${last?`<details class="explain-turn" ${st.settings.hints?'open':''}><summary>${ic('dot')} 上一句改变了什么？<span>${words[last.m.style]} · ${toneName(last.step.t)}</span></summary>${analysis(last)}<p class="after-crowd">${s.watch}　${last.crowd}</p></details>`:''}
    ${was?`<div class="previous"><small>上一版 · ${toneName(was.t)}</small>${s.moves[was.k].line}</div>`:''}
    <div class="delivery row"><span>怎么说</span><div class="options">${tones.map(([t,desc],i)=>btn('tone:'+i,t,'chip '+(tone===i?'selected':''),'title="'+desc+'" aria-pressed="'+(tone===i)+'"')).join('')}</div></div>
    <div class="reply-title row"><strong>你会怎么接？</strong><div class="actions">${st.settings.clock?`<small class="timer">${ic('clock')} <span id="beat"></span></small>`:''}${btn('own',ic('pen')+' 先自己写','textlink')}</div></div>
    <div class="own" ${activeText?'':'hidden'}><textarea rows="2" id="own" maxlength="400" aria-label="用自己的话排练" placeholder="写下第一反应，再选最像的一句试演…">${h(activeText)}</textarea><small>草稿留在本机复盘。请选择最接近的剧本台词，程序不会分析自由文本。</small></div>
    <div class="replies">${opts.map((k,i)=>{const m=s.moves[k];return btn('respond:'+k,`<kbd>${i+1}</kbd><span>${m.line}</span>${st.settings.hints?`<small>${words[m.style]}</small>`:ic('next')}`,'reply')}).join('')}</div>
    <p class="caption">选一句接着演 · 数字键也可选 · 语气影响动作和局势，措辞决定下一句</p>
   </div>${panel(d)}</div>`
 }
 function compare(a,b){
  const olds=calc(a),now=calc(b),{s}=now
  const i=a.steps.findIndex((t,i)=>t.k!==b.steps[i].k||t.t!==b.steps[i].t)
  const head=i<0?'两次的剧本台词和语气相同。':`第 ${i+1} 轮开始不同。${a.steps[i].k===b.steps[i].k?'先变的是语气。':'先变的是措辞'+(a.steps[i].t!==b.steps[i].t?'和语气。':'。')}`
  const block=(d,name,run)=>`<section><div class="row"><h3>${name}</h3><small>${d.aims[run.aim]?'收尾回应了':'收尾未回应'}「${s.aims[run.aim]}」</small></div>
    ${d.record.map((x,j)=>`<div class="mini-line ${j===i?'fork':''}"><small>${pad(j+1)}　${toneName(x.step.t)}</small><p>${x.m.line}</p><small>${s.who} · ${x.m.npc}</small></div>`).join('')}
    <div class="outcome"><b>后来</b><p>${d.final.future}</p></div><p>${s.watch} · ${crowd(d)}</p></section>`
  return `<section class="compare">${heading('REPLAY','两种走向')}<p>${head} 留意旁观者的反应，再看事情落在谁手里。</p>
    <div class="twins">${block(olds,'上一版',a)}${block(now,'这一版',b)}</div><div class="compare-row legend"><span>上一版</span><b>散场时</b><span>这一版</span></div>${lanes.map(([name,,,vals],j)=>`<div class="compare-row ${olds.val[j]===now.val[j]?'':'diff'}"><span>${vals[olds.val[j]]}</span><b>${name}</b><span>${vals[now.val[j]]}</span></div>`).join('')}
    <div class="actions">${btn('reverse',ic('swap')+' 切换到上一版复盘','textlink')}</div></section>`
 }
 function debrief(r,d){
  const {s,last,final}=d,goals=d.aims,idx=scenes.indexOf(s)
  return crumb(s,r,true)+`<div class="stage-grid"><div class="stage-col"><div class="ending" style="--tag:${color(s)}">
    <div class="eyebrow">AFTER THE SCENE　/　${index(s)}</div><h1>${s.label} · 复盘</h1>
    <small>${s.who} 最后说</small><h2>「${final.npc}」</h2>${last.cue?`<p class="direction">${last.cue}</p>`:''}
    <div class="future"><b>后来</b><p>${final.future}</p></div></div>
    ${pulse(d)}<section class="goal-review"><div class="row"><strong>这句收尾照顾到了什么？</strong>${btn('rules','如何判断','textlink')}</div><ul>${s.aims.map((a,i)=>`<li class="${r.aim===i?'pinned':''}">${goals[i]?ic('check'):'<i></i>'}${a}${r.aim===i?'<small>本轮目标</small>':''}<span>${goals[i]?'已提及':'留待跟进'}</span></li>`).join('')}</ul><p class="hint">这里只看最后一句有没有处理这件事。前面的边界、回应和补救，见逐轮回放。</p></section>
    <div class="replay-box"><h3>${ic('again')} 换一句试试</h3><p>从选中的一轮重新开始。保留此前对话，结束时并排比较。</p><div class="actions">${d.record.map((x,i)=>btn('redo:'+i,'第 '+(i+1)+' 轮 · '+words[x.m.style],i?'btn pale small':'btn small')).join('')}</div></div>
    ${r.base?compare(r.base,r):''}
    ${heading('TRANSCRIPT','逐轮回放',btn('script',ic('download')+' 导出复盘','textlink'))}
    <section class="sheet transcript">${d.record.map(x=>beat(x,s,true)).join('')}</section>
    <section class="sheet memo"><div class="row"><h3>${ic('pen')} 留给下一次的自己</h3><small>本场共用 · 本机保存</small></div>${draft('journal-'+s.id,'现实里，我想保留哪一句？对方没有按剧本走时，我还可以怎么做？')}</section>
    <div class="actions read-controls">${btn('restart','全新开始','btn pale')}${link('play/'+scenes[(idx+1)%scenes.length].id,'下一场 · '+scenes[(idx+1)%scenes.length].label+ic('next'),'btn')}</div>
   </div>${panel(d)}</div>`
 }
 function exportRun(r){
  const text=v=>{
   const {s,record,final,val,aims}=calc(v)
   return [s.label+' · '+date(v.at),'想练习「'+s.aims[v.aim]+'」　'+(aims[v.aim]?'收尾已提及':'留待跟进'),s.setup,s.context,...record.map(x=>[
     '\n第 '+(x.ix+1)+' 轮',s.who+'　'+x.prompt,x.step.own?'我的草稿　'+x.step.own:'','我 · '+toneName(x.step.t)+'　'+x.m.line,s.who+'　'+x.m.npc,x.cue,words[x.m.style]+'　'+x.m.why,x.reason,'关联精读　'+by.get(x.m.a).title+' p. '+by.get(x.m.a).p
   ].filter(Boolean).join('\n')),'\n后来　'+final.future,lanes.map(([a,,,t],i)=>a+'　'+t[val[i]]).join('\n')].join('\n')
  }
  download('Impro-'+r.id+'-'+r.at+'.txt',['《Impro》社交模拟器 · 虚构剧本复盘',text(r),r.base?'\n—— 上一版 ——\n'+text(r.base):'','\n我的备忘',st.drafts['journal-'+r.id]||''].join('\n'))
 }
 function setRun(r){
  st.run=r;unstarted=null;activeStep='';save();go('play/'+r.id)
 }
 function confirmSwitch(r,fn){
  if(st.run?.steps.length&&st.run.steps.length<3&&st.run.id!==r.id){
   unstarted=r;pendingFn=fn
   modal('切换试演场景？',`<p>「${scene(st.run.id).label}」还有 ${3-st.run.steps.length} 轮。切换后，这次未完成的对话将被替换，已经完成的复盘会保留。</p><div class="actions">${btn('swapscene','切换并继续','btn')}${link('play/'+st.run.id,'回到上一场','btn pale')}</div>`)
  }else fn()
 }
 let pendingFn=null
 document.addEventListener('input',e=>{if(e.target.id==='own')activeText=e.target.value})
 document.addEventListener('change',e=>{
  if(e.target.id==='aim'){
   const r=session(scene(here()[1]));r.aim=+e.target.value
   if(st.run===r)save()
  }
 })
 function action(a,args,el){
  const val=args[0]
  if(a==='rules'){rules();return true}
  if(a==='swapscene'){const cb=pendingFn;pendingFn=null;close();if(cb)cb();return true}
  if(a==='record'){const v=copy(st.history[+val]);confirmSwitch(v,()=>setRun(v));return true}
  if(here()[0]!=='play')return false
  const s=scene(here()[1]);if(!s)return false
  const r=session(s),d=calc(r)
  if(a==='pulse')modal('现场观察',panel(d))
  else if(a==='own'){const e=$('.own');e.hidden=!e.hidden;if(!e.hidden)$('#own').focus()}
  else if(a==='tone'){tone=+val;$$('.delivery button').forEach(e=>{e.setAttribute('aria-pressed',String(e===el));e.classList.toggle('selected',e===el)})}
  else if(a==='listenline')speak(d.last?.m.npc||s.line,'zh',el)
  else if(a==='respond'){
   if(Date.now()<locked||!ordered(s,r.steps).includes(val))return true
   const step={k:val,t:tone,own:activeText.trim()}
   confirmSwitch(r,()=>{
    locked=Date.now()+220;r.steps.push(step);r.at=Date.now()
    if(r.steps.length===3)st.history=[copy(r),...st.history].slice(0,60)
    setRun(r)
   })
  }else if(a==='undo'||a==='backto'){
   const n=a==='undo'?r.steps.length-1:+val,prev=r.steps[n]
   r.steps=r.steps.slice(0,n);setRun(r)
   if(prev){tone=prev.t;activeText=prev.own||'';draw(true)}
  }else if(a==='redo')confirmSwitch(r,()=>setRun({id:s.id,aim:r.aim,steps:r.steps.slice(0,+val),at:Date.now(),base:copy(r)}))
  else if(a==='restart')confirmSwitch(r,()=>setRun(fresh(s)))
  else if(a==='reverse'&&r.base)confirmSwitch(r,()=>setRun({...copy(r.base),base:copy(r)}))
  else if(a==='script')exportRun(r)
  else return false
  return true
 }
 return {lobby,play,history,action,preview,balance,ready,cleanup,reset}
})()
