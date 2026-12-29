/* 防护篇。所有示例均为虚构，只在当前实验中改变状态。 */
(() => {
  'use strict';
  const theme = `<style>
    .guard{display:grid;gap:17px;line-height:1.65;font-size:var(--size,17px);container-type:inline-size}
    .guard>*{min-width:0}
    .guard .g-box{background:var(--soft);padding:17px 19px;border-radius:12px}
    .guard .g-note{padding:14px 17px;border:1px solid var(--line);border-radius:12px;background:var(--paper)}
    .guard .g-answer{border-left:4px solid var(--accent);padding:4px 0 4px 15px;}
    .guard .g-stack{display:grid;gap:10px}
    .guard .g-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));gap:10px}
    .guard .g-rail{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    .guard .g-rail b{margin-right:auto}
    .guard .g-key{font-size:14px;color:var(--accent);font-weight:650;display:block;margin-bottom:5px}
    .guard .g-hint{font-size:15px;color:var(--muted);display:block}
    .guard .g-pick{display:flex;justify-content:flex-start;text-align:left;gap:10px;align-items:center;min-height:48px}
    .guard .g-pick span{flex-shrink:0;font-size:19px;line-height:1;font-weight:700}
    .guard button[aria-pressed=true],.guard button:disabled[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:var(--soft);font-weight:600}
    .guard button:disabled:not([aria-pressed=true]){color:var(--muted)}
    .guard .g-fade{color:var(--muted);font-size:15px}
    .guard .g-ok{color:var(--good);font-weight:650}
    .guard .g-strong{color:var(--accent);font-weight:650}
    .guard .g-need{color:var(--bad);font-weight:650}
    .guard .g-num{font:600 27px/1.1 Georgia,serif;color:var(--accent);font-variant-numeric:tabular-nums}
    .guard .g-flow{display:flex;align-items:center;justify-content:center;gap:7px}
    .guard .g-flow b{flex:1;text-align:center;border-radius:9px;padding:12px 3px;margin:0;background:var(--canvas);color:var(--muted);font-size:15px}
    .guard .g-flow b.done{background:var(--soft);color:var(--accent)}
    .guard svg{display:block;width:100%;height:auto;max-width:100%}
    .guard label{display:grid;gap:5px}
    .guard select{width:100%;padding:10px 28px 10px 11px;font-size:16px}
    .guard input[type=range]{width:100%;border:0;background:transparent}
    .guard .g-figure{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:18px}
    .guard .g-dots{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;max-width:240px;margin:0 auto;width:100%}
    .guard .g-dots i{display:block;aspect-ratio:1;border-radius:3px;background:var(--line)}
    .guard .g-dots i.g-filled{background:var(--accent)}
    @container (max-width:470px){
      .guard .g-box,.guard .g-note{padding:12px}
      .guard .g-figure{grid-template-columns:minmax(0,1fr)}
      .guard .g-flow{gap:4px}
      .guard .g-flow b{font-size:13px}
      .guard .g-dots{max-width:160px}
      .guard .g-rail button{padding:8px 10px}
    }
  </style>`;
  const key = text => `<span class="g-key">${text}</span>`;
  const box = (label,text) => `<div class="g-box">${key(label)}${text}</div>`;
  const status = `<div class="g-answer" role="status" aria-live="polite" aria-atomic="true"></div>`;
  const button = (s,cls='') => `<button type="button" class="${cls}">${s}</button>`;
  const badge = (ok,t) => `<span class="${ok?'g-ok':'g-need'}">${t}</span>`;
  const pick = list => list.map(x=>button(x,'g-pick')).join('');
  const mark = (btn,x,t) => {
    btn.setAttribute('aria-pressed',String(x));
    btn.innerHTML=`<span aria-hidden="true">${x?'✓':'＋'}</span>${t}`;
  };
  const bind = (root,selector,fn) => root.querySelectorAll(selector).forEach((b,i)=>b.onclick=()=>fn(i,b));
  const head = (el,html) => {
    el.innerHTML=theme+`<div class="guard">${html}</div>`;
    return selector=>el.querySelector(selector);
  };
  const labs = [];
  const lab = (chapter,title,desc,mount) => labs.push({chapter,title,desc,mount});

  lab(1,'同一个故事，几份证据？','选取手头的记录，追溯它们从哪里来。看看材料变多时，独立的依据是否也在增加。',el=>{
    const data=[
      ['例会中有人提到改期','口头转述'],
      ['把这段发言写进个人笔记','口头转述'],
      ['另一位同事转述同一段发言','口头转述'],
      ['场地值班员确认已改订','场地记录'],
      ['主办方在正式日程中更新日期','主办日程'],
      ['打印更新后的正式日程','主办日程']
    ];
    const sources=['口头转述','场地记录','主办日程'];
    const on=new Set([0,1,2]);
    const $=head(el,box('活动改期了吗？','你要发布场地调整通知。本次发布要求同时核对主办方的正式日程和场地订用情况。假设下列材料都指向同一个新日期。')+
      `<div class="g-grid">${pick(data.map(x=>x[0]))}</div><div class="g-note g-stack"><div class="g-rail"><b>来源分组</b><span class="g-fade"></span></div><div class="g-chart"></div></div>`+status);
    const draw=()=>{
      const nums=sources.map(s=>[...on].filter(i=>data[i][1]===s).length);
      el.querySelectorAll('.g-pick').forEach((b,i)=>mark(b,on.has(i),data[i][0]));
      $('.g-fade').textContent=`${on.size} 份材料 · ${nums.filter(Boolean).length} 类来源`;
      $('.g-chart').innerHTML=sources.map((s,i)=>`<div class="g-rail"><b>${s}</b><span class="g-strong">${nums[i]} 份</span></div><progress aria-label="${s}的材料数" value="${nums[i]}" max="3" style="margin:5px 0 10px"></progress>`).join('');
      const gaps=['场地订用情况','主办方正式日程'].filter((s,i)=>!nums[i+1]);
      $('.g-answer').innerHTML=gaps.length?badge(false,'暂缓发布')+'　还缺'+gaps.join('和')+'。相同来源被多次记录，只能补充转述，不能替代缺失的依据。':badge(true,'两项已核对')+'　主办日程与场地记录一致。试试取消所有转述，观察发布条件有没有改变。';
    };
    bind(el,'.g-pick',i=>{if(on.has(i))on.delete(i);else on.add(i);draw()});draw();
  });

  lab(2,'只交付需要的字段','为三位不同的接收者准备活动摘要。查看实时预览，在满足任务的同时减少无关信息。',el=>{
    const fields=['场次时间','称呼','家庭住址','人数','分组编号','私人电话','餐食类别汇总','报名备注'];
    const roles=[
      ['布置会场','按不同场次摆放座椅。',[0,3]],
      ['打印胸牌','胸牌需显示称呼和分组编号。',[1,4]],
      ['安排餐食','按各场次的餐食类别总量备餐，汇总里已有每类份数。',[0,6]]
    ];
    const $=head(el,`<div class="g-rail modes">${roles.map(r=>button(r[0])).join('')}</div>
      <div class="g-box"></div><div class="g-grid">${pick(fields)}</div>
      <div class="g-note">${key('摘要预览 · 仅显示字段名')}<div class="preview"></div></div>
      <div class="g-rail"><button type="button" class="primary check">核对交付范围</button><button type="button" class="clear">清空选择</button></div>`+status);
    let r=0;const work=roles.map(()=>new Set()),done=new Set();
    function draw(){
      const chosen=work[r];
      el.querySelectorAll('.modes button').forEach((b,i)=>{b.setAttribute('aria-pressed',r===i);b.textContent=(done.has(i)?'✓ ':'')+roles[i][0]});
      $('.g-box').innerHTML=key('接收任务　'+(r+1)+' / 3')+roles[r][1];
      el.querySelectorAll('.g-pick').forEach((b,i)=>mark(b,chosen.has(i),fields[i]));
      $('.preview').textContent=[...chosen].map(i=>fields[i]).join('　·　')||'尚未选入任何内容';
      $('.g-answer').textContent=done.has(r)?'这份摘要已核对。共完成 '+done.size+' / 3 份。':'先选出必需的字段，留意可以用汇总替代个人明细的地方。';
    }
    bind(el,'.modes button',i=>{r=i;draw()});
    bind(el,'.g-pick',i=>{const a=work[r];if(a.has(i))a.delete(i);else a.add(i);done.delete(r);draw()});
    $('.clear').onclick=()=>{work[r].clear();done.delete(r);draw()};
    $('.check').onclick=()=>{
      const needed=roles[r][2],chosen=work[r],missing=needed.filter(i=>!chosen.has(i)),extra=[...chosen].filter(i=>!needed.includes(i));
      if(!missing.length&&!extra.length){
        done.add(r);draw();
        $('.g-answer').innerHTML=badge(true,done.size===3?'三份摘要全部合适':'恰好够用')+'　完成 '+done.size+' / 3 份。'+(done.size===3?'同一张报名表，面对不同任务，必要的字段不同。':'切换到另一项任务试试。');
      }else $('.g-answer').innerHTML=badge(false,'再调整一次')+'　'+(missing.length?'缺少'+missing.map(i=>fields[i]).join('、')+'。':'')+(extra.length?'可移除'+extra.map(i=>fields[i]).join('、')+'。':'')+'只比较本题指定的用途。';
    };
    draw();
  });

  lab(3,'一句有帮助的拒绝','在三个对话场景里，把回应拆成说明边界、提供帮助和确认下一步。选择句子，检查有没有透露个案信息。',el=>{
    const scenes=[
      ['咨询台','有人想了解另一位参与者的申请进度。你还没有获得代查许可。',[
        ['目前没有代查许可，我不能说明个人记录。','我可以先确认一下有没有这条记录。','即使只确认记录是否存在也涉及该参与者。'],
        ['我可以说明一般办理时限。','我可以告诉你他排在队伍中的大致位置。','排队位置是个案信息。一般时限可以独立说明。'],
        ['请通过受理处确认代查条件。','你可以再问问其他参与者是否知道进度。','把问题交给有受理职责的岗位更合适。']]],
      ['活动现场','访客想联系讲师。现场没有可公开的讲师个人联络方式。',[
        ['个人联络方式尚未获准公开。','我只能确认讲师私人号码的最后两位。','局部确认仍会透露私人联络信息。'],
        ['我可以转达你愿意留下的公开问题。','我可以发一份讲师的个人行程供你参考。','转达公开问题无需披露讲师的行程。'],
        ['由讲师决定是否通过活动方回复。','我代他保证今晚一定会答复。','把是否答复的选择留给本人。']]],
      ['小组会议','主持人想在将被录制的会议上讨论一项私人申诉。',[
        ['这段录制不适合包含个人申诉细节。','只要省去姓名，我就能讲完全部经过。','特殊经历同样可能让同事认出当事人。'],
        ['我可以介绍通用受理规则。','我可以把当事人的原话显示在屏幕上。','通用规则可以服务全体听众，无需公开原话。'],
        ['具体事项交由获准人员在受限场合处理。','个案资料留在会议群里，大家稍后自行查看。','需要改变具体事项的受众范围。']]]
    ];
    let n=0;
    const $=head(el,`<div class="modes g-rail">${scenes.map(x=>button(x[0])).join('')}</div><div class="case g-box"></div><div class="lines g-stack"></div><div class="g-note">${key('我的回应')}<div class="preview"></div></div>`+button('检查这段回应','primary check')+status);
    const vals=()=>[...el.querySelectorAll('select')].map(x=>x.value);
    function update(){
      $('.preview').textContent=vals().map((x,i)=>x===''?'…':scenes[n][2][i][+x]).join(' ');
      $('.g-answer').textContent='选好三句后可以反复调整。';
    }
    function draw(){
      el.querySelectorAll('.modes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
      $('.case').textContent=scenes[n][1];
      $('.lines').innerHTML=scenes[n][2].map((line,i)=>`<label>${key(['说明边界','提供帮助','确认下一步'][i])}<select><option value="">请选择一句</option>${((i+n)%2?[0,1]:[1,0]).map(j=>`<option value="${j}">${line[j]}</option>`).join('')}</select></label>`).join('');
      el.querySelectorAll('select').forEach(x=>x.onchange=update);update();
    }
    bind(el,'.modes button',i=>{n=i;draw()});
    $('.check').onclick=()=>{
      const choices=vals();
      if(choices.includes('')){$('.g-answer').textContent='还有句子未选，请先补齐三句。';return}
      const tips=choices.map((x,i)=>x==='1'?scenes[n][2][i][2]:'').filter(Boolean);
      $('.g-answer').innerHTML=tips.length?badge(false,'有 '+tips.length+' 处可以调整')+'　'+tips.join(' '):badge(true,'边界清楚，也给出了下一步')+'　保留可以提供的帮助，具体记录由有权处理的人判断。';
    };
    draw();
  });

  lab(4,'临时委托还有效吗？','改变服务日期、办理人和事项范围。看三项条件如何共同决定是否符合这份虚构委托。',el=>{
    const roles=['小林','小许','小方'],tasks=['现场查看','领取摘要','领取完整档案'];
    const $=head(el,box('模拟委托单 · 仅用于本题','当事人授权小林，在 6 月 10 日至 12 日（含）现场查看指定材料或领取摘要。假设身份核验已完成。')+
      `<div class="g-grid"><label>受托人<select class="person">${roles.map(p=>'<option>'+p+'</option>').join('')}</select></label>
      <label>本次事项<select class="purpose">${tasks.map(p=>'<option>'+p+'</option>').join('')}</select></label></div>
      <label><span>申请日期　<strong class="day g-strong"></strong></span><input type="range" min="8" max="15" value="13" step="1" aria-label="六月的申请日"></label>
      <div class="g-flow"></div>`+status);
    function draw(){
      const d=+$('.guard input').value;
      $('.day').textContent='6 月 '+d+' 日';
      const tests=[$('.person').value==='小林',d>=10&&d<=12,$('.purpose').value!=='领取完整档案'];
      const tips=['当前办理人与委托记录不符。',d<10?'委托尚未生效。':'委托已经到期。','委托没有覆盖完整档案。'];
      $('.g-flow').innerHTML=tests.map((v,i)=>`<b class="${v?'done':''}">${['办理人','有效期','事项'][i]}<br>${v?'✓ 符合':'待核'}</b>`).join('<span aria-hidden="true">＋</span>');
      $('.g-answer').innerHTML=tests.every(Boolean)?badge(true,'符合本题委托范围')+'　只可处理本次选定的事项。实际办理还需遵守本地要求。':badge(false,'暂缓办理')+'　'+tips.filter((_,i)=>!tests[i]).join('')+'请确认是否有新的有效委托。';
    }
    el.querySelectorAll('select').forEach(x=>x.onchange=draw);$('.guard input').oninput=draw;draw();
  });

  lab(5,'看得见的事实，猜得到的原因','把八条现场记录分为观察、转述、推断。每次判断之后核对理由，最后可单练容易混淆的记录。',el=>{
    const data=[
      ['我看见接待单的日期是周二。',0,'亲眼读到的字段可以如实记录。至于日期是否填对，还要另行确认。'],
      ['他迟迟没有回答，肯定在隐瞒。',2,'停顿可以观察，“在隐瞒”是对原因的推测。'],
      ['值班员告诉我，申请已经撤回。',1,'你直接经历的是听到消息。撤回状态尚未亲自核对。'],
      ['我在登记表上没有找到今天的条目。',0,'明确了检查范围和实际观察，未把“没找到”扩大到所有系统。'],
      ['同事写道，受理处已经给他回电。',1,'回电是同事描述的经历。可以保留来源并标注待核。'],
      ['对方很镇定，看来早就取得了许可。',2,'镇定无法证明授权。应查本次事项实际对应的许可记录。'],
      ['有人在我面前将访客证交回服务台。',0,'这是亲眼看到的动作，不能进一步断定全部权限都已结束。'],
      ['两次回复不同，说明对方在故意误导。',2,'回复不同是可观察的差异。动机仍未确定，版本和时间也可能不同。']
    ];
    const $=head(el,`<div class="g-rail"><b class="tally"></b><span class="g-fade"></span></div><progress aria-label="已判断条数"></progress>
      <div class="g-box"></div><div class="g-rail modes">${['直接观察','他人转述','主观推断'].map(x=>button(x)).join('')}</div>`+
      status+`<div class="g-rail">${button('下一条','primary next')}${button('重练易错项','retry')}</div>`);
    let queue=data.slice(),i=0,miss=[];
    function draw(){
      $('.tally').textContent='现场记录　'+(i+1)+' / '+queue.length;
      $('.g-fade').textContent='已判对 '+(i-miss.length)+' 条';
      $('progress').max=queue.length;$('progress').value=i;
      $('.g-box').textContent=queue[i][0];
      $('.next').hidden=$('.retry').hidden=true;
      $('.g-answer').textContent='如果一句话里有判断原因的内容，按推断归类。';
      el.querySelectorAll('.modes button').forEach(b=>{b.disabled=false;b.removeAttribute('aria-pressed')});
    }
    bind(el,'.modes button',(j,b)=>{
      const item=queue[i],right=j===item[1];
      if(!right)miss.push(item);
      el.querySelectorAll('.modes button').forEach(x=>x.disabled=true);b.setAttribute('aria-pressed','true');
      $('progress').value=i+1;
      $('.g-fade').textContent='已判对 '+(i+1-miss.length)+' 条';
      $('.g-answer').innerHTML=badge(right,(right?'判断正确，':'应归为')+['直接观察','他人转述','主观推断'][item[1]])+'　'+item[2];
      $('.next').textContent=i===queue.length-1?'再练全部':'下一条';
      $('.next').hidden=false;$('.retry').hidden=!(i===queue.length-1&&miss.length>0);
    });
    $('.next').onclick=()=>{if(++i>=queue.length){i=0;miss=[];queue=data.slice()}draw();$('.modes button').focus()};
    $('.retry').onclick=()=>{queue=miss.slice();i=0;miss=[];draw();$('.modes button').focus()};
    draw();
  });

  lab(6,'同一批记录，两种印象','在按时和超时两个角度间切换。用一百格图观察措辞改变了什么，再检查一个换了分母的例子。',el=>{
    const $=head(el,`<div class="g-rail modes">${button('强调按时')}${button('强调超时')}</div>
      <div class="g-box g-figure"><div class="g-dots" aria-hidden="true">${'<i></i>'.repeat(100)}</div>
      <div class="g-stack"><div class="headline" aria-live="polite"></div><p class="g-hint">每格代表一件申请，深浅表示不同结果。</p></div></div>
      <label><span>在 100 件申请中，按时办结 <b class="count"></b> 件</span><input type="range" min="0" max="100" value="95" step="1" aria-label="按时办结件数"></label>
      <div class="g-note compare"></div>
      <div class="g-stack">${key('换一个分母')}<b>甲组 100 件中有 5 件超时。乙组 40 件中有 4 件超时。哪组的超时比例更高？</b>
      <div class="g-rail challenge">${['甲组','乙组','一样高'].map(x=>button(x)).join('')}</div></div>`+status);
    let frame=0;
    const draw=()=>{
      const n=+$('input').value;$('.count').textContent=n;
      el.querySelectorAll('.modes button').forEach((b,i)=>b.setAttribute('aria-pressed',frame===i));
      el.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('g-filled',frame?i>=n:i<n));
      $('.headline').innerHTML=key('本期报告 · 选中部分着色')+`<b class="g-num">${frame?100-n:n}%</b> 的申请${frame?'超时':'按时'}办结`;
      $('.compare').innerHTML=`<b>按时 ${n} 件　＋　超时 ${100-n} 件　＝　100 件</b><p class="g-hint">只切换措辞时，分母和实际结果保持不变。做比较前先核对总量与统计口径。</p>`;
    };
    $('input').oninput=draw;
    bind(el,'.modes button',i=>{frame=i;draw()});
    bind(el,'.challenge button',(i,b)=>{
      el.querySelectorAll('.challenge button').forEach(x=>x.setAttribute('aria-pressed',x===b));
      $('.g-answer').innerHTML=badge(i===1,i===1?'判断正确':'再看分母')+'　甲组 5 ÷ 100 = 5%，乙组 4 ÷ 40 = 10%。乙组超时件数较少，比例却更高。样本量和业务差异也值得继续了解。';
    });
    $('.g-answer').textContent='先算出每一组超时件数占本组总量的比例。';draw();
  });

  lab(7,'散会前的最后一分钟','选择收尾动作，让图中的会议室恢复为下一组可用的状态。留意纸面、屏幕和临时记录。',el=>{
    const tasks=[
      ['结束投屏','屏幕恢复待机。下一组无需看到上次的演示。'],
      ['按要求处理白板内容','已确认需留存的记录妥善归档，临时板书已清理。'],
      ['收妥纸面材料','需留存的资料回到指定保管处，其他材料按规定处理。'],
      ['锁定带走的设备','离席前锁定设备，由持有人带走。']
    ];
    const $=head(el,`<div class="g-rail"><b>交接检查</b><span class="g-strong count"></span></div><progress max="4" aria-label="收尾进度"></progress>
      <div class="g-box">
      <svg viewBox="0 0 540 250" role="img" aria-label="会议室中的投屏、白板、纸张与电脑" stroke-linecap="round" stroke-linejoin="round">
        <rect x="8" y="4" width="524" height="239" rx="12" fill="var(--paper)"/>
        <path d="M8 154H532" stroke="var(--line)" stroke-width="2"/>
        <rect x="61" y="29" width="182" height="94" rx="5" fill="var(--dark)"/>
        <g class="g-obj"><path d="M90 101V83m24 18V64m24 37V74m24 27V51" fill="none" stroke="var(--warm)" stroke-width="12"/><path d="M186 58h31m-31 12h24m-24 12h29" fill="none" stroke="white" stroke-width="3"/></g>
        <rect x="308" y="28" width="166" height="93" rx="3" fill="var(--soft)" stroke="var(--accent)" stroke-width="3"/>
        <path d="M301 124h180" stroke="var(--accent)" stroke-width="6"/>
        <g class="g-obj" stroke="var(--accent)" stroke-width="3" fill="none"><circle cx="347" cy="69" r="18"/><path d="M369 68h22l-6-6m6 6-6 6m15-12h43m-43 13h34m-89 23h94"/></g>
        <path d="M94 140H443L501 220H39Z" fill="var(--soft)" stroke="var(--accent)" stroke-width="2"/>
        <path d="M40 220H500M91 220v13m352-13v13" fill="none" stroke="var(--accent)" stroke-width="6"/>
        <g class="g-obj" fill="var(--paper)" stroke="var(--accent)" stroke-width="2"><path d="M136 152l91 7-28 43-90-8z"/><path d="M126 163l88-14 21 39-90 15z"/><path d="M150 169l54-9m-48 19 41-7m-37 16 53-9"/></g>
        <g class="g-obj"><path d="M315 181H411L426 205H299Z" fill="var(--paper)" stroke="var(--accent)" stroke-width="2"/><rect x="314" y="132" width="98" height="51" rx="4" fill="var(--dark)"/><path d="M333 147h59m-59 10h43m-43 10h34" stroke="var(--warm)" stroke-width="3"/></g>
        ${[[50,40],[485,40],[103,196],[439,196]].map(([x,y],i)=>`<g class="g-pin" transform="translate(${x} ${y})"><circle r="17" fill="var(--warm)"/><text text-anchor="middle" y="6" font-size="18" font-weight="bold" fill="#163f54">${i+1}</text></g>`).join('')}
      </svg></div>
      <div class="g-grid">${pick(tasks.map(t=>t[0]))}</div>`+status);
    const done=new Set();
    const draw=()=>{
      $('.count').textContent=done.size+' / 4 项';$('progress').value=done.size;
      el.querySelectorAll('.g-pick').forEach((b,i)=>mark(b,done.has(i),(i+1)+' · '+tasks[i][0]));
      el.querySelectorAll('.g-obj').forEach((obj,i)=>obj.style.display=done.has(i)?'none':'');
      el.querySelectorAll('.g-pin').forEach((g,i)=>{
        g.querySelector('circle').setAttribute('fill',done.has(i)?'var(--accent)':'var(--warm)');
        g.querySelector('text').setAttribute('fill',done.has(i)?'var(--paper)':'#163f54');
        g.querySelector('text').textContent=done.has(i)?'✓':i+1;
      });
    };
    bind(el,'.g-pick',i=>{
      if(done.has(i))done.delete(i);else done.add(i);draw();
      $('.g-answer').innerHTML=(done.has(i)?tasks[i][1]:'已恢复这项模拟场景。')+(done.size===4?' '+badge(true,'四项都完成，会议室可以交接。'):'');
    });
    $('.g-answer').textContent='选择与图中编号对应的动作。再次选择可以撤回。';draw();
  });

  lab(8,'把会议纪要变成行动','阅读一段虚构复盘，把每条改进意见落实到负责人、动作和验证方法。看看缺一项会怎样。',el=>{
    const tasks=[
      ['夜班交接','上周有两件待核事项在交班后失去了接手人。','值班长','交接表增加待核项和接手人','下周抽查待核项是否全部有人接手'],
      ['求助入口','新人使用现行指南时，找不到夜间可用的受理入口。','指南维护人','更新夜班联络页和备用途径','下周请新人用虚构案例找到当班入口'],
      ['会议收尾','同一间会议室两次散会后仍保留了上一组的板书。','会议召集人','指定会议收尾人，加入白板检查','下周核对散会交接记录和白板状态']
    ];
    const labels=['谁来负责','具体改变','如何验证'];
    const $=head(el,box('本题分工','值班长负责交接表，指南维护人负责求助说明，会议召集人负责会场交还。请替三次复盘安排下一步。')+
      `<div class="g-rail modes">${tasks.map(x=>button(x[0])).join('')}</div><div class="incident g-note"></div>
      <div class="g-stack plans"></div><div class="g-box draft"></div>`+button('检查这份计划','primary check')+status);
    const entries=tasks.map(()=>['','','']),done=new Set();
    let n=0;
    function preview(){
      $('.draft').innerHTML=key('下周复查单')+entries[n].map((k,j)=>k===''?'〔'+labels[j]+'〕':tasks[+k][j+2]).join('　→　');
      $('.g-answer').textContent=done.has(n)?'已经对准本次问题。共完成 '+done.size+' / 3 份。':'每个动作都有用，关键是能否解决眼前这件事。';
      el.querySelectorAll('.modes button').forEach((b,i)=>b.textContent=(done.has(i)?'✓ ':'')+tasks[i][0]);
    }
    function draw(){
      el.querySelectorAll('.modes button').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
      $('.incident').textContent=tasks[n][1];
      $('.plans').innerHTML=labels.map((label,j)=>`<label>${key(label)}<select><option value="">请选择</option>${[0,1,2].map(i=>(i+j+1)%3).map(i=>`<option value="${i}">${tasks[i][j+2]}</option>`).join('')}</select></label>`).join('');
      el.querySelectorAll('select').forEach((sel,j)=>{sel.value=entries[n][j];sel.onchange=()=>{entries[n][j]=sel.value;done.delete(n);preview()}});
      preview();
    }
    bind(el,'.modes button',i=>{n=i;draw()});
    $('.check').onclick=()=>{
      const gaps=labels.filter((s,i)=>entries[n][i]!==String(n));
      if(gaps.length){$('.g-answer').innerHTML=badge(false,'请再看这几项')+'　'+gaps.join('、')+'。对照分工和实际问题，确认这些选择能形成同一条改进计划。';return}
      done.add(n);preview();
      $('.g-answer').innerHTML=badge(true,'计划成立　'+done.size+' / 3')+'　'+(done.size===3?'三份计划都有明确分工、具体动作和可以观察的结果。':'这项验证能看到原来的问题是否得到改进。试试另一段纪要。');
    };
    draw();
  });

  lab(9,'从发现到恢复的四个决定','一份虚构的工作表被共享到了错误的小组。按阶段作出决定，检查你有没有区分已知事实、待核结果和跟进责任。',el=>{
    const steps=[
      ['发现','你刚发现接收小组选错了。你有权收回该共享，尚不知道是否有人访问。',[
        ['先收回共享，立即经指定渠道报告。','你缩小了继续暴露的范围，也让负责人员能尽早评估。'],
        ['先等到确认有人看过，再决定是否上报。','访问状态未知不妨碍报告。等待会推迟处理。'],
        ['只把共享收回，暂时当作没有发生。','收回能限制后续访问，却不能确认此前的影响范围。']]],
      ['接报','共享已经收回，负责人需要第一份情况说明。访问情况尚未核实。',[
        ['说明时间、资料类别、误发范围、已收回和待核状态。','把已知动作与未知影响分开，接手者知道下一步要确认什么。'],
        ['说明分享已收回，并直接标为没有人看过。','目前没有支持“无人看过”的证据。'],
        ['只说自己十分抱歉，等下次会议再说明细节。','表达歉意不能帮助识别当前影响范围，先交代必要事实。']]],
      ['核对','管理员确认错误小组已无权查看。正确的小组却也无法使用工作表。',[
        ['核实授权后恢复必要访问，分别检查两组的实际状态。','既核对不应访问的人已受限，也确认需要使用的人能够正常工作。'],
        ['只记录错误小组已无权查看，将事件标为全部恢复。','正常业务还没有恢复，不能把单项处理结果当作全部结论。'],
        ['把所有人长期设为不可查看，不再确认后续需要。','保护范围和恢复正常使用都要被考虑。']]],
      ['复盘','访问范围已复核。复盘发现发送前的确认页没有显示完整小组名。',[
        ['指定人员改进确认页，下周用虚构数据检查是否更易区分。','有明确负责人、界面变化和后续验证，能够检验改进效果。'],
        ['仅在会上提醒所有人认真，再让大家口头承诺。','提醒值得保留，但还缺少对确认页本身的改进和验证。'],
        ['只统计本次会议有多少人参加，作为改进效果。','出席人数只能说明参加情况，无法判断下一次能否区分小组。']]]
    ];
    const $=head(el,`<div class="g-flow"></div><div class="g-box"></div><div class="g-stack modes"></div>`+
      status+button('继续','primary next'));
    let n=0;const history=[];
    function draw(){
      const [phase,copy,options]=steps[n];
      $('.g-flow').innerHTML=steps.map((s,i)=>`<b class="${i<=n?'done':''}">${i<n?'✓ ':''}${s[0]}</b>`).join('');
      $('.g-box').innerHTML=key('第 '+(n+1)+' 个决定 · '+phase)+copy;
      $('.next').hidden=true;
      $('.g-answer').textContent='请选择当前最合适的行动。';
      const order=[[2,0,1],[1,2,0],[0,2,1],[1,0,2]][n];
      $('.modes').innerHTML=pick(order.map(i=>options[i][0]));
      bind(el,'.modes button',(j,b)=>{
        const selected=order[j];history[n]=selected;
        el.querySelectorAll('.modes button').forEach(x=>{x.disabled=true;x.setAttribute('aria-pressed',x===b)});
        $('.g-answer').innerHTML=badge(selected===0,selected===0?'这一步合适':'换个处理方式')+'　'+options[selected][1]+(selected?'<p class="g-hint">建议行动　'+options[0][0]+'</p>':'');
        $('.next').textContent=n===steps.length-1?'查看交接记录':selected?'按建议修正并继续':'继续到下一阶段';$('.next').hidden=false;
      });
    }
    $('.next').onclick=()=>{
      n++;
      if(n<steps.length){draw();$('.modes button').focus();return}
      if(n>steps.length){history.length=0;n=0;draw();$('.modes button').focus();return}
      $('.g-box').innerHTML=key('本次复盘')+'初次选择合适的有 '+history.filter(i=>i===0).length+' / 4 项。下面是修正后的交接顺序。';
      $('.g-flow').lastElementChild.textContent='✓ 复盘';
      $('.modes').innerHTML=steps.map(([phase,,opts],i)=>`<div class="g-note">${key(phase+' · '+(history[i]?'已修正':'初次选对'))}${opts[0][0]}</div>`).join('');
      $('.g-answer').textContent='实际事件中的处理步骤可能并行，按所在机构的应急安排与负责人指引行动。';
      $('.next').textContent='重新演练';
    };
    draw();
  });
  window.LABS=labs;
})();
