(() => {
'use strict';
const labs=window.LABS=[];
const css=`<style>
.kt{display:grid;gap:17px;min-width:0;line-height:1.75;font-size:16px;--kt-gold:#c77532;--kt-blue:#2a8b84;font-variant-numeric:tabular-nums}
.kt>*{min-width:0}
.kt .kt-report,.kt .kt-note{padding:17px 19px;border-radius:13px;background:var(--soft)}
.kt .kt-note{background:var(--canvas)}
.kt .kt-report strong{display:block;font-size:1.16em;color:var(--accent);margin-bottom:4px}
.kt label{display:block}
.kt label output{float:right;color:var(--accent);font-weight:650;margin-left:6px}
.kt input[type=range]{display:block;width:100%;min-height:34px;margin:0;cursor:pointer}
.kt .kt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px}
.kt .kt-flex{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.kt .kt-flex button{flex:1;min-width:min(100%,90px)}
.kt .kt-grid>button{padding:15px;text-align:left;justify-content:flex-start}
.kt svg{display:block;width:100%;max-height:285px;overflow:visible}
.kt .kt-chart{background:var(--canvas);padding:12px;border-radius:12px}
.kt .kt-bar{background:var(--line);height:13px;border-radius:4px;display:flex;overflow:hidden;margin:7px 0 12px}
.kt .kt-bar i{display:block;min-width:0}
.kt .kt-stat{display:flex;align-items:baseline;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:15px}
.kt .kt-stat b{font-size:17px;color:var(--accent)}
.kt .kt-number{font:600 25px/1.5 Georgia,serif}
.kt .kt-small{font-size:14px;color:var(--muted)}
.kt .kt-head{font-size:17px;font-weight:600}
.kt .kt-report p+p{margin-top:9px}
.kt .kt-word{display:grid;place-items:center;text-align:center;min-height:132px;font-size:64px;line-height:1.2;font-weight:750;background:#fff9ee;border:1px solid var(--line);border-radius:12px}
.kt .kt-plot{display:flex;align-items:end;height:125px;gap:5px;margin:14px 0}
.kt .kt-plot i{min-height:1px;flex:1;border-radius:5px 5px 0 0;background:var(--accent)}
.kt .kt-dot{display:inline-block;border-radius:50%;width:.8em;height:.8em;margin-right:6px}
.kt .kt-side{border-left:3px solid var(--kt-blue);padding-left:14px}
.kt .kt-round{display:flex;align-items:center;justify-content:center;border:1px solid var(--line);background:var(--canvas);height:42px;min-width:42px;padding:0 10px;border-radius:9px}
.kt .kt-round[data-on="true"]{background:var(--accent);color:var(--paper)}
.kt .kt-btn{text-align:center;justify-self:start}
.kt button:disabled{opacity:.65}
.kt .kt-entry{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.kt .kt-entry input{width:125px}
.kt .kt-han{font-size:16px}
.kt .kt-response{flex:1 1 160px}
@media(max-width:490px){.kt{gap:14px;font-size:15px}.kt .kt-chart,.kt .kt-note,.kt .kt-report{padding:12px}.kt .kt-flex{gap:7px}.kt .kt-flex button{min-width:70px;padding-inline:8px}}
</style>`;
const f=n=>Number(n.toFixed(1));
const sum=arr=>arr.reduce((x,y)=>x+y,0);
const pct=x=>f(100*x)+'%';
const sign=x=>x>0?'+'+f(x):String(f(x));
const accent='var(--accent)', teal='var(--kt-blue)', gold='var(--kt-gold)';
const note=(heading,body)=>`<div class="kt-report"><strong>${heading}</strong><p>${body}</p></div>`;
const stat=(name,value)=>`<div class="kt-stat"><span>${name}</span><b>${value}</b></div>`;
const bar=(value,color=accent)=>`<div class="kt-bar"><i style="width:${100*value}%;background:${color}"></i></div>`;
const btn=(text,key,primary=false)=>`<button type="button" data-k="${key}" class="${primary?'primary':''}">${text}</button>`;
const sliders=items=>`<div class="kt-grid">${items.map(([title,min,max,v,unit='',step=1],i)=>`<label><output data-unit="${unit}">${v}${unit}</output>${title}<input aria-label="${title}" data-pos="${i}" type="range" min="${min}" max="${max}" value="${v}" step="${step}"></label>`).join('')}</div>`;
function bind(root,draw) {
  const inputs=[...root.querySelectorAll('input[type=range]')];
  const update=()=>draw(...inputs.map(input=>{
    const out=input.previousElementSibling;out.value=input.value+out.dataset.unit;
    return Number(input.value);
  }));
  inputs.forEach(i=>i.addEventListener('input',update));
  update();
}
function add(chapter,title,desc,make){
 labs.push({chapter,title,desc,mount(el){
  el.innerHTML=css+'<div class="kt"></div>';
  const root=el.querySelector('.kt');
  const $=selector=>root.querySelector(selector);
  const on=(key,fn)=>$('[data-k="'+key+'"]').addEventListener('click',fn);
  return make(root,$,on);
 }});
}

add(1,'把两条线调成一样长','先凭眼睛调整下方线段，再展开标尺。你能同时保留第一印象和校正后的判断吗？',(root,$,on)=>{
 const start=Math.random()<.5?150:245;
 root.innerHTML=`<div class="kt-chart"></div><label>下方线段长度<input type="range" min="120" max="288" value="${start}" aria-label="下方线段长度"></label>
 <div class="kt-flex">${btn('显示标尺','check',true)}${btn('交换线端','swap')}${btn('恢复起点','start')}</div><div class="kt-answer" role="status"></div>`;
 let measured=false,direction=1;
 const arrow=(y,n,d)=>`<path stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="none"
 d="M${190-n/2} ${y} h${n} M${190-n/2+31*d} ${y-20} l${-31*d} 20 l${31*d} 20 M${190+n/2-31*d} ${y-20} l${31*d} 20 l${-31*d} 20"/>`;
 function draw(){
  const n=+$('input').value;
  $('.kt-chart').innerHTML=`<svg viewBox="0 0 380 180" role="img" aria-label="两条带有不同线端的水平线段">
   ${arrow(40,200,direction)}${arrow(134,n,-direction)}
   ${measured?`<path stroke="${gold}" stroke-width="2" stroke-dasharray="4,4" d="M90 9V167M290 9V167"/>
   <path stroke="${teal}" stroke-width="1.5" d="M90 87H290${Array.from({length:21},(_,i)=>'M'+(90+i*10)+' 87v'+(i%5===0?-12:-5)).join('')}"/>`:''}</svg>`;
  $('.kt-answer').innerHTML=measured?note('上方 200 · 下方 '+n+' 个单位',
    (n===200?'两条线现在等长。':'下方比上方'+(n<200?'短':'长')+Math.abs(200-n)+' 个单位。')+'虚线标出上方两个端点。交换线端，留意长度感是否跟着变。')+
    `<div style="margin-top:12px">${btn('按刻度对齐','align')}</div>`:'<p class="kt-small">比较的是两端尖点之间的水平距离。拖动滑块，或选中后使用左右方向键。</p>';
  if(measured)on('align',()=>{$('input').value=200;draw()});
 }
 on('check',e=>{measured=!measured;e.currentTarget.textContent=measured?'收起标尺':'显示标尺';draw()});
 on('swap',()=>{direction*=-1;draw()});
 on('start',()=>{$('input').value=start;direction=1;measured=false;$('[data-k=check]').textContent='显示标尺';draw()});
 $('input').oninput=draw;draw();
});

add(1,'读字，还是认墨色？','只选文字的墨色。12 次试验中，一半的字义与墨色冲突。完成后比较自己的速度和正确率。',(root,$,on)=>{
 const colors=['红','蓝','绿'],inks=['#bb3029','#165dae','#107244'];
 const list=[];
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)list.push({ink:i,text:j<2?i:(i+j-1)%3});
 for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 let index=0,now=0,timer,live=false;
 const results=[];
 root.innerHTML=`<div class="kt-head">练习 · 这个字用什么颜色写成？</div><div class="kt-word" style="color:${inks[1]}">红</div>
 <div class="kt-flex">${colors.map((s,i)=>btn(s,i)).join('')}</div><div class="kt-answer" role="status">预热不计时。请选“蓝”，正式计时从下一题开始。</div>`;
 const buttons=[...root.querySelectorAll('button')];
 function next(){
  live=false;
  buttons.forEach(b=>b.disabled=true);
  $('.kt-word').textContent='·';
  $('.kt-word').style.color='#8b857b';
  $('.kt-head').textContent='第 '+(index+1)+' / 12 次　只选墨色';
  $('.kt-answer').textContent='按自己舒服的速度作答。';
  timer=setTimeout(()=>{
    const trial=list[index];
    $('.kt-word').textContent=colors[trial.text];
    $('.kt-word').style.color=inks[trial.ink];
    buttons.forEach(b=>b.disabled=false);
    now=performance.now();live=true;
  },380);
 }
 function report(){
  const summaries=[false,true].map(conflict=>{
    const times=results.filter(r=>r.conflict===conflict&&r.ok).map(r=>r.ms).sort((a,b)=>a-b);
    const at=Math.floor(times.length/2);
    const median=times.length?Math.round((times[at]+times[Math.floor((times.length-1)/2)])/2):null;
    return {median,n:times.length};
  });
  const longest=Math.max(...summaries.map(r=>r.median||1)),[a,b]=summaries;
  root.innerHTML='<h3>正确作答的反应时中位数</h3><div>'+summaries.map(({median,n},i)=>stat((i?'冲突':'一致')+' · 答对 '+n+'/6',n?median+' 毫秒':'无正确记录')+bar((median||0)/longest,i?gold:accent)).join('')+'</div>'+
    note(a.n&&b.n?'冲突相对一致　'+sign(b.median-a.median)+' 毫秒':'缺少可比较的正确反应',
      '字义和墨色冲突时，熟悉的阅读反应可能干扰选择。两种条件各仅六次，手指位置、颜色辨识与中途分心也能改变结果。这里的速度不能用于评价个人能力。');
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
   if(!now&&!live){if(i!==1){$('.kt-answer').textContent='留意字的颜色，忽略它写的是什么。';return}next();return}
   if(!live)return;
   const t=list[index];results.push({conflict:t.text!==t.ink,ok:t.ink===i,ms:performance.now()-now});
   index++;if(index===list.length){report();return}next();
 });
 return ()=>clearTimeout(timer);
});

add(10,'小样本为什么更极端？','把 200 个小组和 200 个大组放在一起。每人独立投一次公平硬币，正面比例落在两端的组有多少？',(root,$,on)=>{
 root.innerHTML=`<div class="kt-flex"><label>小组人数 <select aria-label="小组人数"><option>10</option><option>20</option><option>40</option></select></label>
 <label>大组人数 <select aria-label="大组人数"><option>80</option><option selected>100</option><option>200</option></select></label>
 ${btn('再投一轮','again',true)}</div>
 <div class="kt-grid kt-pair"></div><div class="kt-answer" role="status"></div>`;
 function run(){
  const x=[...root.querySelectorAll('select')].map(s=>{
   const n=+s.value,bins=Array(11).fill(0);
   let extreme=0,theory=0,mass=Math.pow(.5,n);
   for(let i=0;i<=n;i++){
    if(i*10<=n*3||i*10>=n*7)theory+=mass;
    mass*=(n-i)/(i+1);
   }
   for(let trial=0;trial<200;trial++){
    let h=0;for(let i=0;i<n;i++)h+=Number(Math.random()<.5);
    bins[Math.round(10*h/n)]++;
    if(h*10<=n*3||h*10>=n*7)extreme++;
   }
   return {n,bins,extreme,theory};
  });
  const peak=Math.max(...x.flatMap(z=>z.bins));
  $('.kt-pair').innerHTML=x.map(({n,bins,extreme,theory})=>`<section class="kt-note">${stat('每组 '+n+' 人','极端 '+extreme+' 组')}
   <div class="kt-plot" role="img" aria-label="按正面比例从低到高的分组频数 ${bins.join('，')}">${bins.map((b,i)=>`<i title="约 ${i*10}% · ${b} 组" style="height:${100*b/peak}%;background:${i===5?accent:teal}"></i>`).join('')}</div>
   <div class="kt-stat"><span>0%</span><span>50%</span><span>100%</span></div><p class="kt-small">理论极端比例　${theory<.001?'低于 0.1%':pct(theory)}</p></section>`).join('');
  $('.kt-answer').innerHTML=note('极端组按实际比例 ≤ 30% 或 ≥ 70% 统计',
  '图中横轴按最近的十个百分点分组，两图共用一个高度刻度。小组更容易在两端出现。理论值按二项分布计算，单轮模拟会浮动。');
 }
 root.querySelectorAll('select').forEach(s=>s.onchange=run);on('again',run);run();
});

add(11,'红杉树有多高？','先做一个高低判断，再独立报出估计。最后查看书中两组访客的答案，动手重算锚定指数。',(root,$,on)=>{
 const anchor=Math.random()<.5?1200:180;
 root.innerHTML=`<div class="kt-note"><div class="kt-small">第一步　比较</div><strong>最高的那棵红杉树比 ${anchor} 英尺更高还是更矮？</strong></div>
 <div class="kt-flex">${btn('更高','high')}${btn('更矮','low')}</div>`;
 function ask(reply){
  root.innerHTML=`<div class="kt-note">你的初判是${reply} ${anchor} 英尺。</div>
   <form class="kt-entry"><label>估计高度　<input type="number" min="1" max="99999" required aria-label="估计高度"> 英尺</label>
   <button class="primary" type="submit">对比两组结果</button></form>`;
  $('form').onsubmit=e=>{
   e.preventDefault();
   const estimate=Number($('input').value);
   root.innerHTML=`<p>你看到了${anchor===1200?'高':'低'}锚，估计为 <b>${estimate}</b> 英尺。书中两组的平均估计分别是 282 与 844 英尺。</p>
   ${sliders([['低锚组平均估计',0,1400,282,' 英尺'],['高锚组平均估计',0,1400,844,' 英尺']])}
   <div class="kt-chart"></div><div class="kt-answer" role="status"></div><div class="kt-flex">${btn('恢复书中数据','restore')}${btn('让两组估计相等','same')}</div>`;
   bind(root,(a,b)=>{
    $('.kt-chart').innerHTML=stat('低锚 180',a+' 英尺')+bar(a/1400,teal)+stat('高锚 1,200',b+' 英尺')+bar(b/1400);
    $('.kt-answer').innerHTML=note('锚定指数　'+pct((b-a)/1020),
     '（'+b+' − '+a+'）÷（1,200 − 180）。两滑块模拟不同组均值，出现负数表示方向反了。单个人只见到一个锚，无法从这次回答判断自己受了多少影响。');
   });
   const inputs=root.querySelectorAll('input');
   function reset(a,b){inputs[0].value=a;inputs[1].value=b;inputs[0].dispatchEvent(new Event('input'))}
   on('restore',()=>reset(282,844));on('same',()=>reset(500,500));
  };
 }
 on('high',()=>ask('高于'));on('low',()=>ask('低于'));
});

add(14,'在亮灯的书里找目标','图书馆有一万本书。扫描器见到目标书有时亮灯，遇到普通书也可能误亮。看到灯亮，你猜有多大把握？',(root,$)=>{
 root.innerHTML=`${sliders([['目标书的比例',1,99,10,'%'],['目标书亮灯率',1,100,80,'%'],['普通书误亮率',0,100,20,'%']])}
 <div class="kt-chart"></div><div class="kt-answer" role="status"></div>
 <p class="kt-small">按设定比例计算预期本数。先把目标比例调到 1%，再试着降低误亮率，留意哪一群书改变了分母。</p>`;
 bind(root,(p,h,fpr)=>{
  const good=p*h,other=(100-p)*fpr,total=good+other;
  $('.kt-chart').innerHTML=`<div class="kt-grid">
  <div class="kt-side">${stat('目标书',100*p+' 本')}<p>其中 ${h}% 亮灯</p><b>${good} 本正确亮灯</b></div>
  <div class="kt-side" style="border-color:${gold}">${stat('普通书',100*(100-p)+' 本')}<p>其中 ${fpr}% 误亮</p><b>${other} 本误亮</b></div></div>
  <p style="margin-top:18px">亮灯的书，共 <b>${total}</b> 本</p>
  <div class="kt-bar" style="height:28px"><i style="width:${good*100/total}%;background:${teal}"></i><i style="flex:1;background:${gold}"></i></div>
  <div class="kt-stat"><span><i class="kt-dot" style="background:${teal}"></i>目标 ${good}</span><span><i class="kt-dot" style="background:${gold}"></i>普通 ${other}</span></div>`;
  $('.kt-answer').innerHTML=note('亮灯后是目标书的概率　'+pct(good/total),
   good+' ÷（'+good+' ＋ '+other+'）。'+(other>good?'虽然扫描器能识别一部分目标书，亮灯的书中仍有过半属于普通书。':'注意分母含所有亮灯的书，而目标书亮灯率的分母只含目标书。'));
 });
});

add(17,'预测下一轮的分数','散点图展示 72 名虚拟参赛者的两轮成绩。改变两轮的相关程度，观察同一个极端成绩对应的线性预测。',(root,$)=>{
 let seed=38291;
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const normal=()=>Math.sqrt(-2*Math.log(random()))*Math.sin(2*Math.PI*random());
 function standardize(a){
   let m=sum(a)/a.length;
   const sd=Math.sqrt(sum(a.map(n=>(n-m)**2))/a.length);
   return a.map(n=>(n-m)/sd);
 }
 const x=standardize(Array.from({length:72},normal)),raw=standardize(Array.from({length:72},normal));
 const corr=sum(raw.map((v,i)=>v*x[i]))/x.length;
 const noise=standardize(raw.map((v,i)=>v-corr*x[i]));
 root.innerHTML=`${sliders([['第一轮分数',30,90,80,' 分'],['两轮相关系数',0,1,.5,'',.05]])}
 <div class="kt-chart"></div><div class="kt-answer" role="status"></div>
 <p class="kt-small">示意数据的两轮均值均为 60，标准差均为 10。橙色虚线标出给定成绩及其预测值，斜线是整组的线性预测。单个选手的实际结果可以落在线的两侧。</p>`;
 const px=n=>40+(n-20)*3.8,py=n=>215-(n-20)*2.4;
 bind(root,(score,r)=>{
   const predict=n=>60+(n-60)*r, value=predict(score);
   const y=x.map((v,i)=>60+10*(r*v+Math.sqrt(1-r*r)*noise[i]));
   $('.kt-chart').innerHTML=`<svg viewBox="0 0 370 260" role="img" aria-label="横轴为第一轮，纵轴为第二轮，相关 ${r}，给定 ${score} 分时预测 ${f(value)}">
    <g font-size="12" fill="var(--muted)"><text x="11" y="13">第二轮</text><text x="290" y="251">第一轮</text>
    ${[20,40,60,80,100].map(t=>`<path stroke="var(--line)" d="M40 ${py(t)}H344M${px(t)} 23V215"/>
    <text x="${px(t)}" y="234" text-anchor="middle">${t}</text><text x="31" y="${py(t)+4}" text-anchor="end">${t}</text>`).join('')}</g>
    ${x.map((v,i)=>`<circle r="3.5" cx="${px(60+10*v)}" cy="${py(y[i])}" fill="${teal}" opacity=".68"/>`).join('')}
    <path stroke="${accent}" stroke-width="2.5" d="M40 ${py(predict(20))}L344 ${py(predict(100))}"/>
    <path stroke="${gold}" fill="none" stroke-width="2.5" stroke-dasharray="5,3" d="M${px(score)} 215V${py(value)}H40"/>
    <circle cx="${px(score)}" cy="${py(value)}" r="6" fill="${gold}" stroke="var(--paper)" stroke-width="2"/></svg>`;
   $('.kt-answer').innerHTML=note('预测第二轮　'+f(value)+' 分',
     '60 ＋ '+r+' ×（'+score+' − 60）＝ '+f(value)+'。'+(score===60?'第一次恰好在均值，预测也在均值。':r===1?'两轮完全正相关且尺度相同，此时不发生收缩。':'与平均值的差距从 '+Math.abs(score-60)+' 分缩小到 '+f(Math.abs(value-60))+' 分。'));
 });
});

add(23,'给项目排一个外部工期','一个小组要编写课程，逐项估计后认为 8 周能交稿。把计划放到 20 个同类项目的历史中看看。',(root,$,on)=>{
 const weeks=[6,7,7,8,9,10,10,11,11,12,13,14,15,16,18,20,22,null,null,null];
 root.innerHTML=`${sliders([['承诺工期',5,24,8,' 周'],['希望按时完成的比例',50,100,80,'%',5]])}
  <div class="kt-note"><div class="kt-small">模拟历史 · 数字为实际周数，× 表示项目终止</div>
  <div class="kt-flex kt-hist" style="margin:12px 0"></div><div class="kt-summary"></div></div>
  <div class="kt-answer" role="status"></div><div class="kt-flex">${btn('按目标比例选择工期','adopt',true)}${btn('回到原计划','original')}</div>`;
 let recommended;
 const slider=$('input');
 bind(root,(plan,target)=>{
  const complete=weeks.filter(x=>x!==null);
  const fulfilled=complete.filter(x=>x<=plan).length;
  recommended=complete[Math.ceil(weeks.length*target/100)-1];
  $('.kt-hist').innerHTML=weeks.map(w=>`<span class="kt-round" data-on="${w!==null&&w<=plan}">${w??'×'}</span>`).join('');
  $('.kt-summary').innerHTML=stat('按期交稿　'+fulfilled+' / 20',pct(fulfilled/20))+bar(fulfilled/20)+stat('若只看已完成项目　'+fulfilled+' / 17',pct(fulfilled/17))+bar(fulfilled/17,teal);
  $('.kt-answer').innerHTML=note(recommended?'历史中达到 '+target+'% 至少要 '+recommended+' 周':'仅仅延长工期达不到 '+target+'%',
   '20 个项目中 3 个终止，历史按期率最高为 85%。'+(recommended?'这提供一个出发点，再比较本次范围、人员和已完成工作。':'需要检查终止原因和计划本身。')+'历史比例不能保证下个项目的结果。');
  $('[data-k=adopt]').disabled=!recommended;
 });
 const set=n=>{slider.value=n;slider.dispatchEvent(new Event('input'))};
 on('adopt',()=>set(recommended));on('original',()=>set(8));
});

add(26,'移动参照点','把期末积分固定在 100，改变原先预期。再调节损失侧的陡峭程度，看同样幅度的得失如何落在曲线上。',(root,$)=>{
 root.innerHTML=`${sliders([['原先预期',0,200,130,' 分'],['损失侧系数',1,3,2,' 倍',.1],['敏感度指数',.45,1,.75,'',.05]])}
  <div class="kt-chart"></div><div class="kt-answer" role="status"></div>
  <p class="kt-small">教学曲线以 100 分为单位。收益侧取变化幅度的幂，损失侧再乘损失系数并加负号。指数设为 1 可去掉弯曲，系数设为 1 可消除两侧斜率差异。参数是演示值，不能测量个人偏好。</p>`;
 bind(root,(ref,k,a)=>{
  const value=d=>Math.sign(d)*Math.pow(Math.abs(d)/100,a)*(d<0?k:1);
  const x=d=>186+1.53*d,y=v=>84-57*v,d=100-ref;
  const curve=(from,col)=>`<path fill="none" stroke="${col}" stroke-width="3" d="${Array.from({length:101},(_,i)=>(i?'L':'M')+x(i+from)+' '+y(value(i+from))).join(' ')}"/>`;
  $('.kt-chart').innerHTML=`<svg viewBox="0 0 372 277" role="img" aria-label="横轴是相对预期的积分，纵轴是主观价值，当前差 ${d}">
   <path d="M17 84H354M186 8V265" stroke="var(--muted)" opacity=".72"/>
   <g fill="var(--muted)" font-size="12"><text x="195" y="13">主观价值</text>
   <text x="14" y="72">−100</text><text x="174" y="72">0</text><text x="330" y="103">100</text>
   <text x="80" y="33">损失</text><text x="249" y="66">收益</text>
   <text x="224" y="130">相对预期的积分</text></g>
   ${curve(-100,gold)}${curve(0,teal)}
   <path d="M${x(d)} 84V${y(value(d))}H186" fill="none" stroke="${accent}" stroke-width="1.8" stroke-dasharray="4,4"/>
   <circle cx="${x(d)}" cy="${y(value(d))}" r="6.5" stroke="var(--paper)" stroke-width="2" fill="${accent}"/></svg>`;
  $('.kt-answer').innerHTML=note('实际 100 分 · 相对预期 '+sign(d)+' 分',
   '当前主观价值为 '+value(d).toFixed(2)+'。'+(d===0?'刚好达到预期，落在曲线的原点。':'如果改成同幅度的'+(d<0?'收益':'损失')+'，主观价值为 '+value(-d).toFixed(2)+'。'));
 });
});

add(34,'两份修复方案','馆藏的 600 张底片受损。你要替档案馆选一份修复方案。选完再看第二份描述，最后对照两次决定。',(root,$,on)=>{
 const frames=[
  ['保留底片','确保保留 200 张','三分之一机会保留 600 张，否则一张也保不住'],
  ['损失底片','确定会损失 400 张','三分之一机会一张也不损失，否则会损失 600 张']
 ];
 const answers=[],first=Math.random()<.5?0:1;
 function round(i){
   const frame=frames[i?1-first:first];
   root.innerHTML=`<div class="kt-note"><p class="kt-head">第 ${i+1} 次选择 · ${frame[0]}</p><p>若只能从以下两项里选一项，你愿意接受哪份方案？</p></div>
    <div class="kt-grid">${btn(frame[1],'sure')}${btn(frame[2],'risk')}</div>`;
   function choose(risk){
     answers[i?1-first:first]=risk;
     if(!i){round(1);return}
     root.innerHTML=`<div class="kt-grid">${frames.map((f,j)=>`<div class="kt-note"><p class="kt-small">按${f[0]}描述</p><b>${f[answers[j]?2:1]}</b></div>`).join('')}</div>
       <div>${stat('确定方案 · 每次保留 200 张','200 / 600')}${bar(1/3)}
       ${stat('冒险方案 · 三次等可能情形','平均保留 200 张')}
       <div class="kt-grid">${[600,0,0].map(n=>`<div class="kt-note">保留 ${n} 张 ${bar(n/600,teal)}</div>`).join('')}</div></div>`+
      note(answers[0]===answers[1]?'两种说法下，你选择了同一类方案':'改变说法后，你换了一类方案',
      '两次的确定方案都保留 200 张，冒险方案都可能全保留或全损失。平均保留量相同，波动却不同。没有标准偏好。第二次还受第一次记忆影响，单次结果无法说明稳定倾向。');
   }
   on('sure',()=>choose(false));on('risk',()=>choose(true));
 }
 round(0);
});

add(35,'结尾如何改写回忆','第一段旅程有六分钟颠簸。第二段重复这六分钟，再多走一小段。调节加长部分，分别比较累计不适和峰终印象。',(root,$)=>{
 const a=[2,4,8,6,7,6],end=arr=>arr[arr.length-1],peakEnd=arr=>(Math.max(...arr)+end(arr))/2;
 root.innerHTML=`${sliders([['多走的时间',1,6,3,' 分钟'],['加长部分的不适',0,10,2,' / 10']])}
 <div class="kt-chart"></div><div class="kt-answer" role="status"></div>
 <p class="kt-small">每条柱代表 1 分钟，高度是不适评分，橙色为加长部分。累计按每分钟分值相加，峰终近似取最大值和最后一分钟的均值。两项指标单位不同，只在同一指标内比较。</p>`;
 bind(root,(n,u)=>{
  const b=a.concat(Array(n).fill(u));
  $('.kt-chart').innerHTML=[a,b].map((list,i)=>`<section>${stat((i?'乙':'甲')+' · '+list.length+' 分钟','累计 '+sum(list)+'　峰终 '+peakEnd(list))}
   <div class="kt-plot" style="align-items:stretch;height:115px">${Array.from({length:b.length},(_,j)=>`<div style="display:flex;flex:1;align-items:center;justify-content:flex-end;flex-direction:column">${list[j]!==undefined?`<span style="font-size:13px">${list[j]}</span><i style="height:${list[j]*8}%;width:100%;flex:none;background:${j<a.length?accent:gold}"></i>`:''}</div>`).join('')}</div></section>`).join('');
  $('.kt-answer').innerHTML=note('累计变化 '+sign(n*u)+'　峰终变化 '+sign(peakEnd(b)-peakEnd(a)),
   u===0?'多出的时间没有新增不适，结尾也更轻。':u<6?'总不适增加，峰终印象却改善。试着只增加时间，观察哪项指标还会变化。':u===6?'峰值与结尾保持不变，峰终模型漏掉了新增的不适时间。':'加长部分让结尾更糟，两项指标现在都上升了。');
 });
});

// Recall exercises are built lazily after source.js has been loaded.
const chapterTerms=`
系统1 系统2 自动运行 自我控制 错觉 注意力 直觉 乘法 运算
瞳孔 注意力 努力 思维活动 能力 大猩猩 任务 记忆
延迟满足 自我控制 意志力 认知负荷 认知紧张 懒惰 直觉 诱惑 冲动 理性
启动效应 意念运动 联想一致性 一致性 联想 记忆 暗示 激活
认知放松 认知紧张 曝光效应 重复效应 重复 熟悉 记忆 流畅 清晰 错觉
常态 预期 意外 惊奇 惊讶 因果关系 因果 关联 原因
光环效应 眼见为实 过早下结论 怀疑 歧义 一致性 自信 证据
基本评估 基本估测 思维发散 判断 强度 匹配 平均长度 总长度 强度匹配 典型性
目标问题 启发性问题 启发法 情感启发式 替代 幸福感 相关性
小数定律 大数法则 样本量 样本规模 小样本 大样本 随机性 随机 因果关系
锚定指数 锚定效应 锚定值 锚定 调整 暗示
可得性启发法 可得性偏见 可得性 轻松程度 频率 提取 回忆
可得性层叠 效用层叠 层叠效应 可得性 情感启发式 风险 概率 恐惧
基础比率 基准率 代表性 典型性 启发法 相似性 贝叶斯定理 贝叶斯 概率
合取谬误 合取错误 合取 典型性 逻辑 少即是多 概率 可能性
基础比率 刻板印象 思维定式 因果关系 统计学 原因 实验
回归平均值 相关系数 相关性 平均值 回归 运气 表现
回归平均值 回归 相关性 直觉性预测 偏见 预测 直觉
后见之明 叙事谬误 结果偏见 结果偏差 解释 预测 故事 成功
有效性错觉 技能错觉 自信 预测 专家 运气
运算法 算法 公式 专家 直觉 预测 判断
专家型直觉 直觉 规律 环境 反馈 技能 经验
外部意见 内部意见 规划谬误 参考类别 计划 预测 项目
事前验尸 乐观偏见 乐观主义 过度自信 竞争忽视 乐观 成功
期望效用 财富效用 效用理论 效用 财富 冒险 风险
参照点 前景理论 损失厌恶 敏感性 收益 损失 财富
禀赋效应 损失厌恶 参照点 无差异曲线 交易 交换
损失厌恶 参照点 现状 公平性 公平 目标 损失
四重模式 可能性效应 确定性效应 决策权重 权重 阿莱斯悖论 概率 可能性
罕见事件 决策权重 权重 概率 分母 可能性
风险政策 宽框架 窄框架 损失厌恶 风险厌恶 风险 损失
心理账户 沉没成本 处置效应 后悔 遗憾 后悔情绪 责任
联合评估 单一评估 单独评估 偏好逆转 逆转 评估 比较
框架效应 框架 损失 收益 选择
体验效用 决策效用 峰终定律 峰终效应 记忆自我 经验自我 痛苦 记忆
记忆自我 经验自我 结局 故事 人生 记忆 度假
经验自我 生活满意度 昨日重现法 幸福感 收入 快乐
生活满意度 聚焦错觉 聚焦效应 经验自我 满意度 幸福感 时间 快乐
`.trim().split('\n').map(row=>row.split(' ').sort((a,b)=>b.length-a.length));
let recallCache;
window.thinkingPrompts=function(){
 if(recallCache)return recallCache;
 const items=[];
 window.SOURCES.forEach((lines,i)=>{
   let heading=window.COURSE.chapters[i].title;
   const byHeading=new Map(window.COURSE.chapters[i].cards.map(c=>[c.at,c.ref]));
   lines.forEach((line,j)=>{
     if(byHeading.has(j))heading=byHeading.get(j);
     if(line.length<30)return;
     const term=chapterTerms[i].find(w=>line.includes(w));
     if(term)items.push({id:(i+1)+'-'+j,chapter:i+1,at:j,term,line,heading});
   });
 });
 return recallCache=items;
};
add(38,'逐节要点回想','按章抽出中文精读中的核心词，先在心中补全，再揭晓和自评。遮答进度单独记录，不影响精读题的掌握数。',(root,$,on)=>{
 const key='library.thinking.recall.v1',all=window.thinkingPrompts(),known=new Map(all.map(p=>[p.id,p]));
 let data={},saved=true;
 try{data=JSON.parse(localStorage.getItem(key))||{}}catch{saved=false}
 const valid=x=>new Set(Array.isArray(x)?x.filter(id=>known.has(id)):[]);
 const seen=valid(data.seen),again=valid(data.again);
 for(const id of again)seen.delete(id);
 let current=known.get(data.last)||all[0],last=current.id;
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 root.innerHTML=`<div class="kt-grid">
   <label>章节<select style="width:100%" aria-label="回想章节">${window.COURSE.chapters.map((c,i)=>`<option value="${i+1}">第 ${i+1} 章 · ${esc(c.title)}</option>`).join('')}<option value="all">全书</option></select></label>
   <label>练习范围<select style="width:100%" aria-label="回想筛选"><option value="all">全部段落</option><option value="new">尚未自评</option><option value="again">待回想</option><option value="seen">已记住</option></select></label>
  </div><div class="kt-stats"></div>
  <div class="kt-memory" aria-live="polite"></div>
  <div class="kt-flex">${btn('上一段','prev')}${btn('随机一段','rand')}${btn('下一段','next')}</div>
  <p class="kt-small kt-state"></p>`;
 const [chapter,filter]=root.querySelectorAll('select');
 chapter.value=String(current.chapter);
 function persist(){
   try{
    localStorage.setItem(key,JSON.stringify({seen:[...seen],again:[...again],last}));
    saved=true;
   }catch{saved=false}
   $('.kt-state').textContent=saved?'关键词按本章术语表自动选取。意思相近也可按自己的理解评分，遇到歧义请看整张卡和自备原书。':'本机存储不可用，本次进度仅在当前实验内有效。';
 }
 function subset(){
   return all.filter(p=>(chapter.value==='all'||p.chapter===+chapter.value)&&(
    filter.value==='all'||(filter.value==='new'?!seen.has(p.id)&&!again.has(p.id):filter.value==='again'?again.has(p.id):seen.has(p.id))));
 }
 function move(step){
   const list=subset(),idx=list.indexOf(current);
   if(!list.length){current=null;return render()}
   const delta=step===null?1+Math.floor(Math.random()*Math.max(1,list.length-1)):step;
   current=list[(Math.max(0,idx)+delta+list.length)%list.length];render();
 }
 function grade(remembered){
   const old=subset(),i=old.indexOf(current);
   (remembered?seen:again).add(current.id);
   (remembered?again:seen).delete(current.id);
   const next=subset();
   current=next.length?next[(i+Number(next.includes(current)))%next.length]:null;
   render();
 }
 function render(show=false){
   const list=subset();
   if(current&&list.includes(current)){last=current.id}else{current=list[0]||null;if(current)last=current.id}
   const host=$('.kt-memory');
   $('.kt-stats').innerHTML=stat('全书已记住 '+seen.size+' / '+all.length,'待回想 '+again.size)+bar(seen.size/all.length);
   root.querySelectorAll('.kt-flex button').forEach(b=>b.disabled=list.length<2);
   if(!current){
     host.innerHTML=note('这个范围内没有段落','可以切换章节，或选择“全部段落”重新浏览。');persist();return;
   }
   const {term,line,heading,id,chapter:n,at}=current;
   const badge=seen.has(id)?'已记住':again.has(id)?'待回想':'未自评';
   const marker=`<span style="display:inline-block;border-radius:4px;padding-inline:5px;background:var(--soft);color:var(--accent);font-weight:650">${show?esc(term):'＿＿＿'}</span>`;
   host.innerHTML=`<div class="kt-stat"><span>第 ${n} 章 · 第 ${at+1} 段 · ${badge}</span><b>${list.indexOf(current)+1} / ${list.length}</b></div>
    <div class="kt-note" style="margin:10px 0 16px;font-size:var(--size,18px);line-height:1.95">${line.split(term).map(esc).join(marker)}</div>
    ${show?`<p class="kt-small" style="margin-bottom:9px">对应小节 · ${esc(heading)}</p>
    <div class="kt-flex">${btn('再想一次','again')}${btn('已记住','seen',true)}</div>
    <p style="margin-top:12px"><a style="color:var(--accent);text-decoration:underline" href="#source/${n}/${at}">查看本章阅读提要</a></p>`:
      `<div class="kt-flex">${btn('揭晓关键词','reveal',true)}</div>`}`;
   if(show){on('again',()=>grade(false));on('seen',()=>grade(true))}
   else on('reveal',()=>render(true));
   persist();
 }
 on('prev',()=>move(-1));on('rand',()=>move(null));on('next',()=>move(1));
 chapter.onchange=filter.onchange=()=>{current=null;render()};
 render();
});
})();
