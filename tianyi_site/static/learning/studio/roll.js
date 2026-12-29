/* The score editor supports pointer, touch and exact numeric edits. */
window.Roll=(()=>{
  'use strict';
  const {esc,btn,ib,link,icon,pad,$,all,options,select}=Desk;
  const {Q,mod,pretty,name,clamp,duration,tones,index,start,barAt,fraction,symbol,qualities,bass}=Music;
  const {keys,black}=Views;
  const ticks=(id,t,title,min=1,max=3072)=>`<label>${title}<input class="smallnum" id="${id}" type="number" min="${(min/Q).toFixed(5)}" max="${(max/Q).toFixed(5)}" step="any" value="${+(t/Q).toFixed(4)}"></label>`;
  const group=(title,el)=>`<label>${title}${el}</label>`;
  const getRows=x=>x.track==='bass'?bass(x.s):x.s.lead;
  function names(s,sel,empty=false){
    const options=Array.from({length:12},(_,i)=>`<option value="${i}"${i===sel?' selected':''}>${pretty(i,s.sharp)}</option>`);
    return (empty?`<option value=""${sel==null?' selected':''}>随根音</option>`:'')+options.join('');
  }
  function piano(x) {
    const s=x.s,c=s.chords[x.ch],ns=tones(c);
    const selected=getRows(x)[x.i];
    const focal=selected?.n??(x.track==='bass'?36:60);
    const first=x.pianoBase??(x.track==='bass'?clamp(Math.floor((focal-5)/12)*12,24,72):
      focal<48?Math.max(24,Math.floor(focal/12)*12):focal>83?72:48);
    const last=first===48 && x.pianoBase==null && x.track!=='bass'&&Math.max(focal,...ns)>72?84:first+24;
    return `<div class="piano-wrap">
      <div class="between"><div class="row"><b>${symbol(c,s.sharp)}</b>
      <span>${ns.map(n=>Music.chordTone(c,n,s.sharp)).join(' · ')||'休止'}</span>
      ${ib('lab:hearChord','voice','试听当前和弦','plain')}</div>
      <div class="row">${btn('lab:write',icon('notes',15)+(x.write?'写入中':'琴键写入'),x.write?'primary small':'small','打开后在光标处逐个写入音符')}${btn('lab:rest','休止','small','让光标前进一个所选时值')}</div></div>
      <div class="row pianoRange" data-base="${first}">
      ${ib('lab:pianoDown','left','键盘低八度','small')}<small>${name(first)} – ${name(last)}</small>${ib('lab:pianoUp','right','键盘高八度','small')}
      ${btn('lab:pianoAuto','自动音区','text')}</div>
      ${keys(first,last,s.sharp,ns,-1,(n,oct)=>Music.chordTone(c,n,s.sharp,oct))}
      <small>${x.write?'点琴键写入当前声部，光标自动向后移动。到尾部时会停止。':'点琴键试听。着色显示本音区内的和弦配音。低音由低音轨控制。'}</small></div>`;
  }
  function chordBox(x){
    const s=x.s,c=s.chords[x.ch],low=bass(s).find(b=>b.t<=start(s,x.ch)&&b.t+b.d>start(s,x.ch));
    return `<div class="tools chordTools">
      <div class="row nowrap">${ib('lab:prevChord','left','上一和弦','small')}<b>${x.ch+1} / ${s.chords.length}</b>${ib('lab:nextChord','right','下一和弦','small')}</div>
      ${group('根音',`<select id="chRoot">${names(s,c.root)}</select>`)}
      ${group('类型',`<select id="chType">${Object.keys(qualities).map(k=>`<option value="${k}" ${k===c.type?'selected':''}>${k==='-'?'休止':k||'大三'}${k==='m'?' 小三':''}</option>`).join('')}</select>`)}
      ${group('低音',`<select id="chBass" ${s.bass?'disabled':''}>${names(s,c.bass,true)}</select>`)}
      ${group('上方配音',select('chInv',['原位','转位 1','转位 2'],c.inv,'上方和声转位'))}
      ${ticks('chLen',c.d,'拍数',1,256*Q-duration(s)+c.d)}
      ${btn('lab:hearChord',icon('voice')+'试听','soft small')}
      ${btn('lab:insertChord',icon('plus')+'在后面插入','small')}
      ${btn('lab:addChord','追加到末尾','small')}
      ${ib('lab:removeChord','trash','删除当前和弦','small')}
      </div>
      <div class="hint">${s.bass?`当前使用手写低音${low?'，此处为 '+name(low.n,s.sharp):''}。${btn('lab:autoBass','恢复跟随和弦','text')}`:'斜线低音与上方配音可以分开设定。'} 调整和弦时值只移动后面的和弦。缩短总长时，末尾超出的音会被裁掉，可撤销。</div>`;
  }
  const lengths={'3':'¼ 拍','4':'⅓ 拍','6':'½ 拍','9':'¾ 拍','12':'1 拍','18':'1½ 拍','24':'2 拍','36':'3 拍','48':'4 拍'};
  function noteBox(x){
    const rows=getRows(x),r=rows[x.i],s=x.s;
    let controls=`<div class="tools noteTools">
      ${group('网格',select('quant',{'1':'1/12 拍','3':'十六分','4':'三连音','6':'八分','12':'四分'},x.snap,'吸附网格'))}
      ${group('新音',select('length',lengths,x.len,'写入时值'))}
      ${ib('lab:zoomOut','minus','缩小时间轴','small')}${ib('lab:zoomIn','plus','放大时间轴','small')}
      ${btn('lab:noteAdd',icon('plus',15)+'添音','small','在光标处添加一个音')}
      ${x.track==='bass'?btn('lab:autoBass',s.bass?'恢复自动低音':'自动跟随中','small soft'):''}
    </div>`;
    if(r){
      const c=s.chords[index(s,r.t)],tone=qualities[c.type].find(n=>mod(c.root+n)===mod(r.n));
      controls+=`<div class="tools editNote">
        <div class="row nowrap">${ib('lab:lower','minus','降低半音','small')}<b>${Music.chordTone(c,r.n,s.sharp)}</b>${ib('lab:raise','plus','升高半音','small')}</div>
        ${ticks('noteStart',r.t,'起点（第 0 拍起）',0,duration(s)-1)}
        ${ticks('noteLen',r.d,'拍数',1,duration(s)-r.t)}
        <label>力度<input class="smallnum" type="number" min="1" max="127" id="velocity" value="${r.v}"></label>
        <label>歌词<input id="lyric" value="${esc(r.l)}" maxlength="24" placeholder="字 / 词"></label>
        ${ib('lab:noteCopy','copy','复制到下一位置','small')+ib('lab:noteRemove','trash','删除所选音','small')}
        <small>${barAt(s,r.t)} · ${symbol(c,s.sharp)} · ${tone==null?'和弦外音':tone===0?'根音':'和弦音'}</small>
      </div>`;
    }else{
      controls+=`<div class="hint">点空格添加，拖音符改变起点与音高，拖右端调时值。选中后可填词，按 Delete 可删除。${x.track==='bass'&&!s.bass?'编辑后此轨改为手写低音。':''}</div>`;
    }
    return controls;
  }
  function roll(x){
    const s=x.s,rows=getRows(x),end=duration(s);
    const chordMode=x.tool==='chords';
    const first=chordMode?50:x.track==='bass'?36:60;
    const other=x.track==='bass'?s.lead:bass(s);
    const chordNotes=chordMode?Music.events(s).filter(e=>e.k===1):[];
    const visible=chordNotes.length?chordNotes:rows;
    const lo=Math.max(24,Math.min(first-2,...visible.map(r=>r.n-2)));
    const hi=Math.min(96,Math.max(first+13,...visible.map(r=>r.n+2)));
    const height=(hi-lo+1)*20;
    const dx=x.zoom/Q,w=end*dx;
    const toneName=n=>Music.chordTone(s.chords[index(s,n.t)],n.n,s.sharp);
    const make=(n,i,secondary)=>`<button type="button" tabindex="${secondary?-1:0}" style="left:${n.t*dx}px;width:${Math.max(4,n.d*dx-1)}px;top:${(hi-n.n)*20+1}px"
      class="rollNote ${secondary?'ghost':x.i===i?'chosen':''}" data-idx="${i}" ${secondary?'disabled aria-hidden="true"':''}
      aria-label="${toneName(n)} 第 ${barAt(s,n.t)} 拍，长 ${fraction(n.d)} 拍 ${esc(n.l)}"><span>${esc(n.l||toneName(n))}</span><i></i></button>`;
    let grid='',head='',chords='',t=0;
    for(let n=hi;n>=lo;n--){
      grid+=`<div class="pitchrow ${black(n)?'shade':''}" data-midi="${n}"><button type="button" data-pitch="${n}" aria-label="试听 ${Music.chordTone(s.chords[x.ch],n,s.sharp)}">${Music.chordTone(s.chords[x.ch],n,s.sharp)}</button></div>`;
    }
    for(let k=0;k<end;k+=Q){
      head+=`<button class="beat ${k%(Q*s.meter)?'':'bar'}" data-do="lab:seek:${k}" title="第 ${barAt(s,k)} 拍" style="width:${Math.min(Q,end-k)*dx}px">${k%(Q*s.meter)?'·':1+Math.floor(k/(Q*s.meter))}</button>`;
    }
    s.chords.forEach((c,i)=>{
      const label=symbol(c,s.sharp);
      chords+=`<button class="rollChord ${i===x.ch?'chosen':''}" type="button" data-chord="${i}" title="${label} · ${fraction(c.d)} 拍" style="width:${c.d*dx}px"><strong>${label}</strong><span>${fraction(c.d)} 拍</span><i></i></button>`;
      t+=c.d;
    });
    return `<div id="rollOuter" aria-label="乐谱时间轴，横向滚动查看更多"><div id="rollBody" style="width:${w+48}px;--beat:${x.zoom}px;--measure:${x.zoom*s.meter}px;--grid:${x.snap*dx}px" data-hi="${hi}" data-lo="${lo}">
      <div class="rollHead"><div class="ruler"><span>小节</span>${head}</div><div class="ruler chordrow"><span>和弦</span>${chords}</div></div>
      <div class="field" id="field" style="height:${height}px">${grid}<div class="canvasGrid">
      ${other.filter(r=>r.n>=lo&&r.n<=hi).map((n,i)=>make(n,i,true)).join('')}
      ${chordNotes.map(v=>`<i class="chordTone" style="left:${v.t*dx}px;width:${Math.max(3,v.d*dx-2)}px;top:${(hi-v.n)*20+3}px">${v.d*dx>25?toneName(v):''}</i>`).join('')}
      ${rows.map((n,i)=>n.n>=lo&&n.n<=hi?make(n,i,false):'').join('')}</div></div>
      <div class="rollPlay" style="left:${48+x.pos*dx}px"></div></div></div>`;
  }
  function editor(x) {
    const s=x.s;
    return `<section class="card scoreEditor">
      <div class="between">
        <div class="tabs">${[['chords','和弦'],['lead','旋律'],['bass','低音']].map(([k,v])=>btn('lab:track:'+k,v,k===x.tool?'active':'')).join('')}</div>
        <div class="row">${ib('lab:undo','undo','撤销 ⌘ Z','plain')+ib('lab:redo','redo','重做 ⇧ ⌘ Z','plain')+btn('lab:repeat',icon('copy',15)+'整段复制','small')+btn('lab:clearNotes','清空声部','small')}</div>
      </div>
      ${x.tool==='chords'?chordBox(x):noteBox(x)}
      ${roll(x)}
      <div class="hint">横向拖动和弦可交换位置，拖右端改拍数。点小节刻度可定位。${x.tool==='chords'?'浅色条是和声实际奏出的音。点空格可写入旋律。':''}</div>
      ${piano(x)}
      ${motion(s,x)}
    </section>`;
  }
  function motion(s,x){
    const moves=Music.movements(s);
    if(!moves.length)return '';
    return `<details class="motion" ${x.motion?'open':''}><summary>两条线怎样走 <small>旋律与低音 · ${moves.length} 个位置</small></summary>
      <p class="hint">按两个声部同时有音的位置比较，相同方向且移动半音数相等记为平行。和弦内若有多个音，取该轨最后起音的音符。</p>
      <div class="motionStrip">${moves.map(m=>btn('lab:seek:'+m.t,`<small>${barAt(s,m.t)}</small><b>${name(m.l,s.sharp)} / ${name(m.b,s.sharp)}</b><span>${m.kind}</span>`)).join('')}</div></details>`;
  }
  function listen(x){
    const s=x.s;
    return `<section class="card listener">
      <div class="between"><h2>跟着声音走</h2>${btn('lab:blind',x.blind?'显示段名与提示':'遮住段名与提示','small soft')}</div>
      <div id="landscape" class="listenPlot">${plotFor(s)}${Views.form(s,x.blind)}</div>
      ${Views.legend()}
      <p class="hint">点图中任一处开始听。点一段可单听，再按循环反复听。${x.blind?'段名已隐藏。':''}</p>
      <div class="cueCards">${s.marks.map((m,i)=>`<button class="cueBtn" type="button" data-do="lab:range:${m.t}:${s.marks[i+1]?.t??duration(s)}" data-start="${m.t}" data-stop="${s.marks[i+1]?.t??duration(s)}">
        <span class="cueTime">${icon('play',12)} ${Views.time(Views.seconds(s,m.t))}</span><b>${x.blind?'片段 '+(i+1):esc(m.name)}</b>
        ${x.blind?'':`<span>${esc(m.hint)}</span>`}</button>`).join('')}</div>
      <details class="sonata" ${x.n===13&&!x.blind?'open':''}><summary>从音高看结构</summary>
        ${x.n===13?'<p>一部多乐章奏鸣曲可能按快、慢、快等方式安排几个乐章。</p><div class="formSketch"><b>第一乐章</b><span>慢乐章</span><span>终乐章</span></div><p>放大其中一个乐章，才看见奏鸣曲式的内部组织。其他体裁也能使用这种结构。</p><div class="formSketch"><b>呈示部</b><span>展开部</span><b>再现部</b></div>':''}
        <div class="motifs">${s.marks.map((m,i)=>{
          const to=s.marks[i+1]?.t??duration(s);
          const inRange=n=>n.t>=m.t&&n.t<to;
          return `<div><strong>${x.blind?'片段 '+(i+1):esc(m.name)}</strong><span>${s.lead.filter(inRange).map(n=>name(n.n,s.sharp)).join(' · ')||'旋律休止'}</span><small>低音　${bass(s).filter(inRange).map(n=>name(n.n,s.sharp)).join('　')||'—'}</small></div>`;
        }).join('')}</div>
      </details>
    </section>`;
  }
  function plotFor(s){return Views.plot(s,true);}
  return {editor,listen,getRows};
})();
