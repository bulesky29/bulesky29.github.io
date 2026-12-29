/* Shared, score-driven views. The bar grid, form, keyboard and playhead use the same tick clock. */
window.Views=(()=>{
  'use strict';
  const {esc,btn,ib,link,icon,pad,$,all,lesson,number,example,labName,isListen}=Desk;
  const {Q,mod,pretty,name,duration,events,clamp}=Music;
  const time=seconds=>`${Math.floor(seconds/60)}:${pad(Math.floor(seconds%60))}`;
  const seconds=(s,t=duration(s))=>60*t/(s.bpm*Q);
  const black=n=>[1,3,6,8,10].includes(mod(n));
  function keys(from=48,to=72,sharp=false,lit=[],root=-1,format=null) {
    const list=Array.from({length:to-from+1},(_,i)=>from+i);
    const total=list.filter(n=>!black(n)).length;
    let i=0;
    return `<div class="piano">${list.map(n=>{
      const dark=black(n),label=format?format(n,true):name(n,sharp);
      const left=(i-(dark?.31:0))*100/total;
      if(!dark)i++;
      return `<button type="button" data-pitch="${n}" title="${label}" aria-label="${label}" style="left:${left}%;width:${(dark?.62:1)*100/total}%" class="key ${dark?'black':'white'} ${lit.includes(n)?'lit':''} ${n===root?'tonic':''}"><span>${!dark&&mod(n)===0?label:format?format(n,false):pretty(n,sharp)}</span></button>`;
    }).join('')}</div>`;
  }
  function plot(s,full=false) {
    const end=duration(s),measure=s.meter*Q,width=960,h=full?232:128,dx=width/end;
    const notes=events(s);
    const line=[],shapes=[];
    for(let x=0;x<=end;x+=end>80*Q?measure:Q){
      line.push(`<path d="M${x*dx} 0v${h}" opacity="${x%measure===0?.23:.085}"/>`);
    }
    for(let y=0;y<=h;y+=h/8)line.push(`<path d="M0 ${y}h${width}" opacity=".07"/>`);
    if(full){
      for (const t of s.marks)line.push(`<path d="M${t.t*dx} 0v${h}" stroke-dasharray="5 4" opacity=".75"/>`);
    }
    const pitches=notes.filter(e=>e.k<3).map(e=>e.n);
    const top=Math.max(66,...pitches)+2, bottom=Math.min(50,...pitches)-2;
    const dy=(h-20)/(top-bottom);
    for (const e of notes.sort((a,b)=>b.k-a.k)){
      const y=e.k===3?h-10:(top-e.n)*dy;
      const hh=e.k===3?5:full?clamp(dy,4,9):clamp(dy,3.8,7);
      const x=e.t*dx,w=Math.min(width-x,Math.max(2.2,e.d*dx-2));
      shapes.push(`<rect class="part${e.k}" x="${x.toFixed(2)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="${hh*.35}" opacity="${clamp(.42+e.v/140,.48,1).toFixed(2)}"/>`);
    }
    return `<div class="plot" role="img" aria-label="音高与时间图，从左向右播放"><svg viewBox="0 0 ${width} ${h}" preserveAspectRatio="none"><g stroke="currentColor" stroke-width="1">${line.join('')}</g>${shapes.join('')}</svg><div class="cursor"></div></div>`;
  }
  function form(s,blind=false) {
    const end=duration(s);
    const marks=s.marks.length?s.marks:Array.from({length:Math.ceil(end/(Q*s.meter))},(_,i)=>({t:i*Q*s.meter,name:`${i+1}`}));
    return `<div class="formbar" aria-label="点击选段">${marks.map((x,i)=>{
      const to=marks[i+1]?.t??end, title=blind?'段落 '+(i+1):x.name;
      return `<button type="button" class="section-chip" data-do="lab:range:${x.t}:${to}" data-start="${x.t}" data-stop="${to}" title="${esc(title+' · '+time(seconds(s,x.t)))}" style="flex-grow:${to-x.t}"><span>${esc(title)}</span></button>`;
    }).join('')}</div>`;
  }
  const legend=()=>`<div class="legend">${Music.labels.map((v,i)=>`<span><b class="ink${i}"></b>${v}</span>`).join('')}</div>`;
  let miniN,miniSide='A',running=false;
  function preview(n,big=false) {
    miniN=n;miniSide='A';running=false;
    const p=example(n),l=lesson(n);
    return `<section class="preview ${big?'featured':''}" aria-label="对比试听">
      <div class="between"><div class="eyebrow little">${icon('wave')} ${big?'先听一课':'本课试听'}<span>/</span>${number(l)}</div>
      ${link('#studio/'+n,labName+icon('external',14),'miniGo')}</div>
      ${big?`<h2>${l.name}</h2>`:''}<p>${p.ask}</p>
      <div id="miniChart">${plot(p.A)}</div>
      <div class="miniBtns">${['A','B'].map((k,i)=>`<button data-do="mini:${k}" type="button" aria-label="试听 ${k} ${p.titles[i]}"><span>${icon('play',13)}</span><span><b>${k}</b> ${p.titles[i]}</span></button>`).join('')}</div>
      <div class="between miniFooter"><small>原创合成示范</small><span id="miniStatus">${p.A.bpm} BPM · ${time(seconds(p.A))}</span></div>
      </section>`;
  }
  function stopPreview(){
    running=false;
    AudioLab.silence();
    for(const b of all('.miniBtns button')){
      b.classList.remove('playing');b.firstElementChild.innerHTML=icon('play',13);
    }
  }
  function miniPlay(side=miniSide) {
    const same=running && side===miniSide;
    stopPreview();
    if(same)return;
    miniSide=side;
    const s=example(miniN)[miniSide];
    const b=$(`[data-do="mini:${side}"]`);
    if(!b)return;
    b.firstElementChild.innerHTML=icon('stop',13);b.classList.add('playing');
    const box=$('#miniChart');box.innerHTML=plot(s);
    const cursor=$('.cursor',box),status=$('#miniStatus');
    running=true;AudioLab.mix([1,1,1,1]);
    AudioLab.play(s,{onTick:t=>{
      cursor.style.left=(100*t/duration(s))+'%';
      status.textContent=`${s.bpm} BPM · ${time(seconds(s,t))} / ${time(seconds(s))}`;
    },onEnd:stopPreview});
  }
  function linkMap(l){
    if(isListen)return link('#map','曲式听图 '+icon('next',15),'soft');
    const key=BOOK.key==='m'?({34:'pent',35:'blue',36:'blue',37:'pentm',38:'bluem',39:'mix',40:'dorian',41:'blue',42:'mix',43:'dorian',30:'minor'}[l.n]):({10:'minor',11:'mix',12:'dorian',13:'blues',18:'minor',19:'mix',20:'dorian',21:'blues',49:'dorian'}[l.n]);
    const root=example(l.n).A.chords[0].root;
    return link(`#map/${key||'major'}/${root}`,'调式地图 '+icon('keys'),'soft');
  }
  return {time,seconds,black,keys,plot,form,legend,preview,stopPreview,miniPlay,linkMap};
})();
