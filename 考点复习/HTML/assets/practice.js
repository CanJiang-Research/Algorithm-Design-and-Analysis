;(function(){
const el=id=>document.getElementById(id),items=Array.from(document.querySelectorAll('#desk article')),key=a=>a.dataset.key,byK=Object.fromEntries(items.map(a=>[key(a),a])),initial=["0701", "0704", "0802", "0101", "0301", "0214"],storeKey='course-practice-v1'
let historyMap={},group=[],pos=0,answers={},active=null,saved=true
try{historyMap=JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch{saved=false}
const wrong=()=>items.filter(x=>historyMap[key(x)]===false)
function paint(a){
 if(!a||!window.katex)return
 for(const s of a.querySelectorAll('[data-tex]')){katex.render(s.dataset.tex,s,{throwOnError:false,trust:false,strict:false});delete s.dataset.tex}
}
function stats(){
 let cnt=Object.keys(answers).length,correct=Object.values(answers).filter(Boolean).length
 el('num').textContent='已练 '+items.filter(a=>key(a) in historyMap).length+' / '+items.length+'　待复习 '+wrong().length
 el('stats').textContent='本组已答 '+cnt+'　答对 '+correct
 let meter=el('desk').querySelector('progress');meter.max=group.length||1;meter.value=cnt
 if(!saved) el('hint').textContent='当前浏览器限制本地存储。答题记录仅在本页打开期间有效。'
}
function show(i){
 if(active)active.classList.remove('here')
 active=group[i]||null;pos=i
 const exists=!!active,more=i<group.length-1,done=exists&&key(active) in answers
 el('empty').hidden=exists
 el('counter').textContent=exists?'第 '+(pos+1)+' / '+group.length+' 题':'暂无题目'
 el('loc').value=i
 el('loc').disabled=!exists
 el('prev').disabled=!exists||i===0
 if(!exists)el('empty').textContent=el('mode').value==='review'?'这一组没有待复习的错题。可以试试别的难度。':'这一组没有更多题目，可以换个范围。'
 if(active){active.classList.add('here');paint(active)}
 el('next').textContent=!exists?'练习全部 →':more?(done?'下一题 →':'先跳过 →'):group.some(a=>!(key(a) in answers)&&a!==active)?'回到未答题 →':!done?'回到开头':wrong().length?'重练错题 →':el('mode').value==='start'?'继续学数组 →':'再练一轮 →'
 stats()
}
function setup(shuffle=false){
 const mode=el('mode').value,l=el('level')
 l.disabled=mode==='start';if(l.disabled)l.value='0'
 el('intro').textContent=mode==='start'?'先用六道小题试试手。答完看理由，遇到难点可以回到原题逐步学习。':mode==='review'?'想想上次漏掉了哪个条件。完成这一轮后，答对的题就会从错题中移除。':mode==='fresh'?'这一组只包含你还没做过的小题。暂时想不出来，可以先跳过。':'读完题先想一步，再选答案。答题后可以对照解释，或点击原题详解。'
 group=mode==='start'?initial.map(k=>byK[k]):mode==='review'?wrong():mode==='fresh'?items.filter(a=>!(key(a) in historyMap)):items.filter(a=>mode==='all'||key(a).startsWith(mode))
 group=group.filter(a=>l.value==='0'||l.value===a.dataset.level)
 if(shuffle)for(let j=group.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[group[i],group[j]]=[group[j],group[i]]}
 answers={};for(const a of items){a.className='';if(group.includes(a))a.classList.add('inset');for(const b of a.querySelectorAll('button')){b.disabled=false;b.className=''}}
 el('loc').replaceChildren(...group.map((a,i)=>new Option(i+1,i)));el('shuffle').disabled=group.length<2
 show(0)
}
function move(i){show(i);document.getElementById('desk').scrollIntoView({block:'start'});active?.querySelector('h2').focus({preventScroll:true})}
el('mode').onchange=el('level').onchange=()=>setup()
el('shuffle').onclick=()=>setup(true)
el('loc').onchange=e=>move(Number(e.target.value))
el('prev').onclick=()=>move(pos-1)
el('next').onclick=()=>{
 if(!group.length){el('mode').value='all';el('level').value='0';setup();return}
 if(pos+1<group.length){move(pos+1);return}
 const left=group.findIndex(a=>!(key(a) in answers))
 if(left>=0){move(left===pos?0:left);return}
 el('level').value='0'
 if(wrong().length){el('mode').value='review';setup()}
 else if(el('mode').value==='start'){el('mode').value='07';setup()}
 else setup(true)
 move(0)
}
el('desk').addEventListener('click',ev=>{
 let b=ev.target.closest('button[data-value]');if(!b||b.disabled||!active)return
 const good=b.dataset.value==='1',id=key(active),yes=active.querySelector('[data-value="1"]')
 answers[id]=historyMap[id]=good
 try{localStorage.setItem(storeKey,JSON.stringify(historyMap))}catch{saved=false}
 active.classList.add('done')
 active.querySelector('.reason b').textContent=(good?'答对了':'再想一想')+'　正确选项 '+yes.querySelector('span').textContent
 yes.classList.add('right');if(!good)b.classList.add('missed')
 for(const btn of active.querySelectorAll('button'))btn.disabled=true
 show(pos)
 if(active.querySelector('.reason').getBoundingClientRect().bottom>innerHeight)active.querySelector('.reason').scrollIntoView({block:'center'})
 el('next').focus({preventScroll:true})
})
window.addEventListener('beforeprint',()=>group.forEach(paint))
if([...el('mode').options].some(o=>o.value===location.hash.slice(1)))el('mode').value=location.hash.slice(1)

setup()

})()
