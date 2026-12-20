# Chapter 03 — Greedy Algorithms

> 中文章节：贪心算法

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-03-greedy-algorithms.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


同样给一张活动时间表，问“一个教室最多办几场”和“所有活动都办，至少用几个教室”，在做的决定完全不同。前者允许放弃活动，应该尽早给后面腾出时间。后者一场都不能漏，应该在每场开始时检查能否复用已经空出的教室。

**贪心算法**在当前可行的选择中按某条规则作出决定，固定它，再处理剩余问题。它的效率来自不再枚举被放弃的分支。要说明这样仍然最优，课件给出了两项需要分开证明的性质。

1. **贪心选择性。** 至少存在一个最优方案，第一步恰好符合当前规则。有多个最优方案时，只要能把其中一个改成以贪心选择开头即可。
2. **最优子结构。** 固定这一步后，余下部分必须是剩余问题的最优解。否则换成更好的剩余方案，就会改进整体。

第二项也常见于动态规划。真正需要额外解释的是第一项。比如按结束最早挑活动时，若一场长活动价值 100，两场短活动各值 1，优先挑短活动可能损失大量收益。改变目标函数会让原证明失效。

> **本章材料**　课件 05 第 3–19 页和第 48–50 页，课件 04 的两机流水作业，MSC 第 4 段的海岸基站讲解，以及期末考试分析第 5.3 节。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[从一场活动学会交换证明](#从一场活动学会交换证明)　·　[时间区间的四种目标](#时间区间的四种目标)　·　[将海上的船变成岸上的可行区间](#将海上的船变成岸上的可行区间)　·　[分割、找零和配对各能交换什么](#分割找零和配对各能交换什么)　·　[分清库存、截止时间和两机流水](#分清库存截止时间和两机流水)　·　[Huffman 树如何把局部合并变成总成本](#huffman-树如何把局部合并变成总成本)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 一个教室最多能开几场活动](#01-一个教室最多能开几场活动) · [02 两个教室尽量多开班会](#02-两个教室尽量多开班会) |
| **Core practice / 核心** | [05 海岸线上最少建几个基站](#05-海岸线上最少建几个基站) · [08 分数背包与单位重量价值](#08-分数背包与单位重量价值) · [11 黑白点全部匹配且总长度最短](#11-黑白点全部匹配且总长度最短) |
| **Advanced / 提高** | [13 生产价与仓储价逐月波动](#13-生产价与仓储价逐月波动) · [15 单位作业按期完成的最大收益](#15-单位作业按期完成的最大收益) · [16 两道工序的最短工期](#16-两道工序的最短工期) |
| **Extension / 拓展** | [17 用四个权值手算 Huffman 编码](#17-用四个权值手算-huffman-编码) · [18 1000 个字符如何压缩](#18-1000-个字符如何压缩) |

### 从一场活动学会交换证明

把活动看作左闭右开区间，结束时刻等于下一场开始时刻就能衔接。给四场活动 $A=[1,6)$、$B=[2,3)$、$C=[3,5)$、$D=[5,7)$。选最早开始的 A 后，只剩 6 以后的时间。选最早结束的 B 后，C、D 都能安排。

这个小例只能说明一条规则会失败。要证明另一条规则永远正确，取任意一个场次最多的排程，设它第一场是 X，所有可选活动中结束最早的是 G。

| 证明中的动作 | 必须说清的理由 |
|---|---|
| 将 X 换成 G | G 结束不晚于 X，后面的活动原本在 X 之后开始，换后依然合法 |
| 比较新旧目标值 | 一场换一场，总场次没变，所以换后仍最优 |
| 固定 G | 剩下只考虑开始时间不早于 G 结束时刻的活动，问题规模缩小 |
| 重复 | 对剩余问题用相同论证，直到没有可选活动 |

从第二步就能看出，带权活动不能照搬。一场换一场能保住数量，却不保证权重。这类题可以改用按结束时间排序的前缀动态规划。

### 时间区间的四种目标

| 目标 | 先按什么排序 | 扫描中维护什么 |
|---|---|---|
| 一个教室尽量多办 | 结束时间 | 最后一次结束时刻 |
| 两个教室尽量多办 | 结束时间 | 两间的结束时刻，优先用相容且较晚空出的那间 |
| 所有会议必须办完 | 开始时间 | 小根堆中各教室的可用时刻 |
| 选最少位置命中所有区间 | 右端点 | 最近选中的位置 |

在两个教室问题里，若两间分别在时刻 2 和 5 空出，新活动从 6 开始，两间都能用。把它放进 5 时空出的那间，能把时刻 2 起的完整空档保留下来。按结束时间处理时，后面读到的活动可能开始得更早，这段空档有用。

要求全部会议都举办时，若最早空出的教室都要等到 8 时，而新会议 7 时开始，旧教室此时全部被占用。新开一间的理由来自一个下界，即同一时刻同时进行的会议数。程序按需开出的每一间都有这种必要性证明。

### 将海上的船变成岸上的可行区间

MSC 用海岸基站演示如何从几何条件得到贪心规则。船在 (x,y)，站在 (p,0)，半径为 d。先写覆盖条件 (p−x)²+y²≤d²。若船离岸距离超过 d，建多少站都没有用。否则令 w=√(d²−y²)，基站只要落在 [x−w,x+w] 就能覆盖它。

取 $d=5$，三艘船在 (3,4)、(8,3)、(13,4)，对应区间 [0,6]、[4,12]、[10,16]。第一个区间右端最早，在 6 建站，可同时覆盖前两艘。第三艘还没覆盖，在 16 再建一站。第一艘和第三艘的区间互不相交，任何方案至少也要两站。

为什么可以放到右端点？设最先结束的区间为 [l,r]，某个最优解用 q 命中它。把 q 移到 r。任何原来包含 q 的待处理区间，左端都不大于 q，右端又不会小于最小右端 r，所以移动后仍覆盖。注意应该跳过**包含已选点的全部区间**，只比较相邻两个区间是否相交可能出错。

若还限制摄像头视角，先把两个允许范围取交集。若在圆环上沿单一方向覆盖，则要先处理跨零点的弧，可枚举首个中心并把圆环展开。能自由选连续位置与只能在原有坐标选点，也会改变可采用的动作。

### 分割、找零和配对各能交换什么

**分数背包。** 把每件物品的价值除以重量，得到一单位重量能带来的收益。若低单价物品已装入而高单价物品尚有剩余，可等重交换一小部分。重量不变，价值上升。这个论证依赖物品可切分。若整件要么取要么不取，就不一定有重量相等的交换。

**硬币找零。** 要验证某套面额适合大币优先，需证明较小硬币在最优方案中无法积累到下一种大币的面额。面额 1、3、4 凑 6 时，先取 4 要三枚，两枚 3 就能完成。发现一个反例即可放弃这条规则，改用按余额求最少枚数的动态规划。

**两人分单。** 以所有订单都交给乙的收入为基准，订单 i 改交甲会增加 Aᵢ−Bᵢ。若规定甲拿 k 单，按差额降序取前 k 个。假如选进了小差额却漏掉更大差额，交换这两单不改变任何人的单数。若 k 也未知，需在双方容量允许的范围内比较前缀和。

**两两配对。** 黑白点总距离最小时，可以证明逆序匹配改为同序匹配不会更长。两数和不能超限而要尽量多配时，则要先看最大者与最小者能否配成一对。一个优化距离，一个优化对数，证明中需要保住的量不同。

### 分清库存、截止时间和两机流水

库存没有容量限制时，同月的每件需求可以独立选最便宜的来源。设上月拿到一件货最低花 e，加上跨月仓储费 s 后，与当月生产价 c 比较，得到新的最低单价 min(e+s,c)。若需还原产量，就同时记下货物来自哪一月。若存在生产上限或仓库容量，不同月份会争用额度，逐件独立决策的前提就不再成立。

单位作业按收益从高到低处理，为当前作业挑不超过截止时间的最晚空位。作业放早放晚收益相同，放晚可以保留前面的紧急时隙。若每件用时不同，交换后可能塞不进原来的空位，原证明就不能直接使用。

两个机器前后串联时，先后次序直接影响等待时间。Johnson 法每轮找尚未排定的最短加工时间，若它属于第一台就放队首空位，属于第二台就放队尾空位。手算时列三列数据，依次为第一台完成时刻、第二台开始时刻、第二台完成时刻。第二台要同时等本件从第一台出来和上件加工完成，因此开始时刻取两者的较大值。

### Huffman 树如何把局部合并变成总成本

前缀编码只把字符放在叶子上，一个字符的码字不会成为另一码字的前缀。根到叶每走一层增加一位。总位数等于各字符出现次数与深度乘积之和。

设权重是 2、3、7。先合并 2 与 3 得 5，再合并 5 与 7 得 12。权重 7 的字符深度 1，其余深度 2，总成本 7×1+2×2+3×2=17。它也等于两次合并代价之和 5+12，因为每次合并都让两个子树中的全部字符多用一位。

在最优满二叉树中可取最深的一对兄弟叶。把权重最小的两个字符交换到那里，只会让更重的字符处在相同或更浅的位置。将这对兄弟缩成一个权重为两者之和的叶子，余下仍应最优。这就解释了为什么每一步都可以从最小堆里取两个最小值，合并后再放回。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–04 活动选择与教室分配](#活动选择与教室分配) | 固定教室数求最多场次，还是所有场次都要开？ | [两个教室尽量多开班会](#02-两个教室尽量多开班会) |
| [05–07 区间覆盖](#区间覆盖) | 每个目标允许设备放在哪里？选择哪个端点可以兼顾后面的目标？ | [海岸线上最少建几个基站](#05-海岸线上最少建几个基站) |
| [08–09 分数背包与找零](#分数背包与找零) | 能否切分物品？面额结构能否保证先拿大面额一定最优？ | [分数背包与单位重量价值](#08-分数背包与单位重量价值) |
| [10–12 排序与配对](#排序与配对) | 改变一个选择会损失多少？交换两对能否消去交叉？ | [两名服务员的小费最大化](#10-两名服务员的小费最大化) |
| [13–16 库存与作业调度](#库存与作业调度) | 决定优先级的是累计成本、截止时间还是工序长短？ | [生产价与仓储价逐月波动](#13-生产价与仓储价逐月波动) |
| [17–18 前缀编码](#前缀编码) | 合并哪两个权值能让增加的一层代价最小？ | [用四个权值手算 Huffman 编码](#17-用四个权值手算-huffman-编码) |

### 活动选择与教室分配

#### 01 一个教室最多能开几场活动

**题目**　活动 A(1,4)、B(3,5)、C(0,6)、D(5,7)、E(8,9)、F(5,9) 共用一个教室。首尾相接可以安排，求最多场数。

> **练习来源**　课件 05 第 6–10 页 · 扫描资料第 30 页 · 扫描资料第 31 页　·　[回看讲解](#从一场活动学会交换证明)

> **先想一步 / Try first:** 在 $A$、$B$、$C$ 中选出结束最早的一场，划掉与它冲突的场次。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 活动选择在一个场地内尽量安排更多场次。区间按左闭右开理解，前一场结束的瞬间即可开始下一场。

1. 固定教室数量求最多场次，优先处理结束早的活动。

**计算、证明与边界核对**

1. $A$ 于 4 结束，$D$ 可从 5 开始，$E$ 也能接在 $D$ 后。选 $F$ 会占到 9，挡住 $E$。比较的是结束时刻。

**题目解析（Step-by-step analysis）**　把可用时间看作从某个时刻开始的一条线。第一场越早结束，剩余时间越长。若最优排程的第一场结束更晚，可以把它换成最早结束的一场，后面的各场仍能照常进行。

A、B、C 中，C 开始最早却占用到 6。选 A 后 4 时就能腾出房间，5 时可接 D。再看 E 和 F，虽然都在 9 结束，F 开始时 D 仍在进行，因此不能只按结束时间计数。

**参考解答（Worked solution）**　按结束时间升序。维护上场结束时间 t，初值 −∞。若 $s≥t$则选择并令 $t=f$。依次取 **A、D、E，共 3 场**。第一场换成全体最早结束者，不会挤掉后面的活动。对剩余活动重复即可。时间 $O(n \log n)$，已按结束排序时 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入 (开始,结束)，返回选中活动的下标，按结束先后排列。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using pii = pair<int, int>;

vi oneRoom(const vector<pii>& a) {
    vi id(a.size()), ans;
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int i, int j) { return a[i].second < a[j].second; });
    ll t = -INF;
    for (int i : id)
        if (a[i].first >= t) {
            ans.push_back(i);
            t = a[i].second;
        }
    return ans;
}

int main() {
    vi ids = oneRoom({{1, 4}, {3, 5}, {0, 6}, {5, 7}, {8, 9}, {5, 9}});
    for (int id : ids) cout << char('A' + id);
    cout << endl;
    return 0;
}
```

**运行结果**　将返回的下标映射回活动名，得到三场兼容活动。

```text
ADE
```

</details>

#### 02 两个教室尽量多开班会

**题目**　n 场活动有各自的开始和结束时刻。两个教室各自不能冲突，怎样安排使总场次最多？

> **出处**　2019 南京 Q2 · 15 分　·　[回看讲解](#时间区间的四种目标)
>
> **原题要求**　两间教室固定，求最多场次。原题未指定具体算法。

> **先想一步 / Try first:** 画两条教室时间线，当前空闲时刻是 2、5，来一场 $[5,8)$ 放哪里？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 两个教室允许两场重叠，目标仍为最多场次。每个教室只需记录它最后一次被占用到何时。

**计算、证明与边界核对**

1. 用第二间。若随后出现 $[3,9)$，只能用第一间。提前用掉时刻 2 的空档会少排一场。

**题目解析（Step-by-step analysis）**　按结束时间排序后，新活动的开始时间仍可能比上一场更早。两间都能接纳当前活动时，把较早空出的教室留下，它还能接纳那些开始得更早、结束得更晚的活动。

模拟两间分别排完 [0,2)、[0,5) 的情形。接下来 [6,8) 放哪间都行，但 [3,9) 只能用 2 时空出的那间。若简单轮流分配，结果就可能从四场降到三场。

**参考解答（Worked solution）**　按结束时间升序。记两教室上次结束为 t₁、t₂，初始均为 −∞。对 [s,f) 找所有 $t≤s$的教室，若有就放进其中 **t 最大** 的那间，更新到 f。没有就跳过。记录教室号即可恢复排程。

**为何选较晚空出的教室**　假设两间分别在 2、5 时空出，当前活动 [6,8)，下一场 [3,9)。把当前活动安排进 5 那间，就能让 2 那间接下第二场。反过来会漏一场。

**交换证明**　取与已处理决策一致的最优排程。若它把当前活动放在另一可用教室，可从当前活动起把两间尚未固定的后续安排互换。另一间原本更早空出，能接纳被换过去的所有活动。若它没选当前活动，把选定教室的第一场未固定活动替换掉。当前结束不晚于该场，后面仍可接上。若该教室没有后续则可直接加入。两间都不相容时，在固定前缀下也无法加入。归纳得最优。排序 $O(n \log n)$，扫描 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回两个教室各自安排的活动下标。首尾相接算不冲突，若要求闭区间互斥，将 ≤ 改为 <。

```cpp
#include <algorithm>
#include <array>
#include <iostream>
#include <iterator>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using pii = pair<int, int>;

array<vi, 2> twoRooms(const vector<pii>& a) {
    vi id(a.size());
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int i, int j) { return a[i].second < a[j].second; });
    array<vi, 2> ans;
    ll t[2] = {-INF, -INF};
    for (int i : id) {
        int room = -1;
        for (int j = 0; j < 2; j++)
            if (t[j] <= a[i].first && (room < 0 || t[j] > t[room])) room = j;
        if (room >= 0) {
            t[room] = a[i].second;
            ans[room].push_back(i);
        }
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
    auto rooms = twoRooms({{0, 2}, {0, 5}, {6, 8}, {3, 9}});
    for (const auto& ids : rooms) show(ids);
    return 0;
}
```

**运行结果**　两行分别代表两个教室，每个数字是该活动在输入中的下标。

```text
0 3
1 2
```

</details>

#### 03 怎样证明贪心一定最优

**题目**　说明贪心证明的步骤，并判断“使用贪心策略总能得最优解”。

> **出处**　2016 秋 Q3 · 10 分 · 2018 秋 Q1a · 2 分 · 2020 南京 Q1e · 2 分 · 课件 05 第 3–5 页　·　[回看讲解](#从一场活动学会交换证明)
>
> **原题要求**　2016 年要求证明思路。2018、2020 年问的是贪心策略能否无条件保证最优。

> **先想一步 / Try first:** 要推翻“一定最优”，需要举几个违反结论的输入？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 贪心法每一步都按当前规则确定一个选择，之后不回头。正确性要求每次确定的选择都能延伸成某个全局最优解。

**计算、证明与边界核对**

1. 只需一个。面值 1、3、4 凑 6 时按最大面额会用三枚，两个 3 即可。要证明正确却要覆盖任意最优方案的交换步骤。

**题目解析（Step-by-step analysis）**　先取一个最优解，找到它与贪心首次不同的位置。把该位置改成贪心的选择，同时调整受影响部分。要分别证明约束仍满足、目标没有变差、剩余部分仍是同类小问题。

题目既问如何证明，也问任意规则是否可靠。用活动安排区分“最早结束”和“最早开始”。一场 [0,10) 会阻挡 [1,2)、[2,3) 两场，说明只凭最早开始不能保证最多场次。

**参考解答（Worked solution）**　判断为 **错**。证明具体策略时，先取任一最优解，交换第一步使它含贪心选择，并证明仍可行、目标不差。再说明删去该选择后，剩余部分必须对缩小后的问题最优，否则能换出更优的整体。最后对规模归纳并写出空集基例。例如单教室排活动时，把最优安排的首场换成结束最早的一场，后面的每场活动依然能按原时间开始。

反例是面值 1、3、4 凑 6。先用 4 需三枚，3+3 只需两枚。只有最优子结构不足以推出局部决策正确。

**答题要点**　证明某个贪心策略要同时交代交换后为何仍可行、为何目标不变差，以及余下问题为什么能递归解决。

#### 04 安排全部会议最少需要多少教室

**题目**　每场班会给定开始、结束时刻。全部会议都要进行，同一时间每个教室只能有一场。求最少教室数。

> **出处**　2024–2025-2 Q3 · 14 分　·　[回看讲解](#时间区间的四种目标)
>
> **原题要求**　所有班会都要举行，求最少教室数并分析时间。原题未指定算法。

> **先想一步 / Try first:** 两场 $[1,3)$ 和 $[3,5)$ 要不要开两个教室？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 区间划分要求保留所有会议，优化的是资源数。某一时刻同时进行的会议数给出了教室数的下界。

1. 所有会议都必须开，答案由同时进行的最大场数决定。

**计算、证明与边界核对**

1. 同一间就够。相同时刻先释放后入场。若新开教室时所有旧教室都忙，那一瞬间的重叠数就是无法再降的下界。

**题目解析（Step-by-step analysis）**　按开始时间处理会议，用最小堆存各教室最早可复用的时刻。若堆顶都晚于本场开始，所有现有房间这时都有人在用，多开一间是任何排程都绕不开的。

对 [1,3)、[2,5)、[3,4)，第二场开始时必须开新房。第三场在时刻 3 到来，第一间已可用。比较时若漏掉等号，会把首尾相接的两场误认为重叠。

**参考解答（Worked solution）**　每场 [s,f) 生成 (s,+1)、(f,−1)。按时刻排序，同刻先处理结束。累加当前场数，记录其峰值。若规定端点也冲突，则同刻先处理开始。假设每场时长为正。

例如 [1,4)、[2,3)、[3,5)。计数依次为 1、2、1、2、1、0，峰值 **2**。第二场结束后第三场可以直接使用它的教室。

**证明**　峰值时刻至少需要这么多间。按开始时间依次安排，有空教室就复用，只有全部在忙才新开。新开时并发数也同步刷新，因此不会超过峰值。排序 $O(n \log n)$，空间 $O(n)$。若还要输出房间编号，用小根堆维护 (结束时间,房间号)。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　将会议视为 [开始,结束)，结束事件在同一时刻先处理。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using pii = pair<int, int>;

int minRooms(const vector<pii>& events) {
    vector<pii> a;
    for (auto [s, f] : events)
        if (s < f) {
            a.emplace_back(s, 1);
            a.emplace_back(f, -1);
        }
    sort(a.begin(), a.end());
    int cur = 0, ans = 0;
    for (auto e : a) {
        cur += e.second;
        ans = max(ans, cur);
    }
    return ans;
}

int main() {
    cout << minRooms({{1, 3}, {3, 4}, {2, 5}}) << endl;
    return 0;
}
```

**运行结果**　第二场与第一场重叠，第三场可复用第一场的教室。

```text
2
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 区间覆盖

#### 05 海岸线上最少建几个基站

**题目**　船 i 位于 (xᵢ,yᵢ)，海岸为 x 轴，基站覆盖半径 d。求覆盖所有船所需的最少基站数，并证明正确性。

> **出处**　2015 秋 Q3 · 20 分 · 课件 05 第 48 页 · MSC 第 4 段 01:00–09:07　·　[回看讲解](#将海上的船变成岸上的可行区间)
>
> **作答提示**　给出设站方法并论证正确性。须说明从二维距离到一维区间的转换。

> **先想一步 / Try first:** 把船 $(3,4)$ 和半径 5 代入距离公式，求可能的岸上坐标。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 直线上选最少的点，使每个闭区间都含至少一个所选点，称为区间刺点问题。船对基站的距离要求可以转化成这样的区间。

1. 先把每个目标转成允许放设备的位置区间，再选最早的右端点。

**计算、证明与边界核对**

1. 横向最多偏 3，区间是 $[0,6]$。若另一条船恰好只能落在 6，闭区间允许共用。若离岸超过 5 则整题无解。

1. **交换证明** 第一个未覆盖区间的右端为 $R$，任意最优解都得用某点 $q$ 覆盖它。把 $q$ 移到 $R$，任何原来含 $q$ 的剩余区间，左端 $\le q\le R$ 且右端 $\ge R$，仍含 $R$。因此存在包含本次选择的最优解，再对剩余区间归纳。

1. **手算示范** $d=5$，船 $(3,4)$、$(7,4)$、$(14,4)$ 给出 $[0,6]$、$[4,10]$、$[11,17]$，选 6 和 17 即可。MSC 第 4 段另有 6 艘船的演示，三站分别覆盖 3、2、1 艘。时间 $O(n \log n)$，存区间 $O(n)$。

**题目解析（Step-by-step analysis）**　固定船的位置，基站只能在岸线上左右移动。把垂直距离作为直角三角形的一条边，半径作为斜边，就能求出允许的横向偏移量。多艘船能共用基站，当且仅当它们的可行区间有公共点。

半径 5 时，船 (0,3) 允许站址在 [−4,4]，船 (8,3) 允许 [4,12]。交集只有 4，恰好压在边界仍算覆盖。若有船离海岸超过半径，任何站数都无效。

**参考解答（Worked solution）**　设站点在 (z,0)，则 `(z−xᵢ)²+yᵢ²≤d²`。若 |yᵢ|>d 无解，否则可选的位置为
`[xᵢ−√(d²−yᵢ²), xᵢ+√(d²−yᵢ²)]`。恰好等于 d 时只能选正下方。

```text
区间按右端从小到大排序
chosen = []
for [L,R] in 区间:
    if chosen 为空 or chosen 的最后一个点 < L:
        追加 R 到 chosen
return chosen
```

**交换证明**　第一个未覆盖区间的右端为 R，任意最优解都得用某点 q 覆盖它。把 q 移到 R，任何原来含 q 的剩余区间，左端 ≤$q≤R$且右端 ≥R，仍含 R。因此存在包含本次选择的最优解，再对剩余区间归纳。

**手算示范**　$d=5$，船 (3,4)、(7,4)、(14,4) 给出 [0,6]、[4,10]、[11,17]，选 6 和 17 即可。MSC 第 4 段另有 6 艘船的演示，三站分别覆盖 3、2、1 艘。时间 $O(n \log n)$，存区间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回基站横坐标，无解返回 nullopt。stab 接收每个目标允许设站的闭区间。

```cpp
#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <iterator>
#include <optional>
#include <utility>
#include <vector>

using namespace std;
using Point = pair<double, double>;

vector<double> stab(vector<Point> ranges) {
    sort(ranges.begin(), ranges.end(),
         [](Point a, Point b) { return a.second < b.second; });
    vector<double> pos;
    for (auto [l, r] : ranges)
        if (pos.empty() || pos.back() < l) pos.push_back(r);
    return pos;
}

optional<vector<double>> coast(const vector<Point>& boats, double radius) {
    vector<Point> ranges;
    for (auto [x, y] : boats) {
        if (abs(y) > radius) return nullopt;
        double d = sqrt((radius - abs(y)) * (radius + abs(y)));
        ranges.emplace_back(x - d, x + d);
    }
    return stab(ranges);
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
    auto sites = coast({{0, 3}, {8, 3}}, 5);
    if (sites)
        show(*sites);
    else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　两船共用一个基站，输出的是基站的横坐标。

```text
4
```

</details>

#### 06 半径和视角同时限制的摄像头

**题目**　直路有 N 个待监测点。摄像头装在高 h 处，h<r，视野半径 r，张角 90°。扇形中轴竖直向下，左右各偏转 45°，求最少摄像头数。

> **出处**　2021 秋 Q6 · 15 分　·　[回看讲解](#将海上的船变成岸上的可行区间)
>
> **原题要求**　写出布置思路、过程和时间复杂度。注意同时满足距离和角度。

> **先想一步 / Try first:** 高度 3、半径 5 时，水平偏离 4 是否仍在视野中？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 摄像头能覆盖的地面范围是距离限制和角度限制的交集。扇形边界与圆弧都可能先截断视野。

**计算、证明与边界核对**

1. 距离正好 5，但水平偏离超过高度，视角大于 45 度。实际半宽为 3，两个条件要取更严格者。

**题目解析（Step-by-step analysis）**　设水平偏移为 w，距离约束给 w²+h²≤r²，角度约束给 w/$h≤tan45$°=1。两个上界必须同时满足，故较小者是半宽。一台设备覆盖的总宽度是半宽的两倍。

取 $h=3$、$r=5$。只看距离得到 4，视角只允许 3。点 0 和 6 可恰好共用横坐标 3 的设备，点 7 需要第二台。对最左未覆盖点，把设备尽量向右放才能留下最长的新覆盖范围。

**参考解答（Worked solution）**　若水平距离为 x，半角 45° 要求 |x|≤h，半径要求 x²+h²≤r²。可见半宽是 `w=min(h,√(r²−h²))`，两条限制要同时检查。

先升序排列监测点。找到最左未覆盖点 p，把镜头放在横坐标 p+w，覆盖至 p+2w，再跳过所有已覆盖点。任何看得到 p 的镜头中心都不可能更靠右，移动到该位置不会漏掉其右边原已覆盖的点。时间 $O(N \log N)$，有序时 $O(N)$。

例如 $h=3$、$r=5$，半宽仅为 3。待测点 [0,6,7] 用两个镜头。若只用圆的半径计算，会误判一个就够。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入道路上的一维坐标，返回设备安装位置。调用 stab。

```cpp
#include <algorithm>
#include <cmath>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using Point = pair<double, double>;

vector<double> stab(vector<Point> ranges) {
    sort(ranges.begin(), ranges.end(),
         [](Point a, Point b) { return a.second < b.second; });
    vector<double> pos;
    for (auto [l, r] : ranges)
        if (pos.empty() || pos.back() < l) pos.push_back(r);
    return pos;
}

vector<double> cameras(const vector<double>& x, double h, double r) {
    double d = min(h, sqrt((r - h) * (r + h)));
    vector<Point> ranges;
    for (double p : x) ranges.emplace_back(p - d, p + d);
    return stab(ranges);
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
    show(cameras({0, 2, 6}, 1, 4));
    return 0;
}
```

**运行结果**　每个数代表一个摄像头的横坐标。两台设备分别覆盖前两点和最后一点。

```text
1 7
```

</details>

#### 07 环形区间的最少选点

**题目**　N 个点的坐标 dᵢ 位于周长 K 的环上，只能在给定点放覆盖中心。按原式 `(dᵢ−dⱼ+K) mod K ≤ B`，中心 j 能覆盖 i。求覆盖全部点的最少中心数。这是原卷删题的等价数学描述。

> **出处**　2021 秋 原 Q7（修订删除，仅作补充） · 扫描资料第 28 页　·　[回看讲解](#将海上的船变成岸上的可行区间)

> **先想一步 / Try first:** 周长 10、中心在 9、目标在 1，按题意算顺向距离。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 环形覆盖的起点没有天然先后顺序。模运算中的被减数和减数决定了从中心出发沿哪个方向量距离。

1. 先枚举覆盖固定点的一段，再把余下圆弧展成直线。

**计算、证明与边界核对**

1. 越过零点只走 2，不能用坐标差的绝对值 8。断环前枚举覆盖切口的首个中心，才能保留跨零的选择。

**题目解析（Step-by-step analysis）**　把每个坐标 d 再复制一个 d+K，跨过零点的弧便成了直线区间。固定一台已选设备后，从它的覆盖终点继续沿同一方向扫描一圈。中心只能落在已有坐标上。

周长 10、长度 2 时，中心 8 能覆盖 8、9 和 0，却够不到 1。中心 0 也不能倒过来覆盖 9。若直接采用绝对值或双向最短距离，就改掉了题目的覆盖规则。

**参考解答（Worked solution）**　按公式，每个中心给出顺时针弧 [dⱼ,dⱼ+B]。若按双向最短环距理解，改用 [dⱼ−B,dⱼ+B]。空集答 0，非空且弧长至少 K 时答 1。

固定一个目标点，枚举覆盖它的首弧 [a,b]。将未被它覆盖的点移到开区间 (b,a+K) 上。把其余候选弧复制平移整数个 K，使所有与该区间相交的副本都参与扫描。等长弧不会跨过整条首弧而同时覆盖剩余区间的两端。

从最左未覆盖点 x 出发，在所有含 x 的候选弧中取右端最远者，跳过这段覆盖的点。计数加首弧的 1，再对所有首弧取最小值。任意最优解都有一条覆盖固定点的弧。固定它后，每一步替换成伸得最远的弧都不损失后续覆盖。预排序后每次用指针线性扫描，时间 $O(N²)$，空间 $O(N)$。

代码采用等长单向覆盖的等价简化。枚举最优方案中起点最小的那个中心，从它开始在展开的环上向前扫描。遇到首个未覆盖目标，直接将下一中心放在那里，覆盖终点至少与任何其他可覆盖该点的前置中心一样远。前面跨过切口的覆盖已包含在首弧内。枚举所有起点取最少值即可。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　坐标均在 [0,K)，每个中心只向顺时针覆盖 B。枚举每个首中心，将余下点首尾拼成有序表。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

int ringCover(vl x, ll K, ll B) {
    int n = x.size();
    if (!n) return 0;
    sort(x.begin(), x.end());
    for (int i = 0; i < n; i++) x.push_back(x[i] + K);
    int best = n;
    for (int i = 0; i < n; i++) {
        int used = 0;
        ll end = -1;
        for (int j = i; j < i + n; j++)
            if (x[j] > end) {
                end = x[j] + B;
                ++used;
            }
        best = min(best, used);
    }
    return best;
}

int main() {
    cout << ringCover({0, 1, 8, 9}, 10, 2) << endl;
    return 0;
}
```

**运行结果**　在坐标 8 和 1 各放一个中心即可覆盖所有目标点。

```text
2
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 分数背包与找零

#### 08 分数背包与单位重量价值

**题目**　n 件物品价值 Pᵢ、重量 Wᵢ>0，背包容量 M。选 0≤Xᵢ≤1 使 ΣWᵢXᵢ≤M，最大化 ΣPᵢXᵢ。输出比例并证明正确。

> **出处**　2015 春 Q2 · 20 分 · 课件 05 第 48 页　·　[回看讲解](#分割找零和配对各能交换什么)
>
> **原题要求**　允许部分装入。给出各物品的装入比例，并说明为什么最优。

> **先想一步 / Try first:** 同样剩余重量 1，物品重 3 值 6，最多还能增加多少价值？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 分数背包允许把一件物品按比例切开。每多占一单位容量能得到的价值，等于整件价值除以重量。

1. 看到“可以部分装入”，按每单位重量的价值排序。

**计算、证明与边界核对**

1. 可取三分之一，增加 2。交换时要用同样的重量比较价值。若物品不可切，这一步就无法实施。

**题目解析（Step-by-step analysis）**　若某个方案里低单价物品占了重量，而更高单价的物品还有剩余，就能把同样重量从前者换给后者。总重量不变，价值提高。反复交换后，最多只有分界处的一件需要切分。

容量 50，三件重量 10、20、30，对应价值 60、100、120。先算每单位价值 6、5、4。前两件共占 30，还能拿第三件的 20/30。输出比例要按原物品编号还原。

**参考解答（Worked solution）**　先把所有 X 设为 0。按 Pᵢ/Wᵢ 从高到低排序，保留原编号。剩余容量为 R 时，取 `Xᵢ=min(1,R/Wᵢ)`，扣除相应重量。满了或后续单位价值非正就停止。最终按原编号输出。

例重量 [10,20,30]，价值 [60,100,120]，$M=50$。密度为 6、5、4，取 [1,1,2/3]，价值 **240**。

**交换证明**　若某可行解装了低密度的部分，而高密度还未装满，就用同重量高密度部分替换，价值不降。若仍有空间则可直接补装正价值物品。依次固定，可把某最优解变成贪心解。排序 $O(n \log n)$，扫描 $O(n)$。原笔记用整件背包转移会漏掉最后一件的分数。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　分别输入重量与价值。返回总价值和每件物品装入的比例。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<double, vector<double>> fractional(const vector<double>& w,
                                        const vector<double>& v, double cap) {
    vi id(w.size());
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int i, int j) { return v[i] / w[i] > v[j] / w[j]; });
    vector<double> x(w.size());
    double sum = 0;
    for (int i : id) {
        if (cap <= 0 || v[i] <= 0) break;
        double used = min(cap, w[i]);
        x[i] = used / w[i];
        sum += v[i] * x[i];
        cap -= used;
    }
    return {sum, x};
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
    auto [value, ratios] = fractional({10, 20, 30}, {60, 100, 120}, 50);
    cout << value << endl;
    show(ratios);
    return 0;
}
```

**运行结果**　第一行是总价值，第二行是按原物品顺序给出的取用比例。

```text
240
1 1 0.666667
```

</details>

#### 09 四种面额的最少找零硬币数

**题目**　面值为 25、10、5、1 分的硬币各有无限枚，说明如何以最少枚数兑换指定金额，证明正确性，举不适用的面额反例。课件另问 3.33 美元。

> **出处**　2022 人工智能应用 Q5 · 8 分 · 课件 05 第 50 页　·　[回看讲解](#分割找零和配对各能交换什么)
>
> **原题要求**　要用贪心法，证明指定币制下正确，再给出其他币制的反例。

> **先想一步 / Try first:** 将 3.33 美元全部换成分，先算最多能用几枚 25 分。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最少硬币找零要求总额严格相等。总拿不超过余额的最大面额是否最优，取决于币制中能否用更少硬币等值替换。

1. 证明特定币制时，先限制最优解中小面额的总值。

**计算、证明与边界核对**

1. 13 枚以后剩 8，再用 1 枚 5 和 3 枚 1，共 17 枚。此计算只说明可行，最少性还要用面额替换规则证明。

**题目解析（Step-by-step analysis）**　先从小面额开始限制最优解里的数量。五枚 1 分可合成一枚 5 分，两枚 5 分可合成一枚 10 分。检查 25 分时还要考虑不同小币值混用，例如 10、10、5 恰好能合成一枚。

金额 3.33 美元先统一成整数 333 分，避免浮点计算余数。算完结果后还要证明为什么小额币不可能在最优解中凑满另一枚 25 分，再换一套面额构造贪心失效的例子。

**参考解答（Worked solution）**　按 25、10、5、1 顺序，每种取剩余金额的整除商，再将余额改为余数。333 分取 13 枚 25 分、0 枚 10 分、1 枚 5 分、3 枚 1 分，共 **17 枚**。

**证明**　最优解中 1 分至多 4 枚，5 分至多 1 枚，10 分至多 2 枚，否则可用更少的硬币替代。若有 2 枚 10 分，就不能再有 5 分，因为 10+10+5 能换 1 枚 25 分。因此所有小于 25 的硬币总额至多 $\max(20+4,10+5+4)=24$。最优解必须尽量多取 25 分。同理 5 分和 1 分共至多 9 分，1 分共至多 4 分，以下步骤也必然最优。

**反例**　面额 {1,3,4} 凑 6，贪心 4+1+1，最优 3+3。固定四种面额计算枚数为 $O(1)$，任意币制可设 $D[0]=0$，逐额用 D[s]=1+min D[s−面额] 求解，负下标跳过，无解为 +∞。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　金额单位为分。返回总枚数和面值 25、10、5、1 对应的数量。

```cpp
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<int, vi> changeUS(int cents) {
    vi counts;
    int total = 0;
    for (int coin : {25, 10, 5, 1}) {
        counts.push_back(cents / coin);
        total += cents / coin;
        cents %= coin;
    }
    return {total, counts};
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
    auto [count, coins] = changeUS(333);
    cout << count << endl;
    show(coins);
    return 0;
}
```

**运行结果**　第一行是总枚数，第二行按 25、10、5、1 分依次列出枚数。

```text
17
13 0 1 3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 排序与配对

#### 10 两名服务员的小费最大化

**题目**　N 个订单，每单恰由一人服务。张三、李四做第 i 单分别获 A[i]、B[i]，最多分别做 X、Y 单，X+$Y≥N$。最大化小费总和。

> **出处**　2024–2025-2 Q1 · 14 分　·　[回看讲解](#分割找零和配对各能交换什么)
>
> **原题要求**　最大化总小费并分析时间，不能超过任一人的接单上限。

> **先想一步 / Try first:** 若两人报价 9 和 7，把这一单从李四交给张三能多赚多少？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 分配任务时，一张订单改变归属带来的净增益是两人所得小费的差。同一单只能算一次。

1. 先假定全部给同一个人，再看转给另一人能多赚多少。

**计算、证明与边界核对**

1. 只增加 2。按张三的报价本身排序会忽略放弃李四的损失。还要从两人的上限同时推出张三单数的下限。

**题目解析（Step-by-step analysis）**　先假想所有订单由李四处理，得到便于计算的基准总额。每转给张三一单就加上该单的差额。固定转移数量时，优先转差额最大的。再用两人的容量计算至少和至多要转多少单。

差额为 3、−4、−2，李四最多做一单，张三必须做两单。只拿正增益不够，还得在两个负增益里选损失较小的 −2。这里的基准只是算账起点，不要求本身满足人数限制。

**参考解答（Worked solution）**　以 ΣB 为基准。订单 i 改给张三的增量为 Δᵢ=A[i]−B[i]。若张三接 k 单，则 `max(0,N−Y)≤k≤min(N,X)`。将增量降序排序，求前缀和 $P[0]=0$，返回 ΣB 加上合法 k 中最大的 P[k]。前 k 单给张三，其余给李四。

例 $A=[8,3,6]$，$B=[5,7,8]$，$X=2$，$Y=1$。差额为 3、−4、−2。张三必须接两单，因此取 3、−2，总额 **20+1=21**。只选正差额会超出李四的上限。

固定 k 后，若选中小增量却漏掉大增量，交换两单不改变人数限制且收益不降。再枚举 k 即全局最优。时间 $O(N \log N)$，空间 $O(N)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回总小费和交给张三的订单下标。枚举可行的前缀长度，可处理负差值。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

pair<ll, vi> tips(const vl& a, const vl& b, int X, int Y) {
    int n = a.size();
    vi id(n);
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int i, int j) { return a[i] - b[i] > a[j] - b[j]; });
    ll total = accumulate(b.begin(), b.end(), 0LL), best = -INF;
    int take = 0;
    for (int k = 0; k <= min(n, X); k++) {
        if (k) {
            int i = id[k - 1];
            total += a[i] - b[i];
        }
        if (n - k <= Y && total > best) {
            best = total;
            take = k;
        }
    }
    id.resize(take);
    return {best, id};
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
    auto [value, plan] = tips({8, 3, 6}, {5, 7, 8}, 2, 1);
    cout << value << endl;
    show(plan);
    return 0;
}
```

**运行结果**　第二行给出张三负责的订单下标，其余订单归李四。

```text
21
0 2
```

</details>

#### 11 黑白点全部匹配且总长度最短

**题目**　直线上 n 黑 n 白，相邻位置距离为 1，每个点恰用一次且异色相连。求最小总长度。题例从左到右为黑、黑、白、黑、白、白、白、黑。

> **出处**　2016 秋 Q5 · 15 分 · 课件 05 第 49 页　·　[回看讲解](#分割找零和配对各能交换什么)
>
> **原题要求**　目标是最短总长度，未限定配对方法。

> **先想一步 / Try first:** 将黑点和白点各自从左到右写成坐标列表。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 直线上的异色完美匹配要求每个点恰用一次，总长度按坐标差的绝对值累加。

1. 从左到右把第 $k$ 个黑点与第 $k$ 个白点连接。

**计算、证明与边界核对**

1. 从 1 编号，黑点在 1、2、4、8，白点在 3、5、6、7。同序相连长 $2+3+2+1=8$，交叉配对可以交换消除。

**题目解析（Step-by-step analysis）**　在每两个相邻位置之间做一道切分。若左边黑点比白点多 k 个，至少有 k 条线要跨过切口。每条线跨过的单位切口数恰为长度，所以把每个切口的数量差绝对值相加，就得到总长度下界。

题例七个切口的黑白数差绝对值为 1、2、1、2、1、0、1，相加是 8。按各自出现顺序逐个配对，再检查是否达到 8。即使另一个配法也达标，也不影响最优性。

**参考解答（Worked solution）**　扫描得到黑点位置 [1,2,4,8] 和白点位置 [3,5,6,7]。分别按顺序配对，总长 **2+3+2+1=8**，例如改配 (1,6)、(2,3)、(4,5)、(8,7) 也得到 5+1+1+1=8。

设 $a≤b$为两黑点，$c≤d$为两白点。总有 `|a−c|+|b−d|≤|a−d|+|b−c|`，因为函数 |x−c|−|x−d| 随 x 非降。把任意逆序的白点配对换成顺序，总长度不增。逐次消除逆序即得同序解。给定直线顺序时 $O(n)$，若原坐标无序，先排序 $O(n \log n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　B 表示黑点，W 表示白点。返回最小总长度及配对位置。

```cpp
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using pii = pair<int, int>;

pair<ll, vector<pii>> matchColors(const string& row) {
    vi b, w;
    for (int i = 0; i < int(row.size()); i++) (row[i] == 'B' ? b : w).push_back(i);
    if (b.size() != w.size()) throw invalid_argument("counts");
    ll sum = 0;
    vector<pii> edges;
    for (int i = 0; i < int(b.size()); i++) {
        sum += abs(b[i] - w[i]);
        edges.emplace_back(b[i], w[i]);
    }
    return {sum, edges};
}

int main() {
    auto [cost, pairs] = matchColors("BBWBWWWB");
    cout << cost << endl;
    for (auto [a, b] : pairs) cout << a << " " << b << endl;
    return 0;
}
```

**运行结果**　第一行是总长度。之后每行依次给出一对黑、白点的下标，均从 0 开始。

```text
8
0 2
1 4
3 5
7 6
```

</details>

#### 12 两数之和不超过上限时最多能配几对

**题目**　n 个孩子每人一张数字牌 pᵢ≤B，每人最多配一次，配成一对要求两牌和 ≤B。给贪心策略并说明是否最优。

> **出处**　2018 秋 Q4 · 10 分　·　[回看讲解](#分割找零和配对各能交换什么)
>
> **原题要求**　原题明确要求贪心策略，并分析它能否得到最优解。

> **先想一步 / Try first:** 若最小的 3 和最大的 9 之和已超过上限 10，9 还有搭档吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 上界配对要求每个元素至多使用一次，目标为合法对数最多。排序后，最小值能否和最大值配对提供了最强的可行性检验。

1. 最大的牌能配就给它最小的牌，不能配就单独淘汰。

**计算、证明与边界核对**

1. 余下都不比 3 小，所以 9 必须舍弃。不能一起舍弃 3，它还可能与第二大的配对。

**题目解析（Step-by-step analysis）**　若最轻与最重之和仍超限，最重的与谁都不行。若能配，设两者原来各有搭档，改让最轻与最重配，余下两个搭档之和不会超过原来含最重者那一对的上限。

[1,3,5,7]、上限 8，若先配 1 和 3，余下 5 和 7 无法配。先把最难安排的 7 与 1 配，剩下 3 和 5 恰好也能配。每步只需移动排序后的两个端点。

**参考解答（Worked solution）**　升序排序。令 a 为当前最小，b 为最大。若 a+b>B，b 与任何剩余牌都不合格，丢弃 b。否则将 a、b 配成一对并移去两端。剩不足两张停止。

**交换证明**　a+$b≤B$时，如果只有一个端点已配，可把它的搭档换成另一端，数量不变。若两者都未配，可以多配一对。若原配 (a,x)、(b,y)，换成 (a,b)、(x,y)，因为 $x≤b$，所以 x+$y≤b+y≤B$。故一定存在包含该选择的最优解。

例如 [1,2,4,5,6]，$B=6$，先舍弃 6，再配 (1,5)、(2,4)，得 **2** 对。时间 $O(n \log n)$，双指针本身空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回最多配对数量，一个位置只使用一次。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

int cardPairs(vi a, ll B) {
    sort(a.begin(), a.end());
    int l = 0, r = int(a.size()) - 1, count = 0;
    while (l < r) {
        if (ll(a[l]) + a[r] <= B) {
            ++l;
            ++count;
        }
        --r;
    }
    return count;
}

int main() {
    cout << cardPairs({1, 3, 5, 7}, 8) << endl;
    return 0;
}
```

**运行结果**　取 (1,7) 和 (3,5)，两对都恰好达到上限。

```text
2
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 库存与作业调度

#### 13 生产价与仓储价逐月波动

**题目**　第 i 月生产单价 cᵢ，单位商品从本月存到下月花 sᵢ，需求 yᵢ。生产、仓储无上限，初始无存货。要求 $O(n)$ 求最低总成本。

> **出处**　2017 秋 Q7 · 15 分 · 课件 05 第 49 页　·　[回看讲解](#分清库存截止时间和两机流水)
>
> **原题要求**　题目限定线性时间。写出每月最低有效单价及其更新方法。

> **先想一步 / Try first:** 写出一个单位从第一月生产、留到第三月用需要付的三笔费用。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 无产能和库存上限时，每一单位需求可独立选择生产月份。提前生产的实际成本包含途经的每一期仓储费。

1. 本月的一件货要么现在生产，要么从上月再存一个月。

**计算、证明与边界核对**

1. 生产一次，加两次跨月存储。只存当月最低生产价会漏算库存费，应滚动更新到达当前月时的最低单价。

**题目解析（Step-by-step analysis）**　把上月可获得一件货的最低成本加上本月之前的那段仓储费，就已包含所有更早来源。与本月直接生产比较即可，无需重新枚举以前的月份。把每月有效单价乘当月需求后求和。

生产价 2、5、3，跨月费均为 1。第二月拿上月的货只需 3，比现做省 2。第三月沿用会涨到 4，改为当月生产更便宜。比较生产价时必须按实际跨月次数加费。

**参考解答（Worked solution）**　记 eᵢ 为在第 i 月拿到一件货的最低成本。e₁=c₁，之后 `eᵢ=min(cᵢ,eᵢ₋₁+sᵢ₋₁)`，总成本 Σeᵢyᵢ。原卷括注混写 c 和 s，按单独给出的仓储单价 s 处理。

任何提前生产的货都要跨越上一月至本月，之前的成本最低就是 eᵢ₋₁。无容量限制意味着不同需求不会争抢资源，逐件最低成本可以同时实现。一次扫描 $O(n)$，只求成本额外 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　c 为单价，s[i] 为从 i 存到 i+1 的费用，y 为需求。只求总成本。

```cpp
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

ll inventoryCost(const vl& c, const vl& s, const vl& y) {
    ll total = 0, best = 0;
    for (size_t i = 0; i < c.size(); i++) {
        best = i ? min(c[i], best + s[i - 1]) : c[i];
        total += best * y[i];
    }
    return total;
}

int main() {
    cout << inventoryCost({2, 5, 3}, {1, 1}, {2, 4, 5}) << endl;
    return 0;
}
```

**运行结果**　三个月按有效单价计算，费用分别为 4、12、15。

```text
31
```

</details>

#### 14 怎样还原每月生产量

**题目**　仓储单价固定为 1，$c=[2,5,3]$，$y=[2,4,5]$，求生产计划与费用。

> **练习来源**　课件 05 第 49 页　·　[回看讲解](#分清库存截止时间和两机流水)

> **先想一步 / Try first:** 第 2 月需求 4，全都从第 1 月运来，每件到货多少钱？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 还原生产计划需要同时保留最低到货成本和该成本对应的生产月份。需求发生月份与生产月份可以不同。

**计算、证明与边界核对**

1. 单价 3 比当月 5 低，第 1 月要生产 6 件。第 3 月本地单价 3 更低，总成本 $4+12+15=31$。

**题目解析（Step-by-step analysis）**　当月直接生产更便宜时，把来源切到当月。若决定沿用库存，就沿用此前的来源月份。将本月需求加到来源月份的产量上。最后逐月用期初库存加产量减需求核对是否缺货。

第二月的 4 件由第一月生产，第一月因此要生产自己的 2 件和下月的 4 件。月底库存依次为 4、0、0。用实际生产费用加四件一个月的仓储费，可以独立验证最低成本。

**参考解答（Worked solution）**　另记来源月份 src。若当月生产更便宜或相等，置 $src=i$，否则沿用上月来源。每月执行 `x[src]+=yᵢ`。有效成本为 [2,3,3]，来源 [1,1,3]，生产量 **[6,0,5]**。费用 2×2+3×4+3×5=**31**。生产量数组占 $O(n)$ 空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　记录当前最低单价来自哪一月。返回总成本与逐月生产量。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

pair<ll, vl> production(const vl& c, const vl& s, const vl& y) {
    vl made(c.size());
    ll best = 0, total = 0;
    int month = 0;
    for (int i = 0; i < int(c.size()); i++) {
        if (i == 0 || c[i] <= best + s[i - 1]) {
            best = c[i];
            month = i;
        } else
            best += s[i - 1];
        made[month] += y[i];
        total += best * y[i];
    }
    return {total, made};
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
    auto [cost, plan] = production({2, 5, 3}, {1, 1}, {2, 4, 5});
    cout << cost << endl;
    show(plan);
    return 0;
}
```

**运行结果**　第二行是每月生产量。首月多生产的 4 件供第二月使用。

```text
31
6 0 5
```

</details>

#### 15 单位作业按期完成的最大收益

**题目**　每项作业耗时 1，作业 i 在截止时刻 dᵢ 之前或恰好完成可得收益 pᵢ。机器每次只能做一个，求最大收益并证明。

> **练习来源**　课件 05 第 50 页　·　[回看讲解](#分清库存截止时间和两机流水)

> **先想一步 / Try first:** 若高收益任务截止时刻是 3，三个时隙全空，先把它放哪格？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 单位作业调度把每件作业放入一个整数时间槽。截止时刻限制可选的最晚槽位，收益决定优先级。

**计算、证明与边界核对**

1. 先放第 3 格。若放第 1 格，稍后截止为 1 的任务就可能无处可放。移动到最迟空位能保留更早的机会。

**题目解析（Step-by-step analysis）**　先安排高收益作业，在所有不晚于截止时间的空位中选最晚一个。把一项作业往后挪到合法空位，不损失收益，还给截止更急的作业留出前面的槽。无空位时才放弃。

作业按 (截止,收益) 给为 (2,50)、(1,40)、(2,30)。若把 50 放第一格，就挤掉只能用第一格的 40。把 50 放第二格，前两件均可按时完成，第三件再也找不到合法位置。

**参考解答（Worked solution）**　按收益降序，跳过非正收益。对每项在不晚于 min(dᵢ,n) 的空槽中选最晚的，没有就放弃。若要提速，用并查集 find(t) 表示不晚于 t 的最晚空槽，0 为无位置。占了 t 就令 $parent[t]=find(t−1)$。

例 (截止,收益)=(2,50),(1,40),(2,30)。第一项放第 2 格，第二项放第 1 格，第三项放弃，总收益 **90**。

取一个满足已固定安排的最优排程。新作业若原在更早时隙，可与目标槽交换，原占用者提前仍按期。若未安排，就替换目标槽中的未固定作业，它的收益不会更高。若无空槽，在固定前缀下也无法再放。归纳即得最优。朴素找槽 $O(n²)$，用平衡树找前驱可保证含排序 $O(n \log n)$，空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每个作业为 (截止时刻,收益)。返回总收益和每个时隙的作业编号，−1 表示空闲。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <set>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using pii = pair<int, int>;

pair<ll, vi> deadlines(const vector<pii>& a) {
    int n = a.size();
    vi id(n), slot(n, -1);
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int i, int j) { return a[i].second > a[j].second; });
    set<int> free;
    for (int t = 1; t <= n; t++) free.insert(t);
    ll ans = 0;
    for (int i : id) {
        auto [d, p] = a[i];
        auto it = free.upper_bound(d);
        if (it == free.begin() || p <= 0) continue;
        --it;
        slot[*it - 1] = i;
        free.erase(it);
        ans += p;
    }
    return {ans, slot};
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
    auto [value, order] = deadlines({{2, 50}, {1, 40}, {2, 30}});
    cout << value << endl;
    show(order);
    return 0;
}
```

**运行结果**　第二行按时间槽给出从 0 开始的作业下标，−1 表示空闲。

```text
90
1 0 -1
```

</details>

#### 16 两道工序的最短工期

**题目**　四个作业在 A 上用时 (5,12,4,8)，在 B 上用时 (6,2,14,7)。各机器不能同时做两件。求完工时间最小的顺序。

> **练习来源**　课件 04 第 49–60 页　·　[回看讲解](#分清库存截止时间和两机流水)

> **先想一步 / Try first:** 找出两排加工时间中最小的数，标记它属于哪台机器。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 两机流水作业中，每件都必须先过 $A$ 再过 $B$。两台机器可同时处理不同作业，工期由最后一件在 $B$ 上结束的时刻决定。

1. 每件都要先过 $A$ 再过 $B$，$A$ 上短的靠前，$B$ 上短的靠后。

**计算、证明与边界核对**

1. 作业二在 $B$ 上只用 2，先放到序列尾部。逐个检查 $B$ 的开始时间，必须等 $A$ 做完且 $B$ 已空闲。

**题目解析（Step-by-step analysis）**　A 越早完成第一件，B 越早能开工。末件在 B 所需时间越短，收尾等待也可能越少。Johnson 法把 A 用时特别短的作业往前放，把 B 用时特别短的往后放，用相邻交换证明这一选择安全。

先看所有八个时间中最小的 2，属于第二件在 B 的时间，所以它占最后一个位置。排好次序后，B 必须同时等待本件过完 A 和上件离开 B。把两个时间写在同一行取较大者再累加。

**参考解答（Worked solution）**　反复找所有未排时间中的最小值。若在 A 上就排到最前的空位，若在 B 上就排到最后的空位。最小值 2 属于作业 2 的 B，放末尾。随后作业 3、1 放到前面，剩下作业 4。顺序 **3,1,4,2**。

| 作业 | A 完成 | B 开始 | B 完成 |
|---|---:|---:|---:|
| 3 | 4 | 4 | 18 |
| 1 | 9 | 18 | 24 |
| 4 | 17 | 24 | 31 |
| 2 | 29 | 31 | 33 |

B 的开始为 max(本件 A 完成,上一件 B 完成)。相邻 i、j 若 `min(aᵢ,bⱼ)≤min(aⱼ,bᵢ)`，则 i 在前不会更晚完成，比较两种排列中 B 的等待时间即可得到此式。全局最小 a 可依次换到最前，最小 b 可换至最后。分组排序实现 $O(n \log n)$。本例 B 至早 4 开工且要干 29，工期 **33** 也达到了下界。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回工期及作业下标。前一组按 A 时间升序，后一组按 B 时间降序。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

pair<ll, vi> johnson(const vi& a, const vi& b) {
    vi order(a.size());
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int i, int j) {
        bool x = a[i] <= b[i], y = a[j] <= b[j];
        if (x != y) return x;
        return x ? a[i] < a[j] : b[i] > b[j];
    });
    ll x = 0, y = 0;
    for (int i : order) {
        x += a[i];
        y = max(x, y) + b[i];
    }
    return {y, order};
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
    auto [time, order] = johnson({5, 12, 4, 8}, {6, 2, 14, 7});
    cout << time << endl;
    show(order);
    return 0;
}
```

**运行结果**　作业下标加 1 即为手算顺序 3、1、4、2。

```text
33
2 0 3 1
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 前缀编码

#### 17 用四个权值手算 Huffman 编码

**题目**　权值 7、5、2、4，构造最优二进制前缀码并求带权路径长度。

> **练习来源**　课件 05 第 11–18 页 · 扫描资料第 31 页　·　[回看讲解](#huffman-树如何把局部合并变成总成本)

> **先想一步 / Try first:** 第一次合并 2 和 4 后，再次参与比较的权值有哪些？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 前缀码的任何码字都不会是另一个码字的开头。用二叉树的叶子表示字符，叶子深度等于码长。

**计算、证明与边界核对**

1. 6、5、7，下一次合并 5 和 6，最后合并 7 和 11。合并费用 $6+11+18=35$，等于所有叶子带权深度之和。

**题目解析（Step-by-step analysis）**　一对兄弟叶合成父节点时，以两者权重之和代表整个子树。以后每多合并一次，子树中所有叶子的码长都增加一位。所以每步合并权重的总和就是最终带权路径长度。

四个权值中 2、4 最轻，先合成 6。重新放回后剩下 5、6、7，应接着合并 5 和 6。若仅将初始排序后的相邻项两两配好，就忽略了新产生的权重。

**参考解答（Worked solution）**　小根堆弹出 2 与 4 合成 6，再将 5 与 6 合成 11，最后 7 与 11 合成 18。可给 7、5、2、4 依次编码为 0、10、110、111。总代价 **6+11+18=35**。

每次合并给两棵树的所有叶子多加一位，正好增加合并后的权重。最深的一对兄弟叶可通过交换放上两个最轻权值，代价不增。缩成一个叶子后重复，故最优。建树 $O(n \log n)$，空间 $O(n)$。

若还要把每个叶子的完整码字存进字符串，设总码字长度为 L，则输出本身另需 $O(L)$ 的时间和空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回带权路径长度与各叶子的编码。同权时编号小的先取。单个字符按深度 0 计算。

```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;
using pii = pair<int, int>;

pair<ll, vector<string>> huffman(const vl& w) {
    using Item = pair<ll, int>;
    priority_queue<Item, vector<Item>, greater<Item>> q;
    int n = w.size();
    vector<pii> child(n);
    vector<string> code(n);
    for (int i = 0; i < n; i++) q.emplace(w[i], i);
    ll total = 0;
    while (q.size() > 1) {
        auto a = q.top();
        q.pop();
        auto b = q.top();
        q.pop();
        ll sum = a.first + b.first;
        total += sum;
        q.emplace(sum, child.size());
        child.emplace_back(a.second, b.second);
    }
    string path;
    auto visit = [&](auto&& self, int u) -> void {
        if (u < n) {
            code[u] = path;
            return;
        }
        path += '0';
        self(self, child[u].first);
        path.back() = '1';
        self(self, child[u].second);
        path.pop_back();
    };
    if (n) visit(visit, q.top().second);
    return {total, code};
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
    auto [cost, code] = huffman({7, 5, 2, 4});
    cout << cost << endl;
    show(code);
    return 0;
}
```

**运行结果**　先输出带权路径长度，再按输入权值 7、5、2、4 的顺序输出码字。

```text
35
0 10 110 111
```

</details>

#### 18 1000 个字符如何压缩

**题目**　字符 a,b,c,d,e 的频率分别为 0.12、0.40、0.15、0.08、0.25，求平均码长、总位数，并与定长码比较。

> **练习来源**　课件 05 第 14–16 页 · 扫描资料第 32 页 · 扫描资料第 33 页　·　[回看讲解](#huffman-树如何把局部合并变成总成本)

> **先想一步 / Try first:** 把频率乘 1000，先计算最小的两项的次数。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 压缩效果可以用总位数、平均每个字符占多少位或相对原编码节省的比例衡量。比较时要先统一单位。

**题目解析（Step-by-step analysis）**　定长代码若有 b 位，只能区分 2ᵇ 种字符，所以五种字符至少用三位。变长编码将高频字符放浅。用每种出现次数乘其码长得到总位数，再除以字符总数得到平均码长。

先把五个频率换成出现次数 120、400、150、80、250，核对总和为 1000。最小两个先合成 200，再和 150 合成 350。最后两个合并权重是 600 与 1000，可直接据此核算总位数。

**参考解答（Worked solution）**　先合 d+$a=0.20$，再合 c+0.20=0.35，接着 e+0.35=0.60，最后 b+0.60=1。一套合法码为 $b=0$、$e=10$、$c=110$、$d=1110$、$a=1111$。平均码长 0.40×1+0.25×2+0.15×3+0.20×4=**2.15** 位。1000 个字符共 **2150** 位，定长码需 3×1000=3000 位，忽略码表节省 850 位。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入字符出现次数，将频率乘以 1000 即可。返回平均码长、总位数、定长位数。调用 huffman。

```cpp
#include <functional>
#include <iostream>
#include <iterator>
#include <numeric>
#include <queue>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;
using pii = pair<int, int>;

pair<ll, vector<string>> huffman(const vl& w) {
    using Item = pair<ll, int>;
    priority_queue<Item, vector<Item>, greater<Item>> q;
    int n = w.size();
    vector<pii> child(n);
    vector<string> code(n);
    for (int i = 0; i < n; i++) q.emplace(w[i], i);
    ll total = 0;
    while (q.size() > 1) {
        auto a = q.top();
        q.pop();
        auto b = q.top();
        q.pop();
        ll sum = a.first + b.first;
        total += sum;
        q.emplace(sum, child.size());
        child.emplace_back(a.second, b.second);
    }
    string path;
    auto visit = [&](auto&& self, int u) -> void {
        if (u < n) {
            code[u] = path;
            return;
        }
        path += '0';
        self(self, child[u].first);
        path.back() = '1';
        self(self, child[u].second);
        path.pop_back();
    };
    if (n) visit(visit, q.top().second);
    return {total, code};
}

tuple<double, ll, ll> compression(const vl& counts) {
    ll n = accumulate(counts.begin(), counts.end(), 0LL), bits = huffman(counts).first;
    int width = 0;
    while ((1ULL << width) < counts.size()) ++width;
    return {n ? double(bits) / n : 0, bits, n * width};
}

int main() {
    auto [avg, compressed, fixedBits] = compression({120, 400, 150, 80, 250});
    cout << avg << " " << compressed << " " << fixedBits << endl;
    return 0;
}
```

**运行结果**　三项依次为每个字符的平均位数、压缩后的总位数、定长码的总位数。

```text
2.15 2150 3000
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

[上一章 · 动态规划](./chapter-dynamic-programming.md)　·　[返回总目录](./README.md)　·　[下一章 · 网络流与匹配](./chapter-network-flow-and-matching.md)
