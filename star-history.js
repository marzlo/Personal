// One vote per record and topic. Keep the vocabulary visible in the source list.
function buildHistory(db,articles,quotes,handwritten,edits){
 const groups=[
  '意識|意識|意识 覺察|覺察|觉察|覺知|觉知 信念|信念|信仰 情緒|情緒|情绪|情感 恐懼|恐懼|恐惧|害怕|恐慌 感受|感受|感覺|感觉 自我|自我|小我|真我 接納|接納|接纳|接受自己|允許自己 放下|放下|臣服|鬆開|鬆手 靈性逃避|靈性逃避|靈性繞道|靈性逃避症 內在|內在|内在 思維|思維|思维|思考|心智 認知|認知|认知|認識論 焦慮|焦慮|焦虑 直覺|直覺|直觉 記憶|記憶|记忆',
  '生命|生命 靈魂|靈魂|灵魂|靈性|灵性 能量|能量|頻率|頻振|振頻 身體|身體|身体|肉身|身心 修行|修行|禪修|靜坐|冥想|正念 佛法|佛法|佛陀|佛教|菩薩|佛性 唯識|唯識|阿賴耶識|八識|五蘊|意生身 當下|當下|当下|此時此刻 宇宙|宇宙|多次元|高次元|多維度 實相|實相|实相|物質實相 創造|創造|创造|顯化 自然|大自然|自然界|地球|大地|生態|氣候 死亡|死亡|生死|輪迴|往生|臨終 夢境|夢境|作夢|做夢|夢中|夢裡 療癒|療癒|療愈|治癒|療傷 光與愛|無條件的愛|無條件之愛|光與愛|愛與光|慈悲|愛自己',
  '關係|人際|關係|关系|親密|伴侶|友情 溝通|溝通|沟通|傾聽|對話|表達 家庭|家庭|父母|孩子|親子|家人 學習|學習|学习|教育|教學 習慣|習慣|习惯|習氣|慣性 行動|行動|行动|實踐|執行力 工作|工作|職場|職涯|職業|就業 經濟|經濟|经济|通膨|利率|關稅|經貿 金錢|金錢|財富|投資|理財|金融|股市 企業|企業|公司|創業|商業|經營 科技|科技|人工智慧|人工智能|\\bAI\\b|演算法|數位 社會|社會|社会|文化|制度 政治|政治|政府|民主|選舉|政策|總統 健康|健康|疾病|醫療|醫學|睡眠 自由|自由|自主 選擇|選擇|选择|決策 時間|時間管理|時間感|時間觀|時空|時間線'
 ]
 const topics=groups.flatMap((group,c)=>group.split(' ').map(s=>{
  const [name,...words]=s.split('|')
  return {name,c,words,re:new RegExp(words.join('|'),'i'),hits:[]}
 }))
 const records=[],seen=new Set()
 function add(type,title,body,url,date,status){
  if(!url||seen.has(url))return
  seen.add(url)
  const text=[title,body].filter(Boolean).join(' ').replace(/https?:\/\/\S+/g,'').replace(/〔待確認〕/g,'').replace(/\s+/g,' ')
  if(!text.trim())return
  const record={type,title,text,url,date:date?.slice(0,10),status}
  records.push(record)
  for(const topic of topics)if(topic.re.test(text))topic.hits.push(record)
 }
 for(const [type,list] of [['書籍',db.books],['Podcast',db.podcasts],['金句',db.quotes]]){
  for(const n of list)add(type,n.title,(type==='金句'?quotes:articles)[n.url],n.url,n.created||n.updated,n.created?'建立':'更新')
 }
 for(const base of handwritten){
  const n={...base,...edits(base.id)}
  if(n.status!=='needs-photo')add('手寫',n.title,n.body,base.image,null,n.status==='ocr-draft'?'辨識草稿':n.status==='pending'?'待校對':'手寫拾記')
 }
 return {topics,records}
}
