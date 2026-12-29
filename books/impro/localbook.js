'use strict'
// Optional offline companion for the public edition. No file contents leave this page.
;(()=>{
 const edition='c1000825e9a8d29d1e2a25b2dc71312712d5801128d0f3dfd48eefc248afa723'
 const decoder=new TextDecoder('utf-8')
 async function read(file){
  if(!globalThis.crypto?.subtle||typeof DecompressionStream==='undefined')throw Error('请在新版浏览器中通过 HTTPS 或本机文件打开。')
  if(file.size>1000000)throw Error('版本不匹配，请按精读卡上的页码查阅。')
  const buf=await file.arrayBuffer()
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),v=>v.toString(16).padStart(2,'0')).join('')
  if(digest!==edition)throw Error('此版本和段落索引不匹配。你仍可按卡片上的纸书页码查阅。')
  const view=new DataView(buf),word=i=>view.getUint16(i,true),dword=i=>view.getUint32(i,true)
  let end=buf.byteLength-22
  while(end>=0&&dword(end)!==0x06054b50)end--
  if(end<0)throw Error('无法读取这份 EPUB 的目录。')
  const index=new Map()
  for(let n=0,p=dword(end+16);n<word(end+10);n++){
   const name=decoder.decode(buf.slice(p+46,p+46+word(p+28))),start=dword(p+42)
   const offset=start+30+word(start+26)+word(start+28)
   index.set(name,{method:word(p+10),data:buf.slice(offset,offset+dword(p+20))})
   p+=46+word(p+28)+word(p+30)+word(p+32)
  }
  const output=[]
  for(let j=5;j<=11;j++){
   const {method,data}=index.get('text/part'+String(j).padStart(4,'0')+'.html')
   const text=method===0?decoder.decode(data):await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
   const xml=new DOMParser().parseFromString(text,'application/xhtml+xml')
   const root=xml.querySelector('body')
   if(!root)throw Error('当前浏览器无法读取此排版。')
   let page=0
   for(const block of root.querySelectorAll('p')){
    const pieces=new Map()
    function emit(node){
     if(node.id?.startsWith('page_'))page=+node.id.split('_').pop()
     if(node.nodeType===3)pieces.set(page,(pieces.get(page)||'')+node.data)
     for(const child of node.childNodes)emit(child)
    }
    emit(block)
    const cls=block.getAttribute('class')||''
    const role=['ch-title','h','h1','h2','h3','h4','fn-title'].includes(cls)?2:/^(verse|speech)/.test(cls)?1:0
    for(const [p,v] of pieces){
     const txt=v.replace(/\u00ad/g,'').replace(/\s+/g,' ').trim()
     if(txt)output.push([p,j-5,role,txt])
    }
   }
  }
  if(output.length!==2313||Impro.all.some(c=>output[c.id-1][0]!==c.p))throw Error('本浏览器提取的段落与学习卡不匹配。')
  return output
 }
 document.addEventListener('change',async e=>{
  const el=e.target
  if(el.id!=='epub'||!el.files[0])return
  const status=document.querySelector('#importmsg')
  status.textContent='正在本机核对版本和段落…';el.disabled=true
  try{
   const pages=await read(el.files[0])
   if(!el.isConnected)return
   window.PAGES=pages;window.LOCAL_IMPORT=true
   Impro.draw();Impro.toast('本页已载入原书，刷新或关闭即清除。')
  }catch(err){status.textContent=err.message||'无法读取文件。';el.disabled=false;el.value=''}
 })
})()
