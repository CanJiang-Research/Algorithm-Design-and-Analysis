# Chapter 06 — Search and Branch and Bound

> 中文章节：搜索与分支限界

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-06-search-and-branch-and-bound.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


拿八数码想一想。把空格向左移，再向右移，棋盘就回到了原样。若每多走一步都画成搜索树的一层，这个棋盘会一再出现。若把每个不同棋盘只记成一个节点，得到的就是一张可能带环的状态图。

**状态**要保留会影响下一步的全部信息。八数码需要整个棋盘，单记空格位置不够。过河问题需要左岸的动物数量和船在哪边，右岸数量可由总数推出。哈密顿回路除了当前顶点，还要知道已经用过哪些顶点。

**搜索**就是从初态出发，按合法动作产生后继，并决定先检查谁、哪些分支可以排除、何时能够结束。找到一个可行解、列出全部解、证明某个解最优，所需的停止条件各不相同。

| 希望得到什么 | 找到第一个完整解时能否停 | 还需要保证什么 |
|---|---|---|
| 任意合法赋值 | 可以 | 所有约束都通过 |
| 所有皇后摆法 | 不能 | 回溯后完整尝试其余分支 |
| 等代价移动的最少步数 | 按层 BFS 首次到达即可 | 相同状态按第一次到达去重 |
| 最小成本方案 | 一般不能 | 剩余候选都不可能取得更低成本 |

> **本章材料**　课件 12 的解空间树、人员分配、旅行商和 A 星搜索，MSC 第 1 段后半与第 2 段，以及期末考试分析中的过河、骨牌和图着色练习。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[先写节点、动作和合法性](#先写节点动作和合法性)　·　[用同一张图比较广度优先和深度优先](#用同一张图比较广度优先和深度优先)　·　[回溯时哪些信息需要恢复](#回溯时哪些信息需要恢复)　·　[分支限界怎样证明一个分支可以不搜](#分支限界怎样证明一个分支可以不搜)　·　[旅行商约简需要额外防止小环](#旅行商约简需要额外防止小环)　·　[启发式怎样影响下一步](#启发式怎样影响下一步)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 狐狸与母鸡过河](#01-狐狸与母鸡过河) · [03 子集和的搜索树](#03-子集和的搜索树) · [06 全排列与 n 皇后](#06-全排列与-n-皇后) |
| **Core practice / 核心** | [02 八数码的最短路径](#02-八数码的最短路径) · [05 回溯寻找哈密顿环](#05-回溯寻找哈密顿环) · [08 一般无向图的最少着色](#08-一般无向图的最少着色) |
| **Advanced / 提高** | [09 四人四作业的最低分配成本](#09-四人四作业的最低分配成本) · [10 七城旅行商的矩阵约简](#10-七城旅行商的矩阵约简) · [11 手推带权图中的 A 星搜索](#11-手推带权图中的-a-星搜索) |
| **Extension / 拓展** | [04 布尔公式的搜索树](#04-布尔公式的搜索树) · [07 从点数网格还原全部骨牌](#07-从点数网格还原全部骨牌) · [12 爬山与最佳优先及 A 星搜索的区别](#12-爬山与最佳优先及-a-星搜索的区别) |

### 先写节点、动作和合法性

以过河为例，状态 (f,c,b) 中 f、c 为左岸狐狸和母鸡数，b 表示船所在岸。船从左岸出发就减去本次载荷，从右岸出发就加回来，再把 b 翻转。载荷不能超过出发岸数量，船上总数为 1 或 2。动作结束以后，两岸都要检查有鸡时狐狸是否过多。

把这些条件写全，便可以用同一个后继生成函数支持不同目标。只问状态空间时写出初态、终态与连边条件即可。要求最少过河次数时，再让 BFS 逐层展开。若还要求给出具体过程，第一次发现状态就记录父状态和动作，最后从终点回溯。

### 用同一张图比较广度优先和深度优先

假定 S 可以到 A、B，A 到 C，C 到 T，B 也到 T。每步代价都是 1，按字母顺序检查邻居。

| 本次出队 | 新发现的点 | 操作后的队列 |
|---|---|---|
| S | A、B | A，B |
| A | C | B，C |
| B | T | C，T |
| C | T 已发现，不重复入队 | T |

BFS 在入队时标记，先扩展距离 1 的点，后扩展距离 2 的点，因此第一次到达 T 就得到 S→B→T 两步。DFS 若优先从 A 深入，会先找到 S→A→C→T 三步。它适合快速试出一条可行路径，若要证明最短还需继续比较。

图已显式给出且每个点只访问一次时，两种遍历都用 $O(V+E)$ 时间。八数码的图却需要边搜边生成，九个位置的排列就有 9! 种。写复杂度时要说明 V 代表所有可达棋盘的数量。

### 回溯时哪些信息需要恢复

设在一条路径上逐步作出选择，每次先检查是否合法，再修改状态，递归处理下一步，回来后撤销修改。以选数为例，从 [2,4,5] 中凑 7。先选 2 再选 4，若接着选 5 就会超过 7。退回到只选 2 的节点，跳过 4，再选 5 就找到一组解。

| 任务 | 本层决定 | 何时可以提前退回 |
|---|---|---|
| 子集和 | 取或不取当前数 | 非负输入下已超目标，或剩余数全取仍不足 |
| SAT | 一个变量的真假 | 某个子句中每个文字都已确定为假 |
| 哈密顿环 | 下一顶点 | 不相邻、已用过，或走完后不能回到起点 |
| 皇后与骨牌 | 一个列号或一个方向 | 列、斜线冲突，或占用格子、牌号发生冲突 |
| 图着色 | 当前点用哪种颜色 | 与已着色邻点同色，或用色数已无法改善当前解 |

BFS 找一条最短路时，同一棋盘第一次到达就可以永久标记。回溯枚举路径时，“已用过”往往只针对当前路径。退出分支时应恢复它，否则下一条路径本可使用的顶点会被误删。颜色编号还可以消除对称，已经用了两色时，只要尝试这两色及一种新颜色，无需枚举新颜色所有可能的名字。

### 分支限界怎样证明一个分支可以不搜

最小化问题中，完整可行解给出**上界** U，说明最优值至多这么大。部分解的**下界** L 则必须乐观，说明沿这个分支无论怎样完成，代价至少为 L。若 $L≥U$，且只求一个最优解，就可以剪枝。若还需列出全部并列最优解，等号时应保留。

拿两人两作业的费用表练习约简。

| 费用 | 作业甲 | 作业乙 |
|---|---:|---:|
| 人员一 | 5 | 8 |
| 人员二 | 2 | 6 |

每个人都得做一件，所以先从两行分别减去 5 和 2，所有方案共同要付的费用已达 7。剩下两行 [0,3]、[0,4]。每个作业也必须分配一次，乙列还能减 3，下界变成 10。两人都挑甲看似只需 7，却不是合法分配。让人员一做乙、人员二做甲，实际正好是 8+2=10，已达到下界。

有前置关系时，按人员顺序展开，只分配当前入度为零且未用过的作业。暂时放宽偏序得到的矩阵下界仍然有效，因为限制越少，最小成本只会更低。回溯时把删去的入度贡献加回来。

### 旅行商约简需要额外防止小环

旅行商矩阵每行表示从一座城市出发，每列表示到达一座城市。完整回路每行每列各用一格，因此可以像作业分配一样减行最小值、再减列最小值。每行每列各用一次仍可能形成两个互不相通的小环，约简值通常只是下界。

选择 u→v 时，删去 u 的出发行和 v 的到达列，把该格的约简费用加回父下界，再禁止提前闭环的边。刚选一条边时要防 v→u，若已有链 a→…→b，就要防止在未覆盖全部城市前选 b→a。不选 u→v 时，仅把那一格设为无穷。两支分别重新约简，将新减去的量计入各自下界。

### 启发式怎样影响下一步

在八数码中，用放错位置的数字块数 h 估计还需多少步，不计空格。一次移动最多让一个数字块归位，所以 h 不会高估。这种从不高估余下最小代价的性质叫**可采纳性**。

爬山法只看当前点的孩子，容易困在局部最优。贪心最佳优先搜索在全部候选中找 h 最小的。A 星搜索则比较 $f=g+h$，其中 g 是从起点实际走到这里的费用。若甲的 $g=8$、$h=1$，乙的 $g=3$、$h=4$，贪心法选甲，A 星会先查估计总价为 7 的乙。

对每条边都满足 $h(u)≤w(u,v)+h(v)$且目标估计为 0 时，启发函数具有一致性，沿路径的 f 不下降。用最小堆取出有效的目标记录时即可结束。若只保证可采纳，发现更小的 g 时要允许重新打开节点。令 h 恒为 0，就退化为按实际距离扩展的 Dijkstra。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–02 广度优先搜索](#广度优先搜索) | 一次移动需要记录哪些变化？相同步数的状态怎样一起处理？ | [狐狸与母鸡过河](#01-狐狸与母鸡过河) |
| [03–08 回溯与约束满足](#回溯与约束满足) | 固定哪一个位置展开分支？撤销选择时要恢复哪些信息？ | [一般无向图的最少着色](#08-一般无向图的最少着色) |
| [09–10 分支限界](#分支限界) | 松弛哪些限制能得到可靠的下界？和当前可行解怎样比较？ | [七城旅行商的矩阵约简](#10-七城旅行商的矩阵约简) |
| [11–12 启发式搜索](#启发式搜索) | 排序时是否同时考虑已经走过的代价和剩余代价？ | [手推带权图中的 A 星搜索](#11-手推带权图中的-a-星搜索) |

### 广度优先搜索

#### 01 狐狸与母鸡过河

**题目**　先简述回溯与分支限界（4 分）。再描述 3 只狐狸、3 只母鸡过河的状态空间（6 分）。船一次载 1 至 2 只动物，任一岸有鸡时狐狸不能比鸡多。

> **出处**　2022 人工智能应用 Q7 · 10 分 · 课件 12 第 12–15 页 · 课件 12 第 26 页 · MSC 第 1 段 58:00–1:06:00　·　[回看讲解](#先写节点动作和合法性)
>
> **原题要求**　先简述回溯和分支限界。过河部分只写状态空间的节点与有向边，无需列出过河过程。

> **先想一步 / Try first:** 左岸初始三狐三鸡，若先送一只鸡，左岸安全吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 状态空间用节点表示一个局面，用有向边表示一次合法操作。只要当前状态能决定下一步，过去的完整历史就不必放进节点。

1. 状态包含影响下一步的全部信息，单位步长问题用队列分层找最短解。

**计算、证明与边界核对**

1. 剩三狐两鸡，不安全。只看接收岸会放行错误动作。每一步要核对船容量、出发岸数量与两岸的安全条件。

**题目解析（Step-by-step analysis）**　总数已知，记录左岸数量就能推出右岸。还要记录船停在哪侧，因为相同的动物分布从不同岸开船允许的动作不同。先检查载荷能否装上船，再检查过河后两岸是否都安全。

在初态试送一只鸡，左岸剩三狐两鸡，立即违规。试送两只狐狸，左岸一狐三鸡，右岸无鸡，合法。把五种允许载荷都按此规则检查，就得到了初态的后继。

**参考解答（Worked solution）**　回溯通常用 DFS，逐步加入选择，若已违反约束或无法完成则撤销。分支限界维护当前最优可行值，对部分解求乐观界，最小化时若下界≥已知上界且只求一个最优解即可剪枝。

**节点**　(f,c,b) 为左岸狐狸数、母鸡数及船所在岸，右岸为 (3−f,3−c)。f,$c∈{0,1,2,3}$。合法条件为 `(c=0 或 f≤c) 且 (3−c=0 或 3−f≤3−c)`。初态 (3,3,左)，终态 (0,0,右)。

**有向边**　载荷 (狐狸数,鸡数) 可取 (1,0)、(0,1)、(2,0)、(0,2)、(1,1)。船在左岸就减去载荷并改为右岸，反向则加上，不能超出出发岸库存，且新状态两岸安全。只有满足这些条件才连边。无鸡的一岸无需限制狐数。最多 32 个候选状态，每个试 5 种动作。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　过河小问只需描述状态与边。程序生成合法后继，left 为 1 表示船在左岸。

```cpp
#include <array>
#include <iostream>
#include <vector>

using namespace std;

using Bank = array<int, 3>;

vector<Bank> crossings(int fox, int hen, int left) {
    vector<Bank> ans;
    int sign = left ? -1 : 1;
    for (int x = 0; x <= 2; x++)
        for (int y = 0; y + x <= 2; y++)
            if (x + y) {
                int f = fox + sign * x, h = hen + sign * y;
                if (0 <= f && f <= 3 && 0 <= h && h <= 3 && (h == 0 || f <= h) &&
                    (h == 3 || 3 - f <= 3 - h))
                    ans.push_back({f, h, 1 - left});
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
    auto path = crossings(3, 3, 1);
    for (auto state : path) show(state);
    return 0;
}
```

**运行结果**　每行给出初态一步可达的局面，依次为左岸狐狸数、母鸡数、船是否在左岸。

```text
2 3 0
2 2 0
1 3 0
```

</details>

#### 02 八数码的最短路径

**题目**　用 0 表示空格。初始三行 `230 / 514 / 687`，目标 `123 / 804 / 765`。给出一种最少移动方案。

> **练习来源**　课件 12 第 6–7 页 · 课件 12 第 14 页 · 扫描资料第 6 页 · MSC 第 1 段 1:06:00–1:18:00　·　[回看讲解](#用同一张图比较广度优先和深度优先)

> **先想一步 / Try first:** 找到初态的 0，枚举它第一步能和哪些相邻格交换。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 八数码可视为一个无权图。每个棋盘是一点，每次把空格与相邻方块交换就是一条长度为 1 的边。

**计算、证明与边界核对**

1. 空格在右上角，只能向左或向下。把九格布局编码成完整状态，入队时记录前驱。一个状态只按第一次的层数计步。

**题目解析（Step-by-step analysis）**　广度优先搜索先处理离起点一步的全部棋盘，再处理两步的。第一次发现新棋盘就标记并保存父棋盘及移动方向，能避免立刻走回原局面。目标出现后沿父指针逆推。

初态 0 位于第一行第三列，第一步只能向左或向下。若向左会得到 203 / 514 / 687。题目要最少步数，应保留另一条分支并按层比较。方向统一按空格移动来记。

**参考解答（Worked solution）**　将九位排列作为键，初态入队并标记。每次取队首，对空格的上下左右合法邻居交换，未访问过的棋盘记录父状态和空格方向，立即标记入队。命中目标时沿父指针回溯并反转。队空仍未达到即无解。

**本例最短为 20 步**，以下每字表示空格移动方向，每五步分一组。

```text
左下左上右  右下左左下  右右上上左  下左下右上
```

队列按移动次数非降出队，同一棋盘第一次到达即最短。状态图时间 $O(V+E)$，空间 $O(V)$，九块至多 9! 种排列。扫描资料中的无权迷宫同理，键换成行列坐标，只向界内非墙邻格移动。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入为逐行拼接的九位字符串。返回空格的移动序列 U、D、L、R，无解返回 nullopt。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <optional>
#include <queue>
#include <string>
#include <unordered_map>
#include <utility>

using namespace std;

optional<string> puzzle(string start, string goal) {
    queue<string> q;
    unordered_map<string, pair<string, char>> pre;
    q.push(start);
    pre[start] = {"", ' '};
    while (!q.empty()) {
        auto a = q.front();
        q.pop();
        if (a == goal) {
            string path;
            while (a != start) {
                auto [parent, c] = pre.at(a);
                path += c;
                a = parent;
            }
            reverse(path.begin(), path.end());
            return path;
        }
        int i = a.find('0');
        int delta[] = {-3, 3, -1, 1};
        for (int k = 0; k < 4; k++) {
            int j = i + delta[k];
            if (j < 0 || j >= 9 || (k >= 2 && i / 3 != j / 3)) continue;
            string b = a;
            swap(b[i], b[j]);
            if (!pre.count(b)) {
                pre[b] = {a, "UDLR"[k]};
                q.push(b);
            }
        }
    }
    return nullopt;
}

int main() {
    auto path = puzzle("230514687", "123804765");
    if (path)
        cout << path->size() << " " << *path << endl;
    else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　第一个数是最少步数。L、R、U、D 分别表示空格向左、右、上、下移动。

```text
20 LDLURRDLLDRRUULDLDRU
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 回溯与约束满足

#### 03 子集和的搜索树

**题目**　给 $S={7,5,1,2,10}$，是否有子集和为 9？写出状态、分支和剪枝。

> **练习来源**　课件 12 第 16 页 · MSC 第 1 段 1:18:00–1:31:00　·　[回看讲解](#回溯时哪些信息需要恢复)

> **先想一步 / Try first:** 先选 7 后，下一项 5 能不能接上？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 子集搜索每层决定一个元素取或不取。节点由当前处理位置、已选和以及当前选中的元素确定。

1. 选择、递归、撤销。撤销能让兄弟分支使用自己的合法候选。

**计算、证明与边界核对**

1. 一旦加 5 就超过 9，余项都为正，无法降回去。跳过 5 再取 2 刚好满足。若有负数，超额剪枝需重新设计。

**题目解析（Step-by-step analysis）**　若剩下的数非负，当前和超过目标就不可能再减回来。若把后面全部加上仍不够，也可立即回退。用后缀和预处理剩余总量，可以在每个节点常数时间完成这两个检验。

先选 7，再选 5 会到 12，撤销 5。再考虑 1 和 2，若一起取会到 10，退掉 1 后只取 2 则正好到 9。若数组允许负数，超过目标就回退的规则需要重新论证。

**参考解答（Worked solution）**　dfs(i,s) 表示前 i 个元素已决定，当前和为 s。初态 (0,0)，$s=9$成功，用完元素仍未达到则失败。递归试不选与选择下一项，选择时将它记入路径，失败要弹出。取 7、跳过 5 和 1、再取 2 得 **9**。

全为正数，s>9 或 s 加剩余所有数仍小于 9 均可剪。预处理后缀和后每步判断 $O(1)$，最坏 $O(2ⁿ)$ 时间，递归栈 $O(n)$。若允许负数，这两个界要改成剩余负数和与正数和。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　仅适用于非负数。返回选中元素，无解返回 nullopt。

```cpp
#include <iostream>
#include <optional>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;

optional<vi> subsetSearch(const vi& a, ll target) {
    int n = a.size();
    vl suffix(n + 1);
    for (int i = n - 1; i >= 0; i--) suffix[i] = a[i] + suffix[i + 1];
    vi ans;
    auto rec = [&](auto&& self, int i, ll left) -> bool {
        if (!left) return true;
        if (i == n || left < 0 || left > suffix[i]) return false;
        ans.push_back(a[i]);
        if (self(self, i + 1, left - a[i])) return true;
        ans.pop_back();
        return self(self, i + 1, left);
    };
    if (rec(rec, 0, target)) return ans;
    return nullopt;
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
    auto ids = subsetSearch({7, 5, 1, 2, 10}, 9);
    if (ids)
        show(*ids);
    else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　输出所选元素的值，两者相加为目标 9。

```text
7 2
```

</details>

#### 04 布尔公式的搜索树

**题目**　判断 `(¬x₁∨x₂∨x₃)∧(x₁∨x₂∨x₃)∧(x₁∨¬x₂∨¬x₃)` 是否可满足。

> **练习来源**　课件 12 第 4–5 页 · 课件 08 第 4 页　·　[回看讲解](#回溯时哪些信息需要恢复)

> **先想一步 / Try first:** 把三个变量都设为真，逐个算三个子句。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 合取范式要求所有子句都为真，每个子句内部只需至少一个文字为真。部分赋值时，子句有已满足、未确定和已冲突三种状态。

**计算、证明与边界核对**

1. 每个子句至少一个真文字，所以是满足赋值。若某子句已有真文字就不用继续满足它，但要继续检查其余子句。

**题目解析（Step-by-step analysis）**　给变量依次尝试假与真。检查一个子句时，如果还存在没有赋值的文字，就不能仅因其余文字为假而剪掉它。只有整条子句已经为假，后续选择才无法补救。

先令 x₁ 和 x₂ 都为假。第一句由非 x₁ 满足，第三句由非 x₂ 满足。第二句只剩 x₃ 可用，令它为真即可。这也解释了为什么程序找到的赋值可能与手算不同。

**参考解答（Worked solution）**　深度 i 代表已确定 i 个变量，每层按 0、1 分支。只要一个子句的全部文字都已确定为假，立即回退。若每个子句已至少有一个真文字，可提前成功。例如 (0,1,0) 使三个子句分别由 ¬x₁、x₂、¬x₃ 为真，故 **可满足**。m 个三文字子句逐节点扫描最坏 $O(m·2ⁿ)$，路径空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　用正负整数表示文字，例如 −2 表示非 x₂。变量从 1 开始。返回一个满足赋值，位置 0 留空。

```cpp
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <iterator>
#include <optional>
#include <vector>

using namespace std;
using vi = vector<int>;

optional<vi> satSearch(int n, const vector<vi>& clauses) {
    vi x(n + 1, -1);
    auto rec = [&](auto&& self, int i) -> bool {
        for (const auto& clause : clauses) {
            bool possible = false;
            for (int v : clause) {
                int b = x[abs(v)];
                if (b < 0 || b == (v > 0)) {
                    possible = true;
                    break;
                }
            }
            if (!possible) return false;
        }
        if (i > n) return true;
        for (int b : {0, 1}) {
            x[i] = b;
            if (self(self, i + 1)) return true;
        }
        x[i] = -1;
        return false;
    };
    if (rec(rec, 1)) return x;
    return nullopt;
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
    auto x = satSearch(3, {{-1, 2, 3}, {1, 2, 3}, {1, -2, -3}});
    if (x)
        show(vi(x->begin() + 1, x->end()));
    else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　按 x₁、x₂、x₃ 顺序给出另一组满足赋值。0 表示假，1 表示真。

```text
0 0 1
```

</details>

#### 05 回溯寻找哈密顿环

**题目**　课件七点图有无向边 12、16、13、23、34、45、47、57、56。是否有一条回路恰好访问每点一次再回起点？若另有一个顶点的度为 1 呢？

> **练习来源**　课件 12 第 8–11 页 · 课件 12 第 17 页 · 课件 08 第 6 页　·　[回看讲解](#回溯时哪些信息需要恢复)

> **先想一步 / Try first:** 固定从顶点 1 起步，一条走过七个点的路径还缺哪一步？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 哈密顿环要恰好访问每个顶点一次并回到起点。最后一次重复起点只用于表示闭环。

**计算、证明与边界核对**

1. 确认最后一个点能回到 1。若没检查闭合边，证明的只是哈密顿路径。固定起点消掉旋转重复，并不删掉任何环。

**题目解析（Step-by-step analysis）**　固定起点可消去同一环的循环平移。每一步只走向尚未访问的邻点，填满全部位置后还要检查末点能否回到起点。回退时取消刚才的访问标记，供其他路线使用。

顶点 2 只有 1、3 两个邻点，在环中两条边都得用。顶点 7 同理，要连上 4 和 5。先串起这两段再试闭环。若新增一个度为 1 的点，它不能同时承担进入和离开两条边。

**参考解答（Worked solution）**　固定 1 作起点。每次把末点的未访问邻居加入路径并标记。路径有 n 个点时还要检查最后一条回起点的边。失败就撤回点和标记。可得 **1→2→3→4→7→5→6→1**。度为 1 的点无法同时提供两条环边，直接排除。只问路径则不检查回边，起点也要枚举。固定起点至多枚举 (n−1)! 个排列，逐一核验 $O(n!)$，栈和标记 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　无向简单图用 0/1 邻接矩阵表示，返回从 0 开始并回到 0 的环，无解返回空数组。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using vi = vector<int>;

vi hamiltonCycle(const vector<vi>& edge) {
    int n = edge.size();
    if (n < 3) return {};
    vi used(n), path{0};
    used[0] = 1;
    auto rec = [&](auto&& self) -> bool {
        int u = path.back();
        if (int(path.size()) == n) return edge[u][0] != 0;
        for (int v = 1; v < n; v++)
            if (!used[v] && edge[u][v]) {
                used[v] = 1;
                path.push_back(v);
                if (self(self)) return true;
                path.pop_back();
                used[v] = 0;
            }
        return false;
    };
    if (!rec(rec)) return {};
    path.push_back(0);
    return path;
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
    vector<vi> g(7, vi(7));
    for (int e : {12, 16, 13, 23, 34, 45, 47, 57, 56}) {
        int u = e / 10 - 1, v = e % 10 - 1;
        g[u][v] = g[v][u] = 1;
    }
    auto path = hamiltonCycle(g);
    for (int& v : path) ++v;
    show(path);
    return 0;
}
```

**运行结果**　输出使用原题的顶点编号，第一个和最后一个数相同表示回到起点。

```text
1 2 3 4 7 5 6 1
```

</details>

#### 06 全排列与 n 皇后

**题目**　如何枚举 1…n 的所有排列？若每行放一个皇后，怎样额外保证互不攻击？

> **练习来源**　扫描资料第 5 页　·　[回看讲解](#回溯时哪些信息需要恢复)

> **先想一步 / Try first:** 在第 1 行第 2 列与第 2 行第 3 列放两个皇后，会冲突吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 排列要求每列只用一次。把排列的第 $i$ 项解释成第 $i$ 行皇后的列号，再禁止两条对角线上出现冲突，就得到皇后问题。

**计算、证明与边界核对**

1. 虽然列号不同，行号减列号同为 $-1$，仍在同一条斜线上。回溯时列和两组斜线的标记都要恢复。

**题目解析（Step-by-step analysis）**　按行放置自然排除了同行冲突。两格在同一条斜线上时，行减列或行加列相同，可以用两张标记表常数时间判断。撤销一个皇后时三种标记都要恢复。

四皇后先试第 1 行第 2 列。第 2 行的第 1、3 列在斜线上，第 2 列已占，只能去第 4 列。再推两行得到 2、4、1、3。关闭对角线检查就回到普通全排列。

**参考解答（Worked solution）**　每层选择一个尚未用过的数字作为下一位，最后输出并回溯。共 n! 个结果，完整输出 $\Theta(n·n!)$。皇后将第 i 位的数 j 解释为第 i 行的列号。除列标记外，再维护 i+j、i−j 两类对角线集合。三者都未被占用才递归，返回时全部撤销。$n=4$解为 [2,4,1,3]、[3,1,4,2]。逐行扫描 n 列，最坏 $O(n·n!)$，标记和递归栈 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　queens 为假时枚举排列，为真时枚举每行皇后的列号。解用 1 到 n 编号，逐个交给 emit。

```cpp
#include <functional>
#include <iostream>
#include <vector>

using namespace std;
using vi = vector<int>;

void enumerateRows(int n, bool queens, function<void(const vi&)> emit) {
    vi col(n), up(2 * n + 1), down(2 * n + 1), ans;
    auto rec = [&](auto&& self, int r) -> void {
        if (r == n) {
            emit(ans);
            return;
        }
        for (int j = 0; j < n; j++) {
            int a = r + j, b = r - j + n;
            if (col[j] || (queens && (up[a] || down[b]))) continue;
            col[j] = 1;
            up[a]++;
            down[b]++;
            ans.push_back(j + 1);
            self(self, r + 1);
            col[j] = 0;
            up[a]--;
            down[b]--;
            ans.pop_back();
        }
    };
    rec(rec, 0);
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
    enumerateRows(4, true, [](const vi& row) { show(row); });
    return 0;
}
```

**运行结果**　每行是四皇后的一种解，第 i 个数是第 i 行放置皇后的列号。

```text
2 4 1 3
3 1 4 2
```

</details>

#### 07 从点数网格还原全部骨牌

**题目**　0…6 的无序数对（含相同数字）各一张，按 (0,0),(0,1),…,(0,6),(1,1),…,(6,6) 编号 1…28。每张覆盖两个上下或左右相邻格子。由以下 7×8 点数网格求每个格子对应的牌号，说明状态空间与剪枝。

```text
6 6 2 6 5 2 4 1
1 3 2 0 1 0 3 4
1 3 2 4 6 6 5 4
1 0 4 3 2 1 1 2
5 1 3 6 0 4 5 5
5 5 4 0 2 6 0 3
6 0 5 3 4 2 0 3
```

> **出处**　2018 秋 Q9 · 10 分 · 课件 12 第 57 页　·　[回看讲解](#回溯时哪些信息需要恢复)
>
> **原题要求**　明确要求搜索，说明状态空间如何组织，并尽可能给出剪枝办法。

> **先想一步 / Try first:** 若相邻格上写 2 和 5，牌 $(5,2)$ 能再用一次吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 骨牌还原同时要求每个格子恰被覆盖一次，每种点数组合也恰好使用一次。无序数对要先把小的点数放在前面。

**计算、证明与边界核对**

1. 无序数对共用一张牌。按编号去重还不够，还要确保两格未占。核验终局时每个编号恰好占一对相邻格。

**题目解析（Step-by-step analysis）**　按行扫描第一个空格。它的上方和左方若存在就已被处理，不能再配，所以只需试右邻和下邻。一次选择要同时标记两个格子和一个牌号，失败时三者一起恢复。

左上角为 6。横放会配到 6，使用 (6,6) 即 28 号。竖放会配到 1，使用 (1,6) 即 13 号。两个方向都要检查牌号是否还能用，局部能放下不代表剩余网格能铺完。

**参考解答（Worked solution）**　状态为已填牌号的棋盘与已用牌集合。根状态全空。按行优先找第一个空格，它上方和左边必已填。尝试向右、向下连接未填邻居，将两端数字按小到大查表。若牌未用，填两格、标记，递归失败就清两格并撤销标记。全部填满即成功。

**剪枝**　若剩余空格中有奇数大小的四连通块，无法二格一组。若某张未用牌已经没有任何合法位置，也可立即回退。每次都覆盖首个空格且枚举了它的全部可能搭档，故不会漏解。深度 28，至多 2²⁸ 条候选分支，每个节点扫描棋盘另计线性开销。

**一组完整的牌号表**　左上 6、6 对应第 28 号。每个牌号刚好在两个相邻格出现。

```text
28 28 14  7 17 17 11 11
10 10 14  7  2  2 21 23
 8  4 16 25 25 13 21 23
 8  4 16 15 15 13  9  9
12 12 22 22  5  5 26 26
27 24 24  3  3 18  1 19
27  6  6 20 20 18  1 19
```

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入 7×8 点数表，返回完整牌号表。第一个未填格只能向右或向下配对。

```cpp
#include <iostream>
#include <iterator>
#include <optional>
#include <vector>

using namespace std;
using vi = vector<int>;

optional<vector<vi>> dominoMap(const vector<vi>& a) {
    int id[7][7]{}, next = 0;
    for (int x = 0; x < 7; x++)
        for (int y = x; y < 7; y++) id[x][y] = id[y][x] = ++next;
    vector<vi> ans(7, vi(8));
    vi used(29);
    auto rec = [&](auto&& self, int k) -> bool {
        while (k < 56 && ans[k / 8][k % 8]) ++k;
        if (k == 56) return true;
        int i = k / 8, j = k % 8;
        for (int dir = 0; dir < 2; dir++) {
            int r = i + dir, c = j + 1 - dir;
            if (r >= 7 || c >= 8 || ans[r][c]) continue;
            int b = id[a[i][j]][a[r][c]];
            if (used[b]) continue;
            ans[i][j] = ans[r][c] = b;
            used[b] = 1;
            if (self(self, k + 1)) return true;
            ans[i][j] = ans[r][c] = used[b] = 0;
        }
        return false;
    };
    if (rec(rec, 0)) return ans;
    return nullopt;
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
    auto board = dominoMap({{6, 6, 2, 6, 5, 2, 4, 1},
                            {1, 3, 2, 0, 1, 0, 3, 4},
                            {1, 3, 2, 4, 6, 6, 5, 4},
                            {1, 0, 4, 3, 2, 1, 1, 2},
                            {5, 1, 3, 6, 0, 4, 5, 5},
                            {5, 5, 4, 0, 2, 6, 0, 3},
                            {6, 0, 5, 3, 4, 2, 0, 3}});
    if (board) {
        for (const auto& row : *board) show(row);
    } else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　两个相邻格的编号相同，表示它们被同一张牌盖住。每个牌号恰出现两次。

```text
28 28 14 7 17 17 11 11
10 10 14 7 2 2 21 23
8 15 15 20 18 13 21 23
8 5 5 20 18 13 9 9
12 12 22 22 3 25 26 26
27 24 24 4 3 25 1 19
27 6 6 4 16 16 1 19
```

</details>

#### 08 一般无向图的最少着色

**题目**　给无向图，为每个顶点分配一种颜色，相邻顶点必须异色，使用尽量少的颜色。给出方法和时间复杂度。

> **出处**　2024–2025-2 Q7 · 15 分 · 扫描资料第 19 页　·　[回看讲解](#回溯时哪些信息需要恢复)
>
> **原题要求**　使用尽量少的颜色，写清思路与时间复杂度。这里给出能证明最优的搜索法。

> **先想一步 / Try first:** 用三角形试两色，给相邻两点不同颜色后，第三点还有颜色吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 合法着色要求每条边的两个端点不同色。最少颜色数称为色数，颜色的名字可以交换而不改变方案。

1. 先判断给定 $k$ 色能否完成，再寻找最小可行的 $k$。

**计算、证明与边界核对**

1. 两种颜色都被邻居占用，只能开第三色。找到一组着色只给上界，必须排除更少颜色才说明最优。

**题目解析（Step-by-step analysis）**　依次给点着色，先排除已着色邻居的颜色。若已有 k 色，尝试现有合法颜色以及一个新颜色 k+1 就够了，其他新名字都与它对称。已有可行方案时可剪去无法用更少颜色的分支。

三角形中，第一点固定为色 1，第二点必须用色 2，第三点同时看到前两种颜色，只能开第三色。三点两两相邻也直接给出三色下界，和构造的上界相同。

**参考解答（Worked solution）**　求严格最优时，从 $k=1$逐一试到 n。每次清空颜色，按度数从大到小安排顶点。对当前点试 1…k 的颜色，已着色邻居用过的颜色跳过。合法就标色并递归，失败撤销，全部点着色即成功。首次成功时输出 k 和着色数组。

```text
paint(i,k):
    if i == n: return true
    u = order[i]
    used = 已着色邻居的颜色集合
    for c = 1 … k:
        if c 属于 used: continue
        color[u] = c
        if paint(i+1,k): return true
        color[u] = 0
    return false
```

任一合法 k 着色在树中都有对应分支，冲突剪枝不会误删它。故首次成功的 k 必最小。三角形两色失败，三色可行，答案 **3**。孤立点可复用颜色，空图为 0，自环无解。

固定 k 最多 kⁿ 个完整赋值，逐个核验的保守上界 $O((n+E)kⁿ)$，多次试色仍为指数级。可先贪心染一遍得上界，固定首顶点颜色为 1 消除对称。仅按顺序取最小可用色未必最优。

代码按首次使用的顺序给颜色编号。若一个方案用了颜色 1 和 3 而没用 2，把 3 改名为 2 不影响相邻关系，因此每一步只需多试一个新颜色。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　无向邻接表，返回最少颜色数和每点颜色，自环导致无解时返回 −1。只开放一个全新的颜色编号以消除对称。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<int, vi> minimumColors(const vector<vi>& g) {
    int n = g.size();
    if (!n) return {0, {}};
    vi order(n), color(n);
    for (int i = 0; i < n; i++) {
        order[i] = i;
        for (int v : g[i])
            if (i == v) return {-1, {}};
    }
    sort(order.begin(), order.end(),
         [&](int x, int y) { return g[x].size() > g[y].size(); });
    for (int k = 1; k <= n; k++) {
        auto rec = [&](auto&& self, int i, int used) -> bool {
            if (i == n) return true;
            int u = order[i];
            vi banned(k + 1);
            for (int v : g[u]) banned[color[v]] = 1;
            for (int c = 1; c <= min(used + 1, k); c++)
                if (!banned[c]) {
                    color[u] = c;
                    if (self(self, i + 1, max(used, c))) return true;
                    color[u] = 0;
                }
            return false;
        };
        if (rec(rec, 0, 0)) return {k, color};
    }
    return {-1, {}};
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
    auto [k, colors] = minimumColors({{1, 2}, {0, 2}, {0, 1}});
    cout << k << endl;
    show(colors);
    return 0;
}
```

**运行结果**　第一行是色数，第二行按顶点顺序给出各自颜色。

```text
3
1 2 3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 分支限界

#### 09 四人四作业的最低分配成本

**题目**　按人员 P₁ 至 P₄ 各分配一个不同作业。J₁ 必须早于 J₃、J₄，J₂ 必须早于 J₄。下列为按人员分行、作业分列的代价。求拓扑序、根下界与最优分配。

```text
29 19 17 12
32 30 26 28
 3 21  7  9
18 13 10 15
```

> **练习来源**　课件 12 第 27–37 页 · MSC 第 2 段 00:00–11:00　·　[回看讲解](#分支限界怎样证明一个分支可以不搜)

> **先想一步 / Try first:** 写下每个作业尚未完成的前置作业数，先看哪些为零。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 分支限界把“哪些分配合法”和“哪些分配仍可能更好”分开处理。拓扑序控制先后关系，成本下界控制是否继续搜索。

1. 入度决定哪些作业能选，矩阵约简决定哪些分支值得继续。

**计算、证明与边界核对**

1. 第一层只有 $J_{1}$、$J_{2}$ 可选。约简得到的低费用如果违反偏序，不能用来更新最好可行方案，但仍可作下界。

**题目解析（Step-by-step analysis）**　每个人恰做一个作业，每个作业恰分给一人。从一行或一列统一减去一个数，所有完整方案的代价都减少同样多。把能减掉的最小值相加得到下界，矩阵里的剩余费用则表示还需补付的部分。

初始只有 J₁、J₂ 无前置条件。第一行最小的 12 对应 J₄，此时不能选，但保留它参与放宽后的下界仍然安全。得到可行成本 70 后，再用约简矩阵判断以 J₁ 开头是否还值得尝试。

**参考解答（Worked solution）**　每层只选未分配且当前入度为 0 的作业，删其出边，回溯恢复。根可选 J₁ 或 J₂。这样生成且只生成合法拓扑序。

每行分别减 12、26、3、10，再给第二列减 3。完整方案每行每列恰取一个，所有方案共同扣去 **54**。剩下非负，54 就是下界。

```text
17  4  5  0
 6  1  0  2
 0 15  4  6
 8  0  0  5
```

选中一项就把该约简值加回当前下界。先试 J₂→J₁→J₃→J₄，原成本 19+32+7+15=73。改为 **J₂→J₁→J₄→J₃**，原成本 **19+32+9+10=70**。此时以 J₁ 开头的所有分支下界 54+17=71，可以剪掉。

独立枚举核对，1234、1243、1324、2134、2143 的总成本依次为 81、78、91、73、70。约简 $O(n²)$，最坏仍可有 n! 个完整方案。若只求一个拓扑序，每步任选入度 0 点，用队列 $O(V+E)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　reduceCost 对费用矩阵做行列约简。precedence 为 (先做,后做)，返回根下界、最优成本和作业顺序。作业从 0 编号，无法排完时最优成本为 INF。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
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

ll reduceCost(Matrix& a) {
    int n = a.size();
    ll cost = 0;
    for (int pass = 0; pass < 2; pass++)
        for (int i = 0; i < n; i++) {
            auto cell = [&](int j) -> ll& { return pass ? a[j][i] : a[i][j]; };
            ll v = INF;
            for (int j = 0; j < n; j++) v = min(v, cell(j));
            if (v == INF) return INF;
            cost += v;
            for (int j = 0; j < n; j++)
                if (cell(j) != INF) cell(j) -= v;
        }
    return cost;
}

tuple<ll, ll, vi> jobOrder(Matrix a, const vector<pii>& precedence) {
    int n = a.size();
    vector<vi> next(n);
    vi deg(n), used(n), path, ans;
    for (auto [u, v] : precedence) {
        next[u].push_back(v);
        deg[v]++;
    }
    ll base = reduceCost(a), best = INF;
    auto rec = [&](auto&& self, int i, ll value) -> void {
        if (value >= best) return;
        if (i == n) {
            best = value;
            ans = path;
            return;
        }
        for (int j = 0; j < n; j++)
            if (!used[j] && !deg[j] && a[i][j] != INF) {
                used[j] = 1;
                path.push_back(j);
                for (int v : next[j]) --deg[v];
                self(self, i + 1, value + a[i][j]);
                for (int v : next[j]) ++deg[v];
                path.pop_back();
                used[j] = 0;
            }
    };
    rec(rec, 0, base);
    return {base, best, ans};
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
    auto [bound, cost, jobs] =
        jobOrder({{29, 19, 17, 12}, {32, 30, 26, 28}, {3, 21, 7, 9}, {18, 13, 10, 15}},
                 {{0, 2}, {0, 3}, {1, 3}});
    cout << bound << " " << cost << endl;
    show(jobs);
    return 0;
}
```

**运行结果**　先给出根下界和最优成本。第二行作业下标加 1 得 J₂、J₁、J₄、J₃。

```text
54 70
1 0 3 2
```

</details>

#### 10 七城旅行商的矩阵约简

**题目**　城市从 1 编号。按下列费用求根下界，分别选入和排除边 4→6 后求下界。已有一条费用 126 的可行回路，可以剪掉哪一支？

```text
 ∞  3 93 13 33  9 57
 4  ∞ 77 42 21 16 34
45 17  ∞ 36 16 28 25
39 90 80  ∞ 56  7 91
28 46 88 33  ∞ 25 57
 3 88 18 46 92  ∞  7
44 26 33 27 84 39  ∞
```

> **练习来源**　课件 12 第 38–49 页 · MSC 第 2 段 11:00–21:00　·　[回看讲解](#旅行商约简需要额外防止小环)

> **先想一步 / Try first:** 先从第一行和第二行分别减去最小有限项。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 旅行商回路每座城市恰好离开一次、进入一次。矩阵约简先利用行列约束估算最低可能费用，暂时放宽必须形成单个大环的条件。

1. 选边时固定一行一列，排除时禁用该格，两边都要重新计算下界。

**计算、证明与边界核对**

1. 前两行贡献 3 与 4。等所有行都减完再算列最小，不能把原表行最小和原表列最小直接相加。根下界为 96。

**题目解析（Step-by-step analysis）**　决定选边 u→v 后，u 的其他出边和 v 的其他入边都失效，还得阻止过早形成小环。决定不选时，只把这一格设为不可用。两种操作都会改变某些行列的最小值，需要分别重新约简。

观察第 4 行，去 6 的费用 7 特别低。若禁掉这条边，该行必须承担更高费用。已有 126 的可行路线时，只能剪掉下界至少为 126 的分支。比 126 小的下界还不能作为一条实际路线。

**参考解答（Worked solution）**　回路每城恰有一条出边、一条入边，必从每行每列各取一次。先减行最小值 3、4、16、7、25、3、26，合计 84。再从列 3、4、7 分别减 7、1、4，得根下界 **96**。

- **选 4→6**　该格约简值为 0，删行 4、列 6，禁 6→4 以免早闭环。原第 5 行失去唯一的 0，需再减 3，得 **99**。
- **不选 4→6**　把该格设为 ∞，第 4 行下一最小值为 39−7=32，得 **128**。已经有 126，因此剪掉该支。下界 99 只能说明还值得搜索。

一般选入边还要加其父矩阵约简成本，并禁止已连路径过早首尾相接。遇全 ∞ 的待选行或列直接判不可行。分支最坏指数级，每次矩阵约简 $O(n²)$。

**原矩阵结果**　1→4→6→7→3→2→5→1 的成本为 13+7+7+33+17+21+28=**126**。固定起点枚举其余 6! 个排列也可核验这是最优值。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　给定至少三城的费用矩阵、起点下标 u 和终点下标 v，返回根、选边、禁边三个下界。调用 reduceCost。原题 4→6 传入 (3,5)。

```cpp
#include <algorithm>
#include <array>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vl = vector<ll>;
using Matrix = vector<vl>;

ll reduceCost(Matrix& a) {
    int n = a.size();
    ll cost = 0;
    for (int pass = 0; pass < 2; pass++)
        for (int i = 0; i < n; i++) {
            auto cell = [&](int j) -> ll& { return pass ? a[j][i] : a[i][j]; };
            ll v = INF;
            for (int j = 0; j < n; j++) v = min(v, cell(j));
            if (v == INF) return INF;
            cost += v;
            for (int j = 0; j < n; j++)
                if (cell(j) != INF) cell(j) -= v;
        }
    return cost;
}

array<ll, 3> tourBounds(Matrix a, int u, int v) {
    int n = a.size();
    ll base = reduceCost(a);
    if (base == INF) return {INF, INF, INF};
    Matrix b;
    for (int i = 0; i < n; i++)
        if (i != u) {
            vl row;
            for (int j = 0; j < n; j++)
                if (j != v) row.push_back(i == v && j == u ? INF : a[i][j]);
            b.push_back(row);
        }
    ll delta = reduceCost(b);
    ll yes = delta == INF || a[u][v] == INF ? INF : base + a[u][v] + delta;
    a[u][v] = INF;
    ll no = reduceCost(a);
    return {base, yes, no == INF ? INF : base + no};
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
    Matrix a{{INF, 3, 93, 13, 33, 9, 57},   {4, INF, 77, 42, 21, 16, 34},
             {45, 17, INF, 36, 16, 28, 25}, {39, 90, 80, INF, 56, 7, 91},
             {28, 46, 88, 33, INF, 25, 57}, {3, 88, 18, 46, 92, INF, 7},
             {44, 26, 33, 27, 84, 39, INF}};
    show(tourBounds(a, 3, 5));
    return 0;
}
```

**运行结果**　三个数依次为根下界、选择 4→6 的下界和排除 4→6 的下界。

```text
96 99 128
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 启发式搜索

#### 11 手推带权图中的 A 星搜索

**题目**　课件以 S 为起点、T 为终点。S 到 V₁、V₂、V₃ 分别为 2、3、4。V₁ 到 V₂、V₄ 为 3、2，V₂ 到 V₄、V₅ 均为 2，V₃ 到 V₅ 为 2，V₄ 到 V₅、T 为 1、3，V₅ 到 T 为 5。以每个点最小出边为启发值，目标取 0，求最短路。

> **练习来源**　课件 12 第 50–56 页 · MSC 第 2 段 21:00–30:00　·　[回看讲解](#启发式怎样影响下一步)

> **先想一步 / Try first:** 当新路径使同一点的已走费用更小时，估计值相同，队列优先级要变吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. $A$ 星搜索按已走代价 $g$ 加剩余估计 $h$ 排序。可采纳要求 $h$ 不高估实际剩余代价，一致性还要求沿任意一条边满足三角不等式。

1. A* 按已走距离加剩余代价下界排序，目标出队时才确认。

**计算、证明与边界核对**

1. 要随已走费用一起降低。若保留旧堆项，取出时要跳过过期记录，前驱也要随新路径更新。

**题目解析（Step-by-step analysis）**　一个非终点要到目标至少得先走一条出边。非负权图中取最小出边权作为 h，既不超过这一步的代价，也不超过这一步加下一点的估计。目标设为零。发现同一点的更小 g 时要更新前驱。

从 S 扩展后，三个候选的估计总价是 4、5、6。先扩展 V₁，经它到 V₂ 要花 5，比原有的 3 大，无需覆盖。经它到 V₄ 只花 4，应加入候选并记录来路。

**参考解答（Worked solution）**　g 为已发现的最短到达代价，h 为剩余估计。堆按 $f=g+h$从小到大弹出。发现更小 g 就更新前驱和堆中的优先级，跳过过期项。

| 弹出 | 发生的有效更新，括号内为 g+h |
|---|---|
| S | V₁(2+2=4)，V₂(3+2=5)，V₃(4+2=6) |
| V₁ | V₄(4+1=5)，经 V₁ 到 V₂ 更长，忽略 |
| V₂ | V₅(5+5=10)，到 V₄ 不改善 |
| V₄ | T(7+0=7)，到 V₅ 打平 |
| V₃ | 没有改善 |
| T | 停止 |

表中同分时先取 V₂。回溯得 **S→V₁→V₄→T，长度 7**。所有边权非负，任何非目标点都要先走一条出边，所以最小出边不高估，而且 $h(u)≤w(u,v)+h(v)$，满足一致性。若仅可采纳而不一致，应允许更短路径重新打开已处理节点。在本题的一致启发下，用索引堆时间 $O((V+E) \log V)$，额外空间 $O(V)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　邻接表保存 (终点,非负权重)，h 为不高估剩余距离的启发值且 $h[t]=0$。允许重复入队。返回最短距离和路径。

```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <iterator>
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

pair<ll, vi> aStar(const vector<vector<pii>>& g, const vl& h, int s, int t) {
    using State = tuple<ll, ll, int>;
    priority_queue<State, vector<State>, greater<State>> q;
    vl d(g.size(), INF);
    vi pre(g.size(), -1), path;
    d[s] = 0;
    q.emplace(h[s], 0, s);
    while (!q.empty()) {
        auto [score, len, u] = q.top();
        q.pop();
        if (len != d[u]) continue;
        if (u == t) break;
        for (auto [v, w] : g[u])
            if (len + w < d[v]) {
                d[v] = len + w;
                pre[v] = u;
                q.emplace(d[v] + h[v], d[v], v);
            }
    }
    if (d[t] != INF)
        for (int i = t; i >= 0; i = pre[i]) path.push_back(i);
    reverse(path.begin(), path.end());
    return {d[t], path};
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
    auto [distance, path] = aStar({{{1, 2}, {2, 3}, {3, 4}},
                                   {{2, 3}, {4, 2}},
                                   {{4, 2}, {5, 2}},
                                   {{5, 2}},
                                   {{5, 1}, {6, 3}},
                                   {{6, 5}},
                                   {}},
                                  {2, 2, 2, 2, 1, 5, 0}, 0, 6);
    cout << distance << endl;
    show(path);
    return 0;
}
```

**运行结果**　按 0 为 S、6 为 T，第二行对应 S→V₁→V₄→T。

```text
7
0 1 4 6
```

</details>

#### 12 爬山与最佳优先及 A 星搜索的区别

**题目**　给八数码状态，用错位数字块个数 W 评价。三种搜索分别如何决定下一个节点？能否保证步数最少？

> **练习来源**　课件 12 第 18–25 页 · MSC 第 1 段 1:31:00–1:38:00　·　[回看讲解](#启发式怎样影响下一步)

> **先想一步 / Try first:** 两个候选的已走步数为 1 和 8，错位数为 3 和 1，三种规则偏爱谁？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 启发式搜索需要同时说明在哪一批候选中选点，以及用什么分数排序。错位块数 $W$ 衡量棋盘距离目标还差多少块，通常不计空格。

**计算、证明与边界核对**

1. 在全局候选中只看错位数会挑第二个，加上已走步数后比较 4 与 9，挑第一个。爬山法还限定只能挑当前点的邻居。

**题目解析（Step-by-step analysis）**　一次移动只能让一个数字块归位，故 W 不会大于实际还需的步数。爬山只看眼前孩子，贪心最佳优先会保留其他分支，A 星还会把已经付出的步数加到 W 上。

候选甲已走 5 步且 $W=0$，乙已走 2 步且 $W=1$。仅看 W 会选甲，按总估计会先试乙，因为它可能三步就完成。这个比较也说明，搜索中刚生成目标局面并不一定代表已经找到最短路。

**参考解答（Worked solution）**　按课件的爬山式 DFS，先在当前节点的孩子里挑 W 小的深入。若保留其他分支可以回溯，纯局部爬山则可能停在局部最优。贪心最佳优先从全部待扩展节点中取 W 最小者。两者都可能忽略已走代价。A* 用 g+W，g 是已走步数。W 不计空格，一步至多纠正一个数字块，所以 W 是下界且一致。配合去重及更新，可保证最少步数。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　这是三种选择规则的核心。传入候选棋盘和已走步数，返回被选下标。爬山只传当前孩子，最佳优先和 A 星传全部待扩展节点，只有 A 星把 useG 设为真。

```cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;

int chooseBoard(const vector<pair<string, int>>& candidates, const string& goal,
                bool useG) {
    int id = -1;
    ll best = INF;
    for (int i = 0; i < int(candidates.size()); i++) {
        auto& [board, steps] = candidates[i];
        ll value = useG ? steps : 0;
        for (int j = 0; j < 9; j++)
            if (board[j] != '0' && board[j] != goal[j]) value++;
        if (value < best) {
            id = i;
            best = value;
        }
    }
    return id;
}

int main() {
    vector<pair<string, int>> open{{"123804765", 5}, {"123840765", 2}};
    string goal = "123804765";
    cout << chooseBoard(open, goal, false) << " " << chooseBoard(open, goal, true)
         << endl;
    return 0;
}
```

**运行结果**　左边是仅按错位块数选中的候选下标，右边是加入已走步数后选中的下标。

```text
0 1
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

[上一章 · 图算法](./chapter-graph-algorithms.md)　·　[返回总目录](./README.md)　·　[下一章 · 数组与数据结构](./chapter-arrays-and-data-structures.md)
