/* No build step, no requests. All three courses work from a local file URL. */
(()=>{
  'use strict';
  const {$,all,esc,icon,pad,link,btn,ib,select,lesson,number,unitName,unit,labName,srcName,isListen,ref,cards,list,byId,
    state,normalize,appearance,save,progress,resume,nextCard,url,example,modal,close,dlg,toast,download,choose,readJSON}=Desk;
  let path='',section='',viewN=resume().n;
  const id=BOOK.id;
  const noun=isListen?'章':'课';
  const mapTitle=isListen?'曲式听图':'调式地图';
  const author=isListen?'Bookey 英文导读　/　原著 Aaron Copland':'Jimmy Kachulis　/　Berklee Press';
  const info=()=>isListen?'本册依据你提供的 198 页 Bookey 英文导读编写。它包含章节摘要、摘句、问答和测试，并非科普兰原著全文。短例与中文练习由本课程另写。':'据你提供的英文扫描本整理。曲号指向随书 CD 目录，当前材料没有附带音轨。网页使用为本课另写的合成短例，可在创作台打开自备录音。';
  const lead=BOOK.key==='h'?36:BOOK.key==='m'?5:10;
  const getNav=()=>[
    ['home','首页','grid'],['catalog','目录','list'],['studio/'+viewN,labName,'wave'],
    ['map',mapTitle,isListen?'ear':'keys'],['review','复习','mark']
  ];
  function header(){
    const activeSection=section==='lesson'?'catalog':section;
    $('#header').innerHTML=`<div class="topbar">
      <div class="row nowrap">
      ${link('../../index.html',icon('books',21)+'<span>书架</span>','brand','回到我的书架')}
      <span class="divider"></span>
      ${link('#home',BOOK.title,'wordmark')}</div>
      <nav>${getNav().map(([r,label,key])=>link('#'+r,icon(key,16)+label,r.split('/')[0]===activeSection?'active':'')).join('')}</nav>
      <div class="row nowrap utilities">
        ${ib('search','search','搜索课程、页码与笔记（⌘ K）','plain')}
        ${link('#source/'+state.page,icon('book',18),'square plain',srcName+'对照')}
        ${ib('settings','tune','阅读设置与备份','plain')}
      </div>
    </div>`;
  }
  function groups(){
    return BOOK.units.map((u,i)=>({
      ...u,items:list.filter(l=>l.n>=u.start&&l.n<(BOOK.units[i+1]?.start??BOOK.count+1))
    }));
  }
  const chLabel=l=>l.n===0?'导读':l.n>BOOK.count?'附录':pad(l.n);
  function lessonRow(l,full=false){
    const p=progress(l);
    return `<div class="lessonRow ${p===l.cards.length?'completed':''}">
      <a href="${url(nextCard(l))}" class="lessonLink">
      <span class="chLabel">${p===l.cards.length?icon('check'):chLabel(l)}</span>
      <span><b>${esc(l.name)}</b><small lang="en">${esc(l.en)}</small></span>
      <span class="rowCount">${p?p+' / ':''}${l.cards.length} 张</span></a>
      ${link('#studio/'+l.n,icon('wave')+'<span>'+(state.done.includes(l.n)?'已练':'试听')+'</span>','listenLink',l.name+' · '+labName)}
      ${full?`<details class="cardLinks"><summary>逐卡查看</summary><div>${l.cards.map(c=>link(url(c),`<small>${state.passed.includes(c.id)?'✓':pad(c.i)}</small> ${esc(c.title)}<span>PDF ${c.page}</span>`)).join('')}</div></details>`:''}
      </div>`;
  }
  function catalog(full=false){
    const c=resume(),u=unit(lesson(c.n));
    const at=BOOK.units.indexOf(u);
    return `<div class="catalogList">
      ${isListen?'':lessonRow(lesson(0),full)}
      ${groups().map((g,i)=>{
        const rows=g.items;
        const count=rows.reduce((v,l)=>v+l.cards.length,0);
        return `<details class="unit" id="unit${i}" ${i===Math.max(0,at)||full?'open':''}>
          <summary>
            <span class="unitIndex">${pad(i+1)}</span>
            <span><strong>${g.name}</strong><small lang="en">${g.en}</small></span>
            <span class="unitCount">${rows.length} ${noun}　<span>${count} 张卡</span></span>${icon('down')}
          </summary>
          <div class="unitRows">${rows.map(l=>`${l.n===g.start&&g.part?'<div class="part">PART A</div>':''}${l.n===g.part?'<div class="part">PART B</div>':''}${lessonRow(l,full)}`).join('')}</div>
        </details>`;
      }).join('')}
      ${isListen?'':lessonRow(list.at(-1),full)}
    </div>`;
  }
  function overview(){
    const c=resume();
    const pct=state.passed.length/cards.length;
    return `<aside class="overview">
      <div class="card progressPanel">
        <div class="between"><h3>学习记录</h3>${link('#review','复习 '+icon('right',14),'text')}</div>
        <div class="ratio"><span>${state.passed.length}</span> / ${cards.length} 张</div>
        <div class="thin"><i style="width:${100*pct}%"></i></div>
        <div class="between counters">
          <div><b>${state.done.length}</b><span>已练习</span></div>
          <div><b>${state.wrong.length}</b><span>错题</span></div><div><b>${state.stars.length}</b><span>收藏</span></div>
        </div>
        ${state.last?link(url(c),`<span>上次读到</span><strong>${lesson(c.n).name} · ${c.i}</strong>`,'lastRead'):''}
      </div>
      <div class="card access">
        ${link('#map',`${icon(isListen?'ear':'keys',20)}<span><b>${mapTitle}</b><small>${isListen?'从织体听到奏鸣曲式':'十二个主音，十种音阶与和声材料'}</small></span>${icon('right')}`)}
        ${link('#source/'+state.page,`${icon('book',20)}<span><b>${srcName}对照</b><small>PDF ${BOOK.total} 页 · 提要检索</small></span>${icon('right')}`)}
        ${link('#audit',`${icon('list',20)}<span><b>逐${noun}核对</b><small>精读卡、页码和练习索引</small></span>${icon('right')}`)}
      </div>
      <div class="sourceAbout"><h3>关于这一版</h3><p>${info()}</p>${btn('settings',icon('tune',15)+'阅读设置与备份','text')}</div>
    </aside>`;
  }
  function home(){
    const c=resume();
    $('#main').innerHTML=`<div class="hero">
      <div class="heroLeft">
        <div class="eyebrow heroLabel"><i></i> ${BOOK.tag}</div>
        <h1>${BOOK.title}</h1>
        <div class="author"><em lang="en">${BOOK.en}</em><span>${author}</span></div>
        <p>${BOOK.blurb}</p>
        <div class="heroActions row">
          ${link(url(c),`${state.last?'继续精读':'开始第一'+noun} ${icon('next')}`,'primary')}
          ${link('#studio/'+c.n,icon('wave')+' 打开'+labName,'quiet')}
        </div>
      </div>
      ${Views.preview(lead,true)}
    </div>
    <div class="homeStats">
      ${[[BOOK.count,isListen?'章导读':'节正课'],[cards.length,'张精读卡'],[list.length,'组对照试听'],[BOOK.total,'页定位索引']].map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('')}
    </div>
    <div class="homeGrid">
      <section><div class="between sectionHead"><h2>课程目录</h2>${link('#catalog','展开全部 '+icon('next',15),'text')}</div>
      ${catalog()}</section>
      ${overview()}
    </div>
    ${library()}`;
  }
  function library(){
    const ids=[['songwriting-harmony','和声工作坊','同一句话，换一组和弦'],['songwriting-melody','旋律工作坊','把歌词写进音符'],['listening','如何听懂音乐','Bookey 导读 · 在时间里找结构']];
    return `<section class="otherCourses"><h2>继续学音乐</h2><div>
      ${ids.filter(([key])=>key!==id).map(([key,n,t])=>link('../'+key+'/index.html',`<img src="../../shelf/${key}.svg" class="${key}" alt=""><span><b>${n}</b><small>${t}</small></span>${icon('external')}`)).join('')}
      ${link('../music-theory/乐理漫游.html',`<img class="theory" src="../../shelf/music.svg" alt=""><span><b>乐理漫游</b><small>回顾基础与记谱</small></span>${icon('external')}`)}
      </div></section>`;
  }
  function table(){
    $('#main').innerHTML=`<div class="pageTitle"><div class="eyebrow">${BOOK.title}　/　CONTENT</div>
      <div class="between"><h1>课程目录</h1><div class="row">
      ${btn('collapse','全部折叠','quiet')+btn('search',icon('search')+'搜索','soft')}</div></div>
      <p>共 ${cards.length} 张精读卡，可展开每${noun}查看题目对应的页码。已掌握的卡会保留勾选。</p></div>
      <div class="homeGrid">${catalog(true)}${overview()}</div>`;
  }
  function audit(){
    $('#main').innerHTML=`<div class="pageTitle"><div class="eyebrow">${BOOK.title}　/　SOURCE MAP</div>
      <h1>逐${noun}核对</h1><p>${info()}</p>
      <p>${isListen?'按章摘、摘句、问答、判断题四类入口互查。部分摘要在推广页前截断，相关卡片会指向后面的问答页。':'导读、附录与正课分开计数。单元导言可能在所在课起始页之前。曲号按书中目录编排，原文标注差异在对应卡片中说明。'}</p></div>
      <div class="card auditTable">
        ${list.map(l=>`<div class="auditLine"><div><small>${number(l)} · ${l.cards.length} 张</small><b>${link(url(l.cards[0]),l.name)}</b></div>
        <div><div class="row">${link('#source/'+l.page,`页码 ${l.page} – ${l.end}`,'srcLink')}
        ${isListen?[['摘句',l.quote],['问答',l.qa],['判断题',l.test]].map(([t,p])=>link('#source/'+p,t+' '+p,'srcLink')).join(''):l.tracks.length?'<small>CD '+l.tracks.join(' · ')+'</small>':''}
        </div><div class="row cited"><small>引页</small>${[...new Set(l.cards.map(c=>c.page))].sort((a,b)=>a-b).map(p=>link('#source/'+p,p,'text')).join('')}</div></div>
        ${link('#studio/'+l.n,icon('wave')+' A / B','quiet')}</div>`).join('')}
      </div>`;
  }


  const fold=v=>String(v||'').normalize('NFKC').toLowerCase().replaceAll('♯','#').replaceAll('♭','b').replace(/[\s·・’‘“”，。？！、:：—–-]/g,'');
  function excerpt(s,q){
    const str=String(s).replace(/\s+/g,' ');
    const idx=Math.max(0,str.toLowerCase().indexOf(q.toLowerCase())-28);
    return (idx?'…':'')+str.slice(idx,idx+118)+(str.length>idx+118?'…':'');
  }
  function search(){
    modal('搜索本书',`<div class="searchbox">${icon('search',20)}<input type="search" placeholder="中英文关键词、和弦、页码或笔记" id="query" aria-label="搜索本书"></div>
      <div id="matches"></div>`,'finder');
    const el=$('#query');
    let timer;
    function results(){
      const q=el.value.trim(),f=fold(q),hits=$('#matches');if(!hits)return;
      if(!f){
        const keywords=BOOK.key==='h'?['属七','终止','低音','Dorian','副歌']:BOOK.key==='m'?['动机','标题','五声','反向','blues']:['织体','赋格','奏鸣曲','音色','opera'];
        hits.innerHTML=`<p>从一个主题开始</p><div class="row">${keywords.map(s=>btn('suggest:'+s,s,'soft')).join('')}</div>
        <p class="hint">可直接输入 PDF 页码。检索范围包含精读卡、练习、私人笔记和逐页提要。</p>`;return;
      }
      const includes=s=>fold(s).includes(f);
      const lessons=list.filter(l=>includes([l.name,l.en,l.hook,l.task,example(l.n).ask,example(l.n).why].join(' ')));
      const matches=cards.filter(c=>includes([c.title,c.body,c.question,...c.answers].join(' ')));
      const pages=SOURCES.flatMap((s,i)=>includes(s)?[i+1]:[]);
      const notes=cards.filter(c=>includes(state.notes[c.id]));
      const work=list.filter(l=>includes(state.work[l.n]));
      const row=(h,t,b='')=>link(h,`<span><b>${esc(t)}</b>${b?`<small>${esc(excerpt(b,q))}</small>`:''}</span>${icon('right',15)}`,'result');
      const group=(t,rows)=>!rows.length?'':`<details open><summary>${t}　${rows.length}</summary>${rows.join('')}</details>`;
      const direct=Number.isInteger(+q)&&+q>=1&&+q<=BOOK.total?row('#source/'+Number(q),'跳到 PDF 第 '+q+' 页'):'';
      hits.innerHTML=direct+
        group('笔记和练习',[...notes.map(c=>row(url(c),c.title,state.notes[c.id])),...work.map(l=>row('#studio/'+l.n,l.name,state.work[l.n]))])+
        group('课程',lessons.map(l=>row(url(l.cards[0]),number(l)+'　'+l.name,l.en)))+
        group('精读卡',matches.map(c=>row(url(c),number(lesson(c.n))+' · '+c.title,c.body)))+
        group('逐页提要',pages.map(p=>row('#source/'+p,'PDF　'+p,SOURCES[p-1])))||'<p class="empty">未找到匹配内容，可以试试更短的词。</p>';
    }
    el.oninput=()=>{clearTimeout(timer);timer=setTimeout(results,110);};
    results();el.focus();
  }
  function settings(){
    modal('阅读设置与备份',`<div class="preferences">
      <div class="between"><span>外观</span>${select('theme',{light:'浅色纸张',dark:'深色夜读',system:'跟随系统'},state.theme,'外观')}</div>
      <div class="between"><span>精读字号</span>${select('textScale',{'90':'90%','100':'100%','110':'110%','120':'120%','130':'130%'},state.scale,'精读字号')}</div>
      <label class="between"><span>先答题，再显示讲解</span><input id="hideFirst" type="checkbox" ${state.hidden?'checked':''}></label></div>
      <h3>学习备份</h3><p>本册的答题进度、笔记、A / B 改动、草稿和标记保存在当前浏览器。移动文件或更换设备前，请先导出。备份不含自选录音。</p>
      <div class="row">${btn('backup',icon('export')+' 导出进度','primary')+btn('restore',icon('import')+' 导入进度')}</div>
      <h3>键盘操作</h3><p>⌘ / Ctrl + K 搜索 · 左右键翻卡、翻页 · 数字 1 至 3 答题 · 空格控制播放 · 编辑台 ⌘ / Ctrl + Z 撤销。</p>
      <h3>版本说明</h3><p>${info()}</p><div class="row">${link('#audit','查看核对表 '+icon('external'),'text')+link('../../index.html','返回书架','text')}</div>`);
    const update=()=>{
      state.theme=$('#theme').value;state.scale=+$('#textScale').value;state.hidden=$('#hideFirst').checked;
      appearance();save();
    };
    $('#theme').onchange=$('#textScale').onchange=update;
    $('#hideFirst').onchange=()=>{update();if(section==='lesson')Reading.read(Reading.current);};
  }
  function backup(){
    download(BOOK.title+'-进度-'+new Date().toISOString().slice(0,10)+'.json',{format:'studio-progress-v1',id,data:state});
  }
  function restore(){
    choose('.json,application/json',async f=>{
      const obj=await readJSON(f);
      if(obj.format!=='studio-progress-v1'||obj.id!==id||!Array.isArray(obj.data?.passed))throw Error('请选择本册导出的进度 JSON。单份乐谱在创作台导入。');
      const data=normalize(obj.data);
      modal('确认恢复备份',`<p>备份内有 ${data.passed.length} 张已掌握卡片、${Object.keys(data.notes).length} 条笔记和 ${data.drafts.length} 份草稿。恢复会覆盖本册当前记录。</p>
        <div class="row">${btn('backup','先备份当前记录')}<button class="primary" id="restoreNow" type="button">恢复此备份</button></div>`);
      $('#restoreNow').onclick=()=>{
        Object.assign(state,data);const ok=save();close();appearance();render();if(ok)toast('已恢复本册记录');
      };
    });
  }
  function command(cmd,el){
    const [key,...args]=cmd.split(':');
    switch(key){
      case 'settings':settings();break;
      case 'close':close();break;
      case 'search':search();break;
      case 'backup':backup();break;
      case 'restore':restore();break;
      case 'suggest':$('#query').value=args[0];$('#query').dispatchEvent(new Event('input'));break;
      case 'mini':Reading.speechStop();Views.miniPlay(args[0]);break;
      case 'lab':Lab.commands(args,el);break;
      case 'read':Reading.commands(args);break;
      case 'map':Reference.commands(args);break;
      case 'collapse':{
        const open=el.textContent==='全部展开';
        all('.unit').forEach(g=>g.open=open);el.textContent=open?'全部折叠':'全部展开';break;
      }
    }
  }
  function render(){
    if(dlg.open)close();
    const hash=location.hash||'#home';
    if(hash==='#main'){$('#main').focus();return;}
    const [name,a,b,t]=hash.slice(1).split('/');
    Reading.leave(path);Reference.exit();Lab.exit();Views.stopPreview();
    path=hash;section=name;
    if((section==='studio'||section==='lesson')&&a!=null&&lesson(a))viewN=+a;
    header();
    document.body.dataset.route=section;
    document.title=BOOK.title+' · '+(name==='studio'?labName:name==='source'?srcName:name==='lesson'&&lesson(a)?lesson(a).name:BOOK.tag);
    window.scrollTo(0,0);
    switch(section){
      case 'lesson':Reading.read(byId.get(a+'-'+(b||1)));break;
      case 'catalog':table();break;
      case 'audit':audit();break;
      case 'map':Reference.open(a,b);break;
      case 'review':Reading.review(a);break;
      case 'source':Reading.sourcePage(a);break;
      case 'studio':Lab.init(viewN,b==='B'?'B':'A',t);break;
      default:home();
    }
  }
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-do]'),pitch=e.target.closest('[data-pitch]'),anchor=e.target.closest('a');
    if(anchor&&dlg.open)close();
    if(anchor&&anchor.getAttribute('href')==='#main'){e.preventDefault();$('#main').focus();return;}
    if(anchor&&anchor.getAttribute('href')===location.hash){e.preventDefault();render();return;}
    try{
      if(action)command(action.dataset.do,action);
      if(pitch)(section==='studio'?Lab:Reference).pitch(+pitch.dataset.pitch);
    }catch(error){toast(error.message||'操作没有完成',5000);}
  });
  document.addEventListener('keydown',e=>{
    if(e.isComposing||dlg.open)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();return;}
    if(e.target.closest('input,select,textarea,audio,[contenteditable]'))return;
    if(e.key==='Escape'){if(Lab.current?.playing)Lab.commands(['play']);Views.stopPreview();Reading.speechStop();return;}
    if(section==='studio')Lab.key(e);
    else if(e.code==='Space'&&!e.target.closest('button,a,summary')&&$('.preview')){e.preventDefault();Reading.speechStop();Views.miniPlay();}
    else Reading.key(e);
  });
  window.addEventListener('hashchange',render);
  window.addEventListener('pagehide',()=>{Reading.speechStop();AudioLab.silence();});
  if(window.speechSynthesis)speechSynthesis.getVoices();
  render();
})();
