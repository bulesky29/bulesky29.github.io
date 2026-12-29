// The original course stays intact for the chapter exercises and old exports.
// Assign permanent IDs before sorting. New cards are appended to their data file.
(() => {
 'use strict';
 const {COURSE,SOURCES,SUPPLEMENT,FIGURES=[]}=window;
 const scan=['evolution','boasting'].includes(document.documentElement.dataset.book);
 const sources=SOURCES.slice(),noteOrder=[];
 const compare=new Intl.Collator('zh-CN',{numeric:true}).compare;
 const chapters=COURSE.chapters.map((ch,i)=>{
  const n=i+1, add=SUPPLEMENT.chapters[i];
  if(add.notes?.length){
   // Keep existing paragraph anchors while grouping subtopics under each heading.
   sources[i]=sources[i].concat(add.notes);
   const section=k=>sources[i][k].split(' ')[0];
   noteOrder[i]=sources[i].map((_,k)=>k).sort((a,b)=>compare(section(a),section(b)));
  }
  const identify=prefix=>(card,j)=>({...card,id:n+'-'+prefix+(j+1),kind:prefix,ci:i});
  const cards=[
   ...ch.cards.map(identify('')),
   ...add.cards.map(identify('s')),
   ...FIGURES.filter(x=>x.chapter===n).map(identify('f'))
  ];
  // Keep prefaces and appendices separate from the text of a chapter.
  if(noteOrder[i])cards.sort((a,b)=>noteOrder[i].indexOf(a.at)-noteOrder[i].indexOf(b.at));
  else cards.sort((a,b)=>(scan?0:(a.unit||n)-(b.unit||n))||a.at-b.at);
  return {...ch,cards,audit:add.audit};
 });
 window.EDITION={chapters,sources,noteOrder};
})();
