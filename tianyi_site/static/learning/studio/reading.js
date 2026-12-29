/* One-to-one question bank, source viewer and active recall. */
window.Reading=(()=>{
  'use strict';
  const {$,all,esc,icon,pad,link,btn,ib,select,lesson,number,unitName,unit,labName,srcName,isListen,ref,
    cards,list,byId,state,save,toggle,shuffle,progress,resume,nextCard,url,example,modal,close,dlg,toast}=Desk;
  let current,order,attempt,quiz,tab='wrong',zoom=100,source=1,sourceMode='text',origin='',speech,face;
  const done=c=>state.passed.includes(c.id);
  const answerMark=c=>done(c)?icon('check',15):state.wrong.includes(c.id)?'×':pad(c.i);
  const pageRef=p=>link('#source/'+p,icon('book',15)+' '+ref(p),'srcLink');
  const title=l=>number(l)+' · '+l.name;
  const countLine=l=>`${progress(l)} / ${l.cards.length}`;
  function track(l){
    return `<div class="thin"><i style="width:${Math.round(100*progress(l)/l.cards.length)}%"></i></div>`;
  }
  function listing(c,detail=''){
    return link(url(c),`<span class="cardNumber ${done(c)?'passed':''}">${answerMark(c)}</span><span><small>${title(lesson(c.n))} · PDF ${c.page}</small>
      <b>${esc(c.title)}</b>${detail?`<span>${esc(detail)}</span>`:''}</span>${icon('right',15)}`,'lineLink');
  }
  function cardIndex(l,c){
    return `<div class="between"><b>${number(l)} · 精读卡</b><small id="readCount">${countLine(l)}</small></div>
    ${track(l)}<div class="cardIndex">
      ${l.cards.map(z=>link(url(z),`<span>${answerMark(z)}</span>${esc(z.title)}`,`${z===c?'selected':''} ${done(z)?'passed':''}`)).join('')}</div>`;
  }
  function step(delta) {
    if(quiz){
      const ix=quiz.idx+delta;
      if(ix<0)return;
      if(ix>=quiz.items.length){finish();return;}
      quiz.idx=ix;read(quiz.items[ix],true);return;
    }
    const target=cards[cards.indexOf(current)+delta];
    if(target)location.hash=url(target);
    else if(delta>0)location.hash='review';
  }
  function read(c,test=false){
    speechStop();Views.stopPreview();
    if(!test)quiz=null;
    current=c||resume();
    c=current;
    const l=lesson(c.n);
    const last=c.i===l.cards.length,prev=lesson(c.n-1),next=lesson(c.n+1);
    order=shuffle([0,1,2]);attempt=null;
    face=test||state.hidden;
    toggle(state.seen,c.id,true);if(!test)state.last=c.id;save();
    const topic=unit(l);
    const bullets=isListen?`<div class="cross">
        ${[['章摘',l.page],['摘句',l.quote],['问答',l.qa],['判断题',l.test]].map(([t,v])=>link('#source/'+v,`${t} · ${v}`,'srcLink')).join('')}
        </div>`:'';
    const nav=test?`<div class="between breadcrumb">
      <div class="row"><b>抽卡复习</b><span>第 ${quiz.idx+1} / ${quiz.items.length} 张</span></div>${btn('read:quit','结束本轮','quiet')}</div>`:
      `<div class="between breadcrumb"><div class="row">
        ${link('#catalog',icon('list')+' 目录','text')}<span class="slash">/</span><span>${unitName(l)}</span>
        ${topic?.part&&l.n<=BOOK.count?`<small>PART ${l.n>=topic.part?'B':'A'}</small>`:''}
      </div><div class="row">
        ${prev?link(url(prev.cards[0]),icon('left')+'上一'+(isListen?'章':'课'),'text'):''}
        ${select('goLesson',Object.fromEntries(list.map(g=>[g.n,title(g)])),l.n,'跳到其他课')}
        ${next?link(url(next.cards[0]),'下一'+(isListen?'章':'课')+icon('right'),'text'):''}
      </div></div>`;
    $('#main').innerHTML=`${nav}
      <div class="readGrid ${test?'testMode':''}">
      <article class="readMain">
        ${test?'':`<div class="readHeading">
        <div class="eyebrow">${number(l)}　/　${esc(l.en)}</div><h1>${l.name}</h1><p>${esc(l.hook)}</p></div>`}
        <section class="card focusCard">
          <div class="between"><div class="row"><span class="tag">${test?'回想':`精读 ${pad(c.i)} / ${pad(l.cards.length)}`}</span>
          ${test?'':pageRef(c.page)}</div>
          <div class="row readTools">
          ${test?'':ib('read:hide',state.hidden?'book':'ear',state.hidden?'切换为先读后答':'切换为先答后读','plain')}
          ${ib('read:voice','voice','朗读或停止','plain')}
          ${ib('read:note','notes','笔记',state.notes[c.id]?'soft':'plain')}
          ${ib('read:star','mark','收藏',state.stars.includes(c.id)?'soft marked':'plain')}
          </div></div>
          <div id="explanation" ${face?'hidden':''}><h2>${esc(c.title)}</h2><p>${esc(c.body)}</p></div>
          <div id="challenge" class="${face?'noHint':''}">
            <h3>${esc(c.question)}</h3>
            ${test?btn('read:reveal',icon('down')+' 先想一想，再显示选项','soft reveal'):''}
            <div class="choices" ${test?'hidden':''}>${order.map((k,i)=>btn('read:answer:'+i,`<span>${String.fromCharCode(65+i)}</span><span>${esc(c.answers[k])}</span><i></i>`,'choice')).join('')}</div>
            <div id="feedback" role="status"></div>
          </div>
          <div id="myNote" ${!state.notes[c.id]||face?'hidden':''}>${esc(state.notes[c.id])}</div>
          <div class="between readFooter">
            ${test?`<small>本轮答对 ${quiz.score} 张</small>`:cards[0]!==c?btn('read:prev',icon('left')+'上一张','plain'):'<small>按 1 / 2 / 3 作答</small>'}
            ${btn('read:next',(test?quiz.idx+1===quiz.items.length?'本轮总结':'下一张':last?(next?(isListen?'下一章':'下一课'):'全书复习'):'下一张')+icon('next'),'primary')}
          </div>
        </section>
        ${test?'':`<section class="readingTask"><div class="eyebrow">${icon('notes')} ${isListen?'聆听任务':'本课练习'}</div>
        <p>${esc(l.task)}</p>
        <div class="row">${link('#studio/'+l.n,icon('wave')+' 进入'+labName,'primary')+Views.linkMap(l)}
        ${btn('read:quiz','本课自测','quiet')}</div></section>
        <section class="sourceNote"><div class="between"><h3>${isListen?'Bookey 页码':'原书页码'}</h3><span>PDF ${l.page} – ${l.end}</span></div>
        ${bullets||`<div class="row">${pageRef(l.page)} ${l.tracks.length?'CD 曲目　'+l.tracks.join(' · '):''}</div>`}
        <p class="hint">${isListen?'这份材料是英文导读。中文卡片综合章摘、问答与判断题，并加入另写的听法练习。':'中文卡片为学习整理。原版谱例与图表可按页码查阅自备书页，试听为原创合成练习。'}</p>
        </section>`}
      </article>
      ${test?'':`<aside class="readSide">${Views.preview(l.n)}
      <section class="card indexPanel" id="cardIndex">${cardIndex(l,c)}</section>
      </aside>`}
      </div>`;
    if($('#goLesson'))$('#goLesson').onchange=e=>location.hash=url(nextCard(lesson(+e.target.value)));
    if(test)window.scrollTo(0,0);
  }
  function answer(i){
    if(attempt!==null||!current||!$('#challenge'))return;
    if($('.choices').hidden){commands(['reveal']);return;}
    const c=current;
    const right=order[i]===0;
    attempt=i;
    all('.choice').forEach((b,j)=>{
      b.disabled=true;
      const correct=order[j]===0,selected=i===j;
      if(selected||correct){
        b.classList.add(correct?'correct':'incorrect');
        $('i',b).innerHTML=icon(correct?'check':'x');
      }
    });
    toggle(state.wrong,c.id,!right);
    toggle(state.passed,c.id,right);
    save();
    if(quiz){quiz.results[quiz.idx]=right;if(right)quiz.score++;}
    const label=right?'答对了':'再想一遍，已加入错题';
    $('#feedback').className=right?'correct':'incorrect';
    $('#feedback').innerHTML=`<b>${label}</b>${face?`<h3>${esc(c.title)}</h3><p>${esc(c.body)}</p>${pageRef(c.page)}`:`<span>　${esc(c.answers[0])}</span>`}`;
    if(!quiz)$('#cardIndex').innerHTML=cardIndex(lesson(c.n),c);
    else $('.readFooter small').textContent='本轮答对 '+quiz.score+' 张';
    if(state.notes[c.id])$('#myNote').hidden=false;
    if(innerWidth<750&&$('#feedback').getBoundingClientRect().bottom>innerHeight-25)$('#feedback').scrollIntoView({block:'center',behavior:'smooth'});
  }
  function note(){
    const c=current;
    modal('精读笔记',`<p>${esc(c.title)} · PDF ${c.page}</p><textarea id="editNote" rows="7" maxlength="8000" aria-label="笔记" placeholder="你会怎么解释？还能举个什么例子？">${esc(state.notes[c.id])}</textarea>
      <div class="between"><small>清空后保存可删除笔记。</small>${btn('read:saveNote','保存笔记','primary')}</div>`);
    $('#editNote').focus();
  }
  const sets={
    wrong:['错题',()=>state.wrong],stars:['收藏',()=>state.stars],
    notes:['笔记',()=>Object.keys(state.notes).filter(k=>state.notes[k])],
    new:['未掌握',()=>cards.filter(c=>!done(c)).map(c=>c.id)],
    passed:['已掌握',()=>state.passed],work:['练习记录',()=>list.filter(l=>!!state.work[l.n]||state.done.includes(l.n)||state.edits[l.n+'A']||state.edits[l.n+'B']||state.drafts.some(d=>d.n===l.n)||['A','B'].some(s=>state.cues['demo'+l.n+s]?.length))]
  };
  function review(k){
    quiz=null;
    tab=Object.hasOwn(sets,k)?k:'wrong';
    const rows=sets[tab][1]();
    $('#main').innerHTML=`<section class="pageTitle"><div class="eyebrow">STUDY LOG　/　${BOOK.title}</div>
      <div class="between"><h1>回顾与自测</h1>
      <div class="row">${btn('read:random',icon('shuffle')+' 随机十张','primary')+btn('backup',icon('export')+' 备份进度','quiet')}</div></div>
      <p>已读 ${state.seen.length} 张 · 已掌握 ${state.passed.length} / ${cards.length} 张 · 已练习 ${state.done.length} / ${list.length} 个单元。最近一次答对计入掌握，答错后回到错题本。</p></section>
      <nav class="filterTabs">${Object.entries(sets).map(([key,[name,get]])=>link('#review/'+key,name+' '+get().length,tab===key?'active':'')).join('')}</nav>
      <div class="card log">
        <div class="between"><h3>${sets[tab][0]}　${rows.length}</h3>${rows.length&&tab!=='work'?btn('read:selection',icon('shuffle')+' 从这里抽十张','soft'):''}</div>
        ${tab==='work'?rows.map(l=>link('#studio/'+l.n,`<span class="cardNumber">${state.done.includes(l.n)?icon('check'):icon('wave')}</span><span><b>${title(l)}</b>
        <span>${esc(state.work[l.n]||'查看课内版本和练习记录')}</span></span>${icon('right')}`,'lineLink')).join(''):
          rows.map(id=>listing(byId.get(id),tab==='notes'?state.notes[id]:'')).join('')}
        ${rows.length?'':`<div class="empty">${tab==='wrong'?'这里还没有错题。答对后，错题也会从这里移出。':'这里还没有记录。'}<br>${link(url(resume()),'继续精读 '+icon('next'),'quiet')}</div>`}
      </div>`;
  }
  function quizStart(pool,limit=10){
    if(!pool.length)return toast('这里没有可抽取的题目');
    quiz={items:shuffle(pool).slice(0,limit),idx:0,score:0,results:[]};
    read(quiz.items[0],true);
  }
  function finish(){
    const results=quiz.items.filter((c,i)=>quiz.results[i]!==true);
    const n=quiz.items.length,answered=quiz.results.filter(v=>v!=null).length;
    $('#main').innerHTML=`<section class="pageTitle"><div class="eyebrow">RECALL　/　本轮总结</div>
      <h1>答对 ${quiz.score} / ${n} 张</h1><p>答错 ${answered-quiz.score} 张，跳过 ${n-answered} 张。跳过的卡不改变原来的掌握状态。</p>
      <div class="row">${results.length?btn('read:retry','重练其余 '+results.length+' 张','primary'):btn('read:random','再抽十张','primary')}
      ${btn('read:quit','回到复习记录','quiet')+link(url(resume()),'继续精读','quiet')}</div></section>
      ${results.length?`<section class="card">${results.map(c=>listing(c)).join('')}</section>`:''}`;
    quiz.retry=results;window.scrollTo(0,0);
  }
  function speechStop(){
    if(speech&&window.speechSynthesis)speechSynthesis.cancel();
    speech=null;$('.speaking')?.classList.remove('speaking');
  }
  function speak(text,lang='zh-CN'){
    if(!window.speechSynthesis)return toast('当前浏览器不支持朗读');
    if(speech){speechStop();return;}
    Views.stopPreview();
    const voices=speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(lang.slice(0,2)));
    if(!voices[0])return toast('本机没有可用的对应语言离线语音，可在系统设置中添加。');
    const lines=text.match(/[^。！？\n.]{1,180}[。！？\n.]?/g)||[];
    if(!lines.length)return toast('此页没有可读文字。');
    speech={};
    $('[data-do="read:voice"]')?.classList.add('speaking');
    const job=speech;
    const next=()=>{
      if(speech!==job)return;
      const line=lines.shift();
      if(!line){speechStop();return;}
      const u=new SpeechSynthesisUtterance(line);
      u.voice=voices[0];u.lang=lang;u.rate=.94;
      u.onend=next;u.onerror=()=>{if(job===speech){speechStop();toast('本机朗读暂时不可用。');}};
      speechSynthesis.speak(u);
    };
    next();
  }


  function sourcePage(p){
    source=clampInt(p||state.page,1,BOOK.total);
    state.page=source;save();
    const matches=cards.filter(c=>c.page===source);
    const l=matches.length?lesson(matches[0].n):list.find(l=>l.page<=source&&l.end>=source);
    const back=origin||url(resume());
    $('#main').innerHTML=`<div class="sourceHead between"><div class="row">
      ${link(back,icon('back')+' 返回','quiet')}
      <strong>${isListen?'Bookey 导读索引':'逐页学习索引'}</strong></div>
      <div class="row">
      ${ib('read:sourcePrev','left','上一页','plain')}
      <form id="jumpPage"><label>PDF <input type="number" min="1" max="${BOOK.total}" id="page" aria-label="PDF 页码" value="${source}"> / ${BOOK.total}</label>
      <button type="submit" class="small">跳页</button></form>
      ${ib('read:sourceNext','right','下一页','plain')}</div>
      <div class="row">
      ${ib('read:voice','voice','朗读提要','plain')}</div>
    </div>
    <div class="sourceGrid">
      <div class="card" id="scanWindow" tabindex="0" style="padding:clamp(18px,3vw,36px)">
        <div class="eyebrow">${ref(source)}　/　阅读提要</div>
        <h2>${l?title(l):'按页查阅'}</h2>
        <p style="white-space:pre-line;line-height:1.95">${esc(SOURCES[source-1]||'本页没有单独标注的精读卡。可翻到相邻页，或从目录进入对应课程。')}</p>
        ${l?`<h3>带着问题读</h3><p>${esc(l.hook)}</p><h3>动手试试</h3><p>${esc(l.task)}</p>`:''}
      </div>
      <aside class="card sourceAside">
        <div class="eyebrow">${ref(source)}</div><h3>${l?title(l):srcName+'对照'}</h3>
        <p class="hint">公开版提供中文提要、练习与 PDF 位置。原文、图表与附录请对照自备版本。左右键可翻页。</p>
        <div class="row">${l?link(url(l.cards[0]),'精读本课','soft')+link('#studio/'+l.n,labName,'quiet'):''}
        </div>
        <h3>关联精读卡</h3>
        ${matches.map(c=>listing(c)).join('')||'<p class="hint">这页没有单独标注的卡片。</p>'}
        <details><summary>目录起始页</summary><div class="sourceJumps">
        ${list.map(v=>link('#source/'+v.page,number(v)+'　'+v.name+' · '+v.page,'text')).join('')}</div></details>
      </aside>
    </div>`;
    $('#jumpPage').onsubmit=e=>{e.preventDefault();goPage(0,+$('#page').value);};
    $('[data-do="read:sourcePrev"]').disabled=source===1;
    $('[data-do="read:sourceNext"]').disabled=source===BOOK.total;
  }
  function clampInt(v,a,b){return Music.clamp(Math.round(Number(v)||a),a,b);}
  function goPage(d,absolute){location.hash='source/'+clampInt(absolute??source+d,1,BOOK.total);}
  function commands([cmd,k]){
    const c=current;
    switch(cmd){
      case 'reveal':$('.choices').hidden=false;$('.reveal')?.remove();break;
      case 'answer':answer(+k);break;
      case 'prev':step(-1);break;
      case 'next':step(1);break;
      case 'note':note();break;
      case 'saveNote':{
        const text=$('#editNote').value.trim();
        if(text)state.notes[c.id]=text;else delete state.notes[c.id];
        save();close();$('#myNote').hidden=!text;$('#myNote').textContent=text;
        $('[data-do="read:note"]').className='square '+(text?'soft':'plain');break;
      }
      case 'star':{
        const starred=toggle(state.stars,c.id);save();
        $('[data-do="read:star"]').className='square '+(starred?'soft marked':'plain');toast(starred?'已收藏':'已取消收藏');break;
      }
      case 'hide':state.hidden=!state.hidden;save();read(c);toast(state.hidden?'先答题，再展开解释':'先阅读，再答题');break;
      case 'voice':{
        const en=!!$('#scanWindow');
        speak(en?SOURCES[source-1]:(face?'':c.title+'。'+c.body+'。')+c.question+($('.choices').hidden?'':'。'+order.map((n,i)=>String.fromCharCode(65+i)+'。'+c.answers[n]).join('。')),'zh-CN');
        break;
      }
      case 'quiz':quizStart(lesson(c.n).cards,Infinity);break;
      case 'quit':if(location.hash==='#review')review();else location.hash='review';break;
      case 'random':quizStart(cards);break;
      case 'selection':quizStart(sets[tab][1]().map(id=>byId.get(id)));break;
      case 'retry':quizStart(quiz.retry,Infinity);break;
      case 'sourcePrev':goPage(-1);break;
      case 'sourceNext':goPage(1);break;
    }
  }
  function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey||dlg.open)return;
    const direction=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(direction&&$('#scanWindow')){e.preventDefault();goPage(direction);}
    if(!$('#challenge'))return;
    if(quiz&&$('.choices').hidden&&['Enter',' '].includes(e.key)&&!e.target.closest('button,a')){e.preventDefault();commands(['reveal']);return;}
    if(direction){e.preventDefault();if(!quiz||direction>0)step(direction);}
    else if(/^[123]$/.test(e.key))answer(+e.key-1);
  }
  function leave(path){
    speechStop();quiz=null;
    if(path&&!path.startsWith('#source')&&!path.includes('/B/'))origin=path;
  }
  return {read,review,sourcePage,commands,leave,key,speechStop,get current(){return current;}};
})();
