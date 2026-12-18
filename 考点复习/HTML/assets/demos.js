function register(scope=document,prefix=''){
let has=id=>!!scope.querySelector('[data-lab="'+id+'"]')
let nums=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
if(has('max')){
 let A=[-4,7,3,9,9],m=-Infinity,S=[]
 A.forEach((v,i)=>{let was=m;m=Math.max(v,m);S.push([i?1:0,table(['下标',0,1,2,3,4],[['元素',...A.map((n,j)=>[n,j===i?'write':j<i?'read':''])],['已见最大',...nums(5,j=>j<=i?Math.max(...A.slice(0,j+1)):'·')]]),'下标 '+i+'，值 '+v+'。',i?(v>was?v+' 大于 '+was+'，改记 '+v:'没有超过 '+was+'，保留原值'):'用第一个数 −4 起步，负数也能处理。',i<4?'下一个数会刷新纪录吗？':'最后一次相等，最大值会变吗？'])})
 lab('max',['非空时，先记第一个数','从下标 1 起，读到更大者才更新'],S)
}
if(has('bag')){
 let w=[0,3,2,2],v=[0,5,3,3],item=' ABC',rows=['无','A','A、B','A、B、C'],F=nums(4,()=>[0,0,0,0,0]),S=[],cols=['物品 / 上限',0,1,2,3,4]
 for(let i=1;i<=3;i++)for(let b=0;b<=4;b++)F[i][b]=Math.max(F[i-1][b],b>=w[i]?F[i-1][b-w[i]]+v[i]:0)
 function grid(filled,i,b,read=[],tip=''){
 return table(cols,rows.map((name,r)=>[name,...nums(5,j=>{let z=(r-1)*5+j+1,show=r===0||z<=filled,cur=i===r&&b===j,source=read.includes(r*5+j);let val=show?F[r][j]:'·';if(r===3&&j===4)val='<button title="先判断 C 能否和 A 同选" data-cell="15">'+(show?val:'？')+'</button>';return [val,cur?'write':source?'read':'']})]))+'<div class="short">框线标出当前格，下划线标出读数。'+tip+'</div>'}
 S.push([0,grid(0,0,-1),'还没有物品，容量从 0 到 4。','任意上限都能选空集，第一行全填 0。','容量 0 放得下正重量的 A 吗？'])
 for(let i=1;i<=3;i++)for(let b=0;b<=4;b++){
 let n=(i-1)*5+b+1,t=item[i],j=b-w[i],old=F[i-1][b],r=(i-1)*5,read=[r+b,...j>=0?[r+j]:[]]
 if(n===15)break
 S.push([j<0?1:2,grid(n,i,b,read),t+' 重 '+w[i]+'，值 '+v[i]+'。不取它读上一行容量 '+b+' 得 '+old+'。',j<0?b+' 装不下 '+w[i]+'，照抄 '+old+'。':'拿走 '+t+' 后剩 '+j+'，上一行给 '+F[i-1][j]+'。写入 max('+old+', '+F[i-1][j]+' + '+v[i]+') = '+F[i][b]+'。',b===4?'换到下一行，增加了哪件物品？':'容量加 1 后能放下它吗？'])
 }
 S.push([1,grid(14,3,4),'只剩最后一格。先留出 C 的重量 2。','先判断还允许选哪些物品。','剩下的上限是多少？',['拿了 C，还能拿 A 吗？','不能，剩 2，A 重 3','能，单看 A 不超过 4','容量由 4 降到 2。另一件 B 也重 2，仍可选择。',true]])
 S.push([1,grid(14,3,4,[14]),'暂时放下 C，在 A、B 中按上限 4 选择。','不拿 C → 读上一行容量 4 那一列，得到 5。','拿了 C 要向左移几列？'])
 S.push([2,grid(14,3,4,[14,12]),'C 只能用一次，退回上一行，剩余容量 4 − 2 = 2。','拿 C → 读 3，再加 C 的价值 3，候选值 6。','两种情况是否覆盖了每个子集？'])
 S.push([2,grid(15,3,4,[14,12]),'每个子集要么有 C，要么没有 C。','max(5, 3 + 3) = 6，填入右下角。','6 比正上方的 5 大，说明拿了谁？'])
 S.push([3,grid(15,2,2,[19]),'6 大于正上方的 5，只能来自拿 C 的分支。','选 C，退一行并向左走两列，来到 A、B 行，容量 2。','当前值 3 能从正上方抄来吗？'])
 S.push([3,grid(15,1,0,[12]),'3 比上一行容量 2 的 0 大。','选 B，退到容量 0。B、C 合计重 4、值 6。','若上下相等，可以跳过这件，仍保留最优值。'])
 lab('bag',['第 0 行清零，按物品逐行计算','先抄正上方，放不下就结束这一格','放得下时，比较抄来的值与左上方旧值加本件价值','从末格往回走，值增加就记录物品并扣重'],S)
}
for(let rev of [false,true]){
 let id=rev?'down':'up';if(!has(id))continue
 let a=[0,0,0,5,5],S=[],vis=[]
 let graph=(b,j)=>table(['上限',0,1,2,3,4],[['处理前',0,0,0,5,5],['当前值',...a.map((v,t)=>[v,t===b?'write':t===j?'read':''])],['来源',...nums(5,t=>vis.includes(t)?'已算':'旧')]])
 S.push([0,graph(-1,-1),'只放过 A，B 即将入场，C 还没出现。','复制 A 行。容量 3 和 4 都能装入价值 5 的 A。','第一格读到的是哪一轮的值？'])
 for(let b of rev?[4,3,2]:[2,3,4]){
 let j=b-2,old=a[b],prev=a[j],wrong=vis.includes(j);a[b]=Math.max(old,prev+3);vis.push(b)
 S.push([1,graph(b,j),'上限 '+b+' 读容量 '+j+' 的 '+prev+'。'+(wrong?'它已经用过 B！':'它还属于处理 B 之前。'),'max('+old+', '+prev+' + 3) = '+a[b]+(wrong?'，重复拿 B，不合法。':'，没有重复使用 B。'),b===(rev?2:4)?'只处理 A、B 时，容量 4 正确值为 5。':'下一个来源格已经改过了吗？'])
 }
 lab(id,[rev?'容量从 4 减到 2':'容量从 2 加到 4','更新当前值，比较旧值和左两格加 3'],S)
}
if(has('flow')){
 const E=['sa','sb','ab','at','bt'],C=[2,2,1,2,2],P={s:[25,100],a:[151,23],b:[151,177],t:[277,100]}
 function draw(f,res,path,idx){
 let edges=[],id=prefix+'arr'+idx+(res?'r':'o')
 E.forEach((uv,k)=>{let [u,v]=uv.split('');if(!res)edges.push([u,v,f[k]+'/'+C[k],false])
 else{if(C[k]>f[k])edges.push([u,v,C[k]-f[k],f[k]>0]);if(f[k])edges.push([v,u,f[k],f[k]<C[k]])}})
 let svg='<svg viewBox="0 0 302 202" role="img" aria-label="'+(res?'残余容量':'流量和容量')+'"><defs><marker id="'+id+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#53403b"/></marker></defs>'
 for(let [u,v,val,dual] of edges){
 let [x,y]=P[u],[a,b]=P[v],d=Math.hypot(x-a,y-b),dx=(a-x)/d,dy=(b-y)/d,off=dual?9:0,c=path.includes(u+v)||(!res&&path.includes(v+u)),col=c?'#c51a24':'#665049',k=dual?21:12
 svg+='<line marker-end="url(#'+id+')" x1="'+(x+18*dx-dy*off)+'" y1="'+(y+18*dy+dx*off)+'" x2="'+(a-19*dx-dy*off)+'" y2="'+(b-19*dy+dx*off)+'" stroke="'+col+'" stroke-width="'+(c?3.8:1.6)+'"/><text text-anchor="middle" font-size="15" font-weight="650" fill="'+col+'" stroke="white" stroke-width="4" paint-order="stroke" x="'+((x+a)/2-dy*k)+'" y="'+((y+b)/2+dx*k+5)+'">'+val+'</text>'
 }
 for(let [u,[x,y]] of Object.entries(P))svg+='<circle cx="'+x+'" cy="'+y+'" r="16" fill="#ffe483" stroke="#9f1c21"/><text x="'+x+'" y="'+(y+6)+'" font-size="18" text-anchor="middle">'+u+'</text>'
 return '<figure><figcaption>'+(res?'残余图 · 还能调整多少':'原图 · 已用 / 容量')+'</figcaption>'+svg+'</svg></figure>'
 }
 let f=[0,0,0,0,0],S=[]
 function add(path,read,action,ask,line,gate){
 let [x,y,z,p,q]=f
 let graph='<div class="diagrams">'+draw(f,false,path,S.length)+draw(f,true,path,S.length)+'</div><div class="frame">总流量 '+(x+y)+'　·　a 流入 '+x+' = 流出 '+z+' + '+p+'　·　b 流入 '+y+' + '+z+' = 流出 '+q+'</div>'
 S.push([line,graph,read,action,ask,gate])}
 add('sabt','五条边开始都没送货，先指定 s → a → b → t。','沿路剩余 2、1、2，最窄处是 1。','送 1 后，能撤回多少？',0)
 f=[1,0,1,0,1];add('sat','第一条路三条边各加 1，反方向都能退 1。','流量 1。下一条 s → a → t 还剩 1、2。','这条路受哪条边限制？',1)
 f=[2,0,1,1,1];add('sbt','s → a 已用满。a → t 刚加了 1。','流量 2。换走 s → b → t，剩余 2、1。','b → t 用满后，b 还能往哪里走？',1)
 f=[2,1,1,1,2];add('','s → b 还空 1，a → t 也空 1。','流量 3。只走原图的正向边已走不通。','试着让 a 少给 b 一份。',0,['哪一步能连通两处空位？','从 b 沿反向边到 a','再沿 b → t 直接送 1','b → t 已满。a → b 曾送过 1，所以可以撤回。',true])
 add('sbat','在残余图读 s → b → a → t，三段残余都是 1。','b → a 使原来的 a → b 少送 1。原图没有增加新管道。','要同时改动哪三条原边？',2)
 f=[2,2,0,2,2];add('','s → b 从 1 到 2，a → b 从 1 到 0，a → t 从 1 到 2。','流量 4。a、b 分别收 2 送 2，守恒。','还可能再送一份吗？',2)
 add('','把 s 单独放一边，其余三点放另一边。','割容量为 2 + 2 = 4。任何流都得经过这个出口，当前流达到上界。','残余图中已没有从 s 出发的正残余边。',3)
 lab('flow',['找一条正残余路径，取沿途最小值','顺着原边走就加流量','逆着原边走就减原流量，再检查守恒','无路可走，列出可达点并计算割容量'],S)
}
if(typeof more==='function')more(lab,table,quiz,nums,tex,has)
}
