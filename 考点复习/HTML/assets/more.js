function more(lab,table,quiz,nums,tex,has){
let frame=x=>'<div class="frame">'+x+'</div>'
let diagram=(nodes,edges=[],sel=[])=>{
let s='<svg viewBox="0 0 380 148" role="img" aria-label="当前节点和有向边">'
for(let [u,v,z] of edges){let [x,y]=nodes[u],[a,b]=nodes[v],l=Math.hypot(a-x,b-y),dx=(a-x)/l,dy=(b-y)/l,xx=a-18*dx,yy=b-18*dy,c=sel.includes(u+'>'+v)?'#c81a23':'#84726c'
s+='<path d="M'+x+' '+y+' L'+xx+' '+yy+'" stroke="'+c+'" stroke-width="2.4"/><path fill="'+c+'" d="M'+xx+' '+yy+' l'+(-9*dx-4*dy)+' '+(-9*dy+4*dx)+' l'+(8*dy)+' '+(-8*dx)+'Z"/><text x="'+((x+a)/2)+'" y="'+((y+b)/2-3)+'" text-anchor="middle" paint-order="stroke" stroke="white" stroke-width="5" fill="#343434" font-size="14">'+(z??'')+'</text>'}
for(let [u,[x,y]] of Object.entries(nodes))s+='<circle cx="'+x+'" cy="'+y+'" r="16" fill="'+(sel.includes(u)?'#ffdd56':'white')+'" stroke="#3d3d3d" stroke-width="1.4"/><text x="'+x+'" y="'+(y+5)+'" font-size="14" text-anchor="middle">'+u+'</text>'
return s+'</svg>'}
if(has('merge')){
let S=[],t=0
let draw=(tree,l,r,out)=>frame(tree)+table(['左指针起','右指针起','已输出','累计对数'],[[l.join(' ')||'空',r.join(' ')||'空',out.join(' ')||'空',t]])
S.push([0,frame('4　1　3　2'),'下标范围 [0,4)，长度 4。','切成 [4,1] 与 [3,2]。','长度 2 还能再切吗？'])
function merge(left,right,tree){
let l=[...left],r=[...right],out=[]
S.push([0,draw(tree,l,r,out),'左右两段各自已有序。','让两个指针各指向当前段首。','哪一个应先输出？'])
while(l.length+r.length){let a=l[0],b=r[0],choose=!l.length||r.length&&b<a,add=choose?l.length:0,pairs=choose?l.map(x=>'('+x+','+b+')').join('、'):'',x=choose?r.shift():l.shift();t+=add;out.push(x)
S.push([choose?2:1,draw(tree,l,r,out),'左首 '+(a??'空')+'，右首 '+(b??'空')+'。','取 '+x+'，'+(choose?'右':'左')+'指针前进。'+(add?'左边余下都更大，新增 '+pairs+'。':'没有更小的右值越过左元素，新增 0。'),l.length&&r.length?'现在左段还剩几项？':'剩下的一段还会产生跨段逆序吗？'])}
return out}
let left=merge([4],[1],'左半　[4]　[1]　│　右半待拆'),right=merge([3],[2],'左半　[1,4]　│　右半　[3]　[2]');merge(left,right,'根节点　[1,4]　│　[2,3]')
lab('merge',['递归拆至单个，再归并两段','左首较小或相等，取左；一侧空时复制余段','右首严格更小，取右并加左段剩余长度'],S)
}
if(has('seq')){
let x='ABC',y='AC',d=[0,0,0,0],g=[0,0,0,0],S=[],best=0
let draw=(a,t,i,j,e)=>table([t,'空','A','AC'],nums(4,r=>[x.slice(0,r)||'空',...nums(3,c=>[!r||!c?0:a[r*3+c]??'·',r===i&&c===j?'write':r&&c&&e.includes(r*3+c)?'read':''])]))
let view=(i,j,e,f)=>draw(d,'可跳过',i,j,e)+draw(g,'须连续',i,j,f)+frame('目前最长连续长度 '+best)
S.push([0,view(-1,-1,[],[]),'两串分别为 ABC 和 AC。','与空串比，长度总是 0。','两个 A 是否相同？'])
for(let i=1;i<=3;i++)for(let j=1;j<=2;j++){
let z=3*i+j,same=x[i-1]===y[j-1],at=k=>k%3===0||k<3?0:d[k]
d[z]=same?at(z-4)+1:Math.max(at(z-1),at(z-3));g[z]=same?(g[z-4]||0)+1:0;best=Math.max(g[z],best)
S.push([same?1:2,view(i,j,same?[z-4]:[z-1,z-3],same?[z-4]:[]),'末尾 '+x[i-1]+' 和 '+y[j-1]+(same?'相同。':'不同。'),(same?'↖ 各自取左上加一。':'可跳过取 ↑ 和 ← 的较大值，须连续立即归零。')+'分别填 '+d[z]+'、'+g[z]+'。',z===11?'右下角的子序列长 2，而子串要看全表最大值 1。':'如果下一格失配，可以保留已经匹配的长度吗？'])
}
lab('seq',['空前缀行和列置零','相同则从各自的左上角延伸','不同则子序列跳过一端，连续后缀断开'],S)
}
if(has('act')){
let A=[['A',1,6,9],['B',2,3,2],['C',3,5,2],['D',5,7,2]]
function view(p,w){return '<svg viewBox="0 0 364 150">'+nums(8,i=>'<text x="'+(21+i*40)+'" y="14" font-size="13">'+i+'</text>').join('')+A.map(([x,l,r,z],i)=>'<rect x="'+(24+l*40)+'" y="'+(25+i*31)+'" width="'+(40*(r-l))+'" height="23" rx="3" fill="'+(p.includes(x)?'#b11c21':'#f6e9ce')+'"/><text font-size="14" x="'+(31+l*40)+'" y="'+(42+i*31)+'" fill="'+(p.includes(x)?'white':'#482a23')+'">'+x+'</text><text x="312" y="'+(42+i*31)+'" font-size="13">'+(w?'值 '+z:p.includes(x)?'已选':'')+'</text>').join('')+'</svg>'}
lab('act',['按结束时间从早到晚查看','相容就接上，更新空闲时间','目标改为总权重时，比较取与不取'],[
[0,view('A',0),'先试选最早开始的 A。','到 6 才空闲，剩下三场都不能接。','把 A 换成哪一场会最早腾空？'],
[0,view('B',0),'B 在 3 结束，比 A 早。','换成 B。原来 6 以后能接的场次都能留下。','3 开始的 C 可以接吗？'],
[1,view('BC',0),'C 从 3 到 5，半开区间允许首尾相接。','接 C，新的空闲时间是 5。','A 从 1 开始能接上吗？'],
[1,view('BCD',0),'跳过 A，D 恰从 5 开始。','接 D，场数 3。','如果 A 单独值 9 呢？'],
[2,view('BCD',1),'给 B、C、D 各 2，A 给 9。','原方案价值 2 + 2 + 2 = 6。','选择 A 会损失哪几场？'],
[2,view('A',1),'A 与其余三场都有重叠。','单取 A 得 9。按结束排序仍可用，但要比较历史最优值。','交换保证场次不减，却会损失权重。']])}
if(has('model')){
let N={s:[24,73],A:[132,26],B:[132,122],甲:[246,26],乙:[246,122],t:[356,73]},E=[['s','A',1],['s','B',1],['A','甲',1],['A','乙',1],['B','甲',1],['甲','t',1],['乙','t',1]]
lab('model',['按角色建两层点','类别配额写在入口','只为属于该类的题连边','在题目出口限制去重，读整数流'],[[0,diagram(N),'甲属于 A 和 B，乙只属于 A，各类限 1。','把类别放左边，把题目放右边，每道入选题只归入一个类别。','哪条边能限制 A 最多选 1？'],[1,diagram(N,E.slice(0,2)),'每类配额 1。','源到每类容量 1，两类合计最多 2。','B 能连乙吗？'],[2,diagram(N,E.slice(0,5)),'只看题目真实标签。','A 连甲乙，B 只连甲。','甲有两个入口，怎样防止选两次？'],[3,diagram(N,E),'甲、乙各只准出现一次。','每道题到汇点容量 1。','若 A 先占甲，能为 B 腾出位置吗？'],[3,diagram(N,E,['s>A','s>B','A>乙','B>甲','甲>t','乙>t']),'把 A 调给乙，B 使用甲。','两条完整路径各送 1。达到源点割上界 2。','若甲同时消耗两类配额，乙就不能再选。']])}
if(has('dij')){
let N={s:[23,75],a:[185,23],b:[185,125],t:[351,75]},E=[['s','a',5],['s','b',2],['b','a',1],['b','t',8],['a','t',3]],D={s:0,a:Infinity,b:Infinity,t:Infinity},P={},S=[],done=[]
let draw=(e=[])=>diagram(N,E,e.concat(done))+table(['顶点','s','a','b','t'],[['距离',...Object.values(D).map(x=>isFinite(x)?x:'∞')],['前驱',...Object.keys(D).map(x=>P[x]||'—')]])
S.push([0,draw(),'源点到自己不用走。','只有 s 的距离为 0。','未确定点中谁最小？'])
for(let [u,v,w] of E){
if(!done.includes(u)){done.push(u);S.push([1,draw(),'剩余点取最小，当前是 '+u+'。','确定 '+u+'，距离 '+D[u]+'。非负边使绕行无法更短。','从它出发能改进谁？'])}
let old=D[v];D[v]=D[u]+w;P[v]=u
S.push([2,draw([u+'>'+v]),u+' → '+v+' 长 '+w+'，原记录 '+(isFinite(old)?old:'∞')+'。',D[u]+' + '+w+' = '+D[v]+' 更小，前驱改为 '+u+'。','还有没检查的出边吗？'])}
done.push('t');S.push([3,draw(['s>b','b>a','a>t']),'最后确定 t，前驱依次是 a、b、s。','从终点逆读再反转，s → b → a → t 共 2 + 1 + 3 = 6。','为什么不能在第一次看到 10 时停下？'])
lab('dij',['源点为 0，其他未知','取未确定点中距离最小者','对每条出边测试新距离，更短才同时改距离和前驱','确定终点后按前驱回溯'],S)}
if(has('bound')){
let N={根:[190,21],甲:[90,79],乙:[290,79],乙甲:[290,130]},E=[['根','甲','5'],['根','乙','8'],['乙','乙甲','2']]
let view=(n,q,u)=>diagram(Object.fromEntries(Object.entries(N).slice(0,n+1)),E.slice(0,n))+frame('候选队列　'+q+'　／　最好成本 '+u)
lab('bound',['求每个分支最低可能费用','先展开下界较小的分支','找到完整方案才收紧上界','下界不小于上界，剪去该支'],[
[0,view(0,'根','∞'),'人员一做甲乙分别花 5、8，人员二花 2、6。','暂时允许重复作业，至少花 5 + 2 = 7。','两人能都做甲吗？'],
[0,view(2,'乙 10，甲 11','∞'),'一做甲时，二只能做乙。反过来也一样。','甲支至少 5 + 6 = 11，乙支至少 8 + 2 = 10。','先取哪支？'],
[1,view(3,'乙甲 10，甲 11','∞'),'一做乙后，甲留给二。','生成完整叶子乙甲。','它能否作为可行上界？'],
[2,view(3,'甲 11','10'),'每人恰好一项且没有重复。','保存乙甲，实际代价 10。','甲支最好也要 11，值得继续吗？'],
[3,view(3,'空','10'),'11 ≥ 10。','剪去甲支，队列已空，最优值 10。','若要求全部最优解，等于上界的支要留下。']])}
if(has('mono')){
let A=[4,2,5,1,3,6,7],D=[],out=[],S=[]
function show(i){return table(['位置',...A.map((_,i)=>i)], [['值',...A.map((x,k)=>[x,k===i?'write':k<i&&k>=i-2?'read':''])]])+frame('候选（下标:值）　'+(D.map(k=>k+':'+A[k]).join('　')||'空')+'<br>已输出　'+(out.join('，')||'无'))}
S.push([0,show(-1),'窗口宽 3。','从空双端队列开始。','先来 4 时放在哪里？'])
for(let i=0;i<A.length;i++){if(D.length&&D[0]<i-2){let k=D.shift();S.push([0,show(i),'左界为 '+(i-2)+'。','下标 '+k+' 已过期，移除队首。','末尾候选是否更差？'])}
while(D.length&&A[D.at(-1)]>=A[i]){let k=D.pop();S.push([1,show(i),'新值 '+A[i]+' 不大于队尾 '+A[k]+'。','下标 '+k+' 更早过期，也没有更小，删掉。','还需继续比较队尾吗？'])}
D.push(i);if(i>=2)out.push(A[D[0]])
S.push([2,show(i),'新下标 '+i+' 从队尾进入。',i>=2?'队首就是最小值 '+A[D[0]]+'。':'窗口还没装满。','下一轮左端会越过谁？'])}
lab('mono',['检查队首是否落在窗口外','反复移除不比新值小的队尾','放入当前下标，窗口完整才报队首'],S)}
if(has('tree')){
let S=[];for(let i=0;i<=3;i++){
let r=nums(i+1,j=>[j,2**j,8/2**j,8,8*(j+1)])
let pic=nums(i+1,j=>'<div style="display:flex;gap:3px;margin:.32em 0">'+nums(2**j,()=>'<div class="write" style="flex:1;text-align:center">'+(8/2**j)+'</div>').join('')+'</div>').join('')
S.push([i===3?2:i===0?0:1,pic+table(['层','节点','规模','层代价','累计'],r),'第 '+i+' 层共有 '+2**i+' 个规模 '+8/2**i+' 的问题。','本层工作量 '+2**i+' × '+8/2**i+' = 8，累计 '+8*(i+1)+'。',i===3?'T(1)=1 已计入。减半三次共有四层。':'再拆一层，节点数和单个规模如何变？'])}
lab('tree',['根的非递归代价为 n','每点分两个子问题，规模减半','规模到 1，按每叶 1 计费并停止'],S)}
if(has('stack')){
let S=[],st=[],rows=[],total=0
S.push([0,frame('空栈，余额 0'),'初始势能取栈内元素个数。','一个元素对应一份将来的弹出费用。','入栈时该收多少？'])
for(let i=0;i<4;i++){let x=i<3?'压入 '+(i+1):'弹至多 10 个',cost=i<3?1:st.length,old=st.length;if(i<3)st.push(i+1);else st=[];total+=cost;rows.push([x,cost,st.length-old,cost+st.length-old,st.length]);S.push([i<3?1:2,table(['动作','实际','势能差','摊还','余额'],rows)+frame('栈底 → 栈顶　'+(st.join(' ')||'空')),'前余额 '+old+'，实际做 '+cost+' 次移动。','实际成本加势能差为 '+(cost+st.length-old)+'，累计实际 '+total+'。',i<3?'这笔余额足够将来弹出所有元素吗？':'实际 6，摊还也为 6。未用到概率。'])}
lab('stack',['势能等于当前栈高','压入时支付 1，另存 1','每弹一项花 1，同时释放 1'],S)}

if(has('rand')){
let V=['AB','AC','BA','BC','CA','CB'],S=[],seed=19,count=0
S.push([0,table(['第一件','第二件可选'],[['A','B 或 C'],['B','A 或 C'],['C','A 或 B']]),'从三件中等概率、不放回地选两件。','有序结果共 3 × 2 = 6 个。','只要求拿到 A 和 B，有几种顺序？'])
S.push([1,frame(V.map(x=>x==='AB'||x==='BA'?'<b class="write">'+x+'</b>':x).join('　')),'AB 与 BA 都满足。','理论概率 2/6 = 1/3。','抽六次就必有两次吗？'])
for(let i=1;i<=600;i++){seed=seed*16807%2147483647;let k=Math.floor(seed/2147483647*6),x=V[k];count+=+(k===0||k===2)
if([1,2,3,6,30,100,600].includes(i))S.push([2,table(['试验数','命中','频率','理论'],[[i,count,(count/i).toFixed(3),'1/3']])+frame('最近一次　'+x),'固定种子 19，均匀数所在区间决定六种结果之一。','累计 '+count+' / '+i+'，频率 '+(count/i).toFixed(3)+'。','频率可能暂时偏远，这会推翻理论吗？'])}
lab('rand',['枚举所有等可能顺序','数满足事件的结果，除以总数','用固定伪随机序列重复抽样，统计频率'],S)}
if(has('kmp')){
let T='abababaca',P='ababaca',F=[0,0,1,2,3,0,1],i=0,j=0,S=[]
function view(){return table(['文本',...T],[['模式',...nums(T.length,k=>[P[k-i+j]||'·',k===i?'write':k<i&&k>=i-j?'read':''])]])+frame('文本指针 i = '+i+'，已匹配 j = '+j)}
S.push([0,view(),'模式 ababaca，前缀表为 0、0、1、2、3、0、1。','两个指针都从 0 开始。','首字母相同会怎样？'])
while(i<T.length&&j<P.length){let r='文本位置 '+i+' 的 '+T[i]+' 对模式位置 '+j+' 的 '+P[j]+'。',same=T[i]===P[j],old=j;if(same){i++;j++}else if(j)j=F[j-1];else i++
S.push([same?1:2,view(),r,same?(j===P.length?'已匹配全部 7 个，起点 9 − 7 = 2。':'相同，两个指针都前进。'):'失配。已匹配 '+P.slice(0,old)+'，保留首尾重合 '+P.slice(0,j)+'，令 j = '+j+'，文本指针不动。','现在要比较哪两个位置？'])}
lab('kmp',['从 i = j = 0 起步','相同就同步前进，匹配完整时报告起点','失配且 j 非零则查前缀表，否则只前进文本指针'],S)}
if(has('reduce')){
let N={甲:[36,72],乙:[178,25],丙:[178,118],丁:[342,72]},E=[['甲','乙'],['甲','丙'],['乙','丙'],['丙','丁']]
function g(p){return diagram(N,E,p).replace(/<path fill="[^"]+" d="M[^"]+Z"\/>/g,'')+frame('原图边　甲乙、甲丙、乙丙、丙丁')}
lab('reduce',['输入无向图和独立集阈值 k','原图不变，把阈值换成顶点数减 k','取独立集的补集证明正向','取覆盖的补集证明反向'],[
[0,g([]),'四个顶点，想找至少 2 个互不相邻的点。','独立集问题 → 顶点覆盖问题。','若保留两个点不选，覆盖能有多大？'],
[1,g([]),'4 − 2 = 2。','问至多 2 个点能否碰到所有边，变换只改阈值。','甲、丁之间有边吗？'],
[2,g(['甲','丁']),'甲、丁组成独立集。','任一条边不可能两端都在这组里。','补集会碰到几条边？'],
[2,g(['乙','丙']),'取补集乙、丙。','四条边都至少有一端入选，得到大小 2 的覆盖。','如果从任意覆盖反推呢？'],
[3,g(['甲','丁']),'若补集中还有一条边，就没有覆盖它。','所以大小至多 2 的覆盖，必给出大小至少 2 的独立集。复制图只需线性时间。','用覆盖求解器能回答哪个问题？']])}
if(has('approx')){
let graph=(p)=>diagram({A:[40,75],B:[190,75],C:[340,75]},[['A','B'],['B','C']],p).replace(/<path fill="[^"]+" d="M[^"]+Z"\/>/g,'')
lab('approx',['找未覆盖边','选择两个端点并删掉相邻边','用不相交的代表边作下界'],[
[0,graph([]),'无向路径 A、B、C，两条边都未覆盖。','任选 AB 作代表边。','最优解至少要选几个端点？'],
[1,graph(['A','B']),'取 A 和 B，AB 与 BC 都被碰到。','可行解大小 2，已无边可选。','只选 B 是否够用？'],
[2,graph(['B']),'AB 迫使至少选 1，B 单独就能做到。','最优值为 1，算法值为 2，比值 2。一般情形下各代表边没有公共端点，最优解至少为代表边数。','多选的 A 是证明上界付出的代价。']])}
if(has('rent')){
let n=8,S=nums(n+1,i=>[i===n?2:i?1:0,frame(i<n?'第 '+(i+1)+' 天清晨，今天还要使用。':'雪融化了，季节结束。'),i?'上一个使用日已经结算。':'每天租 1，买断 5。总天数暂不告知。',i<n?'先根据已经看过的天数做决定。':'离线最优一开始就买，成本 5。','把已花的钱也算进去了吗？'])
lab('rent',['只使用已经揭示的信息','未购买则选择今日租或买，买后不再付费','结束后与离线最优比较'],S,(node,i,h,show)=>{
let root=$('.scene',node),next=$('[data-move="1"]',node),owned=h.slice(0,i).includes(5),cost=h.slice(0,i).reduce((s,x)=>s+x,0)
root.innerHTML+=frame('前 '+i+' 天付费　'+(h.slice(0,i).join(' + ')||'0')+' = '+cost+'<br>若现在结束，离线最优 '+Math.min(5,i)+(i===n?'，本局比值 '+(cost/5).toFixed(2):''))
if(i===n)return
next.disabled=true
for(let x of owned?[0]:[1,5]){let b=document.createElement('button');b.textContent=x===0?'已购买，揭示下一天':x===5?'买下 · 支付 5':'租一天 · 支付 1';b.onclick=()=>{h[i]=x;show(i+1);$('.lab .controls',node)?.focus()};root.append(b)}
})}
if(has('sg')){
let S=[],G=[]
for(let i=0;i<=6;i++){let moves=[1,2].filter(x=>x<=i).map(x=>i-x),v=moves.map(x=>G[x]),m=0;while(v.includes(m))m++
let N=Object.fromEntries(nums(i+1,k=>[String(k),[24+55*k,k%2?116:32]])),E=moves.map(x=>[String(i),String(x)])
G.push(m)
S.push([i?1:0,diagram(N,E,[String(i)])+table(['石子',...nums(7,k=>k)],[['SG',...nums(7,k=>[G[k]??'·',k===i?'write':moves.includes(k)?'read':''])]]),'拿走 1 或 2，可以到 '+(moves.join('、')||'空集')+'。','后继的值为 {'+v.join(', ')+'}，从 0 开始第一个缺数是 '+m+'。',m?'能走到哪个值为 0 的状态？':'对方的每一步都会走向非零状态吗？'])}
lab('sg',['终止状态无后继，最小缺数为 0','按堆大小递增，取所有后继值的最小非负缺数'],S)}
}
