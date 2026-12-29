/* Deterministic rehearsal rules. Positions are stage directions, never predictions. */
window.Theatre=(()=>{
  const scenes=window.PLAYS, scene=id=>scenes.find(s=>s.id===id)
  const words={定:'划清边界',核:'核对事实',补:'修正前言',邀:'邀请合作',刺:'反击',问:'追问条件',退:'退出话题',辩:'防御',让:'让出位置',认:'承认事实',听:'先听下去',允:'先答应',推:'转交压力',笑:'用幽默接',导:'引导焦点',躲:'避开焦点',捧:'肯定搭档',拒:'直接拒绝',转:'换个方向'}
  const lanes=[
    ['谁在带节奏','对方主导','你在主导',['对方掌握轮次','对方领着说','偏向对方','轮流接话','你开始引导','你领着说','你掌握轮次']],
    ['现场气氛','舒展','紧张',['松弛','缓和','较平和','有点悬','绷得紧','火药味浓','剑拔弩张']],
    ['旁观印象','存疑','清晰',['难以认同','多有疑问','仍有疑虑','还在观察','方向变清楚','有把握转述','留下好印象']],
    ['长期合作','费力','顺畅',['需要修复','信任受损','仍有隔阂','有待确认','愿意再谈','容易协作','愿意再合作']]
  ]
  const tones=[['平声说完','按平常节奏接话'],['停半拍','让上一句落地'],['抢着说','对方话音未落就开口'],['带着笑','用笑意改变分量']]
  const zero=[0,0,0,0], clip=n=>Math.max(0,Math.min(6,n))
  function delivery(t,m,s,pre){
    const j=m.style, attack='刺辩推'.includes(j), warm='听邀捧'.includes(j), limits='定拒'.includes(j)
    if(t===1){
      if(attack)return [[1,1,0,0],'对方盯住你，等那半拍后的重音。','停顿也会放大反问的锋芒，像是等所有人听清。',712]
      if(j==='躲'||j==='退'||j==='让')return [[-1,0,0,0],'对方侧了侧身，像要接走话头。','停顿后又把决定交还，留给对方安排的空间更大。',277]
      if(warm||j==='认')return [[0,-1,0,0],'对方把原本要接上来的半句话咽了回去。','等待给刚才那句话留了位置，让听的人看见你在消化它。',1268]
      return [[1,0,0,0],'对方没有抢在你前面，留出了一小段空白。','把停顿放在开口前，像在决定何时开始这一轮。',278]
    }
    if(t===2){
      if(s.id==='client'&&['定','核','邀'].includes(j))return [[1,0,0,0],'对方看了一眼倒计时，迅速转向你。','在倒计时里立刻报动作，可能被听成接管协调。',657]
      if(warm)return [[1,1,-1,0],'对方话还没说完，停下来重新看你。','嘴上给空间，时机上却挤掉了半句话。两层信号会互相抵消。',46]
      return [[1,1,pre[1]>3?-1:0,attack?-1:0],'两句话撞在一起，对方把音量也抬了一点。','抢到半拍可以拿回发言权，也可能让双方从解决问题转向争顺序。',185]
    }
    if(t===3){
      if(attack||['fault','client','joke'].includes(s.id)&&!warm)return [[0,1,-1,-1],'对方的表情收住了，没接你的笑。','谈到损失、私事或责备，笑意可能被理解成轻慢。先看对方有没有一起笑。',220]
      if(limits||'退让'.includes(j))return [[-1,-1,0,0],'对方松了松肩，仍在等你确认。','气氛松一些，边界的分量也可能被听轻。如果很重要，补一句明确条件。',218]
      if(s.id==='pitch'||s.id==='party'||j==='笑')return [[0,-1,1,0],'对方也笑了一下，身体朝你转过来。','在可以一起玩的场合，笑意会给共同发明多一点余地。',1166]
      return [[0,-1,0,0],'对方呼了口气，接着你往下说。','这次把笑意理解成友好的邀请。现实中也要看对方如何接收。',218]
    }
    return [zero,'','这一遍保持平常语调，先观察措辞本身带来的变化。',335]
  }
  function keys(s,steps){
    if(!steps.length)return ['1','2','3','4']
    if(steps.length>2)return []
    const prefix=steps.length===1?steps[0].k:s.moves[steps[1].k].route
    return ['1','2','3'].map(i=>prefix+i)
  }
  function valid(run,complete=false){
    let s=run && scene(run.id)
    if(!s||!Number.isInteger(run.aim)||run.aim<0||run.aim>2||!Array.isArray(run.steps)||(complete?run.steps.length!==3:run.steps.length>3))return false
    return run.steps.every((it,i)=>it&&keys(s,run.steps.slice(0,i)).includes(it.k)&&Number.isInteger(it.t)&&it.t>=0&&it.t<=3&&(!it.own||typeof it.own==='string'&&it.own.length<=400))
  }
  function calc(run){
    const s=scene(run.id), record=[];let val=s.base.slice()
    run.steps.forEach((step,ix)=>{
      const m=s.moves[step.k], prev=val
      const [adjust,cue,reason,ref]=delivery(step.t,m,s,prev)
      val=prev.map((n,j)=>clip(n+m.delta[j]+adjust[j]))
      const delta=val.map((n,j)=>n-prev[j]), crowd=s.crowd[val[2]<3?0:val[2]===3?1:2]
      record.push({m,cue,prev,val,adjust,ref,delta,reason,crowd,step,ix,prompt:ix?s.moves[run.steps[ix-1].k].npc:s.line})
    })
    const final=record.length===3?record[2].m:null
    return {s,record,last:record.at(-1),val,final,aims:final?s.aims.map((a,i)=>final.goals.includes(String(i+1))):[]}
  }
  function ordered(s,steps){
    const opts=keys(s,steps)
    if(s.id==='meeting'&&!steps.length)return opts
    let seed=31*scenes.indexOf(s)+steps.reduce((k,t)=>k*17+Number(t.k),5)
    for(let i=opts.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;let j=(seed>>>8)%(i+1);[opts[i],opts[j]]=[opts[j],opts[i]]}
    return opts
  }
  return {scenes,scene,lanes,words,tones,calc,keys,ordered,valid}
})()
