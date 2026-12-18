'use strict'
// Answer controls only affect their own question, including nested exercises.
function syncAnswers(host) {
  const bar = $(':scope > .answer-toggle', host)
  if(!bar)return
  const full = all(':scope > details.answer',host).every(d=>d.open)
  for(const b of all('[data-open]',bar))b.hidden=(b.dataset.open==='1')===full
}
document.addEventListener('toggle',e=>{
  if(e.target.matches('details.answer'))syncAnswers(e.target.parentElement)
},true)
;(()=>{
  const menu=$('#bookmenu'),trigger=$('[data-nav]'),print=$('.print-choice')
  trigger.onclick=()=>{
    results.replaceChildren()
    if(print)print.open=false
    menu.showModal()
    trigger.setAttribute('aria-expanded','true')
  }
  menu.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'))
  menu.addEventListener('click',e=>{
    const tab=e.target.closest('[data-tab]')
    if(tab){
      for(const b of all('[data-tab]',menu)){
        b.setAttribute('aria-pressed',String(b===tab))
        document.getElementById(b.getAttribute('aria-controls')).hidden=b!==tab
      }
    }
    if(e.target.closest('a,[data-close]') || (e.target===menu && e.clientX>=menu.getBoundingClientRect().right))menu.close()
  })
  document.addEventListener('click',e=>{
    if(print && !print.contains(e.target))print.open=false
    if(print?.contains(e.target))results.replaceChildren()
  })
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && print)print.open=false})
  const tabs=all('.jump a')
  if(tabs.length){
    function track(){
      const boundary=$('.jump').getBoundingClientRect().bottom+30
      let current=tabs.filter(a=>$(a.hash).getBoundingClientRect().top<boundary).pop()||tabs[0]
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)current=tabs.at(-1)
      for(const a of tabs){
        if(a===current)a.setAttribute('aria-current','location')
        else a.removeAttribute('aria-current')
      }
    }
    track()
    window.addEventListener('scroll',track,{passive:true})
    window.addEventListener('resize',track)
  }
})()

// file:// cannot use fetch for neighboring HTML in many browsers. Load only the
// requested chapter's local, generated lesson fragments and keep them in memory.
;(()=>{
  const parts=window.bookParts=Object.create(null)
  const pending=new Map()
  let seq=0
  function chapter(key){
    if(key==='bag')return '02'
    if(key==='flow')return '04'
    return key.slice(1,3)
  }
  async function loadPart(key){
    const num=chapter(key)
    if(!/^(0[1-9]|1[0-2])$/.test(num))throw Error('invalid chapter')
    if(!parts[num]&&!pending.has(num)){
      const request=new Promise((resolve,reject)=>{
        const file=document.createElement('script')
        file.src='assets/chapters/'+num+'.js'
        file.onload=resolve
        file.onerror=reject
        document.head.append(file)
      })
      pending.set(num,request)
    }
    if(!parts[num])await pending.get(num)
    if(!parts[num]?.[key])throw Error('missing lesson '+key)
    return parts[num][key]
  }
  function idOf(a){return a.getAttribute('href').split('.')[0]}
  function setup(root){
    for(const a of all('.read-row:not(.route) > a.row-title',root)){
      a.setAttribute('role','button')
      a.setAttribute('aria-expanded','false')
    }
    // Open the relevant paragraph under the explanation, without leaving the exercise.
    for(const note of all('.answer .note',root)){
      const a=$('a',note)
      if(!a?.textContent.startsWith('回看这一步'))continue
      a.className='reference'
      for(const link of all('a',note).slice(1)){
        if(idOf(link)===idOf(a))link.remove()
      }
      a.setAttribute('role','button')
      a.setAttribute('aria-expanded','false')
      a.textContent='展开相关知识点'
    }
  }
  function mount(node,markup,key){
    const uid='read'+(++seq)+'-'
    node.innerHTML=markup
    for(const x of all('[id]',node))x.id=uid+x.id
    for(const a of all('a[href^="#"]',node))a.hash=uid+a.hash.slice(1)
    const labs=all('.lab',node)
    if(labs.length){
      register(node,uid)
      for(const n of labs)initLab(n)
    }
    if(key.startsWith('q'))mountCase(key.slice(1),node,uid)
    math(node)
    setup(node)
    syncAnswers(node)
  }
  function setOpen(row,open){
    const a=row.firstElementChild, body=$(':scope > .row-body',row)
    row.classList.toggle('open',open)
    a.setAttribute('aria-expanded',String(open))
    if(body)body.hidden=!open
  }
  function nextRow(row){
    let n=row.nextElementSibling
    if(n?.matches('h3.set-heading'))n=n.nextElementSibling
    return n?.matches('.read-row.'+(['lesson','q','review'].find(t=>row.classList.contains(t))))?n:null
  }
  function action(label,cls){
    const b=document.createElement('button')
    b.type='button';b.className=cls;b.textContent=label
    return b
  }
  function place(row,top){
    const a=row.firstElementChild
    a.focus({preventScroll:true})
    const currentTop=row.getBoundingClientRect().top
    const y=Math.max(0,scrollY+currentTop-top)
    window.scrollTo({top:y,behavior:'instant'})
  }
  function fold(row){
    setOpen(row,false)
    place(row,Number(row.dataset.returnTo))
  }
  async function toggle(row,advance=false){
    const a=row.firstElementChild,key=idOf(a)
    if(row.classList.contains('open')){fold(row);return}
    if(a.hasAttribute('aria-busy'))return
    const host=row.parentElement
    let body=$(':scope > .row-body',row)
    if(!body){
      a.setAttribute('aria-busy','true')
      const content=await loadPart(key)
      a.removeAttribute('aria-busy')
      body=document.createElement('div')
      body.className='row-body'
      body.id='pane'+(++seq)
      a.setAttribute('aria-controls',body.id)
      body.hidden=true
      row.append(body)
      mount(body,content,key)
      const bottom=document.createElement('div')
      bottom.className='row-end noPrint'
      const unit=row.classList.contains('q')?'题':row.classList.contains('lesson')?'节':'速记'
      const close=action(unit==='速记'?'收起速记 ↑':'收起本'+unit+' ↑','fold-up')
      close.onclick=()=>fold(row)
      bottom.append(close)
      const next=nextRow(row)
      if(next){
        const proceed=action('下一'+unit+' →','forward')
        proceed.onclick=()=>toggle(next,true).catch(()=>location.assign(next.firstElementChild.href))
        bottom.append(proceed)
      }
      body.append(bottom)
    }
    const margin=($('.jump')?.offsetHeight||0)+$('header').offsetHeight+14
    const oldTop=row.getBoundingClientRect().top
    const prev=$(':scope > .read-row.open',host)
    row.dataset.returnTo=advance&&prev?prev.dataset.returnTo:String(Math.max(margin,Math.min(oldTop,innerHeight-80)))
    if(prev)setOpen(prev,false)
    setOpen(row,true)
    // Leave enough room for the beginning of the explanation without scrolling
    // a title that was already near the top of the viewport.
    place(row,advance?margin:Math.max(margin,Math.min(oldTop,innerHeight*.27)))
  }
  async function recap(a){
    const key=idOf(a), hash=a.hash.slice(1)
    let text=a.parentElement.querySelector('.recap')
    if(!text){
      const content=await loadPart(key)
      const temp=document.createElement('template')
      temp.innerHTML=content
      let start=Array.from(temp.content.children).find(n=>n.id===hash)
      if(start){
        let next=start.nextElementSibling
        const excerpt=document.createDocumentFragment()
        while(next&&!next.matches('h2,nav,.read-row')){
          const el=next;next=next.nextElementSibling;excerpt.append(el)
        }
        temp.content.replaceChildren(excerpt)
      }
      text=document.createElement('div');text.className='recap';text.hidden=true
      a.parentElement.append(text)
      mount(text,temp.innerHTML,key)
    }
    text.hidden=!text.hidden
    a.setAttribute('aria-expanded',String(!text.hidden))
    a.textContent=text.hidden?'展开相关知识点':'收起相关知识点'
  }
  setup($('main'))
  document.addEventListener('click',e=>{
    const a=e.target.closest('a.row-title[aria-expanded],a.reference')
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
    e.preventDefault()
    const run=a.classList.contains('reference')?recap(a):toggle(a.parentElement)
    run.catch(err=>{console.warn('无法载入内嵌内容，打开原页',err);location.assign(a.href)})
  })
  document.addEventListener('keydown',e=>{
    const a=e.target.closest('a[role=button]')
    if(a&&e.key===' '){e.preventDefault();a.click()}
  })
})()
