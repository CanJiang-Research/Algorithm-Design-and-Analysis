# Chapter 05 — Graph Algorithms

> 中文章节：图算法

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-05-graph-algorithms.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


给三个城市 A、B、C 修路，AB 和 AC 长 2，BC 长 1。若希望从 A 到每座城市都最快，保留两条长度为 2 的直达路。若希望三座城市互通且总造价最低，只要保留 AB 和 BC，花费 3。此时 A 到 C 要走 3，已经比直达更远。

前一个目标决定**最短路树**，要求从源点出发到每个可达点都走最短的路。后一个目标决定**最小生成树**，要求用最小的总边权连接全部顶点。两种算法都可能每轮加入一个点，但“这个点对应的数字代表什么”完全不同。

把图记为 $G=(V,E)$，下文用 n 表示顶点数，m 表示边数。邻接表保存每个点能直接到达的邻居及边权，空间 $O(n+m)$。无向边通常在两个方向各存一次。邻接矩阵占 $O(n²)$，适合频繁查询某一对点的直接代价。初始化距离时，不可达用无穷表示，零权边本身是合法的。

> **本章材料**　课件 05 第 19–45 页的并查集、生成树与 Dijkstra，课件 10 第 24–25 页的 Bellman–Ford，课件 04 第 71 页，以及扫描资料中的最短路和树题。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[用松弛和前驱表还原路线](#用松弛和前驱表还原路线)　·　[点权、过路费和负权边改变了什么](#点权过路费和负权边改变了什么)　·　[负边问题按哪种次序计算](#负边问题按哪种次序计算)　·　[最小生成树的两种选边顺序](#最小生成树的两种选边顺序)　·　[树上的约束为何能一次遍历解决](#树上的约束为何能一次遍历解决)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [02 用 Dijkstra 求单源最短路并记录前驱](#02-用-dijkstra-求单源最短路并记录前驱) · [03 扫描讲义中的七点最短路](#03-扫描讲义中的七点最短路) · [08 用并查集合并与查询集合](#08-用并查集合并与查询集合) |
| **Core practice / 核心** | [01 同时有点权和边权的最短路](#01-同时有点权和边权的最短路) · [05 用 Bellman-Ford 处理负边](#05-用-bellman-ford-处理负边) · [09 用 Kruskal 手算七点图](#09-用-kruskal-手算七点图) · [10 用 Prim 从顶点零逐步扩张](#10-用-prim-从顶点零逐步扩张) |
| **Advanced / 提高** | [04 有过路费限制的最短路](#04-有过路费限制的最短路) · [06 用 SPFA 求最短路与检测负环](#06-用-spfa-求最短路与检测负环) · [11 相邻点不能同色的树上最多能有几个黑点](#11-相邻点不能同色的树上最多能有几个黑点) |
| **Extension / 拓展** | [07 负权边是否一定不能用 Floyd](#07-负权边是否一定不能用-floyd) · [12 用树的重心最小化最大连通块](#12-用树的重心最小化最大连通块) |

### 用松弛和前驱表还原路线

假设知道一条从 s 到 u 长 4 的路，边 u→v 长 3，就得到一条到 v 长 7 的候选。若旧记录是 10，改成 7，并写下 v 的前驱是 u。这一步叫**松弛**。每次成功改写后，记录仍对应一条真实走法。路径未知的点不能拿无穷标记直接参与加法。

用一张小有向图手推。边有 s→a 长 5、s→b 长 2、b→a 长 1、b→t 长 8、a→t 长 3。Dijkstra 从未确定的点中取暂定距离最小者，用它的出边更新邻点。

| 刚处理的点 | d[a] | d[b] | d[t] | 发生改变的前驱 |
|---|---:|---:|---:|---|
| s | 5 | 2 | ∞ | a、b 来自 s |
| b | 3 | 2 | 10 | a、t 都改为来自 b |
| a | 3 | 2 | 6 | t 改为来自 a |
| t | 3 | 2 | 6 | 无 |

沿前驱从 t 回读，得到 t、a、b、s，翻转后是 s→b→a→t。第一次把 t 加入候选时还有 10，直到它以有效的最小距离被取出，才适合提前结束。

为什么出队时就能确定？若存在一条更短路，沿它从 s 出发找第一个尚未确定的点。它的前驱早已确定，因此这条路到该点的前缀已经参加过松弛。边权非负，前缀代价不会比整条路更大，这与本轮取到的候选已经最小矛盾。顺序扫描选点用 $O(n²+m)$，稀疏图常用最小堆。

### 点权、过路费和负权边改变了什么

点权也计入长度时，规定每次进入 v 同时收取 w(v)，有向弧的新费用就是边长加终点点权。源点没有进入动作，初始值要设成 w(s)。这样逐步展开恰好每走过一条边算一次边费，每到一个点算一次点费。

若还要满足过路费预算，同一顶点可能出现“路程短、余钱少”和“路程长、余钱多”两种记录。假设到 a 最短走 2 公里却只剩 1 元，另一路走 4 公里剩 5 元，下一站要交 3 元。若只保留最短的 2 公里，就会误报无路。把状态扩展成 (顶点,余额)，路长用于比较，费用用于更新余额。题面要求付费前严格多于费用时，转移条件就是余额大于费用。

若边长允许负值，Dijkstra 的前缀论证失效。例如 s→a 为 2，s→b 为 5，b→a 为 −6。经 b 到 a 的代价是 −1，不能在看到 2 时提前确定 a。此时需要允许一个点在后续轮次再次改进。

### 负边问题按哪种次序计算

| 方法 | 阶段的含义 | 常用范围 |
|---|---|---|
| Bellman–Ford | 用上一轮的副本扩展一条边，第 k 轮得到至多 k 条边的最小代价 | 单源、负边、限制边数 |
| SPFA | 只把刚有改进、需要再检查出边的点放进队列 | 队列形式的松弛，最坏仍可能很慢 |
| Floyd | 第 k 轮允许前 k 个点作为中转点 | 一次求所有点对的距离 |

没有可达负环时，可以从最短走法中删去重复顶点间的非负环，保留至多 n−1 条边。Bellman–Ford 最多扫描 n−1 轮，时间 $O(nm)$。额外一轮仍可从有限距离严格改进，说明有源点可达的负环。检查全图时，可以加一个到所有点的零权超级源。负环只会让那些能进入该环、又能从环走到目的地的点对失去有限最短值。

Floyd 的核心更新是 $D[i,j]=\min(D[i,j],D[i,k]+D[k,j])$。k 在最外层，因为内层每个点对都要使用“上一阶段允许的中转点”这一共同前提。时间 $O(n³)$，空间 $O(n²)$。最终若 D[k,k]<0，就要检查哪些点对能经过这个负环。

### 最小生成树的两种选边顺序

将顶点分成两侧，连接两侧的边叫跨割边。若当前已选边都不跨这个割，可以安全加入其中一条最轻跨割边。取一棵包含已选边的最优树，若它没有这条边，把边加进去就产生一个环。环上必有另一条边跨回原侧，删掉那条边后仍连通，费用不会增加。

Kruskal 把全部边按权重排列，每次看端点是否已经连通。并查集让这一检查很快。每个集合是一棵有根树，查找时沿父指针找到代表，返回途中把路径上的点接到根上。合并时把较小的树挂到较大的树下。若两端的根已经相同，这条边会造成环，应跳过。总开销通常由排序的 $O(m \log m)$ 决定。

Prim 从一个点出发扩展连通区域。对每个树外点 v，保留从树内接入 v 的最低**单边费用**。沿 u→v 更新时，Prim 比较 w(u,v)，Dijkstra 比较 d[u]+w(u,v)。把章首三城的例子代入，看 B 加入以后 C 的记录是变为 1 还是仍为 2，就能检查自己写的是哪种算法。图不连通时不存在覆盖所有点的一棵生成树。

### 树上的约束为何能一次遍历解决

树中两点间只有一条简单路径。若要求相邻颜色必须不同，固定根的颜色后每条边都会翻转一次。将偶数深度和奇数深度的点分成两组，人数较多的一组涂黑即可。若只禁止黑黑相邻，父子都白也合法，就需改用选根与不选根的树形动态规划。

求重心时要先算完孩子再算父亲。设 size[u] 是以 u 为根的子树点数，删除 u 后，每个孩子子树各成一块，另外还有父亲方向的 n−size[u] 个点。若一棵九点树中 u 的孩子子树大小为 2、3，那么 $size[u]=6$，父亲方向还剩 3，最大块是 3。对每个点计算这个最大值，再取其中最小的，整棵树只需 $O(n)$ 时间。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–04 非负权最短路](#非负权最短路) | 取出当前最近的点后能否定值？同一点到达时的剩余预算是否重要？ | [同时有点权和边权的最短路](#01-同时有点权和边权的最短路) |
| [05–07 负边与全源最短路](#负边与全源最短路) | 只从一个起点出发，还是需要所有点对的距离？ | [负权边是否一定不能用 Floyd](#07-负权边是否一定不能用-floyd) |
| [08–10 最小生成树与并查集](#最小生成树与并查集) | 下一条边能否把两个分量接起来且不产生环？ | [用 Kruskal 手算七点图](#09-用-kruskal-手算七点图) |
| [11–12 树的染色与重心](#树的染色与重心) | 固定根后颜色是否唯一？删点后父亲一侧有多少顶点？ | [相邻点不能同色的树上最多能有几个黑点](#11-相邻点不能同色的树上最多能有几个黑点) |

### 非负权最短路

#### 01 同时有点权和边权的最短路

**题目**　无向图的边和点都有非负权，路径长度为沿途所有点和边的权重之和。求 s 到 t 的最短距离。

> **出处**　2018 秋 Q6 · 10 分 · 课件 05 第 41–47 页　·　[回看讲解](#点权过路费和负权边改变了什么)
>
> **原题要求**　起点、终点、中间点和边都要计费，题设权值非负。没有指定具体算法。

> **先想一步 / Try first:** 一条只含两个点的路径，点权 2 和 5，边权 3。总花费应该是多少？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 路径有点权和边权时，每走一步都会经过一条边并到达一个新位置。点的费用要在进入或离开时统一结算一次。

1. 非负权保证当前距离最小的未确定点可以永久定值。

**计算、证明与边界核对**

1. 结果 10。把到达点的费用并入每条进入它的边，再给源点单独记 2。若给每条边同时加两个端点，经过中间点时会重复计费。

**题目解析（Step-by-step analysis）**　约定进入顶点时收费。把 u 到 v 的路费和 v 的点费合并到同一条有向弧，反向走则收 u 的点费。源点没有进入动作，所以初始值必须单独包含源点费用。

在 s→a→t 上逐项展开应得到点 s、边 sa、点 a、边 at、点 t 五项。若给每条边都加上两端点权，a 会被算两次。先验证只有起点一个点的情形，最容易发现初始化错误。

**参考解答（Worked solution）**　每条无向边 uv 拆成两条有向弧。u→v 费用 w(uv)+w(v)，v→u 费用 w(uv)+w(u)。初始化 $dist[s]=w(s)$，其他为 +∞。用最小堆弹出距离最小者，跳过过期项，若经 u 到 v 更短则更新 dist[v]，记录前驱并入堆。

每走一步只支付边和新到顶点，起点已单独计费。例如 s、a、t 点权 2、3、1，sa、at 边权 1、2，走这条路的总成本为 2+4+3=**9**。当 $s=t$时直接得起点权。

所有弧权非负，若最先弹出的未确定点还能更短，那条路径离开已确定集合的第一步早已给出更小的候选，矛盾。带位置索引的堆时间 $O((V+E) \log V)$，额外空间 $O(V)$。示例使用允许重复入堆的优先队列，在弹出时跳过旧距离，最多产生 $O(E+1)$ 条记录，时间 $O(V+(E+1) \log(E+2))$，额外空间 $O(V+E)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　g[u] 存 (邻点,边长)，无向边存两次。输入每个点的权重，含起点和终点。不可达为 INF。

```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vl = vector<ll>;
using pii = pair<int, int>;

using Graph = vector<vector<pii>>;

ll vertexDistance(const Graph& g, const vl& w, int s, int t) {
    using Item = pair<ll, int>;
    priority_queue<Item, vector<Item>, greater<Item>> q;
    vl d(g.size(), INF);
    d[s] = w[s];
    q.emplace(d[s], s);
    while (!q.empty()) {
        auto [cost, u] = q.top();
        q.pop();
        if (cost != d[u]) continue;
        if (u == t) return cost;
        for (auto [v, len] : g[u])
            if (cost + len + w[v] < d[v]) {
                d[v] = cost + len + w[v];
                q.emplace(d[v], v);
            }
    }
    return INF;
}

int main() {
    Graph g{{{1, 1}}, {{0, 1}, {2, 2}}, {{1, 2}}};
    cout << vertexDistance(g, {2, 3, 1}, 0, 2) << endl;
    return 0;
}
```

**运行结果**　两条边共花 3，三个顶点共花 6。

```text
9
```

</details>

#### 02 用 Dijkstra 求单源最短路并记录前驱

**题目**　边为 0→1(10)、0→3(30)、0→4(100)、1→2(50)、3→2(20)、2→4(10)。求 0 到 4 的最短路线。

> **练习来源**　课件 05 第 43–45 页 · 扫描资料第 7 页　·　[回看讲解](#用松弛和前驱表还原路线)

> **先想一步 / Try first:** 先处理 0 的所有出边，写下下一次应确定的点。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. Dijkstra 在非负边权图上求单源最短路。暂定距离是目前已找到的路径长度，确定的距离则不会被后续路径改小。

**计算、证明与边界核对**

1. 1 的距离是 10，先确定它。它给 2 的候选为 60，之后 3 又把它改为 50，最后 4 由 100 变为 60。

**题目解析（Step-by-step analysis）**　每轮找未确定点中距离最小的 u，尝试用到 u 的距离加边权来改进邻点。只有真的改短时才把前驱一并改成 u。非负边保证绕到其他未确定点再回来不会更短。

从 0 直接到 4 得 100。经 1 到 2 先得到 60，随后经 3 到 2 可改成 50，因此 2 的前驱也要从 1 改为 3。最后检查 2→4，不能在第一次见到终点时就停。

**参考解答（Worked solution）**　初值 $d[0]=0$。弹出 0 后得到 1、3、4 的距离 10、30、100。弹出 1 把 2 更新到 60。弹出 3 把 2 改到 50。弹出 2 把 4 改到 60。最终按编号的距离为 **[0,10,50,30,60]**。沿前驱 4←2←3←0 反读得到 0→3→2→4。稠密图用数组每轮扫描最小值为 $O(V²)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　Graph 是邻接表类型。返回距离表与前驱，未访问到的距离为 INF。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using pii = pair<int, int>;

using Graph = vector<vector<pii>>;

pair<vl, vi> dijkstra(const Graph& g, int s) {
    int n = g.size();
    vl d(n, INF);
    vi pre(n, -1), done(n);
    d[s] = 0;
    for (int k = 0; k < n; k++) {
        int u = -1;
        for (int i = 0; i < n; i++)
            if (!done[i] && (u < 0 || d[i] < d[u])) u = i;
        if (u < 0 || d[u] == INF) break;
        done[u] = 1;
        for (auto [v, w] : g[u])
            if (d[u] + w < d[v]) {
                d[v] = d[u] + w;
                pre[v] = u;
            }
    }
    return {d, pre};
}

template <class Range> void show(const Range& row) {
    bool first = true;
    for (const auto& x : row) {
        if (!first) cout << ' ';
        cout << x;
        first = false;
    }
    cout << '\n';
}

int main() {
    Graph g{{{1, 10}, {3, 30}, {4, 100}}, {{2, 50}}, {{4, 10}}, {{2, 20}}, {}};
    auto [dist, parent] = dijkstra(g, 0);
    cout << dist[4] << endl;
    vi path;
    for (int x = 4; x != -1; x = parent[x]) path.push_back(x);
    reverse(path.begin(), path.end());
    show(path);
    return 0;
}
```

**运行结果**　第一行是最短距离，第二行由终点沿前驱回溯后翻转得到。

```text
60
0 3 2 4
```

</details>

#### 03 扫描讲义中的七点最短路

**题目**　源点为 0。有向边 01、02、04、06、15、16、23、34、45、56 的权依次为 13、8、30、32、9、7、5、6、2、17，求各点距离。

> **练习来源**　扫描资料第 36 页　·　[回看讲解](#用松弛和前驱表还原路线)

> **先想一步 / Try first:** 找出第一个能把到 3 距离降到 13 的中间点。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最短路树记录从同一源到各点的最短路线。相同的暂定距离可能产生多种合法处理顺序，但不会改变距离表。

**计算、证明与边界核对**

1. 先取 2。后来 1 和 3 的距离相同，交换两者的处理顺序仍要得到相同最短距离，不能用前驱唯一性来验算。

**题目解析（Step-by-step analysis）**　手算时给每个点留一列，确定一点就写一行。只更新由本轮确定点出发的有向边。没有改变的值照抄。遇到并列可先处理编号小的点，并在表旁写明规则。

从 0 出发，2 以距离 8 最早确定。通过 2→3 得到 13，刚好与 1 并列。沿 1→6 能把 32 降到 20，沿 3→4 能把 30 降到 19。两条改进互不依赖。

**参考解答（Worked solution）**　先确定 2，把 3 改为 13。1、3 同为 13，可先确定 1，将 5、6 更新至 22、20。再由 3 将 4 更新至 19，4 把 5 改为 21。6、5 依次确定，距离向量 **[0,13,8,13,19,21,20]**，去 5 走 0→2→3→4→5。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　使用 dijkstra，数据直接写入函数。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using pii = pair<int, int>;

using Graph = vector<vector<pii>>;

pair<vl, vi> dijkstra(const Graph& g, int s) {
    int n = g.size();
    vl d(n, INF);
    vi pre(n, -1), done(n);
    d[s] = 0;
    for (int k = 0; k < n; k++) {
        int u = -1;
        for (int i = 0; i < n; i++)
            if (!done[i] && (u < 0 || d[i] < d[u])) u = i;
        if (u < 0 || d[u] == INF) break;
        done[u] = 1;
        for (auto [v, w] : g[u])
            if (d[u] + w < d[v]) {
                d[v] = d[u] + w;
                pre[v] = u;
            }
    }
    return {d, pre};
}

vl sevenDistances() {
    Graph g = {{{1, 13}, {2, 8}, {4, 30}, {6, 32}},
               {{5, 9}, {6, 7}},
               {{3, 5}},
               {{4, 6}},
               {{5, 2}},
               {{6, 17}},
               {}};
    return dijkstra(g, 0).first;
}

template <class Range> void show(const Range& row) {
    bool first = true;
    for (const auto& x : row) {
        if (!first) cout << ' ';
        cout << x;
        first = false;
    }
    cout << '\n';
}

int main() {
    show(sevenDistances());
    return 0;
}
```

**运行结果**　数组下标按顶点 0 至 6 排列，源点距离为 0。

```text
0 13 8 13 19 21 20
```

</details>

#### 04 有过路费限制的最短路

**题目**　无向图每条边长 t(e)，每个顶点收 r(v) 元，起始有 R 元。经过顶点时身上的钱必须严格大于费用。求 s 到 d 的最短可行路程。

> **练习来源**　课件 04 第 71 页 · 课件 04e 第 71 页　·　[回看讲解](#点权过路费和负权边改变了什么)

> **先想一步 / Try first:** 如果钱包恰有 5，顶点收费也是 5，允许经过吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 资源受限最短路同时考虑路程和可用余额。同一个顶点带不同余额到达，接下来能走的边可能不同。

1. 到同一顶点时剩余预算不同，后面能走的路也不同。

**计算、证明与边界核对**

1. 严格大于才行。用大于等于会额外放行余额为零的路径。记录余额后，还要在起点按题目约定扣费。

**题目解析（Step-by-step analysis）**　把每个顶点按余额分层。边长计入目标距离，过路费从余额中扣除。只在支付条件成立时向下一状态连边。终点可能出现在多个余额层，要在所有可达层中选距离最小的。

路长 3、目的地收费 2，题意要求支付前余额严格大于 2。带 2 元无法进入，带 3 元则能到达且余 1 元。这个边界例子能检验程序是否误用了大于等于。

**参考解答（Worked solution）**　设费用和预算为非负整数，路长非负。建状态 (u,b) 表示到 u 后剩 b 元。若 b>r(v)，从 (u,b) 向 (v,b−r(v)) 连边，长度 t(u,v)。无向边两向处理。

若起点也收费，先检验 R>r(s)，从 (s,R−r(s)) 出发。若起点免费则从 (s,R) 出发。跑 Dijkstra，答案是所有 (d,b) 的最小距离，不可达报无解。若题意允许恰好付完，把 > 换为 ≥。

例如到 u 的短路只剩 1 元、长路剩 5 元，下个点收费 2 元，只有长路能走。每条状态路径都精确记录扣费，反过来每条可行路线也能映到状态图。堆实现时间 $O((R+1)(V+E) \log((R+1)V))$，按需生成邻边可省建图空间。

代码把每种余额都视作独立状态。堆中条目为 (路程,顶点,余额)，因此相同顶点的不同余额不会互相覆盖。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　Graph 为邻接表。默认起点免费，chargeStart 为真则先支付起点。无可行路线返回 INF。

```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using pii = pair<int, int>;
using Matrix = vector<vl>;

using Graph = vector<vector<pii>>;

ll tollRoute(const Graph& g, const vi& fee, int R, int s, int t,
             bool chargeStart = false) {
    Matrix d(g.size(), vl(R + 1, INF));
    if (chargeStart) {
        if (R <= fee[s]) return INF;
        R -= fee[s];
    }
    using State = tuple<ll, int, int>;
    priority_queue<State, vector<State>, greater<State>> q;
    q.emplace(0, s, R);
    d[s][R] = 0;
    while (!q.empty()) {
        auto [x, u, b] = q.top();
        q.pop();
        if (d[u][b] != x) continue;
        if (u == t) return x;
        for (auto [v, w] : g[u])
            if (b > fee[v]) {
                int k = b - fee[v];
                if (x + w < d[v][k]) {
                    d[v][k] = x + w;
                    q.emplace(x + w, v, k);
                }
            }
    }
    return INF;
}

int main() {
    Graph g{{{1, 3}}, {{0, 3}}};
    for (int money : {2, 3}) {
        ll d = tollRoute(g, {0, 2}, money, 0, 1);
        if (d == INF)
            cout << "无解" << endl;
        else
            cout << d << endl;
    }
    return 0;
}
```

**运行结果**　两次初始余额分别为 2 和 3，起点免费，终点收费 2。

```text
无解
3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 负边与全源最短路

#### 05 用 Bellman-Ford 处理负边

**题目**　给有向边 $st=6$、$sy=7$、$tx=5$、$ty=8$、$tz=−4$、$xt=−2$、$yx=−3$、$yz=9$、$zs=2$、$zx=7$。求从 s 出发的最短距离。

> **练习来源**　课件 10 第 24–25 页 · 扫描资料第 7 页　·　[回看讲解](#负边问题按哪种次序计算)

> **先想一步 / Try first:** 从 $s$ 到 $y$ 再到 $x$，当前路径费用是多少？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 负权边可能让较晚发现的路线改进较早访问的点。Bellman–Ford 按允许使用的边数逐轮放宽路径。

1. 每轮允许多走一条边，第 $V$ 轮还能改善时检查负环。

**计算、证明与边界核对**

1. 7 加上 $-3$ 为 4。再经过 $x$ 到 $t$ 的 $-2$，可以把 $t$ 从 6 降到 2。负边使首次找到的路径不能直接定案。

**题目解析（Step-by-step analysis）**　第零轮只有源点可达。每轮保留旧值，同时尝试在旧路径末尾接一条边。若用旧表读、新表写，轮数就和最多允许的边数一致。没有可达负环时，总能选出不重复顶点的最短路线。

s 到 t 直接花 6。沿 s→y→x→t 却只需 7−3−2=2。这个改进要到第三轮才出现，第四轮才能继续从 t 走到 z。若把 t 在第一轮就永久确定，会漏掉后续改进。

**参考解答（Worked solution）**　初值 $d[s]=0$，其他 +∞。重复 V−1 轮扫描所有边 uv，若 d[u] 有限就尝试用 d[u]+w(uv) 降低 d[v]，无变化可停。用上一轮的副本更新时，每轮后 d 依次是至多再多用一条边的最短距离。

按 (s,t,x,y,z) 顺序，第一轮 (0,6,∞,7,∞)，第二轮 (0,6,4,7,2)，第三轮 (0,2,4,7,2)，第四轮 **(0,2,4,7,−2)**。到 z 走 s→y→x→t→z。

没有可达负环时可删环取简单最短路，至多 V−1 条边。若再扫描仍可严格改善，就存在源点可达的负环。时间 $O(VE)$，额外空间 $O(V)$。若题目另限最多 k 条边，就用副本恰好迭代 k 轮。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每条边为 (起点,终点,权重)。逐轮用旧表松弛，有源点可达的负环时返回 nullopt。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <optional>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vl = vector<ll>;

optional<vl> bellman(int n, const vector<tuple<int, int, int>>& edges, int s) {
    vl d(n, INF);
    d[s] = 0;
    for (int k = 1; k <= n; k++) {
        vl next = d;
        for (auto [u, v, w] : edges)
            if (d[u] != INF) next[v] = min(next[v], d[u] + w);
        if (next == d) return d;
        if (k == n) return nullopt;
        d.swap(next);
    }
    return d;
}

template <class Range> void show(const Range& row) {
    bool first = true;
    for (const auto& x : row) {
        if (!first) cout << ' ';
        cout << x;
        first = false;
    }
    cout << '\n';
}

int main() {
    auto d = bellman(5,
                     {{0, 1, 6},
                      {0, 3, 7},
                      {1, 2, 5},
                      {1, 3, 8},
                      {1, 4, -4},
                      {2, 1, -2},
                      {3, 2, -3},
                      {3, 4, 9},
                      {4, 0, 2},
                      {4, 2, 7}},
                     0);
    if (d)
        show(*d);
    else
        cout << "存在可达负环" << endl;
    return 0;
}
```

**运行结果**　结果依次对应 s、t、x、y、z。

```text
0 2 4 7 -2
```

</details>

#### 06 用 SPFA 求最短路与检测负环

**题目**　含负权的有向图中，怎样用队列松弛求单源最短路？若要查整张图有无负环，如何初始化？

> **练习来源**　扫描资料第 8 页　·　[回看讲解](#负边问题按哪种次序计算)

> **先想一步 / Try first:** 画一个与起点不连通的负环，单源初始化能发现它吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. SPFA 用队列保存距离刚被改小、出边可能需要重新检查的顶点。一个点出队后仍可能再次入队。

1. 只有距离变小的点才需要再次检查它的出边。

**计算、证明与边界核对**

1. 若环中距离始终为无穷就不会进入队列。检测全图时可增设零边超级源，或让所有点初值为零并入队。

1. $\mathrm{dist}[s]=0$，其余 $+\infty $，$s$ 入队。弹出 $u$ 并清除在队标记。若 $\mathrm{dist}[u]+w(u,v)<\mathrm{dist}[v]$ 就更新 $\mathrm{dist}[v]$，令 $\mathrm{len}[v]=\mathrm{len}[u]+1$ 表示该次改进路径的边数。若 $v$ 未在队列就入队。

1. 当改进路径达到 $V$ 条边时出现重复顶点。严格改善说明其中出现负环，应终止并报告。仅从 $s$ 出发只能发现可达负环。要检测全图，等价于添零权超级源，把所有点初距设 0 并全部入队。例 $A\to B$ 为 $-3$，$B\to A$ 为 1，绕一圈会下降 2。无负环且队空时所有边均不能松弛，距离最优。常用最坏时间界 $O(VE)$，空间 $O(V+E)$。

**题目解析（Step-by-step analysis）**　距离没有变化时，重复扫描其出边不会带来新结果。松弛成功后给邻点排队，并用在队标记避免重复排入。负环检测要记录这次改进所代表的路径边数，和节点当前排在队列的什么位置无关。

设 0 孤立，1→2 权重 −2，2→1 权重 1。绕一圈花 −1，能无限降低距离。从 0 开始却看不到这两条边。若问题问全图是否有负环，必须让每个连通部分都能被检查。

**参考解答（Worked solution）**　$dist[s]=0$，其余 +∞，s 入队。弹出 u 并清除在队标记。若 dist[u]+w(u,v)<dist[v] 就更新 dist[v]，令 $len[v]=len[u]+1$表示该次改进路径的边数。若 v 未在队列就入队。

当改进路径达到 V 条边时出现重复顶点。严格改善说明其中出现负环，应终止并报告。仅从 s 出发只能发现可达负环。要检测全图，等价于添零权超级源，把所有点初距设 0 并全部入队。例 A→B 为 −3，B→A 为 1，绕一圈会下降 2。无负环且队空时所有边均不能松弛，距离最优。常用最坏时间界 $O(VE)$，空间 $O(V+E)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　Graph 为邻接表。$s≥0$时求单源最短路，$s=−1$时从所有点同时出发检验全图负环。发现负环返回 nullopt。

```cpp
#include <iostream>
#include <optional>
#include <queue>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using pii = pair<int, int>;

using Graph = vector<vector<pii>>;

optional<vl> spfa(const Graph& g, int s) {
    int n = g.size();
    vi len(n), in(n);
    vl d(n, INF);
    queue<int> q;
    for (int i = 0; i < n; i++)
        if (s < 0 || i == s) {
            q.push(i);
            in[i] = 1;
            d[i] = 0;
        }
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        in[u] = 0;
        for (auto [v, w] : g[u])
            if (d[u] + w < d[v]) {
                d[v] = d[u] + w;
                len[v] = len[u] + 1;
                if (len[v] >= n) return nullopt;
                if (!in[v]) {
                    in[v] = 1;
                    q.push(v);
                }
            }
    }
    return d;
}

template <class Range> void show(const Range& row) {
    bool first = true;
    for (const auto& x : row) {
        if (!first) cout << ' ';
        cout << x;
        first = false;
    }
    cout << '\n';
}

int main() {
    auto d = spfa({{}, {{2, -2}}, {{1, 1}}}, -1);
    if (d)
        show(*d);
    else
        cout << "存在负环" << endl;
    return 0;
}
```

**运行结果**　即使顶点 0 孤立，全图检查仍能发现 1、2 之间的负环。

```text
存在负环
```

</details>

#### 07 负权边是否一定不能用 Floyd

**题目**　判断“Floyd 算法不可求带负权图的最短路径”，并说明适用条件。

> **出处**　2020 南京 Q1b · 2 分 · 扫描资料第 8 页　·　[回看讲解](#负边问题按哪种次序计算)
>
> **原题要求**　判断并说明负权边与负环的区别。

> **先想一步 / Try first:** 两点间只有一条权为 $-1$ 的单向边，存在最短路吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. Floyd 把“路径中间允许出现哪些点”作为阶段。加入一个新中转点后，每对端点都可能得到更短路线。

1. 最外层循环枚举本轮刚允许经过的中转点。

**计算、证明与边界核对**

1. 存在，边本身就是最短路。要让距离无下界，需要能从起点进入负环，绕任意次后又能走到所问终点。

1. 例 $A\to B=4$，$B\to C=-2$，$A\to C=5$，通过 $B$ 得 **2**。最终若 $D[k,k]<0$，能从 $i$ 到 $k$ 再到 $j$ 的点对没有有限最短距离。时间 $O(V^{3})$，空间 $O(V^{2})$。普通无向负边可来回走成负环，要特别说明。

**题目解析（Step-by-step analysis）**　允许经过 k 时，比较原距离和 i→k、k→j 两段之和。让 k 位于最外层，才能保证更新前这两段已考虑此前全部中转点。若任一段不可达，不能拿无穷标记去参与普通加减。

0→2 直接长 4，经 1 的两边长 −2 和 3，合计 1。这个有负边的无环例子已经推翻“负边一定不能用”。若某点能经负环回到自身，反复绕圈才会使相关最短值无下界。

**参考解答（Worked solution）**

**错**。D[i,i] 先设 0，其他为 +∞，用直接边取最小值。按 k、i、j 三重循环，在两段可达时令 `D[i,j]=min(D[i,j],D[i,k]+D[k,j])`。允许的中转点从前 k−1 个增加到前 k 个，最优路线要么不用 k，要么在 k 处分成两条已有的路径。

例 A→$B=4$，B→$C=−2$，A→$C=5$，通过 B 得 **2**。最终若 D[k,k]<0，能从 i 到 k 再到 j 的点对没有有限最短距离。时间 $O(V³)$，空间 $O(V²)$。普通无向负边可来回走成负环，要特别说明。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　判断题先写理由。此函数额外验证负边，输入矩阵对角线为 0，无边为 INF。负环能影响的点对标为 −INF。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vl = vector<ll>;
using Matrix = vector<vl>;

Matrix floyd(Matrix d) {
    int n = d.size();
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            if (d[i][k] < INF)
                for (int j = 0; j < n; j++)
                    if (d[k][j] < INF)
                        d[i][j] = max(-INF, min(d[i][j], d[i][k] + d[k][j]));
    for (int k = 0; k < n; k++)
        if (d[k][k] < 0)
            for (int i = 0; i < n; i++)
                if (d[i][k] != INF)
                    for (int j = 0; j < n; j++)
                        if (d[k][j] != INF) d[i][j] = -INF;
    return d;
}

int main() {
    auto d = floyd({{0, -2, 4}, {INF, 0, 3}, {INF, INF, 0}});
    cout << d[0][2] << endl;
    return 0;
}
```

**运行结果**　从 0 经 1 到 2 的距离为 −2+3=1。

```text
1
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 最小生成树与并查集

#### 08 用并查集合并与查询集合

**题目**　集合 S₁={0,6,7,8}，S₂={1,4,9}，如何合并并快速回答两个元素是否同组？

> **练习来源**　课件 05 第 19–26 页 · 扫描资料第 34 页　·　[回看讲解](#最小生成树的两种选边顺序)

> **先想一步 / Try first:** 合并集合前先找到 6 和 4 各自的根。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 并查集维护互不相交的集合。每棵树的根代表一个集合，判断两元素是否同组只需比较它们的根。

1. 根代表连通分量，合并前先找到两边的根。

**计算、证明与边界核对**

1. 根可能由实现选择。连接根以后 6 和 4 应同组，若只改一个非根的父亲，可能把原集合的一部分留在外面。

**题目解析（Step-by-step analysis）**　合并前顺着父指针找到两棵树的根，根相同就不再连接。小树挂到大树下能限制高度，查找时再把沿途节点直接连到根，后续查询会更短。

先分别把 6、7、8 连入 0 所在集合，把 4、9 连入 1 所在集合。查询 7 和 9 得到不同根。只连接两棵树的根，再查询就已同组，不必把第一组每个元素重新编号。

**参考解答（Worked solution）**　初始每个元素为根，父数组用负数存根的集合大小。find(x) 沿父指针到负值处，回程把路径上的节点直接指向根。union(x,y) 取两根，若不同则小树挂到大树，并把大小相加。

若两根是 0、4，合并前 $parent[0]=−4$、$parent[4]=−3$，合并后 $parent[0]=−7$、$parent[4]=0$。于是 $find(8)=find(9)=0$。同根等价于两者间已有连接。初始化 $O(n)$，按大小合并加路径压缩，m 次操作总计 $O(n+mα(n))$，空间 $O(n)$，α 为反阿克曼函数。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　先对每组的首元素与其余元素执行 join，再用 same 查询。

```cpp
#include <iostream>
#include <iterator>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

struct DSU {
    vi p, size;

    explicit DSU(int n) : p(n), size(n, 1) { iota(p.begin(), p.end(), 0); }

    int root(int u) { return p[u] == u ? u : p[u] = root(p[u]); }

    bool same(int u, int v) { return root(u) == root(v); }

    bool join(int u, int v) {
        u = root(u);
        v = root(v);
        if (u == v) return false;
        if (size[u] < size[v]) swap(u, v);
        p[v] = u;
        size[u] += size[v];
        return true;
    }
};

int main() {
    DSU u(10);
    for (int v : {6, 7, 8}) u.join(0, v);
    for (int v : {4, 9}) u.join(1, v);
    cout << boolalpha << u.same(7, 9) << endl;
    u.join(0, 1);
    cout << u.same(7, 9) << endl;
    return 0;
}
```

**运行结果**　第一行表示合并前的查询，第二行表示合并后的查询。

```text
false
true
```

</details>

#### 09 用 Kruskal 手算七点图

**题目**　无向图的边与权为 05(10)、23(12)、16(14)、12(16)、36(18)、34(22)、46(24)、45(25)、01(28)。求最小生成树。

> **练习来源**　课件 05 第 27–40 页 · 扫描资料第 35 页 · 扫描资料第 36 页　·　[回看讲解](#最小生成树的两种选边顺序)

> **先想一步 / Try first:** 从权 10 的边开始，先连四条最轻的边。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最小生成树用恰好 $V-1$ 条边连通全部顶点且总权最小。Kruskal 从孤立点开始，每次选择连接不同分量的最轻边。

**计算、证明与边界核对**

1. 此时 3 经 2、1 可到 6。再取 36 会闭环，因此跳过。连通七点只需接受六条边，扫描次数却可能多于六次。

**题目解析（Step-by-step analysis）**　若候选边两端已经连通，再加它会形成环。若分属两块，它是当前能跨出其中一个分量的最轻边之一。可在某棵最优树中换掉跨同一切分的较重边，保持连通且不增加费用。

依次收下权重 10、12、14、16 的边后，顶点 3 已可沿 3→2→1→6 到达 6。因此权重 18 的边虽然排在下一位，也不能收。继续挑到七点间恰有六条树边为止。

**参考解答（Worked solution）**　排序后以并查集维护分量。前四条 05、23、16、12 都取。36 的两端已由 3–2–1–6 相连，跳过。取 34。46 成环跳过。取 45，七点已有六条边，停止。总权 **10+12+14+16+22+25=99**。

每条被选边都是当前某分量与外界之间的最轻边之一。若某棵最优树没有它，加上它后形成环，删去环上另一条跨同一割的边，不会变贵。归纳得最优。时间 $O(E \log E)$，并查集 $O(V)$ 空间。若结束不足 V−1 条说明不连通。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 DSU。输入为 (边权,端点,端点)，返回总权和选中的边。不连通返回 nullopt。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <optional>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using pii = pair<int, int>;

struct DSU {
    vi p, size;

    explicit DSU(int n) : p(n), size(n, 1) { iota(p.begin(), p.end(), 0); }

    int root(int u) { return p[u] == u ? u : p[u] = root(p[u]); }

    bool same(int u, int v) { return root(u) == root(v); }

    bool join(int u, int v) {
        u = root(u);
        v = root(v);
        if (u == v) return false;
        if (size[u] < size[v]) swap(u, v);
        p[v] = u;
        size[u] += size[v];
        return true;
    }
};

optional<pair<ll, vector<pii>>> kruskal(int n, vector<tuple<int, int, int>> edges) {
    sort(edges.begin(), edges.end());
    DSU d(n);
    ll sum = 0;
    vector<pii> tree;
    for (auto [w, u, v] : edges)
        if (d.join(u, v)) {
            tree.emplace_back(u, v);
            sum += w;
        }
    if (int(tree.size()) != n - 1) return nullopt;
    return pair{sum, tree};
}

int main() {
    auto tree = kruskal(7, {{10, 0, 5},
                            {12, 2, 3},
                            {14, 1, 6},
                            {16, 1, 2},
                            {18, 3, 6},
                            {22, 3, 4},
                            {24, 4, 6},
                            {25, 4, 5},
                            {28, 0, 1}});
    if (!tree) {
        cout << "不连通" << endl;
        return 0;
    }
    cout << tree->first << endl;
    for (auto [u, v] : tree->second) cout << u << " " << v << endl;
    return 0;
}
```

**运行结果**　第一行是总权，后面每行是一条入选边的两个端点。

```text
99
0 5
2 3
1 6
1 2
3 4
4 5
```

</details>

#### 10 用 Prim 从顶点零逐步扩张

**题目**　用 Prim 处理扫描资料中的七点图。边与权为 05(10)、23(12)、16(14)、12(16)、36(18)、34(22)、46(24)、45(25)、01(28)。

> **练习来源**　期末考试分析 · 扫描资料第 9 页　·　[回看讲解](#最小生成树的两种选边顺序)

> **先想一步 / Try first:** 从顶点 0 出发，用笔划出当前已选点与外部的分界。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. Prim 始终维护一棵连通的局部树，每轮只从树内到树外的边中挑最轻的一条。

1. 始终从已经连好的点出发，只比较下一条边的权重。

**计算、证明与边界核对**

1. 第一条可取 05。随后只能比较跨越分界的边，即使 23 更短，若两端都未加入就不能取。最终总权重可用另一种生成树算法复核。

**题目解析（Step-by-step analysis）**　给每个树外点记一条接入树的最便宜边。新点入树后，用它的出边更新其他点的接入成本。这里比较的是一条边的权重，不能像求最短路那样累加从起点到当前点的距离。

从 0 开始能选 05 或 01，先选权重 10 的 05。此时 23 虽然只重 12，却与当前树没有相接。真正可选的是 54 与 01，先把 4 接进来，再重新比较跨边。

**参考解答（Worked solution）**　从 0 出发。对每个外部点保存它接到树上的最小边权及对应端点。每轮取最小者加入，再更新新点的邻居。依次取 **05、54、43、32、21、16**，总权 10+25+22+12+16+14=**99**。

每次选的都是树内与树外这一割上最轻的边，可用换边证明安全。邻接矩阵 $O(V²)$，邻接表配索引堆 $O((E+V) \log V)$。与 Dijkstra 容易混淆之处在于 Prim 更新用 w(u,v)，无需加源点到 u 的路径长度。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　Graph 为邻接表，无向边存两次。返回总权及加入顺序，不连通返回 nullopt。

```cpp
#include <functional>
#include <iostream>
#include <optional>
#include <queue>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using pii = pair<int, int>;

using Graph = vector<vector<pii>>;

optional<pair<ll, vector<pii>>> prim(const Graph& g) {
    using E = tuple<int, int, int>;
    priority_queue<E, vector<E>, greater<E>> q;
    q.emplace(0, 0, -1);
    vi used(g.size());
    ll sum = 0;
    vector<pii> tree;
    while (!q.empty()) {
        auto [w, u, p] = q.top();
        q.pop();
        if (used[u]) continue;
        used[u] = 1;
        sum += w;
        if (p >= 0) tree.emplace_back(p, u);
        for (auto [v, c] : g[u])
            if (!used[v]) q.emplace(c, v, u);
    }
    if (tree.size() + 1 != g.size()) return nullopt;
    return pair{sum, tree};
}

int main() {
    Graph g(7);
    vector<tuple<int, int, int>> edges{{10, 0, 5}, {12, 2, 3}, {14, 1, 6},
                                       {16, 1, 2}, {18, 3, 6}, {22, 3, 4},
                                       {24, 4, 6}, {25, 4, 5}, {28, 0, 1}};
    for (auto [w, u, v] : edges) {
        g[u].emplace_back(v, w);
        g[v].emplace_back(u, w);
    }
    auto tree = prim(g);
    if (!tree) {
        cout << "不连通" << endl;
        return 0;
    }
    cout << tree->first << endl;
    for (auto [u, v] : tree->second) cout << u << " " << v << endl;
    return 0;
}
```

**运行结果**　第一行是总权，后面按接入树的顺序列边。可以和 Kruskal 的结果核对总权。

```text
99
0 5
5 4
4 3
3 2
2 1
1 6
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 树的染色与重心

#### 11 相邻点不能同色的树上最多能有几个黑点

**题目**　以 r 为根的树，每个节点涂黑或白，相邻节点颜色必须不同。求黑点尽可能多的着色方案。

> **出处**　2017 秋 Q6 · 15 分 · 课件 04 第 70 页 · 扫描资料第 9 页　·　[回看讲解](#树上的约束为何能一次遍历解决)
>
> **原题要求**　原题要求相邻点异色，并最大化黑点数。父子同为白色也违反题意。

> **先想一步 / Try first:** 以任意一点为根，把与它相距一条边和两条边的点分堆。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 树上相邻点必须异色时，一旦固定根的颜色，沿每条边翻转一次颜色就决定了所有点。

1. 连通树的根颜色一旦确定，所有节点的颜色就都确定了。

**计算、证明与边界核对**

1. 相邻必须异色，奇偶层的分组一旦确定就只能整体换色。若把白白相邻也当成可行，得到的是另一道树上独立集题。

**题目解析（Step-by-step analysis）**　树上任意两点之间只有一条简单路径。每个点若距根偶数条边就与根同色，奇数条则相反。一次遍历把点分成两个数组，将人数较多的一组涂黑即可。

根 0 和孩子 1、2 构成的小树中，根黑得到一个黑点，根白得到两个。若试图让父亲和孩子都白来腾出其他黑点，就违反了本题的双向限制。输出时应给出选中的整组节点。

**参考解答（Worked solution）**　从根 BFS 或 DFS，根深度 0。每走一条树边就翻转颜色，分别统计偶数层 E、奇数层 O 的节点数。较大的一组全部涂黑，另一组涂白，答案 **max(E,O)**。

树中根到每点路径唯一，沿途必须交替。因此任选根色后只有一种合法结果，交换两色就是第二种，取大已穷尽。若根有四个叶孩子，选孩子黑得 4。单节点得 1。时间 $O(V+E)$=$O(n)$，空间 $O(n)$。

另一种题设允许白白相邻，只有两个黑点不能相邻。此时可用树形动态规划，黑色状态取 1 加上所有孩子的白色状态，白色状态取所有孩子两种状态中较大值之和。一般无向图要逐连通分量染色，若检查到同色边便说明不是二分图。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入树的邻接表和根。返回所有黑点编号，剩余点染白。

```cpp
#include <iostream>
#include <queue>
#include <vector>

using namespace std;
using vi = vector<int>;

vi blackNodes(const vector<vi>& g, int root) {
    vi color(g.size(), -1), part[2];
    queue<int> q;
    q.push(root);
    color[root] = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        part[color[u]].push_back(u);
        for (int v : g[u])
            if (color[v] < 0) {
                color[v] = color[u] ^ 1;
                q.push(v);
            }
    }
    return part[0].size() >= part[1].size() ? part[0] : part[1];
}

template <class Range> void show(const Range& row) {
    bool first = true;
    for (const auto& x : row) {
        if (!first) cout << ' ';
        cout << x;
        first = false;
    }
    cout << '\n';
}

int main() {
    show(blackNodes({{1, 2}, {0}, {0}}, 0));
    return 0;
}
```

**运行结果**　返回涂为黑色的两个顶点下标。

```text
1 2
```

</details>

#### 12 用树的重心最小化最大连通块

**题目**　给一棵 n 点树，删除某顶点及其关联边，计算能获得的最小的最大连通块大小，并指出该点。

> **练习来源**　扫描资料第 5 页 · 扫描资料第 6 页　·　[回看讲解](#树上的约束为何能一次遍历解决)

> **先想一步 / Try first:** 在四点链上删一个端点和删一个中间点，分别剩多大的最大块？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 树的重心使删除它后最大连通块的点数最少。它衡量的是分块大小，与按最长距离选树中心的目标不同。

1. 删掉一个点之后，最大的连通块越小越好。

**计算、证明与边界核对**

1. 删端点剩 3，删中间点剩 2。遍历每个候选时，除了孩子对应的块，还要算父亲方向剩下的点数。

**题目解析（Step-by-step analysis）**　随便选根，先递归求完孩子的子树大小。删除 u 会分离出每棵孩子子树，还会留下所有不在 u 子树中的点。最后一块的大小可以直接用总点数减去 u 的子树大小。

在 1 到 5 的链上以 1 为根，删除 4 后孩子方向只有点 5，父亲方向却有三个点。若漏掉父亲方向，会误以为靠近叶子的点更理想。删除 3 才把两边都控制在两个点。

**参考解答（Worked solution）**　任选根做一次后序 DFS。$size[u]=1+\Sigmasize[v]$，v 是孩子。删去 u 后，每个孩子子树形成一块，父亲方向还剩 n−size[u] 个点。因此 `score[u]=max(n−size[u],所有孩子的 size)`。对所有 u 取最小，空项视作 0。

例链 1–2–3–4–5 各点得分为 4、3、2、3、4，重心为 **3**，最大块为 2。每条边只遍历常数次，时间与空间 $O(n)$。常见漏项是没有计算父亲方向。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入非空无向树，返回 (删除后的最大块大小,重心下标)。

```cpp
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;
using pii = pair<int, int>;

pii centroid(const vector<vi>& g) {
    int n = g.size();
    pii best{n, 0};
    auto dfs = [&](auto&& self, int u, int p) -> int {
        int size = 1, big = 0;
        for (int v : g[u])
            if (v != p) {
                int k = self(self, v, u);
                size += k;
                big = max(big, k);
            }
        best = min(best, pii{max(big, n - size), u});
        return size;
    };
    dfs(dfs, 0, -1);
    return best;
}

int main() {
    auto [largest, v] = centroid({{1}, {0, 2}, {1, 3}, {2, 4}, {3}});
    cout << largest << " " << v + 1 << endl;
    return 0;
}
```

**运行结果**　先输出删点后的最大块大小，再输出从 1 开始的重心编号。

```text
2 3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

## 代码约定

每道编程题都自带标准头文件、类型声明和所需的辅助函数。将一题的完整代码块保存为 `main.cpp`，使用 C++17 编译。`main()` 已写好示例并调用题解函数，运行时无需手动输入。练习其他数据时，改动调用处的参数即可。

```sh
c++ -std=c++17 main.cpp -o main
./main
```

数组、顶点及返回的下标默认从 0 开始，题面使用 1 开始时按对应含义换算。第 k 小的 k 从 1 开始。

- `vi`、`vl` 分别为 int 和 long long 数组，`pii` 是两个整数，`Matrix` 是 long long 矩阵。
- `nullopt` 表示没有满足条件的解。使用 `INF` 的题目假定有限代价绝对值小于该哨兵值。除高精度题外，示例假定中间运算不溢出、下标与掩码可以装入对应类型。
- 输入满足题设，整数权重按题意给出。字符串按单字节字符处理。浮点数参与边界比较时应按输入精度确定容差。随机函数可用 `mt19937 rng(42);` 初始化一个可复现的示例生成器。
- 随机抽样的具体数值可能随标准库实现变化。多解题请核对可行性和目标值，最优方案的输出顺序可能不同。

[↑ 回到题型导航](#题型导航)

[上一章 · 网络流与匹配](./chapter-network-flow-and-matching.md)　·　[返回总目录](./README.md)　·　[下一章 · 搜索与分支限界](./chapter-search-and-branch-and-bound.md)
