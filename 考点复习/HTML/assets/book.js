'use strict'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(href,t)=>'<a href="'+href+'">'+esc(t)+'</a>'
function math(root=document){for(let x of all('[data-tex]',root)){try{katex.render(x.dataset.tex,x,{displayMode:x.classList.contains('formula'),throwOnError:true,strict:false,trust:false})}catch(e){x.classList.add('error');console.error(x.dataset.tex,e.message)}x.removeAttribute('data-tex')}}
function table(head,rows,cls='grid'){
return '<div class="scroll"><table class="'+cls+'"><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>{let t=i?'td':'th',[s,c]=Array.isArray(v)?v:[v,''];return '<'+t+' class="'+c+'">'+s+'</'+t+'>'}).join('')+'</tr>').join('')+'</tbody></table></div>'}
const quiz=(q,a,b,why,swap=false)=>'<div class="quiz"><strong>'+q+'</strong><div class="line">'+(swap?[b,a]:[a,b]).map(x=>'<button data-choice="'+(x===a?1:0)+'">'+x+'</button>').join('')+'</div><div class="reply" aria-live="polite"></div><div class="print answer">'+why+'</div></div>'
const tex=s=>'<span class="math" data-tex="'+esc(s)+'">'+esc(s)+'</span>'
let bank={}
function lab(id,code,states,custom=null){bank[id]={code,states,custom}}
function initLab(node){
let {states,code,custom}=bank[node.dataset.lab],i=0,history=[],max=states.length-1
node.tabIndex=0
node.innerHTML='<div class="controls"><button data-move="-1">上一步</button><span class="step"></span><button class="act" data-move="1">下一步</button><button data-reset>重置</button></div><div class="track"><i></i></div><div class="scene"></div><div class="state" aria-live="polite"></div><div class="print">'+code.map((c,j)=>(j+1)+'. '+c).join('<br>')+'<ol>'+states.map(s=>'<li>'+s[2]+' '+s[3]+'</li>').join('')+'</ol></div>'
function show(j){
 i=Math.max(0,Math.min(j,max));let [row,graph,read,action,ask,gate]=states[i]
 $('.step',node).textContent=i+' / '+max
 $('.track i',node).style.width=(100*i/max)+'%'
 $('[data-move="-1"]',node).disabled=!i
 $('[data-move="1"]',node).disabled=i===max||!!gate
 $('.scene',node).innerHTML=graph+(gate?quiz(...gate):'')
 $('.state',node).innerHTML='<div class="muted">'+(i?'上一步 · '+states[i-1][3]:'起点 · 尚未执行')+'</div><p><b>读取</b>　'+read+'</p><p class="focus">'+action+'</p>'+code.map((s,k)=>'<span class="codeLine '+(row===k?'activeLine':'')+'">'+s+'</span>').join('')+'<p class="muted">'+(i<max?'下一步想一想　':'收尾检查　')+ask+'</p>'
 if(custom)custom(node,i,history,show)
 math(node)
}
node.addEventListener('click',e=>{let a=e.target.closest('button');if(!a)return
if(a.hasAttribute('data-reset')){history.length=0;show(0)}
if(a.dataset.move){let n=i+Number(a.dataset.move);if(n<i)history.splice(n);show(n)}
if(a.dataset.cell)show(Number(a.dataset.cell))
if(a.dataset.choice)$('[data-move="1"]',node).disabled=i===max
})
node.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();$('[data-move="'+(e.key==='ArrowRight'?1:-1)+'"]',node).click()}})
show(0)
}
function mountCase(id,root,uid=''){

 if(!['0108','0403','0404','0405','0406','0509','0510'].includes(id))return
 const el=root.querySelector('[id="'+uid+'try"]')
 if(!el||root.querySelector('[id="'+uid+'case-steps"]'))return
 const F=[],code=[],title=id==='0108'?'看一对线怎样相交':id[1]==='4'?'图上标流量，最后核对割':'跟着选边，核对总权重'
 const blue='#855005',teal='#c91c25',muted='#927d70',red='#975708'
 const text=(x,y,s,c=blue,size=15)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" fill="'+c+'" font-size="'+size+'" font-weight="600" stroke="white" stroke-width="5" paint-order="stroke">'+s+'</text>'
 const svg=(w,h,p)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+title+'" style="max-width:590px;margin:0 auto;font-family:system-ui">'+p+'</svg>'
 const point=(x,y,t,on)=>'<circle cx="'+x+'" cy="'+y+'" r="15" stroke-width="1.6" stroke="'+(on?teal:blue)+'" fill="'+(on?'#ffdf5a':'white')+'"/>'+text(x,y-1,t,on?teal:blue,16)
 const frame=(g,s)=>g+'<div class="frame">'+s+'</div>'
 function edge(P,uv,val,kind,delta=0,directed=false,tx=0,ty=0){
  let [x,y]=P[uv[0]],[z,w]=P[uv[1]],l=Math.hypot(z-x,w-y),vx=(z-x)/l,vy=(w-y)/l
  let a=x+vx*16-vy*delta,b=y+vy*16+vx*delta,c=z-vx*17-vy*delta,d=w-vy*17+vx*delta
  let col=kind===1?teal:kind===2?red:kind===3?blue:muted
  let arrow=directed?'<path fill="'+col+'" d="M'+c+' '+d+'l'+(-9*vx+4*vy)+' '+(-9*vy-4*vx)+'l'+(-8*vy)+' '+(8*vx)+'Z"/>':''
  let path='<line x1="'+a+'" y1="'+b+'" x2="'+(c-(directed?6:0)*vx)+'" y2="'+(d-(directed?6:0)*vy)+'" stroke="'+col+'" stroke-width="'+(kind?3.6:1.7)+'" '+(kind===2?'stroke-dasharray="6 3"':'')+'/>'+arrow
  return [path,text((a+c)/2+tx,(b+d)/2+ty,val,kind?col:'#563f35',15)]
 }
 if(id==='0108'){
  code.push('从上排的左端开始，固定第 i 根线','只数右侧那些下端编号更小的线','把各行加起来，再用归并法提速')
  const seq=[3,1,6,8,2,5,4,7],count=[],X=i=>26+48*i
  let total=0
  for(let i=-1;i<seq.length;i++){
   let other=seq.map((v,j)=>j).filter(j=>j>i&&seq[j]<seq[i])
   if(i>=0){count.push(other.length);total+=other.length}
   let paths='',points=''
   for(const j of seq.map((v,j)=>j).sort((x,y)=>Number(x===i)-Number(y===i))){
    let c=i===j?teal:other.includes(j)?red:muted
    paths+='<line x1="'+X(j)+'" y1="34" x2="'+X(seq[j]-1)+'" y2="176" stroke="'+c+'" stroke-width="'+(i===j?4:other.includes(j)?3:1.5)+'" '+(other.includes(j)?'stroke-dasharray="6 3"':'')+'/>'
    points+=point(X(j),24,j+1,j===i)+point(X(j),186,j+1,seq[i]===j+1)
   }
   let display=svg(388,210,paths+points)
   if(i===-1)F.push([0,frame(display,'上排从左到右依次连到下排 3、1、6、8、2、5、4、7。'),'先从上排 1 号跟到下排 3 号。','每次只统计当前导线和它右边导线形成的线对。','还有哪几根线的下端在 3 号左边？'])
   else F.push([1,frame(display,'逐根新增　'+count.join(' + ')+' = '+total),'实线加粗的是第 '+(i+1)+' 根，下端在 '+seq[i]+' 号。',other.length?'右侧的第 '+other.map(j=>j+1).join('、')+' 根落在它左边，图中用虚线标出。新增 '+other.length+' 对。':'后面没有更小的下端编号，这一根新增 0 对。',i===7?'为什么只看右侧不会漏掉一对？':'下一根的下端落在哪里？'])
  }
  F.push([2,frame(svg(388,70,seq.map((v,i)=>text(X(i),16,i+1,blue)+text(X(i),49,count[i],teal,20)).join('')),'上行是上端编号，下行是新增线对数。合计 '+total+' 对。'),'每一对相交导线都只有一个更靠左的上端。','逐对数得到 10，题图写 9。按题目给出的排列和线对定义答 10，并说明差异。','逐对检查适合验算。要求分治时，用归并一次统计左段还没取出的元素。'])
 }
 if(id[1]==='4'){
  code.push('初始流量均为 0，标签是已送量 / 容量','找一条还能走的路径，取路径上最小余量','逐边增加相同的量，保持中间点流入等于流出','找到容量等于总流量的割，说明已经最大')
  const info={
   '0403':[[3,2,1,3,2,1,3,2,3,3,2],['sabt','scdt'],'sa',4],
   '0404':[[2,7,1,3,4,4,3,2,3,4,4],['sabt','scabt','scdt'],'sac',7],
   '0405':[[2,7,1,3,4,4,2,2,3,4,4],['sabt','scabt','scdt'],'sac',6],
   '0406':[[13,9,2,7,5,4,3,1,3,2,3,9,8],['sabt','sadt','scdt'],'sac',10]
  }[id]
  const keys=(id==='0406'?'sa sc cs ac ca ab ad bc cd bd db bt dt':'sa sc cs ca ab bc cd bd db bt dt').split(' ')
  let [cap,paths,left,target]=info,N={s:[22,130],a:[133,27],b:[291,27],c:[133,233],d:[291,233],t:[402,130]}
  const f=cap.map(()=>0),total=()=>keys.reduce((v,k,i)=>v+(k[0]==='s'?f[i]:k[1]==='s'?-f[i]:0),0)
  const labels={sc:[-7,6],cs:[12,-7],ac:[-17,0],ca:[17,0],bd:[-17,0],db:[17,0],ad:[-23,-27],bc:[-23,27]}
  function graph(chosen=[],cut=false){
   let edges='',weights='',points=''
   keys.forEach((k,i)=>{
    let two=keys.includes(k[1]+k[0]),[xx,yy]=(two||id==='0406'?labels[k]:null)||[0,0]
    const [p,l]=edge(N,k,f[i]+'/'+cap[i],chosen.includes(k)?(cut?2:1):f[i]?3:0,two?7:0,true,xx,yy)
    edges+=p;weights+=l
   })
   for(let v in N)points+=point(...N[v],v,cut&&left.includes(v))
   return frame(svg(424,260,edges+weights+points),'当前总流量 '+total()+'　·　边上读作“已送 / 容量”')
  }
  F.push([0,graph(),'先认清箭头方向，同一对点之间可能有两条独立的原边。','从 s 出发，沿尚有空间的箭头走到 t。这道题选取的增广路径恰好都只用正向边。','第一条路径最窄的边在哪里？'])
  for(let j=0;j<paths.length;j++){
   let path=paths[j],ar=Array.from(path.slice(1),(_,i)=>path.slice(i,i+2)),ids=ar.map(k=>keys.indexOf(k)),vals=ids.map(i=>cap[i]-f[i]),v=Math.min(...vals)
   F.push([1,graph(ar),'本次路径为 '+Array.from(path).join(' → ')+'，红色粗线标出。','各边还剩 '+vals.join('、')+'。能一起通过的量取最小值 '+v+'。','加上这批流量后，哪条边会满？'])
   let before=total()
   ids.forEach(i=>{f[i]+=v})
   for(let v of 'abcd')if(keys.reduce((s,k,i)=>s+(k[0]===v?f[i]:k[1]===v?-f[i]:0),0)!==0)throw Error('imbalance')
   F.push([2,graph(ar),'这一批在每条经过的边上都增加 '+v+'。',ids.map(i=>keys[i]+' 变为 '+f[i]+'/'+cap[i]).join('，')+'。总流量从 '+before+' 变成 '+total()+'。',j+1===paths.length?'怎样证明再分配也不可能送得更多？':'下一条路径能用已经满的正向边吗？'])
  }
  let cut=keys.filter(k=>left.includes(k[0])&&!left.includes(k[1])),caps=cut.map(k=>cap[keys.indexOf(k)])
  if(caps.reduce((a,b)=>a+b,0)!==total()||total()!==target)throw Error('flow')
  F.push([3,graph(cut,true),'把 '+Array.from(left).join('、')+' 放在源点一侧。只数从这一侧指向另一侧的虚线边 '+cut.join('、')+'。','割容量 '+caps.join(' + ')+' = '+total()+'。这份可行流达到了割给出的上界，故为最大流。','试着指一条反向跨过分界的边，为什么不把它加到这个割里？'])
 }
 if(id[1]==='5'){
  let prim=id==='0510'
  const edges=['05','23','16','12','36','34','46','45','01'],weights=[10,12,14,16,18,22,24,25,28]
  const N={0:[43,80],1:[157,28],2:[310,28],3:[379,156],4:[220,222],5:[48,207],6:[232,124]}
  let used=[],chosen=new Set([0]),total=0,part=[0,1,2,3,4,5,6]
  code.push(prim?'从顶点 0 出发':'将所有边按权值由小到大排列',prim?'只考虑恰好有一个端点在树内的边，选其中最轻的一条':'若两个顶点已经连通就跳过，否则选边并合并分量','选够 6 条，检查连通性与权重和')
  function graph(consider=-1,skip=false){
   let a='',b=''
   edges.forEach((e,i)=>{let [l,t]=edge(N,e,weights[i],consider===i?(skip?2:1):used.includes(i)?3:0);a+=l;b+=t})
   return frame(svg(420,248,a+b+Object.entries(N).map(([v,p])=>point(...p,v,prim&&chosen.has(+v))).join('')),'已选 '+used.length+' 条　·　总权重 '+total)
  }
  F.push([0,graph(),'图中有 7 个点，边上的数是权重。',prim?'只把 0 放入树，先看连到它的两条边。':'开始时每个顶点独立，先取全图最轻的边。','下一步选哪条？'])
  for(let i=0;used.length<6;i++){
   let available=edges.flatMap((k,j)=>chosen.has(+k[0])!==chosen.has(+k[1])?[j]:[])
   let j=prim?available[0]:i,k=edges[j],[u,v]=Array.from(k,Number),skip=part[u]===part[v]
   let reason=prim?'跨界候选 '+available.map(j=>edges[j]+'（'+weights[j]+'）').join('、')+'。':'考察 '+u+' 和 '+v+' 之间的边，权为 '+weights[j]+'。'
   if(!skip){
    let old=part[v],now=part[u];part=part.map(x=>x===old?now:x)
    chosen.add(u);chosen.add(v);used.push(j);total+=weights[j]
   }
   F.push([1,graph(j,skip),reason,skip?'两个端点已经连通，加入虚线边就成环，跳过。':'选入 '+k+'，权重增加 '+weights[j]+'。红色为刚选的边，棕色为此前选好的边。',used.length===6?'为什么现在可以停？':'下一条边会不会成环？'])
  }
  if(total!==99||new Set(part).size!==1)throw Error('tree')
  F.push([2,graph(),'全部 7 个点已经连通，所选 6 条边没有环。',used.map(i=>weights[i]).join(' + ')+' = '+total+'。','比较另一种选法，哪一步的顺序最早出现差别？'])
 }
 const node=document.createElement('section')
 node.innerHTML='<h5>跟图手算　'+title+'</h5><div class="lab" id="'+uid+'case-steps" data-lab="q'+id+'" aria-label="'+title+'"></div>'
 el.before(node);lab('q'+id,code,F);initLab(node.querySelector('.lab'))
 const printing=node.querySelector('.print')
 if(printing)printing.insertAdjacentHTML('afterbegin',F[0][1])
}

// All lessons, questions and solutions are in the chapter HTML itself.
if($('.lab')){
  register()
  for(const demo of all('.lab'))initLab(demo)
}
for(const p of all('.problem'))mountCase(p.dataset.q,p,p.id+'-')
math()

function copyProgram(b){
  const s=$('pre code',b.closest('details')).textContent
  function fallback(){
    const t=document.createElement('textarea')
    t.value=s;document.body.append(t);t.select()
    const ok=document.execCommand('copy')
    t.remove();b.textContent=ok?'已复制':'请选中代码复制'
    b.focus({preventScroll:true})
  }
  if(navigator.clipboard)navigator.clipboard.writeText(s).then(()=>b.textContent='已复制').catch(fallback)
  else fallback()
}
const quizMode=$('#test-mode')
function practiceMode(v){
  document.body.classList.toggle('try-first',v)
  quizMode.setAttribute('aria-pressed',String(v))
  quizMode.textContent=v?'显示全部解析':'只看题目'
  for(const el of all('.problem')){
    el.classList.remove('solved')
    $('.peek',el).textContent='查看本题分析和解答'
  }
}
if(quizMode){
  for(const el of all('.problem')){
    const b=document.createElement('button')
    b.type='button';b.className='peek noPrint';b.textContent='查看本题分析和解答'
    $('.workings',el).before(b)
    b.onclick=()=>{
      b.textContent=el.classList.toggle('solved')?'收起本题分析和解答':'查看本题分析和解答'
    }
  }
  quizMode.onclick=()=>practiceMode(!document.body.classList.contains('try-first'))
}

const drawer=$('#toc'),menu=$('[data-menu]')
if(drawer){
  menu.onclick=()=>{
    drawer.showModal()
    const list=all('#toc a')
    const visible=list.filter(a=>$(a.hash).getBoundingClientRect().top<148)
    const here=visible.at(-1)||list[0]
    for(const a of list)a.classList.toggle('here',a===here)
    drawer.scrollTop=Math.max(0,here.offsetTop-105)
  }
  drawer.addEventListener('click',ev=>{
    if(ev.target.closest('a,#dismiss')||(ev.target===drawer&&ev.clientX>drawer.getBoundingClientRect().right))drawer.close()
  })
  const nav=all('.chapter-nav a')
  function mark(){
    const pos=$('.chapter-nav').getBoundingClientRect().bottom+28
    const next=nav.filter(t=>$(t.hash).getBoundingClientRect().top<=pos).at(-1)||nav[0]
    for(const t of nav){
      if(t===next)t.setAttribute('aria-current','location')
      else t.removeAttribute('aria-current')
    }
  }
  mark();window.addEventListener('scroll',mark,{passive:true});window.addEventListener('resize',mark)
}
const search=$('#find'), hits=$('#results')
function clearResults(){hits.hidden=true;hits.replaceChildren()}
function matchText(s,q){return q.trim().toLowerCase().split(/\s+/).every(word=>s.toLowerCase().includes(word))}
search.oninput=()=>{
  const q=search.value.trim().toLowerCase()
  if(!q)return clearResults()
  const rank=r=>r[1].toLowerCase().startsWith(q)?0:matchText(r[1],q)?1:2
  const found=window.idx.filter(r=>matchText(r.join(' '),q))
  hits.innerHTML=found.sort((a,b)=>rank(a)-rank(b)).slice(0,24).map(([url,name])=>link(url,name)).join('')||'<span>没有找到，试试更短的题名或原题号。</span>'
  hits.hidden=false
}
search.onfocus=search.oninput
search.onkeydown=ev=>{
  if(ev.isComposing)return
  if(ev.key==='Enter')$('a',hits)?.click()
  if(ev.key==='ArrowDown'){ev.preventDefault();$('a',hits)?.focus()}
}
for(const input of all('[data-filter]')){
  input.oninput=()=>{for(const r of all('[data-row]',input.closest('.tool-content')))r.hidden=!matchText(r.textContent+' '+r.dataset.row,input.value)}
}
function showTarget(hash){
  if(!hash)return
  const element=document.getElementById(hash.slice(1))
  if(!element)return
  if(element.closest('.workings')&&quizMode)practiceMode(false)
  for(let node=element;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true
  requestAnimationFrame(()=>element.scrollIntoView({block:'start'}))
}
window.addEventListener('hashchange',()=>showTarget(location.hash))
if(location.hash){
  showTarget(location.hash)
  document.fonts.ready.then(()=>showTarget(location.hash))
}
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'){clearResults();const popup=$('.print-menu');if(popup)popup.open=false}
})
document.addEventListener('click',ev=>{
  const a=ev.target.closest('a')
  if(!ev.target.closest('.search')||a)clearResults()
  if(!ev.target.closest('.print-menu')&&$('.print-menu'))$('.print-menu').open=false
  if(a&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&a.pathname===location.pathname&&a.hash&&a.hash===location.hash)showTarget(a.hash)
  const b=ev.target.closest('button')
  if(!b)return
  if(b.dataset.choice){
    const p=b.closest('.quiz'),yes=b.dataset.choice==='1',o=$('.reply',p)
    o.className='reply '+(yes?'yes':'no')
    o.innerHTML='<b>'+(yes?'✓ 判断正确。':'再看一步。')+'</b> '+$('.answer',p).innerHTML
    all('[data-choice]',p).forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  }
  if(b.hasAttribute('data-copy'))copyProgram(b)
  if(b.hasAttribute('data-show')){
    const details=all('details.answer',b.closest('.paper')),open=details.some(x=>!x.open)
    details.forEach(x=>x.open=open)
    b.textContent=open?'收起全卷解答':'展开全卷解答'
  }
  if(b.dataset.orderMode){
    const key=b.dataset.orderMode
    const grid=$('.cards')
    for(const c of all('.chapter-card',grid).sort((x,y)=>Number(x.dataset[key])-Number(y.dataset[key]))){
      grid.append(c)
      c.search=key==='basic'?'?order=basic':''
    }
    for(const x of all('[data-order-mode]'))x.setAttribute('aria-pressed',String(b===x))
    $('#route-tip').hidden=key!=='basic'
  }
  if(b.dataset.print){
    if($('.print-menu'))$('.print-menu').open=false
    const paper=b.closest('.paper')
    if(paper){document.body.classList.add('printing-paper');paper.classList.add('selected')}
    document.body.classList.toggle('exercise',b.dataset.print==='exercise')
    window.print()
  }
})
let previouslyClosed=[]
window.addEventListener('beforeprint',()=>{
  if(document.body.classList.contains('exercise'))return
  const scope=$('.paper.selected')||$('main')
  for(const d of all('details.answer,details.transfer,details.recap',scope)){
    if(!d.open){previouslyClosed.push(d);d.open=true}
  }
})
window.addEventListener('afterprint',()=>{
  for(const d of previouslyClosed)d.open=false
  previouslyClosed=[]
  document.body.classList.remove('exercise','printing-paper')
  $('.paper.selected')?.classList.remove('selected')
})


if(new URLSearchParams(location.search).get('order')==='basic'){
  const id=location.pathname.match(/c(\d\d)\.html$/)?.[1]
  if(id){
    const i=window.basicRoute.findIndex(row=>row[0]===id),next=window.basicRoute[i+1]
    const back=$('.finish a:first-child'),forward=$('.finish a:last-child')
    back.search='?order=basic'
    $('.brand').search='?order=basic'
    if(next){
      forward.href='c'+next[0]+'.html?order=basic'
      forward.textContent='接着学　'+next[1]+' →'
    }
  }else $('[data-order-mode="basic"]')?.click()
}
