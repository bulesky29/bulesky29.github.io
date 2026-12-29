/* One portable writing desk for both workbooks, plus a form-first listening room. */
window.Lab=(()=>{
  'use strict';
  const {$,all,icon,btn,ib,link,select,options,lesson,example,esc,number,labName,isListen,srcName,list,
    state,save,toggle,download,choose,readJSON,toast,modal,close,dlg}=Desk;
  const {Q,mod,copy,clamp,duration,bass,tones,validate,limit,index,start,barAt,fraction,shift}=Music;
  const {time,seconds}=Views;
  let x,drag=null,sessionFile,localAudio,objectURL,sourceRange,notice='';
  const own=(n,k)=>state.edits[n+k]||example(n)[k];
  const side=()=>x.n+x.side;
  const snap=(n,step)=>Math.round(n/step)*step;
  const rows=()=>Roll.getRows(x);
  const useRows=s=>x.track==='bass'?(s.bass??=Music.auto(s)):s.lead;
  const getMix=()=>x.levels.map((v,i)=>x.solo===i?v:x.solo>=0||x.mute[i]?0:v);
  const selectedV=()=>x.i>=0?rows()[x.i]:null;
  const maxT=()=>duration(x.s);
  function init(n,k='A',transfer=null) {
    stop();unload();
    const v=lesson(n)||lesson(1);
    x={n:v.n,side:k,s:copy(own(v.n,k)),track:'lead',tool:BOOK.key==='h'?'chords':'lead',ch:0,i:-1,
      levels:[1,1,1,1],solo:-1,mute:[false,false,false,false],loop:false,playing:false,pos:0,range:null,
      motion:BOOK.key==='m'&&v.n>=44&&v.n<=50,snap:6,len:12,zoom:46,write:false,lastN:64,undo:[],redo:[],
      blind:false,scrollX:0,scrollY:null,showWhy:false,more:false,tab:isListen?'listen':'edit'};
    if(transfer){
      try{
        const b64=transfer.replace(/-/g,'+').replace(/_/g,'/');
        const score=validate(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))));
        // Preserve any existing edits in a named draft before replacing the destination side.
        if(state.edits[side()])archive('带入前 · '+v.name,x.s);
        x.undo.push(copy(x.s));x.s=score;
        state.edits[side()]=copy(x.s);save();
        notice='已带入另一册的乐谱。此处可独立创作，撤销可回到之前的版本。';
      }catch{notice='无法读取带入的草稿，原有版本保持不变。请使用 JSON 文件导入。';}
      history.replaceState(null,'','#studio/'+v.n+'/'+k);
    }
    AudioLab.mix(getMix());
    $('#main').innerHTML='<div id="lab"></div>';
    render(false);
    if(notice){toast(notice,4800);notice='';}
  }
  function remember(){
    const field=$('#rollOuter');
    if(field){x.scrollX=field.scrollLeft;x.scrollY=field.scrollTop;}
    x.motion=$('.motion')?.open??x.motion;
    x.showWhy=$('#why')?.open??x.showWhy;
    x.more=$('#more')?.open??x.more;
    x.cueName=$('#newCue')?.value||'';
  }
  function header(){
    const p=example(x.n),l=lesson(x.n),card=Desk.resume();
    return `<div class="between labNav"><div class="row">
      ${select('pickLesson',Object.fromEntries(list.map(v=>[v.n,number(v)+'　'+v.name])),x.n,'跳至另一课练习')}
      ${link('#lesson/'+x.n+'/'+(card.n===x.n?card.i:1),icon('book')+' 回到精读','quiet')}</div>
      <div class="row">
      ${btn('lab:save',icon('save')+' 存为草稿','quiet')}
      ${btn('lab:drafts',icon('books')+` 我的草稿${state.drafts.length?' · '+state.drafts.length:''}`,'quiet')}
      ${btn('lab:files',icon('export')+' 导入与导出','quiet')}
      </div></div>
      <div class="labTitle"><div><div class="eyebrow">${labName}　/　${number(l)}</div>
      <h1>${l.name}</h1><p>${p.ask}</p></div>
      <div class="pairPanel"><div class="ab">${['A','B'].map((k,i)=>btn('lab:side:'+k,`<b>${k}</b> ${esc(state.edits[x.n+k]?'我的改写':p.titles[i])}`,x.side===k?'active':'',`${k} · ${p.titles[i]}`)).join('')}</div>
      <div class="row">
      ${btn('lab:copy',icon('copy',14)+' 复制 '+x.side+' 到 '+(x.side==='A'?'B':'A'),'text')}
      ${btn('lab:reset',icon('undo',14)+' 恢复示范','text')}
      ${isListen?btn('lab:toggleEdit',icon('keys')+(x.tab==='listen'?' 编辑乐谱':' 返回听图'),'text'):''}
      </div></div></div>`;
  }
  function transport() {
    const s=x.s;
    return `<section class="transport" aria-label="播放控制">
      <div class="buttons row nowrap">
      ${ib('lab:zero','restart','回到起点','plain')}
      ${ib('lab:play',x.playing?'pause':'play',x.playing?'暂停':'播放','primary player')}
      ${ib('lab:loop','repeat','循环播放',x.loop?'soft on':'plain')}
      </div>
      <div class="scrub"><div class="between"><span id="position">1 · 1</span><span class="readout">${btn('lab:region',x.range?'取消选段':'选择范围','text')}&nbsp; <span id="playTime"></span></span></div>
      <input type="range" id="seek" min="0" max="${maxT()}" step="1" value="${Math.round(x.pos)}" aria-label="播放位置">
      </div>
      <div class="transportSettings">
        <label><input type="number" min="35" max="220" id="bpm" value="${s.bpm}"> BPM</label>
        ${select('meter',{'2':'2/4','3':'3/4','4':'4/4','5':'5/4','6':'6/4','7':'7/4'},s.meter,'拍号')}
      </div>
      </section>`;
  }
  function mixer(){
    const s=x.s;
    const used=new Set(Music.events(s).map(e=>e.k));
    const mixers=[['tone',Music.instruments,s.tone],['pattern',Music.patterns,s.pattern],null,['drum',Music.beats,s.drum]];
    return `<section class="card mixer"><div class="between"><h3>声部</h3>${btn('lab:fullmix','恢复合听','text')}</div>
      ${Music.labels.map((v,i)=>`<div class="mixRow" data-part="${i}"><div class="row">
      <span class="ink${i}"></span><b>${v}</b>${!used.has(i)?'<small>空轨</small>':''}</div><div class="row">
      ${btn('lab:mute:'+i,'静',x.mute[i]?'small on':'small',v+'静音')}
      ${btn('lab:solo:'+i,'独',x.solo===i?'small on':'small',v+'独听')}</div>
      <input type="range" aria-label="${v}音量" min="0" max="1.3" step=".05" data-level="${i}" value="${x.levels[i]}">
      ${mixers[i]?select(...mixers[i],v+(i===1?'节奏':'音色')):`<span class="bassInfo">${s.bass?'手写低音':'随和弦'}</span>`}</div>`).join('')}
      <details id="more" ${x.more?'open':''}><summary>音色、断连与移调</summary>
        <div class="adjust">
        <label>和声音色 ${select('pad',Music.instruments,s.pad,'和声音色')}</label>
        <label>发声占比 <input type="number" min="20" max="110" id="gate" value="${s.gate}">%</label>
        <div class="between">整体移调 <div class="row">${btn('lab:shift:-1','− 半音','small')+btn('lab:shift:1','+ 半音','small')}</div></div>
        <div class="between">音名显示 ${btn('lab:sharp',s.sharp?'优先 ♯':'优先 ♭','small')}</div>
        ${isListen?'':btn('lab:assemble',icon('list')+'拼接段落','soft')}
        ${btn('lab:blank',icon('plus')+'从空白两小节开始','small')}
        </div>
      </details>
      </section>`;
  }
  function exercises(){
    const p=example(x.n),l=lesson(x.n);
    const cuesKey='demo'+x.n+x.side;
    return `<div class="card assignment">
      <div class="between"><h2>${isListen?'再听一遍':'自己写一次'}</h2>
      <div class="row">${Views.linkMap(l)}${isListen?'':btn('lab:assemble',icon('list')+' 拼接段落','small')}</div></div>
      <p>${l.task}</p>
      <details id="why" ${x.showWhy&&!x.blind?'open':''}><summary>对照原始示范的听法</summary><p>${p.why}</p></details>
      ${isListen?`<div class="row cueInput"><input id="newCue" maxlength="140" value="${esc(x.cueName)}" placeholder="此刻听到什么？可先空着" aria-label="试听标记"><button data-do="lab:cue" type="button">${icon('cue')} 标记此刻</button></div><div id="demoCues">${cueList(cuesKey)}</div>`:''}
      <label class="noteLabel">本课记录<textarea id="work" maxlength="16000" rows="3" placeholder="${isListen?'第一遍的印象、第二遍的线索、第三遍的判断……':'写下歌词、选择这个版本的理由，或下次想改的一处……'}">${esc(state.work[x.n])}</textarea></label>
      <div class="between">
        <small>文字和 A/B 改动自动保存在本机</small>
        ${btn('lab:done',icon('check')+(state.done.includes(x.n)?' 已练习':' 标记练习完成'),state.done.includes(x.n)?'soft':'primary')}
      </div>
      </div>`;
  }
  function render(keep=true){
    if(keep)remember();
    const shell=$('#lab');
    if(!shell)return;
    const l=lesson(x.n),prev=lesson(x.n-1),next=lesson(x.n+1);
    x.events=Music.events(x.s);
    const media=$('#localMedia')||document.createElement('section');
    const resumeMedia=localAudio&&!localAudio.paused;
    media.remove();
    shell.innerHTML=`${header()}${transport()}
      <div class="labGrid">
      <div class="labMain">
        ${x.tab==='listen'?Roll.listen(x):Roll.editor(x)}
        ${exercises()}
      </div>
      <aside id="sideControls">${mixer()}
        <div class="card labTip"><h3>示范说明</h3>
          <p>${isListen?'本页根据 Bookey 导读另写合成短例，供追踪结构和练习分声部聆听。':'这里的短例为本课新写，用浏览器合成。CD 编号只用于查找配套录音。'}</p>
          <div class="row">${link('#source/'+l.page,icon('book')+' '+srcName+' '+l.page,'text')}
          ${btn('lab:help',icon('info')+' 操作说明','text')}</div>
        </div>
      </aside></div>
      <div class="between bottomNav">${prev?link('#studio/'+prev.n,icon('back')+prev.name,'quiet'):'<span></span>'}
      ${next?link('#studio/'+next.n,next.name+icon('next'),'quiet'):link('#review','回顾本书 '+icon('next'),'quiet')}</div>`;
    if(!media.id){media.id='localMedia';media.className='card media';media.innerHTML=localPanel();}
    $('#sideControls').insertBefore(media,$('.labTip'));
    if(resumeMedia)localAudio.play().catch(()=>{});
    const win=$('#rollOuter');
    if(win){
      win.scrollLeft=x.scrollX;
      win.scrollTop=x.scrollY??Math.max(0,(win.scrollHeight-win.clientHeight)/2);
      bindRoll();
    }
    if($('.pianoRange')){
      const base=+$('.pianoRange').dataset.base;
      $('[data-do="lab:pianoDown"]').disabled=base===24;
      $('[data-do="lab:pianoUp"]').disabled=base===72;
    }
    for(const k of ['undo','redo']){const el=$(`[data-do="lab:${k}"]`);if(el)el.disabled=!x[k].length;}
    $('#seek').oninput=e=>seek(+e.target.value,false);
    for(const input of all('[data-level]'))input.oninput=()=>{x.levels[+input.dataset.level]=+input.value;setMix();};
    $('#work').oninput=e=>{state.work[x.n]=e.target.value;save();};
    if($('#landscape .plot'))$('#landscape .plot').onclick=e=>{
      const box=e.currentTarget.getBoundingClientRect();
      x.range=null;seek((e.clientX-box.x)/box.width*maxT(),true);
    };
    $('#lab').onchange=change;
    setMix();paint(x.pos);
  }
  function setMix(){
    const mix=getMix();
    AudioLab.mix(mix);
    all('.mixRow').forEach((el,i)=>{
      el.classList.toggle('dim',!mix[i]);
      const buttons=all('button',el);
      [x.mute[i],x.solo===i].forEach((flag,j)=>{
        buttons[j].classList.toggle('on',flag);
        buttons[j].setAttribute('aria-pressed',flag);
      });
    });
    all('#landscape rect').forEach(el=>el.style.opacity=mix[+el.getAttribute('class').at(-1)]?'':'.09');
  }
  function paint(t) {
    if(!x||!$('#seek'))return;
    x.pos=clamp(t,0,maxT());
    $('#seek').value=Math.round(x.pos);
    $('#position').textContent=`小节 · 拍　${barAt(x.s,Math.min(maxT()-1,Math.floor(x.pos/Q)*Q))}`;
    $('#playTime').textContent=`${time(seconds(x.s,x.pos))} / ${time(seconds(x.s))}`;
    const pointer=$('.rollPlay'),win=$('#rollOuter');
    if(pointer&&win){
      const px=48+x.zoom*x.pos/Q;pointer.style.left=px+'px';
      if(x.playing&&(px>win.scrollLeft+win.clientWidth-12 || px<win.scrollLeft+48))win.scrollLeft=Math.max(0,px-win.clientWidth*.26);
      const e=all('.rollChord'),chordIndex=index(x.s,x.pos);
      if(!e[chordIndex]?.classList.contains('now'))e.forEach((el,i)=>el.classList.toggle('now',i===chordIndex));
    }
    const cur=$('#landscape .cursor');if(cur)cur.style.left=(100*x.pos/maxT())+'%';
    for(const el of all('[data-start]')) {
      const a=+el.dataset.start,b=+el.dataset.stop;
      el.classList.toggle('now',t>=a&&t<b);
      el.classList.toggle('selected',!!x.range&&x.range[0]===a&&x.range[1]===b);
    }
    if(x.playing&&win){
      const mix=getMix(),playing=x.events.filter(e=>e.t<=t&&e.t+e.d>t&&e.k<3&&mix[e.k]).map(e=>e.n);
      all('.piano .key').forEach(k=>k.classList.toggle('pressed',playing.includes(+k.dataset.pitch)));
    }
  }
  function stop(){
    AudioLab.silence();
    if(!x)return;
    x.playing=false;playerButton();
    all('.key.pressed').forEach(k=>k.classList.remove('pressed'));
  }
  function playerButton(){
    const b=$('[data-do="lab:play"]');
    if(!b)return;
    b.innerHTML=icon(x.playing?'pause':'play');b.title=x.playing?'暂停':'播放';b.setAttribute('aria-label',b.title);
  }
  function play(){
    localAudio?.pause();
    const [a,b]=x.range||[0,maxT()];
    const from=x.pos<a||x.pos>=b-0.1?a:Math.floor(x.pos);
    x.playing=true;playerButton();
    if(!x.events.some(e=>getMix()[e.k] && e.t<b && e.t+e.d>from))toast('这段当前没有发声的音符，检查选段、空轨或静音。');
    AudioLab.play(x.s,{from,to:b,loop:x.loop&&from===a,onTick:paint,onEnd:()=>{
      x.playing=false;
      if(x.loop){x.pos=a;play();}else{playerButton();all('.key.pressed').forEach(k=>k.classList.remove('pressed'));}
    }});
  }
  function seek(t,autoplay=x.playing){
    stop();
    const nt=clamp(Math.round(t),0,maxT());
    if(x.range&&(nt<x.range[0]||nt>=x.range[1]))x.range=null;
    const rangeBtn=$('[data-do="lab:region"]');if(rangeBtn)rangeBtn.textContent=x.range?'取消选段':'选择范围';
    paint(nt);if(autoplay)play();
  }

  function apply(score,{history=true,restart=false,keepRange=false}={}){
    const clean=validate(score);
    const running=x.playing&&restart;
    stop();
    if(history){x.undo.push(copy(x.s));if(x.undo.length>60)x.undo.shift();x.redo=[];}
    x.s=clean;x.ch=clamp(x.ch,0,clean.chords.length-1);
    if(x.i>=rows().length)x.i=-1;
    x.pos=clamp(x.pos,0,maxT());
    if(!keepRange||x.range?.[1]>maxT())x.range=null;
    if(JSON.stringify(clean)===JSON.stringify(example(x.n)[x.side]))delete state.edits[side()];
    else state.edits[side()]=copy(clean);
    save();render();
    if(running)play();
  }
  function mutate(fn,opts){
    const v=copy(x.s);fn(v);apply(limit(v),opts);
  }
  function load(score){
    x.i=-1;x.ch=0;x.pos=0;
    apply(copy(score));
    const win=$('#rollOuter');if(win)win.scrollLeft=0;
  }
  function switchSide(k){
    if(k===x.side)return;
    const running=x.playing;
    stop();x.side=k;x.s=copy(own(x.n,k));x.i=-1;x.ch=0;x.pos=0;x.range=null;
    x.undo=[];x.redo=[];x.scrollX=0;x.scrollY=null;
    history.replaceState(null,'','#studio/'+x.n+'/'+k);
    render(false);if(running)play();
  }
  function hear(n){
    AudioLab.audition([n],x.track==='bass'?'round':x.s.tone,.46);
  }
  function hearChord(i=x.ch){
    const c=x.s.chords[i];
    const ns=tones(c);
    if(!ns.length){toast('这里是休止');return;}
    const at=start(x.s,i);
    const low=bass(x.s).find(b=>b.t<=at&&b.t+b.d>at);
    AudioLab.audition(low?[low.n,...ns]:ns,x.s.pad,1.04);
  }
  function focusNote(){
    const win=$('#rollOuter'),note=$('.rollNote.chosen');
    if(!note||!win)return;
    const rect=win.getBoundingClientRect(),p=note.getBoundingClientRect();
    if(p.x<rect.x+48 || p.x>rect.right-25)win.scrollLeft+=p.x-rect.x-90;
    if(p.y<rect.y+74 || p.y>rect.bottom-30)win.scrollTop+=p.y-rect.y-win.clientHeight*.55;
  }
  function addNote(n=x.lastN,t=snap(x.pos,x.snap),advance=false){
    if(t>=maxT())return toast('已到末尾。请点小节起点，或先追加一个和弦。');
    n=clamp(n,24,96);t=Math.max(0,t);
    const r={t,n,d:Math.min(x.len,maxT()-t),v:x.track==='bass'?74:88,l:''};
    if(rows().some(v=>v.t===t&&v.n===n))return toast('这个位置已有同音，选中它可以调整时值。');
    x.lastN=n;x.tool=x.track;
    x.ch=index(x.s,t);x.pos=t+(advance?r.d:0);
    mutate(s=>{const ns=useRows(s);x.i=ns.push(r)-1;});
    focusNote();hear(n);
  }
  function editNote(fn){
    if(!selectedV())return;
    mutate(s=>{
      const v=useRows(s)[x.i];fn(v);
      v.t=clamp(v.t,0,maxT()-1);v.n=clamp(v.n,24,96);v.d=clamp(v.d,1,maxT()-v.t);
      x.lastN=v.n;x.pos=v.t;x.ch=index(s,v.t);
    });
    focusNote();
  }
  function change(e){
    const el=e.target,id=el.id,v=el.value;
    const num=(a,b)=>clamp(Math.round(+v),a,b);
    const beats=(a,b)=>clamp(Math.round(+v*Q),a,b);
    try{
      if(id==='pickLesson'){location.hash='studio/'+v;return;}
      if(['bpm','meter','gate','tone','pad','pattern','drum'].includes(id)){
        mutate(s=>{s[id]=id==='bpm'?num(35,220):id==='meter'?num(2,7):id==='gate'?num(20,110):v;},{restart:true,keepRange:true});
        return;
      }
      if(['chRoot','chBass','chLen','chType','chInv'].includes(id)){
        mutate(s=>{
          const c=s.chords[x.ch];
          if(id==='chRoot')c.root=+v;
          if(id==='chBass')c.bass=v===''?null:+v;
          if(id==='chType')c.type=v;
          if(id==='chInv')c.inv=+v;
          if(id==='chLen')c.d=beats(1,256*Q-maxT()+c.d);
        });
        if(id!=='chLen')hearChord();return;
      }
      if(id==='quant'){x.snap=+v;render();}
      if(id==='length'){x.len=+v;render();}
      if(['noteLen','noteStart','lyric','velocity'].includes(id)){
        editNote(r=>{
          if(id==='noteLen')r.d=beats(1,maxT()-r.t);
          if(id==='noteStart')r.t=beats(0,maxT()-1);
          if(id==='lyric')r.l=v.slice(0,24);
          if(id==='velocity')r.v=num(1,127);
        });
      }
    }catch(err){toast(err.message);render();}
  }
  function bindRoll(){
    const el=$('#rollBody'),field=$('#field');
    el.onpointerdown=e=>{
      if(e.button!==0||e.target.closest('[data-pitch],.beat'))return;
      const note=e.target.closest('.rollNote:not(.ghost)'),chord=e.target.closest('.rollChord');
      if(!note&&!chord&&!field.contains(e.target))return;
      stop();const idx=note?+note.dataset.idx:chord?+chord.dataset.chord:-1;
      const origin=note?rows()[idx]:chord?x.s.chords[idx]:null;
      const rect=$('.canvasGrid').getBoundingClientRect();
      const anchorT=clamp(snap((e.clientX-rect.x)*Q/x.zoom,x.snap),0,Math.max(0,maxT()-1));
      const pitch=+el.dataset.hi-Math.floor((e.clientY-rect.y)/20);
      drag={idx,note,chord,origin,anchorT,pitch,clientX:e.clientX,clientY:e.clientY,resize:e.target.tagName==='I',id:e.pointerId};
      if(note||chord){e.preventDefault();el.setPointerCapture(e.pointerId);}
    };
    el.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const d=drag,dx=e.clientX-d.clientX,dy=e.clientY-d.clientY;
      if(Math.abs(dx)+Math.abs(dy)<4&&!d.changed)return;
      d.changed=true;
      if(!d.note&&!d.chord)return;
      const dt=snap(dx*Q/x.zoom,x.snap);
      const v=d.origin;
      if(d.resize){
        d.length=clamp(v.d+dt,Math.min(x.snap,v.d),d.note?maxT()-v.t:256*Q-maxT()+v.d);
        (d.note||d.chord).style.width=Math.max(4,d.length*x.zoom/Q-1)+'px';
      }else if(d.note){
        d.t=clamp(v.t+dt,0,maxT()-v.d);
        d.n=clamp(v.n-Math.round(dy/20),24,96);
        d.note.style.transform=`translate(${(d.t-v.t)*x.zoom/Q}px,${(v.n-d.n)*20}px)`;
        d.note.style.zIndex=10;
        $('span',d.note).textContent=Music.name(d.n,x.s.sharp);
      }else{
        const t=(e.clientX-$('.canvasGrid').getBoundingClientRect().x)*Q/x.zoom;
        d.target=index(x.s,clamp(t,0,maxT()-1));
        all('.rollChord').forEach((b,i)=>b.classList.toggle('drop',i===d.target));
      }
    };
    el.onpointerup=e=>{
      const d=drag;drag=null;
      if(!d||d.id!==e.pointerId)return;
      try{
        if(d.chord){
          x.tool='chords';x.track='lead';x.ch=d.idx;x.i=-1;x.pos=start(x.s,x.ch);
          if(d.changed&&d.resize)mutate(s=>{s.chords[d.idx].d=d.length;});
          else if(d.changed&&d.target!=null){
            x.ch=d.target;
            mutate(s=>{
              [s.chords[d.idx],s.chords[d.target]]=[s.chords[d.target],s.chords[d.idx]];
              x.pos=start(s,x.ch);
            });
          }else render();
          hearChord();return;
        }
        if(d.note){
          x.tool=x.track;x.i=d.idx;x.ch=index(x.s,d.origin.t);x.lastN=d.origin.n;x.pos=d.origin.t;
          if(d.changed)editNote(r=>{if(d.resize)r.d=d.length;else {r.n=d.n;r.t=d.t;}});
          else render();
          hear(x.lastN);return;
        }
        if(!d.changed&&Math.abs(e.clientY-d.clientY)+Math.abs(e.clientX-d.clientX)<6)addNote(d.pitch,d.anchorT);
      }catch(err){toast(err.message);render();}
    };
    el.onpointercancel=()=>{drag=null;render();};
    el.onkeydown=e=>{
      if(!['Enter',' '].includes(e.key))return;
      const v=e.target;
      if(v.dataset.idx==null&&v.dataset.chord==null)return;
      e.preventDefault();stop();
      if(v.dataset.idx!=null){
        x.i=+v.dataset.idx;x.tool=x.track;x.pos=rows()[x.i].t;x.ch=index(x.s,x.pos);hear(rows()[x.i].n);
      }else{x.tool='chords';x.track='lead';x.ch=+v.dataset.chord;x.pos=start(x.s,x.ch);hearChord();}
      render();
    };
  }


  function archive(title,s){
    state.drafts.unshift({title:title.slice(0,48),n:x.n,date:Date.now(),score:copy(s)});
  }
  function drafts(){
    modal('我的草稿',`<p>调入会替换当前的 ${x.side} 版。替换后可以撤销。</p>
      ${state.drafts.map((d,i)=>`<div class="draftRow"><span><b>${esc(d.title)}</b><small>${number(lesson(d.n))} · ${d.score.bpm} BPM · ${new Date(d.date).toLocaleDateString()}</small></span>
      <div class="row">${ib('lab:previewDraft:'+i,'play','试听')+btn('lab:load:'+i,'调入','small soft')+ib('lab:deleteDraft:'+i,'trash','删除')}</div></div>`).join('')||'<p class="empty">还没有命名草稿。改动会自动留在每课的 A 或 B 版。</p>'}
      <div class="row">${btn('lab:save',icon('save')+'保存当前版本','primary')}${btn('lab:assemble','拼接段落')}</div>`);
  }
  function arrange() {
    const defaults=BOOK.key==='h'?[45,46,47,46]:BOOK.key==='m'?[31,32,33,32]:[1,2,1];
    const pool=state.drafts.map(d=>[d.score,d.title]);
    const first=pool.length;
    for(const n of [...new Set(defaults)])for(const k of ['A','B'])pool.push([own(n,k),lesson(n).name+' '+k]);
    pool.push([x.s,'当前版本']);
    const entries=pool.map(([,name],i)=>name+' · '+fraction(duration(pool[i][0]))+' 拍');
    const selected=defaults.map(n=>{
      const draft=state.drafts.findIndex(d=>d.n===n);
      return draft>=0?draft:first+[...new Set(defaults)].indexOf(n)*2;
    });
    modal('拼接段落',`<p>可以重复选择一段。合并会保留各段音符、歌词、和弦与低音，统一使用第一段的速度、音色和律动。拍号须一致，最多 256 拍。</p>
      <div id="assembly"></div><div class="between"><button id="morePart" type="button">＋ 增加段落</button><span id="totalLength"></span></div>
      <footer class="row"><button id="mergePlay" type="button">${icon('play')} 试听全曲</button><button id="mergeDone" class="primary" type="button">合并到 ${x.side} 版</button></footer>`);
    const chosen=()=>all('#assembly select').map(el=>pool[+el.value]);
    const update=()=>{$('#totalLength').textContent=fraction(chosen().reduce((a,[s])=>a+duration(s),0))+' 拍';};
    function add(i){
      const row=document.createElement('div');
      row.className='between partPick';
      row.innerHTML=`<select aria-label="段落">${options(entries,i)}</select><button type="button" aria-label="移除此段">${icon('x')}</button>`;
      $('select',row).onchange=update;$('button',row).onclick=()=>{row.remove();update();};
      $('#assembly').append(row);update();
    }
    selected.forEach(add);$('#morePart').onclick=()=>add(pool.length-1);
    function merge(preview){
      try{
        const s=Music.join(chosen());
        if(preview){stop();AudioLab.play(s);return;}
        stop();close();load(s);toast('合并完成，可再存为新的命名草稿。');
      }catch(err){toast(err.message,4500);}
    }
    $('#mergePlay').onclick=()=>merge(true);$('#mergeDone').onclick=()=>merge(false);
  }
  function files(){
    const next=BOOK.key==='h'?'旋律工作坊':'和声工作坊';
    modal('带走这段音乐',`<div class="fileRows">
      ${btn('lab:midi',icon('music')+'<span><b>导出 MIDI</b><small>四条声部、歌词、和弦与段落，供编曲软件继续编辑</small></span>')}
      ${btn('lab:wav',icon('wave')+'<span><b>渲染 WAV</b><small>按当前静音、独听与音量渲染这一整版</small></span>')}
      ${btn('lab:json',icon('export')+'<span><b>导出乐谱 JSON</b><small>保留当前版本全部可编辑参数</small></span>')}
      ${btn('lab:import',icon('import')+'<span><b>导入乐谱 JSON</b><small>可读取三本音乐课导出的乐谱，替换本版后可撤销</small></span>')}
      ${isListen?'':btn('lab:transfer',icon('external')+`<span><b>带去${next}</b><small>将当前乐谱复制到另一册的 B 版。已有改写先存为草稿。</small></span>`)}
      </div><p class="hint">只导出乐谱和本页生成的声音。本地录音不会随乐谱导出。要备份笔记、进度、草稿和标记，请用顶部阅读设置。</p>`);
  }
  async function fileAction(cmd){
    const name=BOOK.title+'-'+x.n+'-'+x.side;
    if(cmd==='json')download(name+'.json',{format:'workshop-score-v1',score:x.s});
    if(cmd==='midi')download(name+'.mid',AudioLab.midi(x.s),'audio/midi');
    if(cmd==='wav'){
      if(!x.events.some(e=>getMix()[e.k]))return toast('当前没有发声的声部，请先取消静音。');
      const trigger=$('[data-do="lab:wav"]');
      trigger.disabled=true;toast('正在本地渲染整段音频……',15000);
      try{
        const out=await AudioLab.render(x.s);
        download(name+'.wav',AudioLab.wav(out),'audio/wav');toast('已生成 WAV');
      }catch{toast('浏览器未能完成渲染，可尝试缩短乐段。');}finally{trigger.disabled=false;}
    }
    if(cmd==='import'){
      choose('.json,application/json',async f=>{
        const r=await readJSON(f);
        if(r.format!=='workshop-score-v1')throw Error('请选单份乐谱 JSON，完整学习备份请在设置中导入。');
        const s=validate(r.score);close();load(s);toast('已调入，可以撤销');
      });
      return;
    }
    if(cmd==='transfer'){
      const b64=btoa(Array.from(new TextEncoder().encode(JSON.stringify(x.s)),v=>String.fromCharCode(v)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
      const dest=BOOK.key==='h'?'melody':'harmony';
      const n=BOOK.key==='h'?25:37;
      location.href=`../songwriting-${dest}/index.html#studio/${n}/B/${b64}`;
    }
    close();
  }
  function localPanel(){
    const l=lesson(x.n);
    return `<h3>${isListen?'我的录音':'配套试听'}</h3>
      ${isListen?'':`<p class="tracknos">${l.tracks.length?'本课 CD　'+l.tracks.join(' · '):'本节无独立曲号'}<br>
      ${link('#source/'+(BOOK.key==='h'?8:7),'查看 CD 目录 '+icon('external',13),'text')}
      ${BOOK.key==='h'?'<br><small>通用鼓轨 80 – 85</small>':''}</p>`}
      <p class="hint">选取自己的音频文件，可分段循环、调速和标记。只在本机播放，重开后请重选同一文件。</p>
      <div class="row">${btn('lab:audio',icon('ear')+' 选择本地音频','soft')}</div>
      <div id="filePlayer"></div>`;
  }
  function unload(){
    if(localAudio){localAudio.pause();localAudio.removeAttribute('src');localAudio.load();}
    if(objectURL)URL.revokeObjectURL(objectURL);
    localAudio=null;sessionFile=null;objectURL=null;sourceRange=null;
  }
  function cueList(key){
    const local=key.startsWith('local');
    return (state.cues[key]||[]).map((p,i)=>`<div class="between cueLine">
      ${btn('lab:jumpCue:'+key+':'+i,`<small>${time(local?p.t:seconds(x.s,p.t))}</small> ${esc(p.label||'标记 '+(i+1))}`,'text')}
      ${ib('lab:removeCue:'+key+':'+i,'x','删除标记','plain small')}
      </div>`).join('');
  }
  function localFile(f){
    unload();stop();
    const hash=Array.from(f.name+'-'+f.size+'-'+f.lastModified).reduce((n,c)=>Math.imul(n,31)+c.codePointAt(0)|0,0);
    sessionFile='local'+x.n+'-'+(hash>>>0);
    objectURL=URL.createObjectURL(f);
    $('#filePlayer').innerHTML=`<strong>${esc(f.name)}</strong><audio id="recording" controls preload="metadata"></audio>
      <div class="row">${select('speed',{'0.6':'0.6×','0.8':'0.8×','1':'1×','1.25':'1.25×','1.5':'1.5×'},1,'录音速度')}
        ${btn('lab:in','起点','small')+btn('lab:out','终点','small')+btn('lab:release','取消','small')}</div>
      <small id="regionInfo">先在录音中选择循环起点，再选终点。</small>
      <div class="row cueInput"><input id="audioCaption" maxlength="140" placeholder="写一条听感" aria-label="录音标记">${ib('lab:audioCue','cue','标记录音时间')}</div><div id="localCues">${cueList(sessionFile)}</div>`;
    localAudio=$('#recording');localAudio.src=objectURL;
    localAudio.onplay=stop;
    localAudio.onerror=()=>toast('暂时无法播放此格式。请换用浏览器支持的音频。');
    const replay=()=>{if(sourceRange?.end&&localAudio.currentTime>=sourceRange.end){localAudio.currentTime=sourceRange.start;localAudio.play().catch(()=>{});}};
    localAudio.ontimeupdate=replay;localAudio.onended=replay;
    $('#speed').onchange=e=>{localAudio.playbackRate=+e.target.value;};
  }
  function audioRegion(cmd){
    const t=localAudio.currentTime;
    if(cmd==='in')sourceRange={start:t};
    if(cmd==='out'){
      if(!sourceRange||sourceRange.start>=t-.2)return toast('请先定起点，并在至少 0.2 秒后定终点。');
      sourceRange.end=t;localAudio.currentTime=sourceRange.start;localAudio.play().catch(()=>{});
    }
    if(cmd==='release')sourceRange=null;
    $('#regionInfo').textContent=sourceRange?`从 ${time(sourceRange.start)} ${sourceRange.end?'到 '+time(sourceRange.end)+' 循环':'开始，等待终点'}`:'已取消循环';
  }
  function mark(local){
    const key=local?sessionFile:'demo'+side();
    const input=$(local?'#audioCaption':'#newCue');
    const arr=state.cues[key]??=[];
    arr.push({t:local?localAudio.currentTime:Math.round(x.pos),label:input.value.trim()});
    arr.sort((a,b)=>a.t-b.t);save();input.value='';
    $(local?'#localCues':'#demoCues').innerHTML=cueList(key);
  }
  function selectRange(){
    if(x.range){x.range=null;seek(0,false);return;}
    const beats=maxT()/Q;
    modal('选择要听的范围',`<p>从 0 拍开始数，全曲共 ${fraction(maxT())} 拍。可用小数，例如前两小节 4/4 拍从 0 到 8。</p><div class="row">
      <label>起点 <input type="number" class="smallnum" id="rangeIn" min="0" step="any" value="0"></label>
      <label>终点 <input type="number" class="smallnum" id="rangeOut" step="any" value="${+beats.toFixed(4)}"></label>
      ${btn('lab:playRange','试听选段','primary')}</div>`);
  }
  function range(a,b){
    if(a<0||b>maxT()||a>=b||![a,b].every(Number.isInteger))return toast('终点要晚于起点，并且不能超过总拍数。');
    x.range=[a,b];seek(a,true);
  }


  function commands([cmd,a,b],el){
    if(!x)return;
    const v=+a,s=x.s,n=x.n;
    const swap=x.side==='A'?'B':'A';
    const row=selectedV();
    switch(cmd){
      case 'side': switchSide(a);break;
      case 'toggleEdit':x.tab=x.tab==='listen'?'edit':'listen';render();break;
      case 'blind':x.blind=!x.blind;render();break;
      case 'copy':
        if(state.edits[n+swap])archive('复制前 · '+lesson(n).name+' '+swap,state.edits[n+swap]);
        state.edits[n+swap]=copy(s);save();switchSide(swap);toast('已复制到 '+swap+' 版。已有改写保留在草稿中。');break;
      case 'reset':load(example(n)[x.side]);toast('本版已恢复原始示范，可撤销');break;
      case 'blank':load(Music.score({c:'C C',bpm:s.bpm,meter:s.meter}));break;
      case 'play':if(x.playing)stop();else play();break;
      case 'zero':seek(x.range?.[0]||0,false);break;
      case 'loop':{
        x.loop=!x.loop;
        const btn=$('[data-do="lab:loop"]');btn.className='square '+(x.loop?'soft on':'plain');
        btn.setAttribute('aria-pressed',x.loop);
        if(x.playing)play();
        toast(x.loop?(x.range?'选段循环':'整段循环'):'已关闭循环');break;
      }
      case 'region':selectRange();break;
      case 'playRange':{
        const t0=Math.round(+$('#rangeIn').value*Q),t1=Math.round(+$('#rangeOut').value*Q);
        if(t0>=0&&t0<t1&&t1<=maxT()){close();range(t0,t1);}else toast('请检查起点、终点和总拍数。');
        break;
      }
      case 'range':range(v,+b);break;
      case 'seek':seek(v);break;
      case 'mute':x.mute[v]=!x.mute[v];if(x.solo===v)x.solo=-1;setMix();break;
      case 'solo':x.solo=x.solo===v?-1:v;x.mute[v]=false;setMix();break;
      case 'fullmix':x.solo=-1;x.levels.fill(1);x.mute.fill(false);all('[data-level]').forEach(el=>{el.value=1;});setMix();break;
      case 'track':
        x.pianoBase=null;x.tool=a;x.i=-1;x.lastN=a==='bass'?40:64;
        x.track=a==='bass'?'bass':'lead';
        render();break;
      case 'shift':apply(shift(s,v));break;
      case 'sharp':mutate(d=>{d.sharp=!d.sharp;},{restart:true,keepRange:true});break;
      case 'done':toggle(state.done,n);save();render();break;
      case 'undo':case 'redo':
        if(!x[cmd].length)return;
        x[cmd==='undo'?'redo':'undo'].push(copy(s));x.i=-1;apply(x[cmd].pop(),{history:false});break;
      case 'prevChord':case 'nextChord':
        x.ch=clamp(x.ch+(cmd==='prevChord'?-1:1),0,s.chords.length-1);
        seek(start(s,x.ch),false);render();hearChord();all('.rollChord')[x.ch].scrollIntoView({block:'nearest',inline:'nearest'});break;
      case 'hearChord':hearChord();break;
      case 'insertChord':case 'addChord':{
        if(s.chords.length>=256||maxT()>=256*Q)return toast('本段已满 256 拍或 256 格，建议另存后分段写。');
        const pos=cmd==='insertChord'?x.ch+1:s.chords.length;
        const c=copy(s.chords[x.ch]);c.d=Math.min(c.d,256*Q-maxT());
        x.ch=pos;x.pos=start(s,pos);
        mutate(d=>d.chords.splice(pos,0,c));
        all('.rollChord')[x.ch].scrollIntoView({block:'nearest',inline:'nearest'});break;
      }
      case 'removeChord':
        if(s.chords.length===1)return toast('至少保留一格。可把类型改为休止。');
        mutate(d=>{d.chords.splice(x.ch,1);});break;
      case 'pianoUp':case 'pianoDown':
        x.pianoBase=clamp(+$('.pianoRange').dataset.base+(cmd==='pianoUp'?12:-12),24,72);render();break;
      case 'pianoAuto':x.pianoBase=null;render();break;
      case 'write':x.write=!x.write;render();break;
      case 'rest':seek(Math.min(maxT(),x.pos+x.len),false);break;
      case 'noteAdd':addNote();break;
      case 'autoBass':if(s.bass){x.i=-1;mutate(s=>s.bass=null);}else toast('低音已自动跟随。直接改动音符即可手写。');break;
      case 'noteCopy':
        if(row&&row.t+row.d<maxT()){
          const t=row.t+row.d;
          x.pos=t;x.ch=index(s,t);
          mutate(s=>{x.i=useRows(s).push({...row,t,d:Math.min(row.d,maxT()-t)})-1;});focusNote();
        }else toast('末尾没有空间了，先追加一个和弦。');
        break;
      case 'noteRemove':
        if(row)mutate(s=>{
          const ns=useRows(s);ns.splice(x.i,1);
          x.i=Math.min(x.i,ns.length-1);
          if(x.i>=0){x.pos=ns[x.i].t;x.ch=index(s,x.pos);}
        });break;
      case 'lower':case 'raise':if(row){editNote(r=>{r.n+=cmd==='lower'?-1:1;});hear(x.lastN);}break;
      case 'clearNotes':
        if(x.tool==='chords'){toast('先选择要清空的旋律或低音轨。');break;}
        x.i=-1;mutate(s=>{s[x.track]=[];});toast('已清空此轨，可撤销。');break;
      case 'zoomIn':case 'zoomOut':x.zoom=clamp(x.zoom+(cmd==='zoomIn'?12:-12),22,118);render();break;
      case 'repeat':{
        if(maxT()>Q*128||s.chords.length>128||s.lead.length>512||(s.bass||[]).length>512)return toast('复制后会超过长度限制，建议另存草稿。');
        const t=maxT();
        mutate(d=>{
          for(const k of ['lead','bass','marks'])if(d[k])d[k].push(...s[k].map(r=>({...r,t:r.t+t})));
          d.chords.push(...copy(s.chords));
        });break;
      }
      case 'save':
        modal('存为一份新草稿',`<p>每课的 A、B 版会自动保存。命名草稿可作独立快照，供其他课调入。</p><div class="row nameDraft"><input id="draftName" maxlength="48" aria-label="草稿名" value="${esc(lesson(n).name+' '+x.side)}">${btn('lab:archive','保存','primary')}</div>`);
        $('#draftName').select();
        $('#draftName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)commands(['archive']);};break;
      case 'archive':{
        const title=$('#draftName').value.trim();if(!title)return toast('给这份草稿起个名字。');
        archive(title,s);close();const saved=save();render();if(saved)toast('草稿已保存');break;
      }
      case 'drafts':stop();drafts();break;
      case 'load':close();load(state.drafts[v].score);break;
      case 'previewDraft':stop();AudioLab.play(state.drafts[v].score);break;
      case 'deleteDraft':
        modal('删除这份草稿？',`<p>${esc(state.drafts[v].title)} 将从草稿列表中移除，课内的 A / B 版会保留。</p><div class="row">${btn('lab:drafts','取消')+btn('lab:confirmDelete:'+v,'确认删除','primary')}</div>`);break;
      case 'confirmDelete':state.drafts.splice(v,1);save();render();drafts();break;
      case 'assemble':stop();arrange();break;
      case 'files':files();break;
      case 'wav':case 'midi':case 'json':case 'transfer':case 'import':fileAction(cmd).catch(e=>toast(e.message));break;
      case 'audio':choose('audio/*',localFile);break;
      case 'in':case 'out':case 'release':audioRegion(cmd);break;
      case 'audioCue':case 'cue':mark(cmd==='audioCue');break;
      case 'removeCue':
        state.cues[a].splice(+b,1);save();$(a.startsWith('local')?'#localCues':'#demoCues').innerHTML=cueList(a);break;
      case 'jumpCue':{
        const p=state.cues[a][+b];
        if(a.startsWith('local')){audioRegion('release');localAudio.currentTime=p.t;localAudio.play().catch(()=>{});}
        else seek(p.t,true);
        break;
      }
      case 'help':modal('练习方法',`<h3>先比较，再改写</h3><p>播放时点 A 或 B 从头换版。空格暂停或继续。选择范围后可反复播放。改过的版本显示“我的改写”，恢复示范可撤销。</p>
        <h3>编写音符</h3><p>切到旋律或低音，点空格添加。拖动音符改音高和起点，拖右侧改时值，也可直接输入数字。选中后用上下方向键升降，Delete 删除。琴键写入模式下，点下方键盘会按所选时值写入。</p>
        <h3>处理和弦</h3><p>点和弦格试听并编辑，拖动可以交换两格。时值变化会移动后续和弦，旋律保留原始起点。超出总长的音会裁去。上方转位与低音独立。</p>
        <h3>保存</h3><p>编辑自动保存到当前课的 A 或 B，⌘ / Ctrl + Z 撤销，配合 Shift 重做。切换版本和离开页面会重置撤销记录。先存草稿可跨课调用，编辑上限为 256 拍。</p>`);break;
    }
  }
  function key(e){
    if(!x||!$('#lab')||dlg.open)return;
    const ctrl=e.ctrlKey||e.metaKey;
    let action;
    if(ctrl&&e.key.toLowerCase()==='z')action=e.shiftKey?'redo':'undo';
    else if(!ctrl&&!e.altKey){
      if(e.code==='Space'&&!e.target.closest('button,a'))action='play';
      if(x.tool!=='chords'&&selectedV()){
        if(e.key==='ArrowUp')action='raise';
        if(e.key==='ArrowDown')action='lower';
        if(e.key==='Delete'||e.key==='Backspace')action='noteRemove';
      }
    }
    if(action){e.preventDefault();commands([action]);}
  }
  function pitch(n){if(x.write)addNote(n,undefined,true);else hear(n);}
  function exit(){stop();unload();AudioLab.mix([1,1,1,1]);x=null;drag=null;}
  dlg.addEventListener('close',()=>{if(x&&!x.playing)AudioLab.stop();});
  return {init,commands,key,pitch,exit,get current(){return x;}};
})();
