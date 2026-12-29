/* Offline lookup: modes and chord families for writers, listening diagrams for readers. */
window.Reference=(()=>{
  'use strict';
  const {$,all,btn,ib,link,esc,options,select,icon,number,lesson,example,isListen,pad}=Desk;
  const {Q,mod,pretty,name,qualities,modes,tones,symbol,clamp}=Music;
  let mode='major',root=0,quality='',degree=0,sharp=false,showChord=false,active,selectedDiagram;
  const families=Object.keys(modes);
  const modeName=k=>modes[k][0];
  function target(k){
    if(BOOK.key==='h')return ({major:9,minor:10,harmonic:10,mix:11,dorian:12,blues:13,pent:36,blue:13,pentm:13,bluem:13})[k];
    return ({major:29,minor:30,harmonic:30,mix:39,dorian:40,blues:38,pent:34,blue:35,pentm:37,bluem:38})[k];
  }
  function open(k,r){
    if(isListen){openDiagram(+k||10);return;}
    mode=families.includes(k)?k:'major';
    root=clamp(Math.round(+r),0,11);degree=0;showChord=false;
    sharp=Music.spelling(mode,root);
    paint();
  }
  const scale=()=>modes[mode][1].map(n=>48+root+n);
  const chord=i=>({root:mod(root+modes[mode][1][i]),type:modes[mode][2]?.[i]??quality,inv:0,bass:null});
  const spelled=(i,n=null,oct=false)=>Music.scaleTone(mode,root,i,sharp,n,oct);
  const chordSpelling=(i,n,oct=false)=>Music.chordTone(chord(i),n,sharp,oct,spelled(i));
  function paint(){
    AudioLab.silence();clearTimeout(active);
    const m=modes[mode],names=m[3].split(' '),label=pretty(root,sharp);
    const ns=scale(),sel=showChord?tones({root,type:quality,inv:0}):ns;
    const n=target(mode);
    $('#main').innerHTML=`<section class="pageTitle"><div class="eyebrow">ATLAS / 十二个起点</div><h1>调式地图</h1><p>换一个主音，沿着同一组音程走。点级数试听单音或常用和弦，也可以在琴键上试自己的走法。</p></section>
      <div class="mapGrid">
      <aside class="card mapNav"><h3>和声家族与音阶</h3>
        <div class="modes">${families.map((k,i)=>link('#map/'+k+'/'+root,`<span>${pad(i+1)}</span> ${modeName(k)}`,mode===k?'selected':'')).join('')}</div>
      </aside><div class="card mapBody">
        <div class="between"><div class="eyebrow">ROOT　/　选择主音</div>${btn('map:sharp',sharp?'优先使用 ♯':'优先使用 ♭','text')}</div>
        <div class="rootRow">${Array.from({length:12},(_,i)=>link('#map/'+mode+'/'+i,pretty(i,sharp),i===root?'selected':'')).join('')}</div>
        <div class="between"><h2>${label} ${m[0]}</h2><div class="row">
          ${btn('map:scale',icon('play',14)+(mode==='blues'?'根音序列':'上行下行'),'primary')}
          ${m[2]?btn('map:all',icon('play',14)+'和弦序列','soft'):''}</div>
        </div>
        <p>${m[4]}</p>
        <div class="degreeGrid">${ns.map((n,i)=>btn('map:degree:'+i,`<small>${names[i]}</small><strong>${spelled(i)+(m[2]?chord(i).type:"")}</strong>
          <span>${m[2]?tones(chord(i)).map(t=>chordSpelling(i,t)).join(' · '):m[1][i]+' 半音'}</span>`,i===degree&&!showChord?'hot':'')).join('')}</div>
        <div class="between toolLabel"><h3 id="keyLabel">${showChord?'自选和弦　'+symbol({root,type:quality},sharp):'键盘上的音'}</h3>
        <div class="row"><select id="quality" aria-label="按主音选和弦类型">${Object.keys(qualities).filter(k=>k!=='-').map(k=>`<option value="${k}" ${k===quality?'selected':''}>${label}${k||' 大三'}</option>`).join('')}</select>
        ${btn('map:chord','合奏','soft')+btn('map:arp','分解','soft')}</div></div>
        ${Views.keys(48,84,sharp,sel,48+root,(n,oct)=>{
          if(showChord)return Music.chordTone({root,type:quality},n,sharp,oct);
          const i=ns.findIndex(t=>mod(t)===mod(n));
          return i<0?(oct?name(n,sharp):pretty(n,sharp)):spelled(i,n,oct);
        })}
        <p class="hint">级数卡按调式和音程拼写。单个琴键可有不同音名，例如 C♯ 与 D♭。布鲁斯和声列出常用的三种属七和弦。</p>
        <div class="between">${link('#lesson/'+n+'/1','精读 · '+lesson(n).name+icon('next'),'quiet')}
        ${link('#source/'+listEnd().page,'看附录提要 '+icon('external'),'quiet')}</div>
      </div></div>`;
    $('#quality').onchange=e=>{quality=e.target.value;showChord=true;paint();sound(tones({root,type:quality,inv:0}),0);};
  }
  const listEnd=()=>Desk.list.at(-1);
  function light(ns){
    all('.key').forEach(k=>{
      k.classList.toggle('pressed',ns.includes(+k.dataset.pitch));
      k.classList.toggle('lit',!showChord&&scale().includes(+k.dataset.pitch));
    });
  }
  function sound(notes,delta){
    clearTimeout(active);AudioLab.silence();
    AudioLab.audition(notes,'felt',delta?.42:.95,delta);
    let i=0;
    const tick=()=>{
      if(i>=notes.length){light([]);return;}
      light(delta?[notes[i]]:notes);
      i+=delta?1:notes.length;
      active=setTimeout(tick,delta?delta*1000:950);
    };
    tick();
  }
  const diagrams={
    8:['织体','同一时刻有几条独立的线？',['单旋律','和弦托住','模仿进入']],
    9:['材料与顺序','相同材料换一个次序，听起来还是同一条路线吗？',['A','B','A','B']],
    10:['回旋','主题每次离开后，在不同插段之后重现。',['A','B','A','C','A']],
    11:['变奏','追住下层不变的低音，比较上层的节奏和轮廓。',['原型','变奏 Ⅰ','变奏 Ⅱ']],
    12:['赋格入口','听一个上声部开始，再追踪低声部的答题。此图只截取入口。',['主题','答题','主题再入','答题再入']],
    13:['奏鸣曲式','同样一个副部，呈示时去往另一调，再现时回到主调。',['主部 C','副部 G','展开','主部 C','副部 C']],
    14:['自由组织','先画出密度、音区和空白的变化。',['远点','靠近','聚集','散开']]
  };
  function openDiagram(g){
    const n=Object.hasOwn(diagrams,g)?g:10;
    const [kind,body,items]=diagrams[n];
    selectedDiagram=n;
    const p=example(n),s=p.B;
    $('#main').innerHTML=`<section class="pageTitle"><div class="eyebrow">LISTENING ATLAS　/　结构</div><h1>曲式听图</h1><p>先试听，再点图上的任意一段。图中每格的宽度跟随播放时间，返回的主题用相同字母表示。</p></section>
    <div class="mapGrid"><aside class="card mapNav"><h3>组织声音的方法</h3><div class="modes">${Object.entries(diagrams).map(([i,[s]])=>link('#map/'+i,`<span>${pad(i)}</span>${s}`,+i===n?'selected':'')).join('')}</div></aside>
    <section class="card mapBody">
      <div class="between"><h2>${kind}</h2><div class="row">${btn('map:part:all',icon('play')+'完整试听','primary')+ib('map:stop','stop','停止')}</div></div>
      <p>${body}</p>
      ${n===13?'<div class="formSketch"><b>第一乐章 ↘</b><span>慢乐章</span><span>终乐章</span></div><p class="hint">上图是一种多乐章布局。下面放大一个乐章的内部。</p><div class="formSketch"><b>呈示</b><span>展开</span><b>再现</b></div>':''}
      <div class="diagram">${Views.plot(s,true)}
      <div class="formbar">${items.map((label,i)=>btn('map:part:'+i,esc(label),'section-chip t'+label[0])).join('')}</div></div>
      ${Views.legend()}<div class="mapDetails">${s.marks.map((m,i)=>btn('map:part:'+i,`<small>${Views.time(Views.seconds(s,m.t))}</small><b>${esc(items[i])}</b> ${esc(m.hint)}`,'plain')).join('')}</div>
      <p class="hint">采用本章原创合成示范 B，保留原始参数。着色和字母方便追踪听觉线索，不代表完整作品的固定篇幅。</p>
      <div class="between">${link('#lesson/'+n+'/1',icon('book')+'第 '+n+' 章精读','quiet')}
      ${link('#studio/'+n+'/B','去聆听室分轨比较 '+icon('next'),'quiet')}</div>
    </section></div>`;
    all('.diagram .section-chip').forEach((el,i)=>el.style.flexGrow=(s.marks[i+1]?.t??Music.duration(s))-s.marks[i].t);
  }
  function commands([cmd,a]){
    if(cmd==='part'){
      const s=example(selectedDiagram).B;
      const from=a==='all'?0:s.marks[+a].t,to=a==='all'?Music.duration(s):s.marks[+a+1]?.t??Music.duration(s);
      AudioLab.play(s,{from,to,onTick:t=>{
        $('.diagram .cursor').style.left=(100*t/Music.duration(s))+'%';
        all('.diagram .section-chip').forEach((el,i)=>el.classList.toggle('now',t>=s.marks[i].t&&t<(s.marks[i+1]?.t??Music.duration(s))));
      }});
    }
    if(cmd==='stop')AudioLab.silence();
    if(cmd==='sharp'){sharp=!sharp;paint();}
    if(cmd==='scale'){
      showChord=false;paint();const ns=scale();
      sound(mode==='blues'?[...ns,ns[0]+12]:[...ns,ns[0]+12,...ns.reverse()],.31);
    }
    if(cmd==='degree'){
      degree=+a;showChord=false;paint();
      const ns=modes[mode][2]?tones(chord(degree)):[scale()[degree]];
      $('#keyLabel').textContent=ns.map(n=>modes[mode][2]?chordSpelling(degree,n,true):spelled(degree,n,true)).join('　');
      sound(ns,0);
    }
    if(cmd==='chord'||cmd==='arp'){
      showChord=true;paint();sound(tones({root,type:quality,inv:0}),cmd==='arp'?.35:0);
    }
    if(cmd==='all'){
      showChord=false;paint();
      const ns=scale(),s=Music.score({c:ns.map((n,i)=>Music.pitches[mod(n)]+chord(i).type+':2').join(' '),pad:'felt',bpm:104});
      AudioLab.play(s,{onTick:t=>{
        const i=Math.min(ns.length-1,Math.floor(t/(2*Q)));
        all('.degreeGrid button').forEach((el,j)=>el.classList.toggle('hot',j===i));light(tones(chord(i)));
      },onEnd:()=>light([])});
    }
  }
  return {open,commands,pitch:n=>sound([n],0),exit(){clearTimeout(active);}};
})();
