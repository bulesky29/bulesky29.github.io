/* The transport, WAV and MIDI render from the same editable event list. No network or samples. */
window.AudioLab = (() => {
  'use strict';
  const {Q,events,duration,clamp}=Music;
  let ctx, preview, current, serial=0;
  const waves=new WeakMap(),noises=new WeakMap();
  const levels=[1,1,1,1];
  const timbres={
    // Relative partial amplitudes, attack, decay in seconds, release, level.
    felt:[[1,.43,.24,.14,.09,.03,.03],.009,.74,.21,.15],
    glass:[[1,.06,.29,.015,.25,.012,.12,.09],.005,1.14,.37,.13],
    reed:[[1,.12,.42,.11,.2,.09,.09,.03],.048,4,.13,.104],
    bow:[[1,.45,.3,.26,.17,.13,.09,.07,.05],.096,3,.22,.091],
    pluck:[[1,.6,.33,.21,.13,.08,.04],.004,.27,.094,.146],
    air:[[1,.22,.04,.025,.008],.068,5,.17,.105],
    round:[[1,.29,.17,.052,.03],.012,1.5,.145,.178]
  };
  function getContext(){
    if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    return ctx;
  }
  function bank(c) {
    const out=c.createGain(),limit=c.createDynamicsCompressor();
    limit.threshold.value=-12;limit.knee.value=12;limit.ratio.value=4;limit.attack.value=.006;limit.release.value=.18;
    out.connect(limit);limit.connect(c.destination);
    const channels=levels.map(v=>{const n=c.createGain();n.gain.value=v;n.connect(out);return n;});
    return {channels,out,limit};
  }
  function wave(c,tone) {
    if(!waves.has(c))waves.set(c,{});
    const set=waves.get(c);
    if(!set[tone]){
      const partials=timbres[tone][0];
      set[tone]=c.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]));
    }
    return set[tone];
  }
  function noise(c){
    if(noises.has(c))return noises.get(c);
    const buffer=c.createBuffer(1,Math.round(c.sampleRate*.28),c.sampleRate), a=buffer.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    noises.set(c,buffer);return buffer;
  }
  function note(c,out,n,t,len,v,tone){
    const g=c.createGain();
    g.connect(out);
    const vol=v/97;
    if(tone==='kit') {
      const kick=n===36,click=n===76||n===77;
      const d=kick?.24:click?.055:n===42?.072:.16;
      let src;
      if(kick || click) {
        src=c.createOscillator();src.type=click?'triangle':'sine';
        src.frequency.setValueAtTime(click?(n===76?1220:820):138,t);
        if(kick)src.frequency.exponentialRampToValueAtTime(42,t+.09);
        src.connect(g);
      } else {
        src=c.createBufferSource();src.buffer=noise(c);
        const f=c.createBiquadFilter();f.type=n===42?'highpass':'bandpass';f.frequency.value=n===42?6800:1730;
        src.connect(f);f.connect(g);
      }
      g.gain.setValueAtTime(.00001,t);
      g.gain.linearRampToValueAtTime(vol*(click?.16:kick?.28:.32),t+.002);
      g.gain.exponentialRampToValueAtTime(.00001,t+d);
      src.start(t);src.stop(t+d+.005);return;
    }
    const o=c.createOscillator(),[,att,dec,rel,gain]=timbres[tone];
    o.setPeriodicWave(wave(c,tone));o.frequency.setValueAtTime(440*2**((n-69)/12),t);o.connect(g);
    const attack=Math.min(att,len*.35),level=gain*vol, release=Math.min(len*.7+.048,rel);
    g.gain.setValueAtTime(.00001,t);
    g.gain.linearRampToValueAtTime(level,t+attack);
    g.gain.exponentialRampToValueAtTime(Math.max(.00003,level*Math.exp(-len/dec)),t+len);
    g.gain.exponentialRampToValueAtTime(.00001,t+len+release);
    o.start(t);o.stop(t+len+release+.03);
  }
  function fade(b){
    if(!b || !ctx)return;
    b.out.gain.setTargetAtTime(.00001,ctx.currentTime,.008);
    setTimeout(()=>{b.limit.disconnect();},80);
  }
  function stop(){
    serial++;
    if(!current)return;
    cancelAnimationFrame(current.raf);clearInterval(current.timer);
    fade(current.b);
    current=null;
  }
  function audition(ns,tone='felt',len=.57,step=0) {
    const c=getContext();
    fade(preview);
    const b=preview=bank(c);
    ns.forEach((n,i)=>note(c,b.out,n,c.currentTime+.01+i*step,len,80,tone));
    setTimeout(()=>{if(preview===b){fade(b);preview=null;}},(len+ns.length*step+.6)*1000);
  }
  const silence=()=>{stop();fade(preview);preview=null;};
  function mix(values) {
    for(let i=0;i<4;i++){
      levels[i]=clamp(values[i],0,1.4);
      if(current)current.b.channels[i].gain.setTargetAtTime(levels[i],ctx.currentTime,.015);
    }
  }
  function play(s,{from=0,to=duration(s),loop=false,onTick=()=>{},onEnd=()=>{}}={}) {
    silence();
    const id=serial,c=getContext(),b=bank(c),sec=60/(s.bpm*Q);
    to=clamp(to,1,duration(s));from=clamp(from,0,to-1);
    const span=to-from, start=c.currentTime+.052;
    const es=events(s).filter(e=>e.t<to && e.t+e.d>from && (e.k!==3 || e.t>=from))
      .map(e=>({...e,d:Math.min(e.t+e.d,to)-Math.max(e.t,from),t:Math.max(0,e.t-from)}))
      .sort((a,b)=>a.t-b.t);
    let pos=0,round=0;
    const p=current={b};
    function schedule() {
      if(id!==serial || !es.length)return;
      // Skip elapsed loops if the page was suspended. Never burst-play missed notes.
      const now=c.currentTime;
      if(loop && now>start+(round+1)*span*sec){round=Math.floor((now-start)/(span*sec));pos=0;}
      while(pos<es.length) {
        const e=es[pos],t=start+(e.t+round*span)*sec;
        if(t>now+.19)break;
        if(t>=now-.06)note(c,b.channels[e.k],e.n,Math.max(now,t),e.d*sec,e.v,e.tone);
        pos++;
        if(loop && pos===es.length){pos=0;round++;}
      }
    }
    function animate(){
      if(id!==serial)return;
      const x=Math.max(0,(c.currentTime-start)/sec);
      if(!loop && x>=span) {
        clearInterval(p.timer);
        current=null;
        setTimeout(()=>fade(b),390);
        onTick(to,true);onEnd();return;
      }
      onTick(from+(x%span),false);
      if(id===serial)p.raf=requestAnimationFrame(animate);
    }
    schedule();p.timer=setInterval(schedule,50);p.raf=requestAnimationFrame(animate);
  }
  async function render(s,rate=32000) {
    const sec=60/(s.bpm*Q),length=Math.ceil((duration(s)*sec+.6)*rate);
    const c=new OfflineAudioContext(1,length,rate),b=bank(c);
    for(const e of events(s)) if(levels[e.k])note(c,b.channels[e.k],e.n,.01+e.t*sec,e.d*sec,e.v,e.tone);
    return c.startRendering();
  }
  function wav(buffer) {
    const samples=buffer.getChannelData(0),rate=buffer.sampleRate;
    const bytes=new ArrayBuffer(samples.length*2+44),view=new DataView(bytes);
    const str=(off,s)=>[...s].forEach((ch,i)=>view.setUint8(off+i,ch.charCodeAt(0)));
    const u16=(i,v)=>view.setUint16(i,v,true),u32=(i,v)=>view.setUint32(i,v,true);
    str(0,'RIFF');u32(4,bytes.byteLength-8);str(8,'WAVEfmt ');u32(16,16);u16(20,1);
    u16(22,1);u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);str(36,'data');u32(40,bytes.byteLength-44);
    for(let i=0;i<samples.length;i++)view.setInt16(44+2*i,Math.round(32767*clamp(samples[i],-1,1)),true);
    return new Uint8Array(bytes);
  }
  const programs={felt:0,glass:10,reed:71,bow:48,pluck:24,air:73,round:33};
  function midi(s) {
    // SMF type 1 with a conductor track plus melody, chords, bass and GM drums.
    const str=v=>Array.from(new TextEncoder().encode(v));
    const be=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255];
    const vlq=v=>{const a=[v&127];while(v>>=7)a.unshift(128|(v&127));return a;};
    const text=(k,v)=>{const a=str(v);return [255,k,...vlq(a.length),...a];};
    const body=[...str('MThd'),...be(6),0,1,0,5,1,224];
    function track(list) {
      let last=0;
      const bytes=[];
      list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      list.push([duration(s),9,[255,47,0]]);
      for (const [t,,m] of list) {
        bytes.push(...vlq((t-last)*480/Q),...m);
        last=t;
      }
      body.push(...str('MTrk'),...be(bytes.length));
      for(const x of bytes)body.push(x);
    }
    const head=[[0,0,text(3,'Workshop')],[0,0,[255,81,3,...be(Math.round(60000000/s.bpm)).slice(1)]],[0,0,[255,88,4,s.meter,2,24,8]]];
    for(const x of s.marks)head.push([x.t,0,text(6,x.name)]);
    s.chords.forEach((c,i)=>head.push([Music.start(s,i),0,text(1,Music.symbol(c,s.sharp))]));
    track(head);
    const all=events(s);
    [0,1,2,9].forEach((ch,k)=>{
      const list=[[0,0,text(3,['Melody','Harmony','Bass','Drums'][k])]];
      if(k<3)list.push([0,0,[192+ch,programs[[s.tone,s.pad,'round'][k]]]]);
      if(k===0)for(const x of s.lead)if(x.l)list.push([x.t,1,text(5,x.l)]);
      const lastOff={};
      for(const e of all.filter(ev=>ev.k===k)) {
        const off=lastOff[e.n];
        if(off && off[0]>e.t) off[0]=e.t;
        list.push([e.t,3,[144+ch,e.n,e.v]],lastOff[e.n]=[e.t+e.d,2,[128+ch,e.n,0]]);
      }
      track(list);
    });
    return new Uint8Array(body);
  }
  return {play,stop,silence,mix,audition,render,wav,midi,get playing(){return !!current;}};
})();
