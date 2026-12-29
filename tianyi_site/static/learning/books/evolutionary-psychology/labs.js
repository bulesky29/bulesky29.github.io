// 这是六个小型教学模型。每次进入实验重新建立状态，不访问网络或学习记录。
(() => {
  'use strict';
  const labs = [];
  function lab(chapter, title, desc, build) {
    labs.push({chapter,title,desc,mount(host) {
      host.innerHTML = `<style>
        .evlab{display:grid;gap:18px;line-height:1.72;font-size:var(--size,17px);font-variant-numeric:tabular-nums}
        .evlab *{min-width:0}
        .evlab .evsplit{display:grid;gap:15px;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr))}
        .evlab .evfield{display:grid;gap:6px;font-size:.94em}
        .evlab .evline{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
        .evlab output,.evlab .evgreen{color:var(--accent);font-weight:650}
        .evlab .evpad{display:grid;gap:10px;padding:16px 18px;border-radius:14px;background:var(--soft)}
        .evlab .evstack{display:grid;gap:12px}
        .evlab input[type=range]{width:100%;height:26px;margin:0;cursor:pointer;background:transparent;border:0}
        .evlab select{max-width:100%;width:100%;padding:9px}
        .evlab .evnote{font-size:.86em;color:var(--muted)}
        .evlab .evdesc{border-left:3px solid var(--accent);padding-left:14px}
        .evlab .evmeter{height:12px;overflow:hidden;border-radius:7px;background:var(--line);margin-top:4px}
        .evlab .evmeter span{display:block;height:100%;background:var(--accent)}
        .evlab .evbuttons{display:flex;gap:9px;flex-wrap:wrap;align-items:center}
        .evlab button{font-size:.9em;min-height:44px;padding:.55em .85em;white-space:normal}
        .evlab button[aria-pressed=true],.evlab .evmain{background:var(--accent);color:var(--paper);border-color:var(--accent)}
        .evlab button[disabled]{opacity:.55}
        .evlab .evchoice{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}
        .evlab .evchoice button{padding:1em .4em;display:grid;justify-items:center;min-height:85px}
        .evlab .evchoice b{font-size:1.25em}
        .evlab .evchoice span{font-size:.84em}
        .evlab .evmatrix{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.86em}
        .evlab .evmatrix td,.evlab .evmatrix th{text-align:center;padding:7px 4px;border:1px solid var(--line)}
        .evlab .evmatrix th,.evlab .evactive{background:var(--soft);font-weight:600}
        .evlab .evhistory{display:flex;gap:5px;flex-wrap:wrap}
        .evlab .evhistory span{padding:5px 9px;border-radius:5px;background:var(--soft);font-size:.85em;border-bottom:2px solid var(--accent)}
        .evlab .evhistory .evbreak{border-color:var(--bad)}
        .evlab .evfigure{width:100%;height:auto;display:block;max-height:244px}
      </style><div class="evlab"></div>`;
      const root=host.lastElementChild;
      const $=s=>root.querySelector(s);
      const val=k=>Number($('[name="'+k+'"]').value);
      function listen(fn) {
        const update=()=>{
          for(const el of root.querySelectorAll('input[type=range]')){
            el.parentElement.querySelector('output').textContent=el.value+el.dataset.unit;
          }
          fn();
        };
        root.addEventListener('input',update);
        root.addEventListener('change',update);
        update();
        return update;
      }
      build(root,$,val,listen);
    }});
  }
  function slider(name,label,min,max,value,unit='',step=1) {
    return `<label class="evfield"><span class="evline">${label}<output></output></span><input type="range" name="${name}" aria-label="${label}" min="${min}" max="${max}" value="${value}" step="${step}" data-unit="${unit}"></label>`;
  }
  const fmt=n=>Number(n.toFixed(2)).toString();
  const meter=(label,value,max,suffix='')=>`<div><div class="evline"><span>${label}</span><b>${fmt(value)}${suffix}</b></div><div class="evmeter" aria-hidden="true"><span style="width:${100*value/(max||1)}%"></span></div></div>`;
  const discussion=msg=>`<p class="evdesc">${msg}</p>`;
  const note=msg=>`<p class="evnote">${msg}</p>`;

  lab(1,'一条尾羽的两种代价','尾羽鲜艳能增加配对机会，也让鸟更容易被发现。调节两种效应，看鲜艳型会在多少代里变多或变少。',(root,$,v,listen)=>{
    root.innerHTML=`<div class="evsplit">
      ${slider('initial','起始鲜艳型占比',1,99,20,'%')}
      ${slider('generations','观察代数',2,60,25,' 代')}
      ${slider('cost','相对存活率损失',0,60,20,'%')}
      ${slider('gain','存活后的配对增益',0,100,35,'%')}
      </div>
      <div class="evpad" aria-live="polite"></div>
      <div class="evbuttons"><button data-set="25">恰好抵消</button><button data-set="65">配对优势</button><button data-set="5">生存劣势</button></div>
      ${note('在此简化模型中，后代完全继承亲本类型，种群足够大，机会相互独立，每代条件相同。参数均为演示值，真实鸟类还存在双亲遗传、随机变化与频率依赖。')}`;
    const update=listen(()=>{
      const n=v('generations'),p=v('initial')/100,c=v('cost')/100,g=v('gain')/100;
      const w=(1-c)*(1+g);
      const series=[p];
      for(let i=0;i<n;i++){
        const f=series[i];
        series.push(f*w/(f*w+1-f));
      }
      const last=series[n]*100;
      const points=series.map((f,i)=>(58+i/n*404)+','+(160-140*f)).join(' ');
      $('.evpad').innerHTML=`<div class="evline"><b>第 ${n} 代的鲜艳型</b><strong class="evgreen">${fmt(last)}%</strong></div>
        <svg class="evfigure" viewBox="0 0 500 196" aria-label="鲜艳型比例由 ${v('initial')}% 变为 ${fmt(last)}%" role="img">
          <g fill="var(--ink)" font-size="15"><text x="5" y="25">100%</text><text x="15" y="95">50%</text><text x="25" y="165">0%</text><text x="58" y="187">初代</text><text x="462" y="187" text-anchor="end">第 ${n} 代</text></g>
          <path d="M58 20H462 M58 90H462 M58 160H462" stroke="var(--muted)" stroke-opacity=".4" stroke-dasharray="5 5"/>
          <polygon points="58,160 ${points} 462,160" fill="var(--accent)" opacity=".12"/>
          <polyline fill="none" stroke="var(--accent)" stroke-width="3.5" points="${points}"/>
          <circle cx="462" cy="${160-140*series[n]}" r="5" fill="var(--accent)"/>
        </svg>
        <p>相对繁殖贡献为 ${fmt(1-c)} × ${fmt(1+g)} = ${Number(w.toFixed(4))}。${Math.abs(w-1)<1e-8?'两种类型的比例保持不变。':w>1?'超过普通型的 1，鲜艳型比例上升。':'低于普通型的 1，鲜艳型比例下降。'}</p>
        ${note('当存活率损失为 '+v('cost')+'% 时，配对增益约需 '+fmt(100*c/(1-c))+'% 才能抵消。先存活，再配对，两项相乘。')}`;
    });
    for(const b of root.querySelectorAll('button')) b.onclick=()=>{
      $('[name=cost]').value=20;
      $('[name=gain]').value=b.dataset.set;
      update();
    };
  });

  lab(3,'草丛里的响声','一百次响声里，哪些值得警觉？比较三种反应标准，看看误报最多的方案什么时候反而代价最低。',(root,$,v,listen)=>{
    const rules=[['谨慎',.95,.40],['适中',.8,.15],['宽松',.55,.03]];
    root.innerHTML=`<div class="evsplit">
      ${slider('risk','100 次中实际有危险',1,60,10,' 次')}
      ${slider('miss','每次漏报损失',1,80,20,' 点')}
      ${slider('false','每次误报损失',1,20,2,' 点')}
      </div><div class="evstack" aria-live="polite"></div>
      ${note('教学设定给定三组命中率与误报率，依次为 95% 和 40%、80% 和 15%、55% 和 3%。只计算判断错误的代价，次数为长期平均期望值，可出现小数。')}`;
    listen(()=>{
      const risk=v('risk'),m=v('miss'),f=v('false');
      const rows=rules.map(([name,hit,fp])=>{
        const missed=risk*(1-hit),alarm=(100-risk)*fp;
        return {name,missed,alarm,loss:missed*m+alarm*f};
      });
      const min=Math.min(...rows.map(x=>x.loss)),max=Math.max(...rows.map(x=>x.loss));
      const names=rows.filter(x=>Math.abs(x.loss-min)<1e-6).map(x=>x.name).join('、');
      $('.evstack').innerHTML=`<table class="evmatrix"><thead><tr><th>标准</th><th>误报</th><th>漏报</th><th>总损失</th></tr></thead><tbody>${rows.map(r=>`<tr class="${Math.abs(r.loss-min)<1e-6?'evactive':''}"><th scope="row">${r.name}</th><td>${fmt(r.alarm)}</td><td>${fmt(r.missed)}</td><td>${fmt(r.loss)}</td></tr>`).join('')}</tbody></table>
        <div class="evpad">${rows.map(r=>meter(r.name,r.loss,max,' 点')).join('')}</div>
        ${discussion('当前损失最低的标准为「'+names+'」。每一行都用误报次数 × '+f+' 加上漏报次数 × '+m+'。试着让危险更罕见，或让每次漏报的代价变高。')}`;
    });
  });

  lab(5,'有限预算买什么','如果只能分配 9 点，你会怎样权衡可靠、共同兴趣和幽默感？分别完成两轮，观察预算变宽裕时哪里增加得最多。',(root,$)=>{
    const names=['可靠','共同兴趣','幽默感'];
    let stage=0,base=null;
    const points=[0,0,0];
    root.innerHTML=`<div class="evline"><b class="evgoal"></b><span class="evbalance evgreen" aria-live="polite"></span></div>
      <div class="evstack">${names.map((s,i)=>`<div class="evpad"><div class="evline"><b>${s}</b>
        <div class="evbuttons"><button aria-label="减少${s}" data-sub="${i}">−</button><b data-value="${i}">0</b><button aria-label="增加${s}" data-add="${i}">＋</button></div></div><div class="evmeter"><span></span></div></div>`).join('')}</div>
      <div class="evbuttons"><button class="evmain">确认这一轮</button><button class="evreset">重新分配</button></div>
      <div class="evresult" aria-live="polite"></div>
      ${note('这是对原书预算任务的改编。每项上限 10 点，两轮中都可重排。它展示取舍，不会给你或他人评定价值。')}`;
    const main=$('.evmain');
    function update(){
      const budget=stage===0?9:21,remaining=budget-points.reduce((a,b)=>a+b,0);
      $('.evgoal').textContent=stage===2?'两轮分配结果':'第 '+(stage+1)+' 轮 · '+budget+' 点';
      $('.evbalance').textContent=stage===2?'已完成':'还剩 '+remaining+' 点';
      for(let i=0;i<3;i++){
        const item=$('[data-value="'+i+'"]');
        item.textContent=points[i];
        item.closest('.evpad').querySelector('.evmeter span').style.width=points[i]*10+'%';
        $('[data-add="'+i+'"]').disabled=stage===2||!remaining||points[i]===10;
        $('[data-sub="'+i+'"]').disabled=stage===2||!points[i];
      }
      main.hidden=stage===2;
      main.disabled=remaining>0;
      if(stage===2){
        const delta=points.map((n,i)=>n-base[i]);
        const most=names.filter((x,i)=>delta[i]===Math.max(...delta)).join('、');
        $('.evresult').innerHTML=`<table class="evmatrix"><thead><tr><th>特征</th><th>9 点</th><th>21 点</th><th>增量</th></tr></thead><tbody>${names.map((x,i)=>`<tr><th scope="row">${x}</th><td>${base[i]}</td><td>${points[i]}</td><td>${delta[i]>0?'+':''}${delta[i]}</td></tr>`).join('')}</tbody></table><p>追加最多的维度为${most}。第一轮先满足了哪些底线？比较增量时，也要留意最初给得多的维度更早碰到上限。</p>`;
      } else $('.evresult').textContent=stage?'预算增加了 12 点。可以保留第一轮分配，也可以下调某些维度。':'把 9 点分完后确认。先尝试想象每个维度最低要有多少点。';
    }
    names.forEach((x,i)=>{
      $('[data-add="'+i+'"]').onclick=()=>{points[i]++;update()};
      $('[data-sub="'+i+'"]').onclick=()=>{points[i]--;update()};
    });
    main.onclick=()=>{if(stage===0)base=points.slice();stage++;update()};
    $('.evreset').onclick=()=>{stage=0;base=null;points.fill(0);update()};
    update();
  });

  lab(8,'亲缘收益的临界点','把相关度、帮助带来的增量和付出的代价分别调高。哪一个组合能让哈密尔顿规则恰好持平？',(root,$,v,listen)=>{
    root.innerHTML=`<div class="evsplit">
      <label class="evfield">相关度 r<select name="r"><option value="0.5">0.5 · 全同胞</option><option value="0.25">0.25 · 半同胞</option><option value="0.125">0.125 · 堂表亲</option><option value="0">0 · 无亲缘基准</option></select></label>
      ${slider('n','得到同等帮助的个体',1,8,2,' 位')}
      ${slider('B','每位额外收益 B',0,10,3,'',.5)}
      ${slider('C','帮助者总成本 C',0,12,3,'',.5)}
      </div><div class="evpad" aria-live="polite"></div>
      ${note('这里使用简化谱系的平均相关度，收益与成本以同样的预期繁殖增量为单位，不包含直接回报。选择模型无法规定人应该帮助谁，也不表示人会有意识地套公式。')}`;
    listen(()=>{
      const n=v('n'),r=v('r'),b=v('B'),c=v('C'),credit=n*r*b,diff=credit-c;
      const max=Math.max(credit,c,1);
      $('.evpad').innerHTML=`${meter('间接收益合计',credit,max)}${meter('总成本',c,max)}
        <b class="evgreen">${n} × ${r} × ${b} − ${c} = ${Number(diff.toFixed(4))}</b>
        <p>${diff===0?'恰好持平。严格大于成本的条件还未达到。':diff>0?'净差为正。在这些设定下，帮助倾向有选择优势。':'净差为负。只看亲缘收益还不足以覆盖成本。'}</p>
        ${note(r>0?'保持其他条件不动，每位的 B 要大于 '+Number((c/(n*r)).toFixed(4))+' 才会产生正净差。':'当 r 为零时，这一项没有亲缘收益。还可以到第 9 章考察互惠与共同利益。')}`;
    });
  });

  lab(9,'四张卡片找反例','每张卡两面各有一条信息。要查出规则是否被违反，最少需要翻开哪几张？先选再验证，换个情境比较。',(root,$)=>{
    const tasks=[
      {name:'字母和数字',hint:'一面是字母，另一面是数字。',rule:'若一面是元音字母，另一面必须为偶数。',cards:[['a','4',true,'需要检查是否配奇数。'],['b','5',false,'规则不限制辅音。'],['2','e',false,'偶数背面配任何字母都可以。'],['3','i',true,'需要检查是否配元音。']]},
      {name:'社区借阅',hint:'一面是借阅状态，另一面是登记状态。',rule:'借走器材的人必须登记。',cards:[['已登记','未借用',false,'登记后可以不借器材。'],['未登记','已借用',true,'要查有没有借了却没登记。'],['已借用','已登记',true,'要查借用者是否登记。'],['未借用','未登记',false,'规则没有限制未借用者。']]},
      {name:'档案核对',hint:'一面标示材质，另一面标示封套颜色。',rule:'凡是绢本档案，都必须装进蓝色封套。',cards:[['纸本','蓝套',false,'纸本用什么颜色都不受此规则限制。'],['红套','纸本',true,'要查非蓝色封套里是否有绢本。'],['蓝套','纸本',false,'蓝套里可以是任何材质。'],['绢本','蓝套',true,'要查绢本是否装入蓝套。']]}
    ];
    let i=0,selected=new Set();
    root.innerHTML=`<div class="evbuttons">${tasks.map((t,j)=>`<button data-task="${j}">${t.name}</button>`).join('')}</div>
      <div class="evpad"><p class="evhint evnote"></p><b class="evrule"></b></div>
      <div class="evchoice"></div><div class="evbuttons"><button class="evmain">验证所选</button><button class="evagain">重做本题</button></div>
      <div class="evstack" aria-live="polite"></div>
      ${note('这里检验的是用最少翻卡排除全部可能反例的策略。不同情境的个人表现无法证明某种专门机制，熟悉程度和练习顺序也会改变成绩。')}`;
    const action=$('.evmain'),result=$('.evstack');
    function start(){
      selected.clear();
      const t=tasks[i];
      for(const b of root.querySelectorAll('[data-task]'))b.setAttribute('aria-pressed',Number(b.dataset.task)===i);
      $('.evhint').textContent=t.hint;
      $('.evrule').textContent=t.rule;
      $('.evchoice').innerHTML=t.cards.map(([x],j)=>`<button aria-pressed="false" data-card="${j}"><b>${x}</b><span>未选</span></button>`).join('');
      for(const b of root.querySelectorAll('[data-card]'))b.onclick=()=>{
        const j=Number(b.dataset.card);
        if(selected.has(j))selected.delete(j);else selected.add(j);
        b.setAttribute('aria-pressed',selected.has(j));
        b.querySelector('span').textContent=selected.has(j)?'已选':'未选';
        action.disabled=!selected.size;
      };
      result.textContent='';
      action.disabled=true;
    }
    for(const b of root.querySelectorAll('[data-task]'))b.onclick=()=>{i=Number(b.dataset.task);start()};
    $('.evagain').onclick=start;
    action.onclick=()=>{
      const t=tasks[i],ok=t.cards.every((r,j)=>r[2]===selected.has(j));
      for(const b of root.querySelectorAll('[data-card]')){
        b.disabled=true;
        const j=Number(b.dataset.card);
        b.querySelector('span').textContent=selected.has(j)?'背面 · '+t.cards[j][1]:'没有翻开';
      }
      const needed=t.cards.filter(c=>c[2]);
      result.innerHTML=discussion((ok?'恰好选对。':'再想想可能的反例。')+'最少查「'+needed[0][0]+'」和「'+needed[1][0]+'」。')+
        t.cards.map(x=>`<p><b>${x[0]}</b>　${x[3]}</p>`).join('')+
        note(i===2?'本组两张必要的牌背面都符合要求。即使最终没有违规，验证时也需要考虑反例。':'规则只要求满足前件时必须满足后件，反过来不一定成立。');
      action.disabled=true;
    };
    start();
  });

  lab(9,'十轮合作账本','你和一位虚拟伙伴各自出牌，一轮结束后才看见对方的选择。试着在第二轮单方面背叛，再想办法恢复合作。',(root,$)=>{
    const score=[[[3,3],[0,5]],[[5,0],[1,1]]],names=['合作','背叛'];
    const policies=[
      ['以牙还牙','首轮合作，以后重复你上一轮的动作。',h=>h.length?h[h.length-1]:0],
      ['始终合作','每轮都合作。',()=>0],
      ['始终背叛','每轮都背叛。',()=>1],
      ['一次失信就退出合作','一旦观察到你背叛，以后每轮都会背叛。',h=>Number(h.includes(1))]
    ];
    let you=[],other=[],a=0,b=0;
    root.innerHTML=`<label class="evfield">伙伴规则（更换后重新计分）<select name="policy">${policies.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
      <p class="evnote evpolicy"></p>
      <table class="evmatrix"><caption>每格按「你 / 伙伴」记分</caption><thead><tr><th>你的行动</th><th>对方合作</th><th>对方背叛</th></tr></thead>
        <tbody>${score.map((r,i)=>`<tr><th scope="row">${names[i]}</th>${r.map((s,j)=>`<td data-score="${i}${j}">${s.join(' / ')}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <div class="evpad" aria-live="polite"><b class="evsum"></b><span class="evlast"></span></div>
      <div class="evbuttons"><button class="evmain" data-play="0">我合作</button><button data-play="1">我背叛</button><button class="evagain">重新开始</button></div>
      <div class="evhistory"></div>
      ${note('这是一场固定十轮、无执行误差的教学游戏。参照线为双方持续合作时各得 30 分，合计 60 分。个人最高分与双方总收益可能指向不同动作。')}`;
    const policy=$('select');
    function update(){
      const n=you.length;
      $('.evpolicy').textContent=policies[policy.value][1];
      $('.evsum').textContent='已完成 '+n+' / 10 轮　你 '+a+' 分 · 伙伴 '+b+' 分';
      $('.evlast').textContent=n?'第 '+n+' 轮，你'+names[you[n-1]]+'，伙伴'+names[other[n-1]]+'，得分 '+score[you[n-1]][other[n-1]].join(' / ')+'。':'请先选合作或背叛，伙伴只能根据过去记录做决定。';
      if(n===10)$('.evlast').textContent+=' 本局合计 '+(a+b)+' 分，'+(a+b===60?'达到了持续合作的总分。':'比全程相互合作少 '+(60-a-b)+' 分。换一条伙伴规则再试。');
      for(const c of root.querySelectorAll('[data-score]'))c.classList.toggle('evactive',!!n&&c.dataset.score===''+you[n-1]+other[n-1]);
      for(const btn of root.querySelectorAll('[data-play]')) btn.disabled=n===10;
      $('.evhistory').innerHTML=you.map((x,i)=>`<span class="${x||other[i]?'evbreak':''}">${i+1} · ${names[x]} / ${names[other[i]]}</span>`).join('');
    }
    for(const btn of root.querySelectorAll('[data-play]'))btn.onclick=()=>{
      if(you.length===10)return;
      const x=Number(btn.dataset.play),y=policies[policy.value][2](you);
      a+=score[x][y][0];b+=score[x][y][1];you.push(x);other.push(y);update();
    };
    policy.onchange=$('.evagain').onclick=()=>{you=[];other=[];a=b=0;update()};
    update();
  });
  window.LABS=labs;
})();
