'use strict'
Impro.workshop=(()=>{
 const {$,$$,h,pad,ic,btn,link,by,st,save,draft,saveDraft,toast,draw,band,heading,here,modal,close,mix}=Impro
 const names=['地位跷跷板','拒绝也能接话','两次三十秒','静止的脸']
 const intros=['保留一句台词，只换一个动作，观察谈话的位置怎样移动。','把「是否答应要求」和「是否接住事实」分开做两次选择。','第一轮追着联想跑。第二轮回头捡一件旧东西，用它写出结尾。','脸没有改一笔。换一个前镜头，看看自己给它读出了什么。']
 const related=id=>link('read/'+id,ic('book')+' '+h(by.get(id).title)+' · p. '+by.get(id).p,'textlink')
 const foot=(ids,scene,title)=>`<div class="work-foot"><small>从书里读回来</small><div class="actions">${ids.map(related).join('')}</div>${link('play/'+scene,ic('play')+' 试演「'+title+'」','btn pale small')}</div>`
 const notes=(k,t)=>`<div class="memo sheet"><div class="row"><h3>${ic('pen')} ${t}</h3><small>本机保存</small></div>${draft('work-'+k+'-0','写下自己试出来的差别…')}</div>`
 const group=(arr,i,a)=>`<div class="options">${arr.map((t,j)=>btn(a+':'+j,h(t),'chip '+(i===j?'selected':''),'aria-pressed="'+(i===j)+'"')).join('')}</div>`
 const signals=[
  ['开口时机',['等到对方点头','在句号后接','抢在句尾'],['让对方批准开口，像在请示。','句与句形成轮换。','抢先拿住话轮，也可能增加摩擦。']],
  ['头部动作',['反复点头','自然转向','停稳再说'],['连续给出回应，容易把节奏交给对方。','让动作跟着说话对象走。','减少小动作，给下一句一个明确的起点。']],
  ['话说完后',['急着补充','正常换气','停一下再听'],['像是需要对方赶快确认，结束权又递了回去。','保留自然的空档。','不急着把空白填满，留出等待的分量。']]
 ]
 let moves=[1,1,1],remembered=null,sit=0,accept=-1,join=-1,round=0,seconds=[30,30],began=0,remain=0,timer=null,cue=0,mask=0
 function sample(arr){
  const shift=arr.reduce((a,v)=>a+v,0)-3
  return {shift,v:[shift+3,arr[0]===2?5:3,3,3],label:['由对方安排','更多在等对方','略向对方倾斜','轮流引导','你开始安排','你领着说','你控制节奏'][shift+3],body:arr.map((v,i)=>signals[i][1][v]).join(' · ')}
 }
 function seesaw(){
  const v=sample(moves),a=remembered&&sample(remembered),dif=remembered?moves.filter((n,i)=>n!==remembered[i]).length:0
  return `<div class="lab-grid"><div class="lab-dark"><div class="eyebrow">ONE LINE</div><h2>「我们再看一遍，好吗？」</h2>${Impro.stage.balance(v.v)}<div class="row"><span>搭档</span><span>你</span></div><h3>${v.label}</h3><p>约定的舞台读法。一个人也许在表示专注，另一人可能看成不耐烦。</p></div>
   <div class="sheet knobs">${signals.map(([t,arr,why],i)=>`<div><h3>${t}</h3>${group(arr,moves[i],'gesture:'+i)}<small>${why[moves[i]]}</small></div>`).join('')}<div class="actions">${btn('remember',a?'改存当前动作':'记下这一遍','btn small')}${btn('neutral','还原动作','textlink')}</div></div></div>
   ${a?`<section class="sheet comparison"><h3>两次连起来读</h3><p>前一遍　${a.body}　→　<b>${a.label}</b></p><p>这一遍　${v.body}　→　<b>${v.label}</b></p><div class="callout">${dif===0?'现在只改一项，台词一字不动。':dif>1?'这次改了 '+dif+' 项。试着只保留一个变化，找出哪个动作最显眼。':a.shift===v.shift?'有一处动作不同，观察它的时机。':'只有「'+signals[moves.findIndex((n,i)=>n!==remembered[i])][0]+'」变了。请搭档闭眼听一遍，再睁眼看一遍，感觉一样吗？'}</div></section>`:''}
   ${notes(0,'哪一个动作最影响我？')}${foot([151,271,279,291],'interrupt','第三次被抢话')}`
 }
 const requests=[
  ['同事把电脑递给你','我六点得去接孩子，能替我做完整场演示吗？','六点接孩子这件事我听到了。','陪你走一遍提纲，还是我接第一段？','我能讲前十分钟，后半场需要另找人。','我来讲全场，五点半把最后的数字一起核一下。','行了，我接。','不行，我有事。'],
  ['朋友还在笑','你上次的相亲太逗了，我能在群里讲吗？','我明白你是想把气氛带起来。','我可以自己讲个别的故事。','这件事请别讲。我可以自己讲个别的故事。','我自己发那段不带人名的描述，你可以接着聊那家餐馆。','随你。','别讲。'],
  ['搭档在排练时提议','你看，窗外全是雪。我们冲出去吧？','这么大的雪，脚印很快就没了。','我们从门口看是谁留下了这一串脚印。','我不出去。把灯关掉，我们跟着脚印看。','走，我去拿灯，你盯着那串脚印。','好啊。咱们今天练什么？','哪来的窗户？']
 ]
 function take(){
  const [where,line,fact,,no,yes,plainY,plainN]=requests[sit],done=accept!==-1&&join!==-1
  const reply=join?fact+(accept?yes:no):accept?plainY:plainN
  const why=join?(accept?'接下请求后，补上一个可执行的下一步。':'保留对方给出的事实，拒绝要求，再给出一项自己愿意做的事。'):(accept?'嘴上答应，并没有说明你接下哪部分或下一步做什么。':'谈话可以在这里停下。舞台上这可能让搭档少了一条线，现实里，直接拒绝完全够用。')
  return `<div class="tabs scroller">${['同事求救','朋友打趣','雪夜排练'].map((v,i)=>btn('situation:'+i,v,i===sit?'selected':'')).join('')}</div>
   <section class="sheet consent"><small>${where}</small><h2>「${line}」</h2>
    <div class="row"><b>一　答应请求吗？</b>${group(['拒绝','答应'],accept,'accept')}</div>
    <div class="row"><b>二　接住事实往下走吗？</b>${group(['到此为止','接住再递'],join,'join')}</div>
    <div class="callout" aria-live="polite">${done?`<small>一种可能的接法</small><h3>${reply}</h3><p>${why}</p>${btn('flip','只换第二个选择 '+ic('swap'),'textlink')}`:'做完两个选择，可以试读合成的回应。'}</div>
    <p class="hint">「接住」是看见对方递来的处境。要不要满足对方、要不要继续说，都由你决定。涉及隐私时，不能把别人的信息当成自己有权给出的材料。</p>
   </section>${notes(1,'如果用我自己的口吻')}${foot([1082,1088,1089,1157],'joke','玩笑过了界')}`
 }
 const cues=[
  ['雨夜，末班车过站不停。','一张过期车票','黑伞','车票背面是司机画的路线。她把伞倒过来接雨，墨水晕开，露出旧车库的地址。'],
  ['闭馆铃响了，借书台下有人轻轻拍手。','蓝色借书卡','哑掉的铃铛','她用卡角拨开卡住的铃舌。那人又拍了两下，原来在等她回一个节拍。'],
  ['生日聚会开场，桌上多了一张名牌。','没有点燃的蜡烛','一把旧钥匙','她用钥匙在蜡上刻了个名字。大家认得那是去年替她开门的人，便把空位让了出来。']
 ]
 function cleanup(){
  if(began){seconds[round]=Math.max(0,remain-(Date.now()-began)/1000);began=0}
  clearInterval(timer);timer=null
 }
 function updateClock(){
  const el=$('#countdown');if(!el)return cleanup()
  const left=Math.max(0,Math.ceil(remain-(Date.now()-began)/1000))
  el.textContent=left+' 秒'
  if(!left){cleanup();$('#timerbtn').textContent='再计 30 秒';toast('时间到，写完这一句再停。')}
 }
 function story(){
  const [open,a,b,example]=cues[cue],id=round+1,entries=[1,2].map(n=>st.drafts['work-2-'+n]||'')
  return `<section class="sheet writing"><div class="row"><small>开场 · 提示 ${cue+1} / 3</small>${btn('cue','换一个开场 '+ic('swap'),'textlink')}</div>
   <h2>${open}</h2><div class="actions"><span class="tag">${a}</span><span class="tag">${b}</span></div>
   <div class="tabs">${['01　自由续写','02　带回线索'].map((t,i)=>btn('round:'+i,t,round===i?'selected':'')).join('')}</div>
   <p>${round?'从刚才的故事另写一个结尾。让旧物改变某个人的下一步。可以拒绝第一版的结局。':'把两件东西带入开场，接着往下写，不做删改。想不下去时写下眼前正在发生的事。'}</p>
   ${round&&entries[0]?`<details open><summary>看第一版</summary><p class="preserve">${h(entries[0])}</p></details>`:''}
   <div class="row timer-line"><b>${ic('clock')} <span id="countdown">${Math.ceil(seconds[round])} 秒</span></b>${btn('timer',seconds[round]===30?'开始计时':seconds[round]?'继续计时':'再计 30 秒','btn small','id="timerbtn"')}</div>
   ${draft('work-2-'+id,round?'第二版的结尾…':'我的第一版…',5)}
   <div class="row"><small>计时可选 · 到时不锁定</small>${btn(round?'showstories':'round:1',round?'并排比较':'去写第二版 '+ic('next'),'btn pale small')}</div>
   <details><summary>卡住时看看一个例子</summary><p>${example}</p></details>
  </section>
  <section class="sheet comparison" id="compare-stories" hidden></section>
  ${notes(2,'拿掉旧物后，结尾还成立吗？')}${foot([1362,1363,1364,1365],'pitch','搭档当场改了故事')}`
 }
 function compareStories(){
  const t=$('#compare-stories')
  const entries=[1,2].map(n=>st.drafts['work-2-'+n]||'')
  if(!entries.every(n=>n.trim()))return toast('两版都写上一句，才有得比较。')
  t.innerHTML=`<h3>同一起点，两种停法</h3><div class="twins">${entries.map((txt,i)=>`<section><small>第 ${i+1} 版 · ${[...txt].length} 字</small><p class="preserve">${h(txt)}</p></section>`).join('')}</div><div class="callout">分别圈出最后一个动作。它改写了哪条旧信息？试试把那件旧物换成另一件，如果毫无差别，再给旧物一个任务。</div>`
  t.hidden=false;t.scrollIntoView({block:'center'})
 }
 const frames=[
  ['门外','等了很久的人刚上楼，手里拎着两碗热汤。','期待','你可能替角色补上「终于来了」。再试着演一个不愿开门的人。'],
  ['墙上','灯亮了一下。墙上那块空白，原先挂着一张全家福。','失落','你也许把缺席读进一双眼睛。换成角色刚把照片送给朋友，感受还一样吗？'],
  ['台下','舞台监督说刚才彩排时，最后一排一直有人在笑。','不安','一声笑既可以是认可，也可以是嘲讽。演员还没有说话，谁替他下了判断？']
 ]
 function paper(){
  const [tag,line,guess,memo]=frames[mask]
  return `<div class="lab-grid masks"><div class="lab-dark"><div class="eyebrow">STILL　/　02</div><svg viewBox="0 0 240 210" aria-label="一张固定眼睛和嘴角的纸面具" role="img"><circle cx="120" cy="104" r="93" fill="#494161"/><ellipse cx="120" cy="198" rx="60" ry="4" fill="#17172c"/><path d="M51 34Q120 3 189 34Q185 162 120 186Q55 162 51 34Z" fill="#f6d495"/><path d="M120 21Q158 17 189 34Q185 162 120 186Z" fill="#e4a46c"/><path d="M69 71q22-17 37 4-18 9-37-4m102 0q-22-17-37 4 18 9 37-4M95 136q25-4 50 0-25 5-50 0" fill="#2e2843"/><path d="m118 59-13 52 18 8" fill="#c28556"/><path d="M65 52q22-11 38 0m74 0q-22-11-38 0" stroke="#453150" stroke-width="4" fill="none"/></svg><p>第二个镜头始终是同一张脸。</p></div>
  <section class="sheet"><small>前一个镜头　/　${tag}</small><h2>${line}</h2>${group(frames.map(f=>f[0]),mask,'frame')}<p>再看看左边或上方的脸。第一个浮出的感觉是什么？</p>${draft('work-3-'+(mask+1),'我读到的情绪…',2)}
  <details><summary>另一种读法</summary><p>有人读到「${guess}」。${memo}</p></details></section></div>
  <section class="sheet comparison"><h3>放在一起看</h3>${frames.map((f,i)=>`<p><b>${f[0]}</b>　<span id="mask-note-${i}">${h(st.drafts['work-3-'+(i+1)]||'尚未记录')}</span></p>`).join('')}<div class="callout">这个练习只改变叙事背景。读到的情绪可能来自你补上的情节，不能据此断言真人的心理，也不需要诱导任何恍惚状态。</div></section>${foot([2129,2131,2132,2178],'date','一句「再看吧」')}`
 }
 function work(id){
  const i=[0,1,2,3].includes(+id)?+id:0
  return band('REHEARSAL ROOM','练习室','不用准备道具。一次只改一个条件，观察它带来的差别。')+`<div class="tabs scroller">${names.map((v,j)=>link('work/'+j,'<i>'+pad(j+1)+'</i>'+v,j===i?'selected':'')).join('')}</div>
  <div class="lab-head"><h2>${names[i]}</h2><p>${intros[i]}</p></div>${[seesaw,take,story,paper][i]()}`
 }
 function nextCue(){
  close();cleanup();cue=(cue+1)%3;round=0;seconds=[30,30]
  for(const k of [1,2])saveDraft('work-2-'+k,'')
  saveDraft('work-2-9',String(cue));draw(true)
 }
 function action(a,args){
  if(here()[0]!=='work')return
  const [i,j]=args.map(Number)
  if(a==='gesture')moves[i]=j
  else if(a==='remember')remembered=moves.slice()
  else if(a==='neutral')moves=[1,1,1]
  else if(a==='situation'){sit=i;accept=join=-1}
  else if(a==='accept')accept=i
  else if(a==='join')join=i
  else if(a==='flip')join=1-join
  else if(a==='round'){cleanup();round=i}
  else if(a==='timer'){
   if(began){cleanup();$('#timerbtn').textContent='继续计时';return}
   began=Date.now();remain=seconds[round]||30;updateClock();timer=setInterval(updateClock,200)
   $('#timerbtn').textContent='暂停';$('.writing textarea').focus();return
  }else if(a==='showstories'){cleanup();$('#timerbtn').textContent=seconds[round]?'继续计时':'再计 30 秒';return compareStories()}
  else if(a==='cue'){
   if(!st.drafts['work-2-1']&&!st.drafts['work-2-2'])return nextCue()
   return modal('换一道提示？',`<p>这会清空两版故事。想留下的话，请先复制或导出记录。</p><div class="actions">${btn('nextcue','换开场并清空草稿','btn') }${btn('close','保留','btn pale')}</div>`)
  }else if(a==='nextcue')return nextCue()
  else if(a==='frame')mask=i
  else return
  draw(true)
 }
 document.addEventListener('input',e=>{
  if(e.target.closest('.masks'))$('#mask-note-'+mask).textContent=e.target.value||'尚未记录'
  if(e.target.closest('.writing'))$('#compare-stories').hidden=true
 })
 function reset(){cleanup();cue=[0,1,2].includes(+st.drafts['work-2-9'])?+st.drafts['work-2-9']:0;seconds=[30,30];round=0;mask=0}
 reset()
 return {action,work,reset,cleanup,ready(){}}
})()
