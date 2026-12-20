# Chapter 04 — Network Flow and Matching

> 中文章节：网络流与匹配

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-04-network-flow-and-matching.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


想象两条生产线共用一台包装机。两条线每小时各能做 8 件，包装机一小时只能处理 10 件。把产能简单相加会得到 16，但真正能交付的最多是 10。网络流就是用有方向的边表示可以怎样输送，用容量限制每个环节最多能通过多少单位。

将供给端记为源点 s，需求端记为汇点 t。原边 u→v 的容量记 c(u,v)，当前流量记 f(u,v)。一份**可行流**必须同时满足两个条件。

- **容量约束**要求每条原边都有 0≤$f(u,v)≤c(u,v)$。边上标 3/5 通常表示已经用 3、最多用 5。费用流中若采用另一套标注，要先写清每个数的含义。
- **流量守恒**要求除 s、t 外，每个顶点的流入总和等于流出总和。中间点不能凭空产生流量，也不能把流量藏起来。

流的值是源点的总流出减总流入，也等于汇点的净流入。历年题有指向源点的原边，逐边填表时不能漏掉。**最大流**追求尽可能大的流值。**最小割**追求用尽可能小的总容量切断从 s 到 t 的所有走法。两者可以互相证明最优。

> **本章材料**　课件 10 第 3–28 页，MSC 第 2 段末尾的网络流建模提示，期末考试分析第 5.4 节，以及历年最大流、排班、组卷、围栏和派单题。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[手算一份流并检查守恒](#手算一份流并检查守恒)　·　[反向边究竟改变了哪条原边](#反向边究竟改变了哪条原边)　·　[找到增广路之后怎样证明已经最大](#找到增广路之后怎样证明已经最大)　·　[从一句业务限制推导一条边](#从一句业务限制推导一条边)　·　[从最大流转到匹配、路径覆盖与隔离](#从最大流转到匹配路径覆盖与隔离)　·　[费用流怎样同时管数量和总价](#费用流怎样同时管数量和总价)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 怎样手算残余网络](#01-怎样手算残余网络) · [02 为什么反向边不能漏](#02-为什么反向边不能漏) |
| **Core practice / 核心** | [03 2015 春卷逐边标注流量](#03-2015-春卷逐边标注流量) · [04 2015 秋卷最大流](#04-2015-秋卷最大流) · [07 作业与工人的排班](#07-作业与工人的排班) · [11 用交替路调整已有配对](#11-用交替路调整已有配对) |
| **Advanced / 提高** | [09 多工人加工多种零件的最短工期](#09-多工人加工多种零件的最短工期) · [10 羊和庄稼之间的最少围栏](#10-羊和庄稼之间的最少围栏) · [13 手算最小费用最大流](#13-手算最小费用最大流) |
| **Extension / 拓展** | [14 出租车就近派单的反例与最优解](#14-出租车就近派单的反例与最优解) · [15 有合同下限的库存利润](#15-有合同下限的库存利润) |

### 手算一份流并检查守恒

先看五条有向边。令 s→a、s→b、a→t、b→t 的容量都为 2，另有 a→b 容量 1。试着先走中间这条路 s→a→b→t。它能送的量由沿途最小容量决定，最多 1。把每次动作写成一行，列始终对应原图中的边。

| 动作 | s→a | s→b | a→b | a→t | b→t | 总流量 |
|---|---:|---:|---:|---:|---:|---:|
| 初始 | 0 | 0 | 0 | 0 | 0 | 0 |
| 沿 s→a→b→t 送 1 | 1 | 0 | 1 | 0 | 1 | 1 |
| 沿 s→a→t 送 1 | 2 | 0 | 1 | 1 | 1 | 2 |
| 沿 s→b→t 送 1 | 2 | 1 | 1 | 1 | 2 | 3 |

最后一行里，a 收到 2，分别往 b 和 t 各送 1。b 从 s 和 a 各收 1，给 t 送 2。两点都守恒。可是 s 还能往 b 送 1，a 也还能往 t 送 1，中间只差一步从 b 回到 a。

### 反向边究竟改变了哪条原边

对已经使用 f 的一条原边 u→v，**残余网络**记录两种允许的修改。顺着原方向还能追加 c−f，沿反方向最多能撤回 f。撤回只修改对应的原边流量。若原图恰好还有一条独立的 v→u，它也有自己的容量和残余记录，不能混写。

接上面的表，a→b 已送 1，所以残余图出现 b→a，容量为 1。这时可以沿 s→b→a→t 再增广 1。

1. s→b 的流量从 1 变为 2。
2. b→a 走的是撤销动作，原边 a→b 从 1 退回 0。
3. a→t 从 1 变为 2。其余两条原边不动。

最终五列是 [2,2,0,2,2]，总共送到 4。可以把它理解为先前由 a 交给 b 的那 1 个单位现在由 s 直接交给 b，a 腾出的 1 个单位就送往 t。每个中间点仍旧守恒。

### 找到增广路之后怎样证明已经最大

Ford–Fulkerson 从零流开始，反复在正残余容量的边上寻找一条 s 到 t 的路，沿路取最小剩余量作为本次增量。整数容量时，每次正增量至少为 1。若一次找路花 $O(E)$，最大流为 F，常用时间界是 $O(EF)$。当容量很大，反复经过小瓶颈可能很慢。Edmonds–Karp 用 BFS 每次挑边数最少的增广路，时间 $O(VE²)$。

找不到增广路时，从 s 沿所有正残余边走一遍，把能到的点组成 S。t 一定不在 S。此时从 S 指向外面的原边都已满，否则还可以过去。从外面指向 S 的原边都没有正流，否则能沿它的反向边过去。将 S 内部各点的守恒式相加，内部边正负抵消，得到流值恰好等于所有正向跨边的容量和。

任何流都不可能超过任一割的容量。上面的网络取 $S={s}$就得到上界 2+2=4，而我们确实送到了 4。这是考试时很短的最优性证明。写出可行流、源侧集合、正向割边和容量之和即可。

### 从一句业务限制推导一条边

建图之前先写“一个流量单位代表什么”。若一单位代表选入一道试题，沿一条路径就要同时占用一个类别名额和一次题目使用机会。若一单位代表一个工人工作一天，路径就必须说明日期和工人。

| 现实约束 | 图里如何表示 | 删除它会放进什么错误方案 |
|---|---|---|
| 每类最多 k 题 | s→类别，容量 k | 同类超额 |
| 只有属于该类的题能占用名额 | 类别→题目，仅对合法关系连边 | 错误分类 |
| 每题只能入选一次 | 题目→t，容量 1 | 一道多标签题被重复选取 |
| 一名工人同一天只能工作一次 | 工人日期→t，容量 1 | 同一天被派往两个地方 |
| 一项作业同一天至多推进一天 | 作业→作业日期，容量 1 | 同一天被重复计算工作天数 |

整数容量从零开始增广可得到整数流。因此证明建模正确时要写两个方向。先说明每个合法方案都能沿网络送出要求的流量，再说明怎样从流量为 1 的边读出合法方案。若每选一题会同时占用所有标签的名额，一条经过一个类别的流就无法表达这个约束，需另列每类的零一变量限制。

要求最短完工时间时，把未知工期先固定成 T，每名工人的容量设为 T。若最大流等于总需求，说明 T 天可做完。延长工期不会让已有分配失效，所以可在整数时间上二分第一个可行值。

### 从最大流转到匹配、路径覆盖与隔离

**匹配。** 在源点和左侧每个对象之间、右侧每个对象和汇点之间各放一条容量 1 的边。允许配对的对象之间也连容量 1。原来已有配对时，增广路会交替经过未匹配边和匹配边。翻转后，中间每个对象仍有一个伙伴，两个原本空闲的端点各得到一个伙伴，匹配数增加 1。

**路径覆盖。** 机器人只能向右、向下走，金币 i 可以在金币 j 之前捡到的条件是两个坐标都不减。将每枚金币复制为“可接后继”和“可接前驱”两个位置，求最大匹配。先假想 K 枚金币各用一台机器人，每连成一对前后关系就少一条链。坐标和沿边严格增加，连接不会闭环，所以结果是 K 减匹配数。

**隔离。** 围栏题要断开羊与庄稼的所有通路。相邻格之间允许双向走，建两条方向相反、容量各为 1 的原边。跨割时只计一个方向，恰好收费一次。把源点与羊、庄稼与汇点用大容量边连接，容量取全部内部边界数加 1 即可。这样切断这些强制关系比封掉全部边界还贵。

### 费用流怎样同时管数量和总价

给每条原边再加一个单位费用 w。使用 f 个单位产生 fw 的成本，撤回时退回费用，因此反向边的单位费用是 −w。即使原费用都非负，残余图也可能出现负费用边。初始无负费用环时，逐次选费用最低的增广路，可用 Bellman–Ford 处理这些负边。

派车时，每个乘客必须有车，要求送满乘客人数这么多单位，再比较距离总和。库存题则允许不买多余商品，进货、仓储用正费用，销售用负费用。若合同要求至少卖两件，每件进价高于售价，就只应满足最低交付量。最大流量、固定流量下的最小费用和允许放弃亏损交易的最大利润，三种目标要分别建模。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–06 增广路与残余网络](#增广路与残余网络) | 反向边能撤销多少旧流量？哪个割能证明已经达到最大流？ | [2015 春卷逐边标注流量](#03-2015-春卷逐边标注流量) |
| [07–09 可行分配与最短工期](#可行分配与最短工期) | 哪些需求必须全部满足？同一资源能否在同一天重复占用？ | [作业与工人的排班](#07-作业与工人的排班) |
| [10 最小割](#最小割) | 哪些点必须留在同侧？割掉一条边对应哪一笔开销？ | [羊和庄稼之间的最少围栏](#10-羊和庄稼之间的最少围栏) |
| [11–12 二分图匹配与路径覆盖](#二分图匹配与路径覆盖) | 左、右两侧分别代表什么？一次匹配能减少几条路径？ | [网格金币与最少机器人](#12-网格金币与最少机器人) |
| [13–15 最小费用流](#最小费用流) | 流量要达到多少？成本、利润和最低需求分别放在哪里？ | [出租车就近派单的反例与最优解](#14-出租车就近派单的反例与最优解) |

### 增广路与残余网络

#### 01 怎样手算残余网络

**题目**　源点为 s，汇点为 t，中间点为 a、b、c、d。容量为 $sa=16$、$sc=13$、$ca=4$、$ab=12$、$bc=9$、$cd=14$、$db=7$、$bt=20$、$dt=4$。求从 s 到 t 的最大流。下文 sa 表示有向边 s→a。

> **练习来源**　课件 10 第 3–18 页　·　[回看讲解](#手算一份流并检查守恒)

> **先想一步 / Try first:** 从 $s$ 走到 $a$、$b$、$t$，这条路能先送多少？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 流量受两类约束。每条边不能超过容量，每个中间点流入和流出必须相等。残余容量表示当前方案还能怎样调整。

1. 一组可行流给出下界，一个等值割给出上界。两者相等即可停笔。

**计算、证明与边界核对**

1. 容量依次是 16、12、20，最小值 12。改完要为 ba 留出 12 的撤回额度。只抄原图剩余容量会丢掉后续改道机会。

**题目解析（Step-by-step analysis）**　沿一条路增加的流必须同时通过路上每条边，所以一次只能加到最窄处。加完后正向余量减少、反向余量增加。要证明已经最大，可把源汇分开，求所有从源侧跨向汇侧的原边容量之和作为上界。

先试上路 s→a→b→t，容量依次为 16、12、20，只能送 12。下路到 t 的最后一条边只有 4，但到达 d 的流还可以经 b 转出去。要检查这条绕路能否利用 bt 的剩余容量。

**参考解答（Worked solution）**　每条原边 u→v 容量 C、已有流 f，正向剩 C−f，反向可退 f。若原网络还包含独立的逆向边，将它单独记录。由零流开始，在剩余容量为正的边上找 s 到 t 的路径，沿途最小剩余量就是瓶颈。正向加上瓶颈，反向则从对应原边扣掉同样的流量。

1. s→a→b→t 加 12，ab 用完。
2. s→c→d→t 加 4，dt 用完。
3. s→c→d→b→t 加 7，db 用完。

总流 **23**。从 s 侧集合 {s,a,c,d} 指向外部的边为 ab、db、dt，容量 12+7+4=23。反过来的 bc 不计入割。流量达到割容量，证明最优。

整数容量下，每次至少增 1，Ford–Fulkerson 常用界 $O(EF)$，F 为最大流值。用 BFS 选边数最少的增广路即 Edmonds–Karp，时间 $O(VE²)$，空间 $O(V+E)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　Flow 保存残余网络。add 返回原边编号，used 读回流量。用成对边区分反向残量和反方向的原边。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。
pair<ll, vl> examFlow(const vector<pair<string, int>>& edges) {
    string name = "sabcdt";
    Flow g(6);
    vi ids;
    for (auto [uv, c] : edges)
        ids.push_back(g.add(name.find(uv[0]), name.find(uv[1]), c));
    ll total = g.run(0, 5);
    vl values;
    for (int id : ids) values.push_back(g.used(id));
    return {total, values};
}

pair<ll, vl> exampleFlow() {
    return examFlow({{"sa", 16},
                     {"sc", 13},
                     {"ca", 4},
                     {"ab", 12},
                     {"bc", 9},
                     {"cd", 14},
                     {"db", 7},
                     {"bt", 20},
                     {"dt", 4}});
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
    auto [value, flow] = exampleFlow();
    cout << value << endl;
    show(flow);
    return 0;
}
```

**运行结果**　第一行为最大流，第二行按 sa、sc、ca、ab、bc、cd、db、bt、dt 给出实际流量。

```text
23
12 11 0 12 0 11 7 19 4
```

</details>

#### 02 为什么反向边不能漏

**题目**　四点图有 sa、sc、ac、at、ct 五条边，容量均为 100。若第一条路选 s→a→c→t，是否只能得到 100？

> **练习来源**　课件 10 第 4–7 页　·　[回看讲解](#反向边究竟改变了哪条原边)

> **先想一步 / Try first:** 首条路送满后，按原边顺序写出还有余额的两条出口与入口。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 残余反向边记录某条原边上可撤销的流。沿反向边走一个单位，等价于把原方向先前送出的一个单位收回。

**计算、证明与边界核对**

1. 起点还能到 $c$，$a$ 还能到终点。把原来 $a$ 给 $c$ 的 100 退掉，就能把两处连起来，最后两条短路各送 100。

**题目解析（Step-by-step analysis）**　调整流量时，先给每条原边画一条反向记录。若 a→c 原有流 100，就允许从 c→a 退回至多 100。这样可以更改中间接法，同时保留起点和终点附近已经使用的容量。

第一条路用完 sa 与 ct，剩下 sc 能从源点出发，at 能进入汇点。把两段接起来只差 c 到 a 这一步。将旧流的 ac 取消，a 收到的流改走 at，c 则接收从 s 新来的流。

**参考解答（Worked solution）**　还能走 s→c→a→t。其中 c→a 是 ac 的残余反向边，表示退回先前的 100。最终 sa、at、sc、ct 各流 100，ac 流 0，总量 **200**，等于源点出边总容量。

| 阶段 | sa | sc | ac | at | ct | 总流量 |
|---|---:|---:|---:|---:|---:|---:|
| 初始 | 0 | 0 | 0 | 0 | 0 | 0 |
| 沿 s→a→c→t 增广 | 100 | 0 | 100 | 0 | 100 | 100 |
| 沿 s→c→a→t 增广 | 100 | 100 | 0 | 100 | 100 | 200 |

检查第二次调整，c 多了 100 的新流入，同时少了 100 来自 a 的旧流入，送到 t 的量没有变。a 收到的 100 改为直达 t。反向边修改的是已有分配，不会凭空新增一条原图中的管道。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 Flow，先强制送出第一条路径，再在残余网络中寻找新增流量。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。
pair<ll, vl> examFlow(const vector<pair<string, int>>& edges) {
    string name = "sabcdt";
    Flow g(6);
    vi ids;
    for (auto [uv, c] : edges)
        ids.push_back(g.add(name.find(uv[0]), name.find(uv[1]), c));
    ll total = g.run(0, 5);
    vl values;
    for (int id : ids) values.push_back(g.used(id));
    return {total, values};
}

ll cancelExample() {
    Flow g(4);
    int sa = g.add(0, 1, 100), ac = g.add(1, 2, 100), ct = g.add(2, 3, 100);
    g.add(0, 2, 100);
    g.add(1, 3, 100);
    for (int id : {sa, ac, ct}) g.send(id, 100);
    return 100 + g.run(0, 3);
}

int main() {
    cout << cancelExample() << endl;
    return 0;
}
```

**运行结果**　包含先前已经送出的 100 单位和调整后新增的 100 单位。

```text
200
```

</details>

#### 03 2015 春卷逐边标注流量

**题目**　左上、右上、左下、右下分别记为 a、b、c、d。边 sa 表示从源点 s 到 a 的有向边，t 为汇点。完整容量如下，求最大流及各边流量。

| 边 | sa | sc | cs | ca | ab | bc | cd | bd | db | bt | dt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 容量 | 3 | 2 | 1 | 3 | 2 | 1 | 3 | 2 | 3 | 3 | 2 |

> **出处**　2015 春 Q3 · 15 分　·　[回看讲解](#手算一份流并检查守恒)
>
> **原题要求**　求最大流值，并标明每条边的流量。

> **先想一步 / Try first:** 从表里找出所有接到 $t$ 的边，先估计总出口。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 逐边标流需要区分容量、实际流和剩余容量。有向图中两个方向的原边各有独立的容量限制。

**计算、证明与边界核对**

1. 再按解答每一列检查中间点的入流和出流。容量表只说上限，流量表须实际可行，等值的割才是最大性证明。

**题目解析（Step-by-step analysis）**　先把各边实际流置零。每找到一条增广路，就在沿途原边记同样的增量。最后逐点核对入流与出流，源的净流出还必须等于汇的净流入。没有用到的边要明确填 0。

从 a 往右只有 ab 可送 2，所以即使 sa 容量为 3 也用不完。把 a 和 s 放在同侧，看看剩余哪些边从这个集合流出。反方向的 cs 和 ca 不会增加这个上界。

**参考解答（Worked solution）**　先 s→a→b→t 加 2，后 s→c→d→t 加 2。按表头顺序，流量为 **[2,2,0,0,2,0,2,0,0,2,2]**。总流 **4**。取源侧 {s,a}，仅 sc 和 ab 从内到外，割容量 2+2=4。尽管 s 总出容量有 5，a 往右只能送 2。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 examFlow，返回最大流值和题设顺序的逐边流量。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。
pair<ll, vl> examFlow(const vector<pair<string, int>>& edges) {
    string name = "sabcdt";
    Flow g(6);
    vi ids;
    for (auto [uv, c] : edges)
        ids.push_back(g.add(name.find(uv[0]), name.find(uv[1]), c));
    ll total = g.run(0, 5);
    vl values;
    for (int id : ids) values.push_back(g.used(id));
    return {total, values};
}

pair<ll, vl> flowSpring15() {
    return examFlow({{"sa", 3},
                     {"sc", 2},
                     {"cs", 1},
                     {"ca", 3},
                     {"ab", 2},
                     {"bc", 1},
                     {"cd", 3},
                     {"bd", 2},
                     {"db", 3},
                     {"bt", 3},
                     {"dt", 2}});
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
    auto [value, flow] = flowSpring15();
    cout << value << endl;
    show(flow);
    return 0;
}
```

**运行结果**　第一行为最大流，第二行与题目容量表中的 11 条边一一对应。

```text
4
2 2 0 0 2 0 2 0 0 2 2
```

</details>

#### 04 2015 秋卷最大流

**题目**　左上、右上、左下、右下分别为 a、b、c、d。源点是 s，汇点是 t。容量依次为 $sa=2$、$sc=7$、$cs=1$、$ca=3$、$ab=4$、$bc=4$、$cd=3$、$bd=2$、$db=3$、$bt=4$、$dt=4$。求最大流与一种流法。

> **出处**　2015 秋 Q4 · 15 分　·　[回看讲解](#找到增广路之后怎样证明已经最大)
>
> **原题要求**　写出最大流值和一种可行流。不同增广顺序可能产生不同的逐边流量。

> **先想一步 / Try first:** 找到 cs 和 sc，想一想它们能否直接当作同一边的两种写法。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最大流与最小割可以相互验证。一条可行流给出能达到的数值，一个割给出无法超过的数值，两者相等就证明最优。

**计算、证明与边界核对**

1. 它们有各自的容量。最终总流按源净流出核对，用同一份边表同时检查容量和中间点守恒，得到 7。

**题目解析（Step-by-step analysis）**　将节点按左右分成两组。任一条从源到汇的路径总要从左跨到右，所有正向跨边的容量之和限制净流量。还要检查左侧内部是否能把流量送到这些跨边的起点。

ab 能送 4，sa 却只有 2。剩下的 2 可以从 s 先到 c 再转到 a。此时 sc 还需承担下路 cd 的 3，合计 5 没有超过 7。把这几条内部转运边写全才能得到合法流。

**参考解答（Worked solution）**　s→a→b→t 加 2，s→c→a→b→t 加 2，再从 s→c→d→t 加 3。非零流为 $sa=2$、$sc=5$、$ca=2$、$ab=4$、$cd=3$、$bt=4$、$dt=3$，其余为 0。总流 **7**。取源侧 {s,a,c}，割边 ab、cd 总容量 4+3=7。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 examFlow，返回最大流值和题设顺序的逐边流量。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。
pair<ll, vl> examFlow(const vector<pair<string, int>>& edges) {
    string name = "sabcdt";
    Flow g(6);
    vi ids;
    for (auto [uv, c] : edges)
        ids.push_back(g.add(name.find(uv[0]), name.find(uv[1]), c));
    ll total = g.run(0, 5);
    vl values;
    for (int id : ids) values.push_back(g.used(id));
    return {total, values};
}

pair<ll, vl> flowFall15() {
    return examFlow({{"sa", 2},
                     {"sc", 7},
                     {"cs", 1},
                     {"ca", 3},
                     {"ab", 4},
                     {"bc", 4},
                     {"cd", 3},
                     {"bd", 2},
                     {"db", 3},
                     {"bt", 4},
                     {"dt", 4}});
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
    auto [value, flow] = flowFall15();
    cout << value << endl;
    show(flow);
    return 0;
}
```

**运行结果**　第一行为最大流，第二行按 sa、sc、cs、ca、ab、bc、cd、bd、db、bt、dt 排列。

```text
7
2 5 0 2 4 0 3 0 0 4 3
```

</details>

#### 05 2016 秋卷改变水平边容量

**题目**　左上 a、右上 b、左下 c、右下 d。容量 $sa=2$、$sc=7$、$cs=1$、$ca=3$、$ab=4$、$bc=4$、$cd=2$、$bd=2$、$db=3$、$bt=4$、$dt=4$。给出一种最大流。

> **出处**　2016 秋 Q8 · 15 分　·　[回看讲解](#找到增广路之后怎样证明已经最大)
>
> **原题要求**　给出最大流值和一种实现该值的流法。

> **先想一步 / Try first:** 和前一张图对照，先看 cd 的新上限。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 一条边容量改变后，旧的流可能不再可行。重新求值时，可以先检查这条边是否处在原来的紧割上。

**计算、证明与边界核对**

1. cd 从 3 缩到 2。旧流若用了 3 已不可行。重新比较切口和可行流，值降到 6，不能照抄上一题的边表。

**题目解析（Step-by-step analysis）**　若一个割中只有一条正向边容量减少 1，整个割的上界也恰少 1。但最大流是否正好少 1，还要看能否构造达到新上界的流。用路径分解能精确找出要减少的那部分流量。

上路 ab 仍是 4，下路 cd 变为 2。让经过 cd 的那条路少送 1 时，sc 和 dt 上对应的流也要一起减少。只修改中间那一条边会破坏 c 与 d 的守恒。

**参考解答（Worked solution）**　沿 s→a→b→t、s→c→a→b→t、s→c→d→t 各送 2。非零流 $sa=2$、$sc=4$、$ca=2$、$ab=4$、$cd=2$、$bt=4$、$dt=2$，其余为 0。源侧 {s,a,c} 的割容量 4+2=**6**，恰好送满。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 examFlow，返回最大流值和题设顺序的逐边流量。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。
pair<ll, vl> examFlow(const vector<pair<string, int>>& edges) {
    string name = "sabcdt";
    Flow g(6);
    vi ids;
    for (auto [uv, c] : edges)
        ids.push_back(g.add(name.find(uv[0]), name.find(uv[1]), c));
    ll total = g.run(0, 5);
    vl values;
    for (int id : ids) values.push_back(g.used(id));
    return {total, values};
}

pair<ll, vl> flowFall16() {
    return examFlow({{"sa", 2},
                     {"sc", 7},
                     {"cs", 1},
                     {"ca", 3},
                     {"ab", 4},
                     {"bc", 4},
                     {"cd", 2},
                     {"bd", 2},
                     {"db", 3},
                     {"bt", 4},
                     {"dt", 4}});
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
    auto [value, flow] = flowFall16();
    cout << value << endl;
    show(flow);
    return 0;
}
```

**运行结果**　第一行为最大流，第二行按 sa、sc、cs、ca、ab、bc、cd、bd、db、bt、dt 排列。

```text
6
2 4 0 2 4 0 2 0 0 4 2
```

</details>

#### 06 2017 秋卷两条方向相反的对角线

**题目**　设 s 为源、t 为汇，按起点与终点的顺序记录有向边。容量 $sa=13$、$sc=9$、$cs=2$、$ac=7$、$ca=5$、$ab=4$、$ad=3$、$bc=1$、$cd=3$、$bd=2$、$db=3$、$bt=9$、$dt=8$。求最大流和流法。

> **出处**　2017 秋 Q8 · 15 分　·　[回看讲解](#找到增广路之后怎样证明已经最大)
>
> **原题要求**　给出最大流值和一种流法。注意原网络同时含相反方向的边。

> **先想一步 / Try first:** 列出 $a$ 和 $d$ 之间、$b$ 和 $c$ 之间实际允许的方向。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 有向割只累计从源侧出发、终点落在汇侧的原边。反向跨越的边会把流送回去，不能当作向前的通道。

**计算、证明与边界核对**

1. 原图含 ad 与 bc。把斜线交叉处当成新节点会凭空添加换线机会。按原端点检查后可行流与割均为 10。

**题目解析（Step-by-step analysis）**　给每个顶点标上所属一侧，逐条检查边的起点和终点。两端都在同侧则跳过。跨边按方向分别列出，再检查通往汇点的边是否足以接纳总流。

在 {s,a,c} 与 {b,d,t} 之间，斜边 ad 增加 3 的正向容量，bc 却指回源侧。汇侧的 d 会同时收到 ad 和 cd 的流，合计 6，需要再与 dt 的容量 8 比较。

**参考解答（Worked solution）**　s→a→b→t 送 4，s→a→d→t 送 3，s→c→d→t 送 3。非零流 $sa=7$、$sc=3$、$ab=4$、$ad=3$、$cd=3$、$bt=4$、$dt=6$。源侧 {s,a,c} 只有 ab、ad、cd 三条正向割边，容量 4+3+3=**10**。从 b 指向 c 的 1 不增加割容量。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 examFlow，返回最大流值和题设顺序的逐边流量。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。
pair<ll, vl> examFlow(const vector<pair<string, int>>& edges) {
    string name = "sabcdt";
    Flow g(6);
    vi ids;
    for (auto [uv, c] : edges)
        ids.push_back(g.add(name.find(uv[0]), name.find(uv[1]), c));
    ll total = g.run(0, 5);
    vl values;
    for (int id : ids) values.push_back(g.used(id));
    return {total, values};
}

pair<ll, vl> flowFall17() {
    return examFlow({{"sa", 13},
                     {"sc", 9},
                     {"cs", 2},
                     {"ac", 7},
                     {"ca", 5},
                     {"ab", 4},
                     {"ad", 3},
                     {"bc", 1},
                     {"cd", 3},
                     {"bd", 2},
                     {"db", 3},
                     {"bt", 9},
                     {"dt", 8}});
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
    auto [value, flow] = flowFall17();
    cout << value << endl;
    show(flow);
    return 0;
}
```

**运行结果**　第一行为最大流，第二行按 sa、sc、cs、ac、ca、ab、ad、bc、cd、bd、db、bt、dt 排列。

```text
10
7 3 0 0 0 4 3 0 3 0 0 4 6
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 可行分配与最短工期

#### 07 作业与工人的排班

**题目**　n 个作业各需 D 天，m 个工人各有 T 个上班日，每个作业只有指定的 N 名工人能做。判断能否完成所有作业。

> **出处**　2020 南京 Q4 · 15 分　·　[回看讲解](#从一句业务限制推导一条边)
>
> **作答提示**　原题要求判定可行性，未指定必须用网络流。写清你采用的作业并行约定。

> **先想一步 / Try first:** 一个作业需两天，两名工人都只在周一有空，能否完成？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 排班建模要让一个流量单位对应一次真实的工作安排。一个作业需要若干天，一个工人每天只有一次出勤机会。

1. 需求边要全部饱和，共用资源的限制应由同一条边承担。

**计算、证明与边界核对**

1. 若每天至多推进一天，则只有一个有效日期。若允许两人同日并行就可以完成。两种解释决定作业与日期之间是否要再限流。

**题目解析（Step-by-step analysis）**　把人数限制与日期限制分开。若只建工人节点，总工时虽够，两项工作仍可能争同一天。建立“工人和日期”节点可限制当天只能用一次，再建立“作业和日期”节点可限制同一作业同日不能重复推进。

用两名工人都只能周一上班、作业需要两天来测试模型。只要两个人日就能完成时答案为可行，若必须分两天则不可行。先在答卷上说明所用假设，再决定是否保留作业日期层。

**参考解答（Worked solution）**　按每个工人每天只能做一个作业，作业可分日接续、每天最多推进一天来建图。先为所有实际工作日去重。

| 边 | 容量 | 约束 |
|---|---:|---|
| 源点 → 作业 i | D | 每个作业需要 D 天 |
| 作业 i → (作业 i,日期 d) | 1 | 同一作业每天至多一次 |
| (作业 i,d) → (工人 j,d) | 1 | j 合格且当天上班才连 |
| (工人 j,d) → 汇点 | 1 | 同一工人当天不能分身 |

最大流等于 nD 当且仅当可行。排班表可逐日送流，反过来整数流的每条单位路径就是一项排班。读中间流量为 1 的边可恢复方案。设建图后有 V′、E′，整数增广至多 nD 次，时间 $O(nD·E′)$，空间 $O(V′+E′)$。

**原题的歧义**　若 D 仅指总人日、允许多人同日推进，删掉作业日期层，直接连工人日期。若要求同一人全程负责且不要求连续，可把工人容量设成 ⌊T/D⌋，作业需求改成 1。若还要求连续，则需枚举合格连续时间段并检查冲突。例如两人都只在周一上班，一个作业需两天，按人日可做，按不同日不可做。

下方代码按工人日期和作业日期建立索引。用有序映射去重时，每次查找、插入还需 $O(\log V′)$ 时间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　can[i] 给出能做作业 i 的工人，days[j] 给出工人 j 可工作的日期。先去重，每项作业一天至多推进一次。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <map>
#include <queue>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using pii = pair<int, int>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。

bool feasibleJobs(const vector<vi>& can, const vector<vi>& days, int D) {
    int n = can.size(), next = n + 2;
    map<pii, int> worker, job;
    for (int j = 0; j < int(days.size()); j++)
        for (int date : days[j])
            if (!worker.count({j, date})) worker[{j, date}] = next++;
    vector<pii> links;
    for (int i = 0; i < n; i++)
        for (int j : can[i])
            for (int date : days[j]) {
                if (!job.count({i, date})) job[{i, date}] = next++;
                links.emplace_back(job[{i, date}], worker[{j, date}]);
            }
    Flow g(next);
    int s = n, t = n + 1;
    for (int i = 0; i < n; i++) g.add(s, i, D);
    for (auto [key, v] : job) g.add(key.first, v, 1);
    for (auto [u, v] : links) g.add(u, v, 1);
    for (auto entry : worker) g.add(entry.second, t, 1);
    return g.run(s, t) == ll(n) * D;
}

int main() {
    cout << boolalpha << feasibleJobs({{0, 1}}, {{1}, {2}}, 2) << endl;
    return 0;
}
```

**运行结果**　两名合格工人各上一天班，工作日不同，可以完成一项需要两天的作业。

```text
true
```

</details>

#### 08 雅思题库组卷

**题目**　题库有 n 题，每题可能有多个类别。取 m 道不同题，每类至多 k 道。题目明确要求用网络流给出组卷方案。

> **出处**　2024–2025-2 Q6 · 15 分　·　[回看讲解](#从一句业务限制推导一条边)
>
> **原题要求**　原题明确指定网络流，并要求给出取题方案、思路与时间复杂度。

> **先想一步 / Try first:** 写下甲属两类、乙只属第一类时，两道题如何分别占用一个配额。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 组卷问题同时限制每类可用名额和每道题的使用次数。整数流可以把一个配额指派给一道实际入选题。

**计算、证明与边界核对**

1. 甲归第二类，乙归第一类。若甲同时消耗两类配额，乙就超限。必须先说明一种题目的计数规则，不能只写多连几条边。

**题目解析（Step-by-step analysis）**　先把一个单位流解释为“由某类提供一个名额，选中一道属于该类的题”。一类能发出多个单位，一道题只能向汇点送出一个单位。同一道题即使从多个类别可达，也不会重复入选。

两类 A、B 各限一题，题 1 同属 A、B，题 2 只属 A。若先让 A 取题 1，B 就没有选择，应该调整为 A 取 2、B 取 1。若题 1 同时扣两个名额，这个方案会失效，必须说明计数口径。

**参考解答（Worked solution）**　按每题只占用一个类别配额的解释，每道入选题指定一个所属类别计入配额。源点连每个类别容量 k。类别连它包含的各道题容量 1。每道题连汇点容量 1。流量到 m 即可停，读出类别到题目流为 1 的边。

例 A 类有题 1、2，B 类只有题 1，$m=2$、$k=1$。把 A 分给题 2、B 分给题 1 可选满。题目到汇的容量禁止重复使用。每套合法方案与 m 单位整数流互相转换。若有 c 类、L 条隶属关系，建图 $O(n+c+L)$，普通增广求到 m 的时间 $O(m(n+c+L))$。

**计数约定很重要**　若选一题会同时占用它的全部类别配额，上述例子就无解。此时须为每题设一个 0/1 变量，要求每个类别内变量和 ≤k、所有变量和为 m，可回溯枚举或做整数规划。普通单路径流只扣一个类别。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　groups[c] 为类别 c 中的题号，题号从 0 到 n−1。每题仅归入一个类别，返回 (类别,题号) 列表。

```cpp
#include <algorithm>
#include <array>
#include <iostream>
#include <optional>
#include <queue>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using pii = pair<int, int>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。

optional<vector<pii>> makePaper(int n, const vector<vi>& groups, int m, int k) {
    int c = groups.size(), s = c + n, t = s + 1;
    Flow g(t + 1);
    vector<array<int, 3>> refs;
    for (int i = 0; i < c; i++) {
        g.add(s, i, k);
        for (int j : groups[i]) refs.push_back({i, j, g.add(i, c + j, 1)});
    }
    for (int j = 0; j < n; j++) g.add(c + j, t, 1);
    if (g.run(s, t, m) < m) return nullopt;
    vector<pii> paper;
    for (auto [i, j, id] : refs)
        if (g.used(id)) paper.emplace_back(i, j);
    return paper;
}

int main() {
    auto paper = makePaper(2, {{0, 1}, {0}}, 2, 1);
    if (!paper) {
        cout << "无解" << endl;
        return 0;
    }
    for (auto [i, j] : *paper) cout << i << " " << j << endl;
    return 0;
}
```

**运行结果**　两列依次是类别下标和题目下标。类别 A 选题 2，类别 B 选题 1。

```text
0 1
1 0
```

</details>

#### 09 多工人加工多种零件的最短工期

**题目**　第 j 类零件有 tⱼ 个，每个用时 1，可独立加工。工人 i 只能加工类型集合 Sᵢ，一次做一个。如何分配使最后一人结束得最早？

> **出处**　2021 秋 原 Q9（修订删除，仅作补充） · 扫描资料第 29 页　·　[回看讲解](#从一句业务限制推导一条边)

> **先想一步 / Try first:** 先假设最后一人必须在第 3 个时间单位内做完，给每人限制多少件？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最小化最后完工时刻等价于寻找最小的可行工期。给定工期后，工人的处理能力变为一个明确的容量。

1. 允许工期越长越容易完成，二分第一个可行值。

**计算、证明与边界核对**

1. 每件耗时 1，所以每人最多 3 件。3 可行则 4 一定可行，反过来不一定。二分寻找首个可行时间，不能丢掉成功的中点。

**题目解析（Step-by-step analysis）**　试一个工期 T，每人最多加工 T 件。源边限制每人的总工作量，中间边只连能加工的种类，末边限制每类需求。若当前工期可行，同一份分配在更长工期下仍可行，适合二分答案。

两类各需 2 件，只有第一名工人能做第二类。工期 1 总共只能做 2 件，必定不够。工期 2 时让第一人全做第二类，第二人做第一类，刚好完成。最后一次可行判定的边流量就是分工。

**参考解答（Worked solution）**　总件数 $M=\Sigmat$ⱼ，工人 n 个。若某个正需求类型无人会做则无解，$M=0$直接返回 0。试工期 H，源点→类型 j 容量 tⱼ，类型 j→合格工人 i 容量 tⱼ，工人 i→汇点容量 H。

流量 M 等价于全部零件分配完且每人至多 H 件。整数流直接给出每类分给每人的数量，各人顺序加工即可。H 增大只会放宽限制，在 [⌈M/n⌉,M] 二分，成功收右界，失败使左界为中点加一。保存最小可行流方案。时间 $O(\log(M+1)·T流)$，使用 Edmonds–Karp 一次 $O(VE²)$。例中负载 3、5、7 的方案工期为 7，但最优性还要检查更短工期。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入各类数量和每个工人的可加工种类。返回最短工期和工人×种类分配表，不可行时返回 nullopt。

```cpp
#include <algorithm>
#include <array>
#include <iostream>
#include <iterator>
#include <numeric>
#include <optional>
#include <queue>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using Matrix = vector<vl>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。

optional<pair<ll, Matrix>> workTime(const vl& need, const vector<vi>& skills) {
    int m = skills.size(), n = need.size(), s = m + n, t = s + 1;
    ll total = accumulate(need.begin(), need.end(), 0LL);
    Matrix plan(m, vl(n));
    auto ok = [&](ll days, bool save) {
        Flow g(t + 1);
        vector<array<int, 3>> ref;
        for (int i = 0; i < m; i++) {
            g.add(s, i, days);
            for (int j : skills[i]) ref.push_back({i, j, g.add(i, m + j, need[j])});
        }
        for (int j = 0; j < n; j++) g.add(m + j, t, need[j]);
        if (g.run(s, t) != total) return false;
        if (save)
            for (auto [i, j, id] : ref) plan[i][j] += g.used(id);
        return true;
    };
    ll l = 0, r = total;
    while (l < r) {
        ll mid = (l + r) / 2;
        if (ok(mid, false))
            r = mid;
        else
            l = mid + 1;
    }
    if (!ok(l, true)) return nullopt;
    return pair{l, plan};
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
    auto ans = workTime({2, 2}, {{0, 1}, {0}});
    if (!ans) {
        cout << "无解" << endl;
        return 0;
    }
    cout << ans->first << endl;
    for (const auto& row : ans->second) show(row);
    return 0;
}
```

**运行结果**　第一行是最短工期。矩阵的每行代表一个工人，每列代表一种零件。

```text
2
0 2
2 0
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 最小割

#### 10 羊和庄稼之间的最少围栏

**题目**　n×m 方格各为羊、庄稼或空地。羊能上下左右走。外围围栏已建，问在内部公共边界加最少多少段围栏能隔离全部羊与庄稼？

> **出处**　2021 秋 有效 Q7 / 原 Q8 · 12 分　·　[回看讲解](#从最大流转到匹配路径覆盖与隔离)
>
> **原题要求**　写出算法思路、过程和复杂度。最小割是可选的建模方法。

> **先想一步 / Try first:** 画两个相邻格，一个羊一个庄稼。隔开它们要切几条公共边？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最小割可以表达“花最小代价断开两组区域”。方格作为顶点，可穿过的公共边界作为连接，修围栏就相当于切断连接。

1. 把不能分开的点用大容量边绑住，把能建围栏的边赋单位容量。

**计算、证明与边界核对**

1. 只需 1 段。双向各连容量 1，割只数从源侧到汇侧的方向。超级边容量要足够大，避免用切断羊的入口来冒充围栏。

**题目解析（Step-by-step analysis）**　格子间可双向行走，要用两条方向相反的边。再让所有羊格固定在源侧、庄稼格固定在汇侧。固定关系的容量只需比封掉全部内部边界的代价更大，这样最小割就不会去切它。

一行羊、空地、庄稼只需切开任一处边界。若把两个方向都计入割费用，会误算成 2。空地无需预先指定属于哪侧，求割时会自动选出成本更低的分法。

**参考解答（Worked solution）**　每格建点，内部公共边界共 $B=n(m−1)+m(n−1)$。每对相邻格连两条反向的容量 1 边。源点到每个羊格、每个庄稼格到汇点各连容量 B+1 的边。求最大流。

在最终残余图从源点出发，标记可达格。在可达与不可达的相邻格间建围栏。两条相反边只有一条从源侧指向汇侧，每条公共边界恰算一次。

**证明**　把所有边界都封上最多花 B，不会选大容量边。故羊在源侧，庄稼在汇侧。任何这样的割都能阻止羊通过。反过来，按修好围栏后羊能到达的格子划分，所有跨界边必已修围栏，割代价不会超出该方案。最大流等于最小割。

示例一行“羊、空、庄稼”只需 **1** 段。无羊或无庄稼时为 0。图大小 $O(nm)$，单位增广至多 B 次，可得 $O((nm)²)$ 时间、$O(nm)$ 空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　用 S 表示羊、C 表示庄稼、点号表示空地。每条相邻边双向各建容量 1，割只收一个方向的费用。

```cpp
#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;

struct Flow {
    struct Edge {
        int to;
        ll cap;
    };

    vector<Edge> e;
    vector<vi> g;

    explicit Flow(int n) : g(n) {}

    int add(int u, int v, ll cap) {
        int k = e.size();
        g[u].push_back(k);
        g[v].push_back(k + 1);
        e.push_back({v, cap});
        e.push_back({u, 0});
        return k;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    void send(int id, ll f) {
        e[id].cap -= f;
        e[id ^ 1].cap += f;
    }

    ll run(int s, int t, ll limit = INF) {
        ll value = 0;
        while (value < limit) {
            vi pre(g.size(), -1);
            queue<int> q;
            q.push(s);
            pre[s] = -2;
            while (!q.empty() && pre[t] == -1) {
                int u = q.front();
                q.pop();
                for (int k : g[u]) {
                    int v = e[k].to;
                    if (e[k].cap > 0 && pre[v] == -1) {
                        pre[v] = k;
                        q.push(v);
                    }
                }
            }
            if (pre[t] == -1) break;
            ll f = limit - value;
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) f = min(f, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v] ^ 1].to) send(pre[v], f);
            value += f;
        }
        return value;
    }
};

// 顶点依次编码为 s,a,b,c,d,t。按输入边顺序返回流量。

ll fences(const vector<string>& grid) {
    int n = grid.size(), m = grid.at(0).size(), s = n * m, t = s + 1;
    Flow g(t + 1);
    auto link = [&](int u, int v) {
        g.add(u, v, 1);
        g.add(v, u, 1);
    };
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            int v = i * m + j;
            if (grid[i][j] == 'S') g.add(s, v, INF);
            if (grid[i][j] == 'C') g.add(v, t, INF);
            if (i) link(v, v - m);
            if (j) link(v, v - 1);
        }
    return g.run(s, t);
}

int main() {
    cout << fences({"S.C"}) << endl;
    return 0;
}
```

**运行结果**　封住羊格与空地或空地与庄稼之间任意一段即可。

```text
1
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 二分图匹配与路径覆盖

#### 11 用交替路调整已有配对

**题目**　左侧 1、2、3，右侧 4、5、6。允许边 14、15、25、26、34。已有 14、25，求最大匹配。

> **练习来源**　课件 10 第 26–28 页 · 扫描资料第 10 页　·　[回看讲解](#从最大流转到匹配路径覆盖与隔离)

> **先想一步 / Try first:** 从未匹配的 3 出发，右侧 4 已被谁占用？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 二分匹配要求每个点至多参与一对。增广路从一个空闲点出发，交替使用未选边和已选边，最后到达对侧空闲点。

1. 沿未匹配边和匹配边交替走，翻转后多配一对。

**计算、证明与边界核对**

1. 先从 4 返回 1，再到 5，沿原匹配回到 2，最后到 6。翻转后 34、15、26 互不冲突，三对已达上限。

**题目解析（Step-by-step analysis）**　给路径上各边的选中状态取反。每个中间顶点失去一个旧搭档并得到一个新搭档，两个端点各多出一个搭档。由于未选边恰好多一条，匹配数增加 1。

左侧 3 只能找 4，4 已与 1 配好。沿旧边退到 1，还可试 5。5 又占用，就退到 2，最后发现空闲的 6。把整条链写出来后统一翻转，不能直接抢走 4 就停止。

**参考解答（Worked solution）**　从空闲左点 3 走 3→4→1→5→2→6。删除旧边 14、25，加入 **34、15、26**，达到左侧点数上限 3。

实现时遍历每个左点，用递增轮次号区分本轮访问标记。对相邻右点 v，若本轮没访问过就标记，若 v 空闲或其原搭档可递归另找去处，就更新 match[v] 并返回成功。每轮至多扫 E 条边，时间 $O(|左侧|·E)$，空间 $O(V+E)$。

若仍存在更大匹配，两匹配的对称差分成交替环和交替路径。其中至少一条路径多用更大匹配的一条边，恰是可增广路。因此找不到增广路时已经最大。若将左点换成牛，右点换成一头牛可入住的牛舍，每间牛舍至多分配给一头牛，仍可直接使用这个模型。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　两侧分别从 0 编号。返回每个右点的左侧伙伴，−1 表示尚未匹配。可传入一组合法初始配对。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using vi = vector<int>;

vi augmentPairs(const vector<vi>& g, int right, vi mate = {}) {
    if (mate.empty()) mate.assign(right, -1);
    vi taken(g.size()), seen(right, -1);
    for (int u : mate)
        if (u >= 0) taken[u] = 1;
    for (int start = 0; start < int(g.size()); start++)
        if (!taken[start]) {
            auto findPath = [&](auto&& self, int u) -> bool {
                for (int v : g[u])
                    if (seen[v] != start) {
                        seen[v] = start;
                        if (mate[v] < 0 || self(self, mate[v])) {
                            mate[v] = u;
                            return true;
                        }
                    }
                return false;
            };
            findPath(findPath, start);
        }
    return mate;
}

int main() {
    vi mate = augmentPairs({{0, 1}, {1, 2}, {0}}, 3, {0, 1, -1});
    for (int j = 0; j < 3; j++) cout << mate[j] + 1 << " - " << j + 4 << endl;
    return 0;
}
```

**运行结果**　程序已把左右两侧的内部下标还原为题面的顶点编号。

```text
3 - 4
1 - 5
2 - 6
```

</details>

#### 12 网格金币与最少机器人

**题目**　n×n 网格上有 K 枚金币，每个有金币的格子放一枚。机器人从左上到右下，只能向右或向下走。求收完全部金币的最少机器人数量。取 8×8 网格，行列从 1 开始。10 枚金币分别在 (2,6)、(3,3)、(3,8)、(4,4)、(4,6)、(5,3)、(5,6)、(6,8)、(8,6)、(8,7)。

> **出处**　2020 南京 Q7 · 15 分　·　[回看讲解](#从最大流转到匹配路径覆盖与隔离)
>
> **原题要求**　求所需机器人的最小数量。原题未指定必须用匹配算法。

> **先想一步 / Try first:** 两枚金币能否在一次行走中连续拾取，看哪两个坐标关系？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 只向右和向下移动时，按访问顺序看到的金币行列坐标都不会减小。一台机器人能收集的一串金币就是这个偏序下的一条链。

1. 把机器人一次能依次捡到的金币串成一条链。

**计算、证明与边界核对**

1. 行列都不能后退。合并十个单点需要七条匹配连接才能剩三条链。若画出的三条路线有逆向移动，仍不算可行证据。

**题目解析（Step-by-step analysis）**　先假想每枚金币单用一台机器人。若把一条链的末尾接到另一条的开头，就省下一台。每枚金币最多接一个后继、一个前驱，因此拆成左右两个副本做匹配。横纵至少一项严格增大保证不会接成环。

例如 (2,6) 能接 (3,8)，却不能接 (4,4)，因为列必须倒退。再找一组三枚彼此都接不上的金币，得到至少三台的下界。构造出三条完整链就能独立验证匹配结果。

**参考解答（Worked solution）**　把金币作为顶点。若两枚不同金币满足 rᵢ≤rⱼ 且 cᵢ≤cⱼ，就可以先捡 i 后捡 j。为每枚金币建左右副本，对所有这样的有序对连 i左→j右。求最大二分匹配 M，答案 **K−M**。

每条匹配边把两段合并成一段。每个点最多一个前驱和后继，坐标和严格增大，不会形成环。反过来若 k 台机器人覆盖全部金币，每枚分给其中一台，按每台的收集顺序连邻接金币得到 K−k 条匹配边。每条链都可向两端补走到起点、终点。路线可以交叉。

**坐标验证**　从 1 开始数行列，以下三条链可覆盖 10 枚金币。

- (2,6) → (3,8) → (6,8)
- (3,3) → (4,4) → (4,6) → (5,6) → (8,6) → (8,7)
- (5,3)

(3,8)、(4,4)、(5,3) 两两都不能由同一台收集，所以下界也为 **3**。建图 $O(K²)$，普通增广匹配最坏 $O(K³)$，空间 $O(K²)$。没有金币时答 0。

对给出的 10 个坐标，最大匹配数为 7，故所求数量为 10−7=3。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入各不相同的金币坐标，调用 augmentPairs。返回每台机器人按顺序捡取的金币下标，链数就是机器人数量。

```cpp
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;
using pii = pair<int, int>;

vi augmentPairs(const vector<vi>& g, int right, vi mate = {}) {
    if (mate.empty()) mate.assign(right, -1);
    vi taken(g.size()), seen(right, -1);
    for (int u : mate)
        if (u >= 0) taken[u] = 1;
    for (int start = 0; start < int(g.size()); start++)
        if (!taken[start]) {
            auto findPath = [&](auto&& self, int u) -> bool {
                for (int v : g[u])
                    if (seen[v] != start) {
                        seen[v] = start;
                        if (mate[v] < 0 || self(self, mate[v])) {
                            mate[v] = u;
                            return true;
                        }
                    }
                return false;
            };
            findPath(findPath, start);
        }
    return mate;
}

vector<vi> robots(const vector<pii>& coin) {
    int n = coin.size();
    vector<vi> g(n), chains;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (i != j && coin[i].first <= coin[j].first &&
                coin[i].second <= coin[j].second)
                g[i].push_back(j);
    auto pre = augmentPairs(g, n);
    vi next(n, -1);
    for (int i = 0; i < n; i++)
        if (pre[i] >= 0) next[pre[i]] = i;
    for (int i = 0; i < n; i++)
        if (pre[i] < 0) {
            vi chain;
            for (int j = i; j >= 0; j = next[j]) chain.push_back(j);
            chains.push_back(chain);
        }
    return chains;
}

int main() {
    vector<pii> coin{{2, 6}, {3, 3}, {3, 8}, {4, 4}, {4, 6},
                     {5, 3}, {5, 6}, {6, 8}, {8, 6}, {8, 7}};
    auto paths = robots(coin);
    cout << paths.size() << endl;
    for (const auto& path : paths) {
        for (int i : path) cout << "(" << coin[i].first << "," << coin[i].second << ")";
        cout << endl;
    }
    return 0;
}
```

**运行结果**　第一行是机器人数量，之后每行是一条金币坐标链。末尾金币可以分给不同机器人，链数同样为 3。

```text
3
(2,6)(3,8)(6,8)
(3,3)(4,4)(4,6)(5,6)(8,6)
(5,3)(8,7)
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 最小费用流

#### 13 手算最小费用最大流

**题目**　上点 a、下点 b。边按 (容量,费用) 标注，$sa=(5,2)$，$sb=(2,6)$，$ab=(1,3)$，$at=(2,7)$，$bt=(4,1)$。先最大化流量，再最小化费用。

> **练习来源**　课件 10 第 19–23 页　·　[回看讲解](#费用流怎样同时管数量和总价)

> **先想一步 / Try first:** 给 $s$ 经 $a$、$b$ 到 $t$ 的每条边分别抄出容量和费用。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最小费用最大流先比较送达的流量，只在流量相同时比较总费用。每条边产生的费用为单位费用乘实际流量。

1. 先写必须送多少流，再把每单位流的成本或收益写在边上。

**计算、证明与边界核对**

1. 数量由容量的最小值决定，单价按费用求和。第一份花 6，后面两份各 7、另两份各 9，合计 38。

**题目解析（Step-by-step analysis）**　增广时按路径上各边单位费用之和找最便宜的路线，再按沿途最小剩余容量决定能送几单位。撤销旧流应退回先前付过的费用，所以反向边单位费用要取负值。

经过 a、b 的路线单价 6，比直接经 b 的 7 和直接经 a 的 9 都便宜，但中间 ab 只有 1 的容量。先送这一个单位，再看两条直接路线还可送多少，最后按各自流量计费。

**参考解答（Worked solution）**　依次找残余图最便宜的 s 到 t 路。经 a,b 送 1 单位，单价 2+3+1=6。经 b 送 2 单位，单价 7。经 a 送 2 单位，单价 9。总流 **5**，总费用 **38**。割 {s,a} 向外有 sb、ab、at，容量 2+1+2=5，三条都必须饱和，余边流量也由守恒确定。

每次增广正向容量减少，反向容量增加，反向单位费用取负，允许撤销前一步。初始无负费用环时，每轮用 Bellman–Ford 找最短增广路，整数流量 F 下常用时间界 $O(FVE)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　CostFlow 实现逐次最短增广路算法。初始网络无负费用环。run 返回实际送达流量和最小总费用，used 可读回各边实际流量。

```cpp
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct CostFlow {
    struct Edge {
        int u, v;
        ll cap, cost;
    };

    int n;
    vector<Edge> e;

    explicit CostFlow(int n) : n(n) {}

    int add(int u, int v, ll c, ll w) {
        int id = e.size();
        e.push_back({u, v, c, w});
        e.push_back({v, u, 0, -w});
        return id;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    pair<ll, ll> run(int s, int t, ll limit = INF) {
        ll f = 0, cost = 0;
        while (f < limit) {
            vl d(n, INF);
            vi pre(n, -1);
            d[s] = 0;
            for (int r = 1; r < n; r++) {
                bool changed = false;
                for (int i = 0; i < int(e.size()); i++) {
                    auto [u, v, c, w] = e[i];
                    if (c > 0 && d[u] != INF && d[u] + w < d[v]) {
                        pre[v] = i;
                        d[v] = d[u] + w;
                        changed = true;
                    }
                }
                if (!changed) break;
            }
            if (pre[t] < 0) break;
            ll delta = limit - f;
            for (int v = t; v != s; v = e[pre[v]].u) delta = min(delta, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v]].u) {
                int i = pre[v];
                e[i].cap -= delta;
                e[i ^ 1].cap += delta;
            }
            f += delta;
            cost += d[t] * delta;
        }
        return {f, cost};
    }
};

pair<ll, ll> freight() {
    CostFlow g(4);
    g.add(0, 1, 5, 2);
    g.add(0, 2, 2, 6);
    g.add(1, 2, 1, 3);
    g.add(1, 3, 2, 7);
    g.add(2, 3, 4, 1);
    return g.run(0, 3);
}

int main() {
    auto [flow, cost] = freight();
    cout << flow << " " << cost << endl;
    return 0;
}
```

**运行结果**　左边为最大流量，右边为送出该流量所需的最小费用。

```text
5 38
```

</details>

#### 14 出租车就近派单的反例与最优解

**题目**　网络距离满足三角不等式，n 辆车、m 位乘客，$n≥m$。每次匹配全局最近的车和人，然后删除双方。能否使总空驶距离最小？若不能给反例和最优算法。

> **出处**　2019 南京 Q4 · 10 分　·　[回看讲解](#费用流怎样同时管数量和总价)
>
> **原题要求**　先判断贪心是否最优。如果不成立，必须同时给出反例和最优算法。

> **先想一步 / Try first:** 在数轴上画车 0、10 和人 6、15，试着先连最近的一对。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最小费用匹配关心所有派单的总距离。一辆车一旦占用，剩余乘客可以选的车就会减少。

**计算、证明与边界核对**

1. 最近的一对花 4，另一对却要 15。同序匹配只花 11。局部距离没有反映抢走这辆车对其他乘客的影响。

**题目解析（Step-by-step analysis）**　两车两人只有两种完整配对，可以把距离写成二乘二表，分别求主对角线与副对角线之和。要推翻“总选最近一定最优”，只需找出最小单项所在的那组配对总和反而更大。

数轴上 10 处的车去 6 或 15，差别只有 1。0 处的车去这两处，差别却有 9。让第一辆车多走 1 能让另一辆少走 9，这种机会成本在只看最近距离时会被忽略。

**参考解答（Worked solution）**　不能。数轴上车在 0、10，乘客在 6、15。绝对距离满足三角不等式。最近为 10→6，距离 4，剩下 0→15，合计 **19**。换成 0→6 和 10→15，合计 **11**。原卷另给两车在 1、4，两人在 2、3 的例子。距离 d₁₂=4、d₁₃=6、d₁₄=10、d₂₃=5、d₂₄=7、d₃₄=6，贪心总长 4+6=10，另一种配法为 6+7=13。该例只能演示过程，不能用作反例。

建源→车→乘客→汇，边容量均为 1。中间边费用为两者距离，其他费用 0。求恰好 m 单位的最小费用流。每一单位路径对应一次派单，源边限制车不重复，汇边保证每人有车。反过来任一派单都可形成同费用整数流，故最优。V′=n+m+2，E′=nm+n+m，逐次最短路 $O(mV′E′)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　传入车×乘客的整数距离矩阵，返回最低总距离与每位乘客的车号。调用 CostFlow。

```cpp
#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using Matrix = vector<vl>;

struct CostFlow {
    struct Edge {
        int u, v;
        ll cap, cost;
    };

    int n;
    vector<Edge> e;

    explicit CostFlow(int n) : n(n) {}

    int add(int u, int v, ll c, ll w) {
        int id = e.size();
        e.push_back({u, v, c, w});
        e.push_back({v, u, 0, -w});
        return id;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    pair<ll, ll> run(int s, int t, ll limit = INF) {
        ll f = 0, cost = 0;
        while (f < limit) {
            vl d(n, INF);
            vi pre(n, -1);
            d[s] = 0;
            for (int r = 1; r < n; r++) {
                bool changed = false;
                for (int i = 0; i < int(e.size()); i++) {
                    auto [u, v, c, w] = e[i];
                    if (c > 0 && d[u] != INF && d[u] + w < d[v]) {
                        pre[v] = i;
                        d[v] = d[u] + w;
                        changed = true;
                    }
                }
                if (!changed) break;
            }
            if (pre[t] < 0) break;
            ll delta = limit - f;
            for (int v = t; v != s; v = e[pre[v]].u) delta = min(delta, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v]].u) {
                int i = pre[v];
                e[i].cap -= delta;
                e[i ^ 1].cap += delta;
            }
            f += delta;
            cost += d[t] * delta;
        }
        return {f, cost};
    }
};

pair<ll, vi> dispatch(const Matrix& d) {
    if (d.empty()) return {0, {}};
    int n = d.size(), m = d[0].size(), s = m + n, t = s + 1;
    CostFlow g(t + 1);
    vector<vi> id(n, vi(m));
    for (int i = 0; i < n; i++) {
        g.add(s, i, 1, 0);
        for (int j = 0; j < m; j++) id[i][j] = g.add(i, n + j, 1, d[i][j]);
    }
    for (int j = 0; j < m; j++) g.add(n + j, t, 1, 0);
    auto [flow, cost] = g.run(s, t, m);
    if (flow != m) throw invalid_argument("insufficient cars");
    vi car(m);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++)
            if (g.used(id[i][j])) car[j] = i;
    return {cost, car};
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
    auto [cost, plan] = dispatch({{6, 15}, {4, 5}});
    cout << cost << endl;
    show(plan);
    return 0;
}
```

**运行结果**　第一行是总距离，第二行按乘客顺序给出车辆下标。

```text
11
0 1
```

</details>

#### 15 有合同下限的库存利润

**题目**　连续 N 天。第 i 天最多按 pᵢ 进 aᵢ 台，可按单位费用 ωᵢ 存 bᵢ 台到下一日。必须按单价 sᵢ 交付 cᵢ 台，其余也可按此价卖到断货。求最大利润方案。

> **出处**　2018 秋 Q10 · 10 分 · 扫描资料第 25 页　·　[回看讲解](#费用流怎样同时管数量和总价)
>
> **原题要求**　原题明确要求构建费用网络流模型，合同最低交付量必须得到保证。

> **先想一步 / Try first:** 若今天进货价 8、卖价 6，而且合同要求至少交一台，能否选择一台都不卖？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 带下界的费用流能表达必须完成的交付量。把购买和储存看成正费用，把销售收入看成负费用，费用越小利润越高。

**计算、证明与边界核对**

1. 合同下界强制成交，即使这一笔亏损。多卖的部分可以另选，故不能无条件把可销售数量推到最大。

1. 求带下界的最小费用可行循环流。各日流守恒就是“昨日库存+今日进货=今日销售+今日结存”。总费用是进货加仓储减销售收入，取负即最大利润。读流量直接得到方案。回边流量可变，避免被迫买入亏损商品。

1. **如何处理下界** 先预送每条下界 $l$，剩余容量变 $u-l$。记 $b(v)=$预送流入−预送流出。新源向 $b>0$ 的点连容量 $b$ 的边，$b<0$ 的点向新汇连容量 $-b$ 的边。检查能否全部饱和，否则合同不可行。去掉辅助边后在原残余网络消负费用环，直到无负环。任何同需求改进都可分解为循环，所以此时最优。图规模 $O(N)$，消圈次数依容量费用而定。

1. 例只一天，最多买 5 台，买价 9、售价 7，合同 2 台。最优只卖 2 台，利润 $-4$。强行最大流会卖 5 台，利润 $-10$。

**题目解析（Step-by-step analysis）**　给每天列库存平衡式。昨天结存和今天进货是来源，今天卖出和留给明天是去向。合同规定当天至少卖多少，进货上限只表示最多可买多少，未用掉的进货机会不应产生采购成本。

只看一天，买价 9、售价 7，每卖一件亏 2。合同要求卖 2 件时，最佳方案也要亏 4。若把进货上限 5 强制送满会多亏 6。模型既要保证合同兑现，也要允许放弃额外交易。

**参考解答（Worked solution）**　设 $A=\Sigmaa$ᵢ。建货源 S、各日 i、销售终点 T。按 **下界、上界、单位费用** 列边。

| 边 | 下界 | 上界 | 费用 |
|---|---:|---:|---:|
| S→i | 0 | aᵢ | pᵢ |
| i→i+1（i<N） | 0 | bᵢ | ωᵢ |
| i→T | cᵢ | A | −sᵢ |
| T→S | 0 | A | 0 |

求带下界的最小费用可行循环流。各日流守恒就是“昨日库存+今日进货=今日销售+今日结存”。总费用是进货加仓储减销售收入，取负即最大利润。读流量直接得到方案。回边流量可变，避免被迫买入亏损商品。

**如何处理下界**　先预送每条下界 l，剩余容量变 u−l。记 b(v)=预送流入−预送流出。新源向 b>0 的点连容量 b 的边，b<0 的点向新汇连容量 −b 的边。检查能否全部饱和，否则合同不可行。去掉辅助边后在原残余网络消负费用环，直到无负环。任何同需求改进都可分解为循环，所以此时最优。图规模 $O(N)$，消圈次数依容量费用而定。

例只一天，最多买 5 台，买价 9、售价 7，合同 2 台。最优只卖 2 台，利润 −4。强行最大流会卖 5 台，利润 −10。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 CostFlow。代码等价地固定发送 A 单位。每日合同直接进汇，额外销售和不进货的零费用旁路共用容量 A−Σc 的出口。满流必使合同全部饱和，旁路允许放弃亏损采购。起始图无环，时间上界 $O(A·N²)$。返回利润、进货、销售、日末库存，合同无法完成时返回 nullopt。

```cpp
#include <algorithm>
#include <iostream>
#include <optional>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

struct CostFlow {
    struct Edge {
        int u, v;
        ll cap, cost;
    };

    int n;
    vector<Edge> e;

    explicit CostFlow(int n) : n(n) {}

    int add(int u, int v, ll c, ll w) {
        int id = e.size();
        e.push_back({u, v, c, w});
        e.push_back({v, u, 0, -w});
        return id;
    }

    ll used(int id) const { return e[id ^ 1].cap; }

    pair<ll, ll> run(int s, int t, ll limit = INF) {
        ll f = 0, cost = 0;
        while (f < limit) {
            vl d(n, INF);
            vi pre(n, -1);
            d[s] = 0;
            for (int r = 1; r < n; r++) {
                bool changed = false;
                for (int i = 0; i < int(e.size()); i++) {
                    auto [u, v, c, w] = e[i];
                    if (c > 0 && d[u] != INF && d[u] + w < d[v]) {
                        pre[v] = i;
                        d[v] = d[u] + w;
                        changed = true;
                    }
                }
                if (!changed) break;
            }
            if (pre[t] < 0) break;
            ll delta = limit - f;
            for (int v = t; v != s; v = e[pre[v]].u) delta = min(delta, e[pre[v]].cap);
            for (int v = t; v != s; v = e[pre[v]].u) {
                int i = pre[v];
                e[i].cap -= delta;
                e[i ^ 1].cap += delta;
            }
            f += delta;
            cost += d[t] * delta;
        }
        return {f, cost};
    }
};

struct Day {
    ll price, limit, storeFee, storeLimit, sell, contract;
};

struct ProfitPlan {
    ll profit;
    vl buy, sold, stock;
};

optional<ProfitPlan> planStock(const vector<Day>& days) {
    int n = days.size(), s = n, extra = n + 1, t = n + 2;
    CostFlow g(n + 3);
    ll A = 0, C = 0;
    for (auto day : days) {
        A += day.limit;
        C += day.contract;
    }
    if (C > A) return nullopt;
    vi b(n), v(n), h(n);
    for (int i = 0; i < n; i++) {
        auto d = days[i];
        b[i] = g.add(s, i, d.limit, d.price);
        g.add(i, t, d.contract, -d.sell);
        v[i] = g.add(i, extra, A, -d.sell);
        if (i + 1 < n) h[i] = g.add(i, i + 1, d.storeLimit, d.storeFee);
    }
    g.add(s, extra, A, 0);
    g.add(extra, t, A - C, 0);
    auto [sent, cost] = g.run(s, t, A);
    if (sent < A) return nullopt;
    ProfitPlan ans{-cost, vl(n), vl(n), vl(n)};
    for (int i = 0; i < n; i++) {
        ans.buy[i] = g.used(b[i]);
        ans.sold[i] = days[i].contract + g.used(v[i]);
        if (i + 1 < n) ans.stock[i] = g.used(h[i]);
    }
    return ans;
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
    auto p = planStock({{9, 5, 0, 0, 7, 2}});
    if (!p) {
        cout << "无解" << endl;
        return 0;
    }
    cout << p->profit << endl;
    show(p->buy);
    show(p->sold);
    show(p->stock);
    return 0;
}
```

**运行结果**　四行分别为总利润、每天进货量、每天销量和每天结存量。负利润来自合同强制交付。

```text
-4
2
2
0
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

[上一章 · 贪心算法](./chapter-greedy-algorithms.md)　·　[返回总目录](./README.md)　·　[下一章 · 图算法](./chapter-graph-algorithms.md)
