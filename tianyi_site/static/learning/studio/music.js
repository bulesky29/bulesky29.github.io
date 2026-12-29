/* Shared score model. Time is measured in twelfths of a quarter note (triplets and sixteenths). */
window.Music = (() => {
  'use strict';
  const Q = 12, mod = n => ((n % 12) + 12) % 12;
  const clamp = (n,a,b) => Math.min(b, Math.max(a, Number(n) || 0));
  const copy = x => JSON.parse(JSON.stringify(x));
  const pitches = 'C Db D Eb E F Gb G Ab A Bb B'.split(' ');
  const sharps = 'C C# D D# E F F# G G# A A# B'.split(' ');
  const pretty = (n,sharp=false) => (sharp?sharps:pitches)[mod(n)].replace('b','♭').replace('#','♯');
  const name = (n,sharp=false) => pretty(n,sharp)+(Math.floor(n/12)-1);
  const pc = p => {
    const k = [...pitches,...sharps].indexOf(p);
    if (k < 0) throw new Error('音名不在列表中 '+p);
    return k%12;
  };
  const qualities = {
    '':[0,4,7], m:[0,3,7], '5':[0,7], dim:[0,3,6], aug:[0,4,8], sus2:[0,2,7], sus4:[0,5,7],
    add2:[0,2,4,7], add9:[0,4,7,14], madd9:[0,3,7,14], '6':[0,4,7,9], m6:[0,3,7,9],
    '7':[0,4,7,10], maj7:[0,4,7,11], m7:[0,3,7,10], '7sus4':[0,5,7,10], 'm7b5':[0,3,6,10],
    dim7:[0,3,6,9], '9':[0,4,7,10,14], maj9:[0,4,7,11,14], m9:[0,3,7,10,14],
    '7#9':[0,4,7,10,15], '7b9':[0,4,7,10,13], '11':[0,7,10,14,17], '13':[0,4,7,10,14,21], '-':[]
  };
  const modes = {
    major: ['大调',[0,2,4,5,7,9,11],['','m','m','','7','m','dim'],'I ii iii IV V7 vi vii°','先试 I、IV 和 V7，再听 vi 如何接住本来要落向 I 的一句。'],
    minor: ['自然小调',[0,2,3,5,7,8,10],['m','dim','','m','m','',''],'i ii° ♭III iv v ♭VI ♭VII','留意小属和弦。把第七级升高半音，就可以引出另一条回主和弦的路。'],
    harmonic: ['和声小调',[0,2,3,5,7,8,11],['m','dim','aug','m','7','','dim'],'i ii° ♭III+ iv V7 ♭VI vii°','升高的第七级离主音只差半音。轮流听自然小调的 v 与这里的 V7。'],
    mix: ['混合利底亚',[0,2,4,5,7,9,10],['7','m','dim','','m','m',''],'I7 ii iii° IV v vi ♭VII','听 I7、♭VII 与 IV，看看哪一个声部最清楚地带出了小七度。'],
    dorian: ['多利亚',[0,2,3,5,7,9,10],['m','m','','7','m','dim',''],'i ii ♭III IV7 v vi° ♭VII','对照自然小调的 iv 和这里的 IV7。两种色彩只差一个关键的六级音。'],
    blues: ['布鲁斯和声',[0,5,7],['7','7','7'],'I7 IV7 V7','这里列三个常用的和声支点，不是一条完整音阶。可以叠加下方两种布鲁斯音阶来唱。'],
    pent: ['大调五声',[0,2,4,7,9],null,'1 2 3 5 6','省去大调的 4、7 两级。先唱和弦骨架，再试 2 和 6。'],
    blue: ['大调布鲁斯',[0,2,3,4,7,9],null,'1 2 ♭3 3 5 6','在大调五声中加入降三级。试它如何挨近大三度。'],
    pentm: ['小调五声',[0,3,5,7,10],null,'1 ♭3 4 5 ♭7','换一个起点和终点，能把这组音与关系大调五声对起来。'],
    bluem: ['小调布鲁斯',[0,3,5,6,7,10],null,'1 ♭3 4 ♭5 5 ♭7','降五级夹在纯四、纯五之间。分别试停留和快速经过。']
  };
  // Keep pitch-class arithmetic separate from notation. A7 and D♭ use the same piano key for C♯/D♭,
  // but A7 needs the third letter above A, not the fourth. Account for B♯ / C♭ at octave boundaries.
  const letters='CDEFGAB',natural=[0,2,4,5,7,9,11];
  function spell(n,rootName,degree,octave=false){
    const ix=(letters.indexOf(rootName[0])+degree-1)%7;
    const offset=mod(n-natural[ix]+6)-6;
    if(Math.abs(offset)>2)return octave?name(n):pretty(n);
    return letters[ix]+(offset>0?'♯':'♭').repeat(Math.abs(offset))+(octave?Math.floor((n-offset)/12)-1:'');
  }
  function chordTone(c,n,sharp=false,octave=true,rootName=pretty(c.root,sharp)){
    const interval=qualities[c.type].find(i=>mod(i)===mod(n-c.root));
    if(interval==null)return octave?name(n,sharp):pretty(n,sharp);
    const degree={0:1,2:2,3:3,4:3,5:4,6:5,7:5,8:5,9:c.type==='dim7'?7:6,10:7,11:7,13:9,14:9,15:9,17:11,21:13}[interval];
    return spell(n,rootName,degree,octave);
  }
  const degrees={blues:[1,4,5],pent:[1,2,3,5,6],blue:[1,2,3,3,5,6],pentm:[1,3,4,5,7],bluem:[1,3,4,5,5,7]};
  function scaleTone(mode,root,i,sharp=false,n=null,octave=false){
    const degree=degrees[mode]?.[i]??(i+1);
    const pitch=n??(root+modes[mode][1][i]);
    return spell(pitch,pretty(root,sharp),degree,octave);
  }
  function spelling(mode,root) {
    // Pick the spelling that requires fewer accidentals. Break ties in favour of flats.
    const scale=modes[mode][1];
    const weight=sharp=>scale.reduce((sum,n,i)=>{
      const note=scaleTone(mode,root,i,sharp);
      return sum+(note.length-1)**2;
    },0);
    return weight(true)<weight(false);
  }

  const instruments = {felt:'柔音琴',glass:'钟声',reed:'簧管',bow:'弦乐',pluck:'拨弦',air:'气声',round:'圆润低音'};
  const patterns = {pad:'长和弦',pulse:'每拍',up:'反拍',push:'提前切入',pick:'分解上行',wave:'分解折返',split:'疏密交替',none:'休止'};
  const beats = {none:'无鼓',click:'拍点',soft:'轻鼓',drive:'推进',half:'慢拍',six:'三连音'};
  const stems = ['lead','harmony','bass','drums'], labels = ['旋律','和声','低音','鼓点'];
  function chord(word, meter=4) {
    const [s,len] = word.split(':'), [head,base] = s.split('/');
    const r = head==='-' ? ['', 'C','-'] : head.match(/^([A-G][b#]?)(.*)$/);
    if (!r || !Object.hasOwn(qualities,r[2])) throw new Error('无法识别和弦 '+word);
    return {root:pc(r[1]),type:r[2],d:Math.round(Q*Number(len||meter)),bass:base?pc(base):null,inv:0};
  }
  const symbol = (c,sharp=false) => c.type==='-'?'—':pretty(c.root,sharp)+c.type+(c.bass!=null?'/'+pretty(c.bass,sharp):'');
  function tones(c,base=48) {
    const ns = qualities[c.type].map(i=>base+c.root+i);
    for(let i=0;i<c.inv && ns.length;i++){
      let v=ns.shift()+12;
      while(ns.includes(v)) v+=12;
      ns.push(v);
      ns.sort((a,b)=>a-b);
    }
    return ns;
  }
  const duration = s => s.chords.reduce((t,c)=>t+c.d,0);
  function line(txt,volume=86) {
    if (Array.isArray(txt)) return copy(txt);
    let t=0;
    const result=[];
    for(const part of String(txt||'').trim().split(/\s+/).filter(v=>v && v!=='|')) {
      const [note,len=1,v=volume,l=''] = part.split(':');
      const d = Math.round(Number(len)*Q);
      if(note!=='.') result.push({t,n:+note,d,v:+v,l});
      t+=d;
    }
    return result;
  }
  const start = (s,i) => s.chords.slice(0,i).reduce((a,c)=>a+c.d,0);
  function index(s,t) {
    let x=0;
    const i=s.chords.findIndex(c=>t<(x+=c.d));
    return i<0?s.chords.length-1:i;
  }
  const barAt = (s,t) => `${1+Math.floor(t/(s.meter*Q))} · ${1+Math.floor(t/Q)%s.meter}${t%Q?' + '+fraction(t%Q):''}`;
  const fraction = n => n%Q ? (n%3===0?String(n/Q):n%4===0?(Math.floor(n/Q)||'')+(n%Q===4?'⅓':'⅔'):(n+'/'+Q)) : String(n/Q);
  function score(spec={}) {
    const meter=spec.meter||4;
    return {
      bpm:spec.bpm||94,meter,pattern:spec.pattern||'pad',drum:spec.drum||'none',
      tone:spec.tone||'felt',pad:spec.pad||'bow',gate:spec.gate||90,sharp:!!spec.sharp,
      chords:(spec.c||'C F Am G').trim().split(/\s+/).map(v=>chord(v,meter)),
      lead:line(spec.m),bass:spec.b==null?null:line(spec.b,73),
      marks:(spec.marks||[]).map(([t,name,hint=''])=>({t:Math.round(t*Q),name,hint}))
    };
  }
  function auto(s) {
    // Minimise jumps over the whole line, with a small preference for the area around C2.
    // The lowest available octave leaves room for lines such as C–B–A–G–F–E–D.
    let t=0,layer=[];
    for(const c of s.chords){
      if(c.type!=='-') {
        const pc=c.bass??c.root;
        layer=[24+pc,36+pc].map(n=>{
          let prev=null,cost=layer.length?Infinity:0;
          for(const e of layer){
            const trial=e.cost+(n-e.note.n)**2;
            if(trial<cost){cost=trial;prev=e;}
          }
          return {note:{t,n,d:c.d,v:70,l:''},cost:cost+.22*(n-36)**2,prev};
        });
      }
      t+=c.d;
    }
    const ns=[];
    for(let e=layer.sort((a,b)=>a.cost-b.cost)[0];e;e=e.prev)ns.push(e.note);
    return ns.reverse();
  }
  const bass = s => s.bass??auto(s);
  function limit(s) {
    const end=duration(s);
    for(const k of ['lead','bass']) if(s[k]) {
      s[k]=s[k].filter(x=>x.t<end);
      for(const x of s[k]) x.d=Math.min(x.d,end-x.t);
    }
    s.marks=s.marks.filter(x=>x.t<end);
    return s;
  }
  function shift(s,n) {
    const r=copy(s);
    for (const c of r.chords) {
      c.root=mod(c.root+n);
      if(c.bass!=null)c.bass=mod(c.bass+n);
    }
    for(const x of r.lead.concat(r.bass||[])) {
      x.n+=n;
      if(x.n<24 || x.n>96) throw new Error('移调后超出了 C1 至 C7，请先降低或升高八度');
    }
    return r;
  }
  function join(parts) {
    if(!parts.length)throw new Error('请先选择段落');
    const result={...copy(parts[0][0]),chords:[],lead:[],bass:[],marks:[]};
    let t=0;
    for(const [s,name] of parts) {
      if (s.meter!==result.meter) throw new Error('合并前请把各段拍号设为一致');
      result.marks.push({t,name,hint:''});
      result.chords.push(...copy(s.chords));
      result.lead.push(...s.lead.map(v=>({...v,t:t+v.t})));
      result.bass.push(...bass(s).map(v=>({...v,t:t+v.t})));
      t+=duration(s);
    }
    return validate(result);
  }
  // All untrusted files and cross-book transfers go through a strict, bounded reconstruction.
  function validate(raw) {
    const bad = () => { throw new Error('草稿格式或音符范围有误，每段最多 256 拍、256 个和弦、每轨 1024 个音'); };
    function num(v,lo,hi){if (!Number.isInteger(v)||v<lo||v>hi)bad();return v;}
    function option(v,set){if(typeof v!=='string'||!Object.hasOwn(set,v))bad();return v;}
    function txt(v,n){if (typeof v!=='string'||v.length>n)bad();return v;}
    const arr=(v,max,fn)=>{if(!Array.isArray(v)||v.length>max)bad();return v.map(fn);};
    const s={bpm:num(raw.bpm,35,220),meter:num(raw.meter,2,7),pattern:option(raw.pattern,patterns),drum:option(raw.drum,beats),
      tone:option(raw.tone,instruments),pad:option(raw.pad,instruments),gate:num(raw.gate,20,110),sharp:raw.sharp===true};
    s.chords=arr(raw.chords,256,c=>({root:num(c.root,0,11),type:option(c.type,qualities),d:num(c.d,1,Q*256),
      bass:c.bass===null?null:num(c.bass,0,11),inv:num(c.inv,0,2)}));
    const end=num(duration(s),1,Q*256);
    for (const k of ['lead','bass']) {
      s[k]=k==='bass' && raw[k]===null?null:arr(raw[k],1024,x=>({t:num(x.t,0,end-1),n:num(x.n,24,96),d:num(x.d,1,end-x.t),v:num(x.v,1,127),l:txt(x.l||'',24)}));
    }
    s.marks=arr(raw.marks,256,x=>({t:num(x.t,0,end-1),name:txt(x.name,48),hint:txt(x.hint,240)})).sort((a,b)=>a.t-b.t);
    return s;
  }
  function events(s) {
    const ev=[],end=duration(s);
    function emit(k,t,d,n,v,tone) {
      if(t>=end || d<=0)return;
      ev.push({k,t,d:Math.max(1,Math.min(Math.round(d),end-t)),n,v,tone});
    }
    s.lead.forEach(x=>emit(0,x.t,x.d*s.gate/100,x.n,x.v,s.tone));
    bass(s).forEach(x=>emit(2,x.t,x.d*.93,x.n,x.v,'round'));
    let t=0;
    for(const c of s.chords) {
      const ns=tones(c);
      const add=(a,len,xs,v)=>xs.forEach(n=>emit(1,t+a,Math.min(len,c.d-a),n,v,s.pad));
      if(ns.length) {
        if(s.pattern==='pad')add(0,c.d*.96,ns,55);
        for(let a=0,j=0; a<c.d; a+=Q/2,j++) {
          if(s.pattern==='pulse' && !(j%2)) add(a,9,ns,j%8?45:60);
          if(s.pattern==='up' && j%2) add(a,5,ns,54);
          if(s.pattern==='push' && [0,3,6].includes(j%8)) add(a,j%8===3?13:8,ns,57);
          if(s.pattern==='split' && [0,4,5,7].includes(j%8)) add(a,j%8===0?18:5,ns,54);
          if(s.pattern==='pick') add(a,7,[ns[j%ns.length]],70);
          if(s.pattern==='wave') add(a,8,[ns[Math.abs((j+ns.length-1)%(2*ns.length-2)-(ns.length-1))]],65);
        }
      }
      t+=c.d;
    }
    for(let a=0;a<end && s.drum!=='none';a+=Q) {
      const beat=a/Q%s.meter;
      if(s.drum==='click')emit(3,a,2,!beat?76:77,beat?54:80,'kit');
      else {
        const three=s.drum==='six';
        for(let j=0;j < (three?3:2);j++)emit(3,a+j*(three?4:6),2,42,j?32:49,'kit');
        if(!beat || (beat===2 && s.drum!=='half' && s.meter!==3))emit(3,a,5,36,90,'kit');
        if(s.drum==='half'?beat===2:beat%2)emit(3,a,3,38,59,'kit');
        if(s.drum==='drive' && beat===1)emit(3,a+6,4,36,65,'kit');
      }
    }
    return ev.sort((a,b)=>a.t-b.t || a.k-b.k || a.n-b.n);
  }
  function movements(s) {
    const lead=s.lead.slice().sort((a,b)=>a.t-b.t),low=bass(s).slice().sort((a,b)=>a.t-b.t);
    const result=[];
    let prev;
    for (const t of [...new Set([...lead,...low].map(e=>e.t))].sort((a,b)=>a-b)) {
      const l=lead.filter(e=>e.t<=t&&e.t+e.d>t).at(-1),b=low.filter(e=>e.t<=t&&e.t+e.d>t).at(-1);
      if(!l||!b)continue;
      const a=prev&&l.n-prev.l, d=prev&&b.n-prev.b;
      result.push(prev={t,l:l.n,b:b.n,kind:!prev?'起点':!a&&!d?'保持':!a||!d?'斜向':a*d<0?'反向':a===d?'平行':'同向'});
    }
    return result;
  }
  return {Q,mod,clamp,copy,pitches,sharps,pretty,name,pc,qualities,modes,spell,chordTone,scaleTone,spelling,instruments,patterns,beats,stems,labels,
    chord,symbol,tones,duration,line,start,index,barAt,fraction,score,auto,bass,limit,shift,join,validate,events,movements};
})();
