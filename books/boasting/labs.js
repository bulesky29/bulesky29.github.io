/* 以下情境是针对具体原书观点设计的原创练习。反馈展示表达涵盖的信息，不给人打分。 */
(() => {
'use strict';
const $=(el,q)=>el.querySelector(q);
const css=`<style>
.bl{display:grid;gap:18px;line-height:1.7;font-size:var(--size,17px)}
.bl h3{font-size:1.07em}
.bl .bl-line{display:flex;align-items:center;flex-wrap:wrap;gap:9px}
.bl .bl-card,.bl .bl-info{padding:18px 20px;border-radius:13px;border:1px solid var(--line)}
.bl .bl-info{background:var(--soft);border:none}
.bl .bl-tag{display:block;font-size:.78em;color:var(--accent);font-weight:600;letter-spacing:.04em;margin-bottom:6px}
.bl .bl-aside{font-size:.86em;color:var(--muted)}
.bl .bl-stack{display:grid;gap:11px}
.bl .bl-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}
.bl .bl-list{display:flex;gap:12px;align-items:baseline}
.bl .bl-list b{font-variant-numeric:tabular-nums;font-family:var(--serif);color:var(--accent);flex:none}
.bl button{min-height:44px}
.bl button[aria-pressed=true]{color:var(--paper);background:var(--accent);border-color:var(--accent)}
.bl .bl-choice button{display:flex;width:100%;text-align:left;justify-content:flex-start;min-height:49px;line-height:1.7}
.bl .bl-action{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
.bl .bl-knot{border:1px solid var(--line);color:var(--muted);border-radius:60px;font-size:.8em;padding:5px 12px}
.bl .bl-knot.ready{color:var(--accent);border-color:var(--accent);background:var(--soft)}
.bl .bl-path{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.bl .bl-path>div{display:grid;gap:4px;font-size:.8em;position:relative;border-top:3px solid var(--line);padding-top:8px;color:var(--muted)}
.bl .bl-path>div.has{border-color:var(--accent);color:var(--accent)}
.bl .bl-path strong{font-weight:600;color:var(--ink)}
.bl details{border-top:1px solid var(--line);font-size:.9em}
.bl summary{font-weight:500}
.bl .bl-chat{padding:13px 16px;max-width:92%;background:var(--soft);border-radius:3px 16px 16px 16px;justify-self:start}
.bl .bl-chat.me{justify-self:end;background:var(--paper);border:1px solid var(--line);border-radius:16px 3px 16px 16px}
.bl .bl-assign{display:grid;align-items:center;grid-template-columns:1fr auto;gap:10px}
.bl .bl-assign select{width:122px;padding:9px 12px;font-size:1em}
.bl select{max-width:100%}
.bl .bl-slider{display:grid;gap:7px}
.bl input[type=range]{display:block;width:100%;accent-color:var(--accent);margin:0}
.bl .bl-highlight{color:var(--accent)}
.bl .bl-cite{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px;margin-top:3px;padding-top:16px;border-top:1px solid var(--line);font-size:.82em;color:var(--muted)}
.bl .bl-cite a{color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:4px}
@media(max-width:550px){
 .bl{gap:15px}
 .bl .bl-card,.bl .bl-info{padding:14px}
 .bl .bl-assign{grid-template-columns:1fr}
 .bl .bl-assign select{width:100%}
 .bl .bl-chat{max-width:98%}
}
</style>`;
const card=(title,body,cls='bl-card')=>`<div class="${cls}"><span class="bl-tag">${title}</span>${body}</div>`;
const info=(title,body)=>card(title,body,'bl-info');
const btn=(k,label,pressed=null,cls='')=>`<button type="button" class="${cls}" data-bl="${k}" ${pressed===null?'':'aria-pressed="'+pressed+'"'}>${label}</button>`;
const options=(items,prefix)=>`<div class="bl-stack bl-choice">${items.map((text,i)=>btn(prefix+i,text)).join('')}</div>`;
const cite=(p,id)=>`<div class="bl-cite"><span>原书第 ${p} 页 · 练习为另拟情境</span><a href="#read/${id}">回看相关精读卡 →</a></div>`;
function setup(el,html,act){
 el.innerHTML=css+`<section class="bl">${html}</section>`;
 el.addEventListener('click',e=>{
  const button=e.target.closest('button[data-bl]');
  if(button&&el.contains(button))act(button.dataset.bl,button)
 });
 return $(el,'.bl');
}
const labs=[
{
 title:'玩笑能补回迟到的时间吗？',chapter:1,
 desc:'会议只剩十五分钟。增减道歉里的不同成分，看看你说了什么，还有什么没处理。',
 mount(el){
  const parts=[
   ['承认事实','我迟到了十五分钟，让你等了，抱歉。'],
   ['来句自嘲','我今天和闹钟的合作很不成功。'],
   ['给出补救','剩下的时间先说你的提案，我把自己的进度写成邮件。'],
   ['交还选择','如果你另有安排，我们可以改期，时间由你定。']
  ];
  const chosen=[false,true,false,false];
  setup(el,info('情境','你错过会议的前半段。对方接下来还有一场面试，不能晚走。')+
   `<div class="bl-line">${parts.map(([name],i)=>btn(i,name,chosen[i])).join('')}</div>
   <div class="bl-stack" id="bl-result" aria-live="polite"></div>`+
   `<div class="bl-action">${btn('compare','只保留笑话')}${btn('reset','试试不带笑话的道歉')}</div>`+cite(46,'1-22'),(k)=>{
    if(k==='compare')chosen.splice(0,4,false,true,false,false);
    else if(k==='reset')chosen.splice(0,4,true,false,true,true);
    else chosen[+k]=!chosen[+k];
    draw();
   });
  function draw(){
   parts.forEach((_,i)=>$(el,`[data-bl="${i}"]`).setAttribute('aria-pressed',chosen[i]));
   const phrase=parts.filter((_,i)=>chosen[i]).map(t=>t[1]).join('');
   const fields=[['事实','承认耽搁',0],['行动','调整议程',2],['决定权','可另约时间',3]];
   const gaps=fields.filter(v=>!chosen[v[2]]);
   let effect=chosen[1]?'自嘲或许能松动气氛，不能替对方多争取一分钟。':'不讲笑话也可以把歉意传达清楚。';
   if(!phrase)effect='沉默给对方留下了猜测原因的空间。';
   $(el,'#bl-result').innerHTML=card('你实际说出的话',phrase?'“'+phrase+'”':'（没有开口）')+
    `<div class="bl-path">${fields.map(([a,b,n])=>`<div class="${chosen[n]?'has':''}"><strong>${a}</strong><span>${chosen[n]?'✓ ':'○ '}${b}</span></div>`).join('')}</div>`+
    info('换到等候者的位置',effect+' '+(!chosen[0]?'我还没听见你承认我的时间被耽搁了。':!chosen[2]?'我知道你很抱歉，可今天的安排怎么办？':!chosen[3]?'你给出了方案，但我现在不方便，能改期吗？':'我知道哪些安排能变，也可以选择结束这次会议。'))+
    `<div class="bl-aside">${gaps.length?'待处理的部分有'+gaps.map(v=>v[0]).join('、')+'。':'表达已包含三项信息。'} 这只检查话里的信息，无法预测别人是否原谅你。</div>`;
  }
  draw()
 }
},
{
 title:'换位之后，边界变了吗？',chapter:2,
 desc:'同一段相处，从邀请者和被邀请者两边读。分清已经答应的事、还不知道的事，以及明确的拒绝。',
 mount(el){
  const scenes=[
   ['周末散步','愿意，我想周六走一走。','一起散步','之后去对方家','散步的约定没有延伸到另一个地点。'],
   ['合影','今天可以一起拍一张。','一起拍照','把合影发在公开账号','拍摄和发布面对不同的受众，需要各自确认。'],
   ['陪伴回家','陪我走到地铁口就好，不要再往前了。','同行到地铁口','继续跟着对方','地点说得很清楚，应当在那里停下。'],
   ['日常问候','以前可以这样叫我，今天不想听这个昵称了。','过去使用昵称','现在继续使用','现在说出的新边界优先，习惯不能替人作答。']
  ];
  let s=0,role=0,choice=-1;
  const view=setup(el,'',k=>{
   if(k==='flip'){role=1-role}
   else if(k==='next'){s=(s+1)%scenes.length;choice=-1}
   else choice=+k;
   draw()
  });
  function draw(){
   const [context,words,yes,other,reason]=scenes[s];
   const expected=s<2?2:1;
   view.innerHTML=`<div class="bl-action"><strong>${s+1} / ${scenes.length}　${context}</strong>${btn('flip','交换视角 ⇄')}</div>`+
    info(role?'这是你自己说的话':'这是对方告诉你的话','“'+words+'”')+
    card('你们已经知道的事实',yes+'曾得到明确同意。')+
    `<h3>仅凭这句话，${role?'对方能否认定你同意':'你能否认定对方同意'}“${other}”？</h3>
    <div class="bl-stack bl-choice">${['已明确同意','已经明确说不','尚未明确表达意愿'].map((v,i)=>btn(i,v,choice===i)).join('')}</div>`+
    (choice>=0?`<div class="bl-stack" aria-live="polite">${info(choice===expected?'分清了两件事':'再看这句话的范围',reason+' '+(s<2?'只有另一次自愿且明确的肯定才能继续。':'已经明确拒绝，不需要再问一遍。'))}
     <div class="bl-action"><span class="bl-aside">换位不改变原话的含义。</span>${btn('next',s===3?'回到第一幕':'下一幕',null,'primary')}</div></div>`:'')+cite(82,'2-10');
  }
  draw()
 }
},
{
 title:'团队署名编辑台',chapter:3,
 desc:'核对项目记录，为提案、验证和整合分别署名。看一看“大家都辛苦了”漏掉了谁。',
 mount(el){
  const people=['团队','小林','阿周','我'];
  const jobs=['提出分批上线','验证服务容量','整理上线时间表'];
  const records=['周一的提案邮件由小林发出，首次建议分批上线。','周二的容量记录由阿周提交，附了三组测试结果。','周三我把提案和数据合并，整理出上线时间表。'];
  const view=setup(el,card('会议记录',`<div class="bl-stack">${records.map((v,i)=>`<div class="bl-list"><b>0${i+1}</b>${v}</div>`).join('')}</div>`)+
    `<div class="bl-stack">${jobs.map((job,i)=>`<label class="bl-assign"><span>${job}</span><select>${people.map((p,k)=>`<option value="${k}">${p}</option>`).join('')}</select></label>`).join('')}</div>
    <div class="bl-line">${btn('group','只写团队')+btn('solo','全算我的')+btn('split','核对记录后署名')}</div>
    <div class="bl-stack" id="bl-preview" aria-live="polite"></div>`+cite(144,'3-11'),k=>{
     selects.forEach((sel,i)=>sel.value=String(k==='group'?0:k==='solo'?3:i+1));draw();
    });
  const selects=Array.from(view.querySelectorAll('select'));
  selects.forEach(sel=>sel.addEventListener('change',draw));
  function draw(){
   const actual=selects.map(sel=>+sel.value);
   const status=actual.map((v,i)=>v===i+1?'署名相符':v===0?'未列姓名':'署名有误');
   const miss=actual.flatMap((v,i)=>v!==i+1?[people[i+1]]:[]);
   $(el,'#bl-preview').innerHTML=info('你的汇报草稿',jobs.map((t,i)=>people[actual[i]]+t).join('，')+'。')+
    `<div class="bl-path">${['提案','验证','整合'].map((t,i)=>`<div class="${actual[i]===i+1?'has':''}"><strong>${t}</strong>${status[i]}</div>`).join('')}</div>`+
    card('按记录复核',miss.length?'以下成员的实际贡献没有清楚呈现：'+miss.join('、')+'。请逐项核对，团队合作与个人贡献可以同时保留。':'三项都有了可追溯的记录。你不必独占创意，也能明确展示自己整合信息的价值。');
  }
  draw()
 }
},
{
 title:'证据够说到哪一步？',chapter:3,
 desc:'你要在会上介绍一张新的校对清单。翻开证据，再调整自己的结论，比较赞许、观察和因果之间的差别。',
 mount(el){
  const evidence=[
   ['传言','有人转述“主管应该会赞成这张清单”。没有主管本人的原话。','传话者的猜想不等于主管的态度。'],
   ['原话','主管在会上说“我愿意让一组先试用”。','有了试用意愿的直接记录，仍不知道清单的效果。'],
   ['试点','一组的 10 份报告中，以前有 4 份漏项，试用这周有 2 份漏项。同期还安排了复核员。','变化和清单同时发生，但复核员、报告难度等也可能影响结果。'],
   ['对照','把同批相似任务随机分组并保持复核条件相同。清单组 100 份中有 12 份漏项，另一组 100 份中有 24 份。','在这次模拟比较中，有更好的理由把效果与清单联系起来。团队、任务、样本仍有限。']
  ];
  const statements=['听到有人猜测主管会支持。','主管同意一组试用。','试用期间观察到漏项减少。','对照结果支持清单在这批任务中有帮助。','这张清单能让任何团队的漏项都减半。'];
  let level=0;
  const view=setup(el,`<div class="bl-stack"><span class="bl-aside">假设情境，所有样本和数字均为教学示例。每一步都会保留前面已知的事实。</span>
  <div class="bl-line">${evidence.map(([label],i)=>btn(i,(i+1)+' '+label,i===0)).join('')}</div><div id="bl-evidence"></div>
  <label class="bl-slider">选择你打算说的结论<input type="range" min="0" max="4" step="1" value="3"><span class="bl-action bl-aside"><span>仅转述</span><span>普遍保证</span></span></label>
  <div id="bl-claim" class="bl-stack" aria-live="polite"></div></div>`+cite(175,'3-30'),k=>{level=+k;draw()});
  const slider=$(view,'input');
  slider.addEventListener('input',draw);
  function draw(){
   const claim=+slider.value,ev=evidence[level];
   evidence.forEach((e,i)=>$(view,`[data-bl="${i}"]`).setAttribute('aria-pressed',level===i));
   const bars=level<2?'':`<div class="bl-stack" style="margin-top:12px">${(level===2?[['之前',40],['试用周',20]]:[['不用清单',24],['用清单',12]]).map(([label,value])=>`<div class="bl-assign"><span>${label} · 漏项率 ${value}%</span><progress value="${value}" max="100" aria-label="${label}漏项率 ${value}%"></progress></div>`).join('')}</div>`;
   $(view,'#bl-evidence').innerHTML=card('证据 '+(level+1)+' / 4',ev[1]+bars);
   slider.setAttribute('aria-valuetext',statements[claim]);
   const note=claim===level?'表述与当前证据相符':claim>level?'结论走到了证据前面':'还能多交代一项事实';
   $(view,'#bl-claim').innerHTML=info('你准备说','“'+statements[claim]+'”')+card(note,ev[2]+(claim===level?'':' 可以改成“'+statements[level]+'”'));
  }
  draw()
 }
},
{
 title:'找回被省略的选择',chapter:3,
 desc:'从四道貌似平常的二选一里，找回真正需要先决定的事。再看怎样问，才能允许对方说不。',
 mount(el){
  const cases=[
   ['你选周二来，还是周三来？',['来访时间','是否愿意见面','谁先到'],1,'“你愿意见一次面吗？若愿意，再定日期。”','来访本身还没有达成一致。'],
   ['你现在拿走，还是等送货？',['是否决定购买','交付方式','送货距离'],0,'“还想继续比较，还是准备买？若购买，再选交付方式。”','提货和送货都默认了购买。'],
   ['你要在大会上说，还是录段视频给大家？',['是否懂得剪辑','录音形式','是否愿意公开发言'],2,'“愿不愿意分享这段经历？不愿公开也可以只保留在小组内。”','两种方式都可能让私下说过的话面对更大的受众。'],
   ['下次还是你负责，带一个人还是两个人？',['是否接受下次的责任','团队人数','谁能当助手'],0,'“下次你还愿意负责吗？如果愿意，需要什么支持？”','上一次的承担不等于下次的承诺。']
  ];
  let i=0,pick=-1,firstAnswers=[];
  const view=setup(el,'',k=>{
   if(k==='next'){
    if(i===cases.length-1){i=0;firstAnswers=[]}else i++;
    pick=-1;
   }else{
    pick=+k;if(!(i in firstAnswers))firstAnswers[i]=pick;
   }
   draw()
  });
  function draw(){
   const [q,answers,key,rewrite,explain]=cases[i],last=i===cases.length-1;
   view.innerHTML=info('原句 '+(i+1)+' / '+cases.length,'“'+q+'”')+
    `<h3>这句话已替你做了哪项决定？</h3><div class="bl-stack bl-choice">${answers.map((v,j)=>btn(j,v,j===pick)).join('')}</div>`+
    (pick<0?'':`<div class="bl-stack" aria-live="polite">${card(pick===key?'找到了前提':'再想想，如果两项都不选呢？',explain)}
      ${info('把选择还给对方',rewrite)}<div class="bl-action"><span class="bl-aside">${last?'首次判断答对 '+firstAnswers.filter((a,j)=>a===cases[j][2]).length+' / 4':'可以换个选项再比较'}</span>
      ${btn('next',last?'重做四题':'下一题',null,'primary')}</div></div>`)+cite(140,'3-8');
  }
  draw()
 }
},
{
 title:'反击之后的下一句',chapter:4,
 desc:'沿一段办公室对话走两步。回到岔路口，试试追问、暂停和反击，会给后续解决问题留下什么空间。',
 mount(el){
  const first='你怎么什么事都做不好？';
  const paths=[
   ['你不也一样吗？','这和我的事有什么关系？我说的是你的表格。','对话转成了相互评价。'],
   ['请说哪一处不对。我愿意检查表格，不接受对整个人下结论。','周报里周三的数少了一半，你核对过吗？','对方给出了可核对的线索。'],
   ['我先暂停。下午三点，如果可以只谈工作内容，我们再继续。','行，我把有问题的那一行标出来。','暂时停止了当下的冲突，也留下新的接触条件。']
  ];
  const seconds=[
   [
    ['那我们把各自犯过的错都列出来。','对话范围又扩大了，表格的问题仍然没有定位。'],
    ['我刚才也在评价你本人，抱歉。请指出表格的具体位置。','你撤回了自己的攻击，仍保留核对事实的空间。']
   ],
   [
    ['我先对照原始记录，三点前告知是漏填还是取数口径变了。','约定核验动作和时限，避免在证据不足时抢先断言。'],
    ['既然你觉得少了一半，我立刻把数字乘二。','表面上回应很快，实际尚未查明差异，可能引入新的错误。']
   ],
   [
    ['我会看标注。若下午仍有人身攻击，我会结束谈话，请负责人协助。','明确了重启条件和退出办法。对方若不配合，仍可寻求支持。'],
    ['刚才只是随便说说，现在就接着吵吧。','边界失去了实际后果，也没有增加可核验的信息。']
   ]
  ];
  let a=-1,b=-1,previous=[];
  const chat=(v,who)=>`<div class="bl-chat ${who?'me':''}"><span class="bl-tag">${who?'你':'同事'}</span>${v}</div>`;
  const view=setup(el,'',k=>{
   if(k==='again'){a=-1;b=-1}
   else if(k==='back'){b=-1}
   else if(k[0]==='a'){a=Number(k.slice(1));b=-1}
   else{b=Number(k.slice(1));previous.push([a,b])}
   draw()
  });
  function draw(){
   const p=paths[a],last=b<0?null:seconds[a][b];
   const current=chat(first,false)+(p?chat(p[0],true)+chat(p[1],false):'')+(last?chat(last[0],true):'');
   const branches=a<0?options(paths.map(x=>x[0]),'a'):b<0?options(seconds[a].map(x=>x[0]),'b'):info('可能的结果',p[2]+' '+last[1]);
   const log=previous.length>1?`<details><summary>对照走过的路线（${previous.length}）</summary><div class="bl-stack">${previous.slice().reverse().map(([x,y])=>card(['反击','追问','暂停'][x],seconds[x][y][0]+'<br>'+seconds[x][y][1])).join('')}</div></details>`:'';
   view.innerHTML=`<p class="bl-aside">以下演绎是一种可能。对方未必愿意修复，遇到威胁时可以直接离开。</p><div class="bl-stack" aria-live="polite">${current}</div>
   <h3>${b>=0?'现在留下了什么？':a<0?'第一步，你怎么回应？':'第二步，如何继续？'}</h3>${branches}
   <div class="bl-line">${a>=0?btn('again','重选第一句'):''}${b>=0?btn('back','重选第二句'):''}</div>${log}${cite(210,'4-17')}`;
  }
  draw()
 }
}
];
window.LABS=labs;
})();
