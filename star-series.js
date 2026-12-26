// Read-only view of the same notes as 系列深讀. Never persist a visitor snapshot.
const starSeries=(()=>{
 const defaults=[['weishi','唯識真義'],['seth','Seth 賽斯'],['ayesha','阿乙莎']]
 const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
 let entries=[],remote=null,request=0
 function content(note){
  if(typeof note?.content==='string')return note.content.trim()
  return [['lead','名詞引子'],['own','用自己的話說'],['example','生活中的例子'],['question','還沒想清楚的問題']]
   .filter(([key])=>typeof note?.[key]==='string'&&note[key].trim())
   .map(([key,title])=>title+'\n'+note[key]).join('\n\n')
 }
 function read(){
  try{
   const get=k=>JSON.parse(localStorage.getItem(k)||'null')
   const base=get('shiyeNotesSyncBase')
   if(!base?.data&&!localStorage.getItem('shiyeNotesSession')&&!sessionStorage.getItem('shiyeNotesSession'))return remote?.data
   const local={shiyeSeriesStudy:get('shiyeSeriesStudy'),shiyeSeriesConfigs:get('shiyeSeriesConfigs')}
   // Preserve pending owner edits until the main dashboard syncs them.
   if(!base?.data||Object.keys(local).some(k=>JSON.stringify(local[k])!==JSON.stringify(base.data[k]??null)))return local
   return remote&&remote.revision>base.revision?remote.data:local
  }catch{return remote?.data}
 }
 function render(box){
  const names=JSON.parse(box.dataset.seriesNames)
  box.replaceChildren()
  for(const item of entries.filter(e=>names.includes(normalize(e.term)))){
   const heading=document.createElement('strong')
   heading.textContent=item.series+' · '+item.term+'｜我的理解與整理'
   const body=document.createElement('p')
   body.textContent=item.text
   if(item.text.length>210){
    const details=document.createElement('details')
    const summary=document.createElement('summary')
    summary.textContent=item.text.slice(0,90)+'…　展開全文'
    details.append(summary,body);box.append(heading,details)
   }else box.append(heading,body)
  }
  if(box.childElementCount&&box.dataset.guide){
   const label=document.createElement('small')
   label.textContent='拾頁 · 概念解讀';box.append(label)
  }
  box.hidden=!box.childElementCount
 }
 function attach(host,names,guide=true){
  const box=document.createElement('section')
  box.dataset.seriesNames=JSON.stringify(names.map(normalize))
  if(guide)box.dataset.guide='yes'
  host.append(box);render(box)
 }
 function refresh(){
  const data=read(),notes=data?.shiyeSeriesStudy||{}
  const configs=Array.isArray(data?.shiyeSeriesConfigs)?data.shiyeSeriesConfigs:defaults.map(([key,name])=>({key,name}))
  entries=[]
  for(const c of configs){
   if(!c||typeof c.name!=='string')continue
   for(const [term,note] of Object.entries(notes[c.key]||{})){
    const text=content(note)
    if(text&&term.trim())entries.push({series:c.name,term,text})
   }
  }
  document.querySelectorAll('[data-series-names]').forEach(render)
  const menu=document.getElementById('seriesTerms')
  menu.replaceChildren(new Option('系列深讀 · 名詞',''))
  entries.forEach(({term,series})=>menu.add(new Option(series+' · '+term,term)))
  menu.hidden=!entries.length
 }
 async function load(){
  refresh()
  if(!window.SYNC_WORKER_URL||document.hidden)return
  const id=++request
  try{
   const res=await fetch(window.SYNC_WORKER_URL.replace(/\/$/,'')+'/api/public-notes',{cache:'no-store',credentials:'omit'})
   if(!res.ok)return
   const snapshot=await res.json()
   if(id!==request)return
   remote=snapshot;refresh()
  }catch{/* Keep available owner notes when offline. */}
 }
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('shiye'))refresh()})
 window.addEventListener('pageshow',load)
 window.addEventListener('online',load)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
 refresh()
 return {attach}
})()
