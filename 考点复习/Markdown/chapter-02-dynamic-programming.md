# Chapter 02 — Dynamic Programming

> 中文章节：动态规划

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-02-dynamic-programming.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


一根长 4 的钢条可以先切下 1 再切下 1，也可以直接切下 2。两条路都走到了“还剩长度 2”。如果售价只取决于长度，余下 2 怎么卖最合算，和之前怎样切无关。把长度 2 的最佳收益算一次、保存好，所有需要它的地方就可以共用。

动态规划把一个大问题写成一组有依赖关系的小问题。**状态**是对一个小问题的完整描述，**状态值**是这个小问题的答案。上面“还剩 2”是状态，“最多卖 5 元”是状态值。若题目另加“最多还能切一刀”，长度相同的两段钢条也可能有不同答案，这时还要把剩余刀数写进状态。

课件强调的两个概念分别回答两个问题。

- **最优子结构**解释为什么能用小问题的最优值。若最佳切法留下的那段还能卖得更贵，把这一段换成更好的切法，整根收益也会更高，与原方案最优矛盾。替换时必须保证长度、剩余次数等限制都没变。
- **重叠子问题**解释为什么存表能省时间。不同切法反复用到同一个“剩余长度 2”。只要保存结果，第二次就无需再次展开这棵递归树。

求最优值时常用最大或最小，问能否实现时用逻辑或，问方案数时对不重不漏的分支求和。先把表中一格的含义写成一句话，再决定运算和初值。例如空集合恰好凑出 0 有一种方式，求方案数时初值应为 1。

> **本章材料**　课件 04 第 3–69 页，MSC 第 3 段的表达式最大化，期末考试分析第 5.2 节，以及扫描资料第 14–17 页的背包、树形和状态压缩练习。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[从一张五格的表推导转移](#从一张五格的表推导转移)　·　[把最后一次选择画在前缀上](#把最后一次选择画在前缀上)　·　[两个序列怎样决定读上格还是左上格](#两个序列怎样决定读上格还是左上格)　·　[区间内为何要枚举最后一个切口](#区间内为何要枚举最后一个切口)　·　[背包的初始化和扫描方向](#背包的初始化和扫描方向)　·　[最大子段为何要分清局部答案与全局答案](#最大子段为何要分清局部答案与全局答案)　·　[树、路径和棋盘怎样安排计算次序](#树路径和棋盘怎样安排计算次序)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 钢条怎样切割才能获得最大收益](#01-钢条怎样切割才能获得最大收益) · [14 零一背包的最大价值](#14-零一背包的最大价值) · [18 整数集合能否凑出 B](#18-整数集合能否凑出-b) |
| **Core practice / 核心** | [04 最长公共子序列与回溯](#04-最长公共子序列与回溯) · [09 矩阵连乘怎样加括号](#09-矩阵连乘怎样加括号) · [23 总权重最大的不冲突活动](#23-总权重最大的不冲突活动) |
| **Advanced / 提高** | [10 固定乘号数量使表达式最大](#10-固定乘号数量使表达式最大) · [30 最大子矩阵的和与行列范围](#30-最大子矩阵的和与行列范围) |
| **Extension / 拓展** | [34 蒙德里安的梦想与骨牌铺法计数](#34-蒙德里安的梦想与骨牌铺法计数) · [35 用状态压缩求最短哈密顿路径](#35-用状态压缩求最短哈密顿路径) |

### 从一张五格的表推导转移

先用一组教学数据。长度 1、2、3、4 的售价为 2、5、9、10。设 R[i] 是长度恰为 i 的钢条全部售出能得到的最大收益。固定第一段长度 j 后，收入由已知的售价 p[j] 和余下长度的最佳收益 R[i−j] 组成。所有可能的 j 从 1 到 i，最后一种表示整根出售。

| i | 逐一尝试第一段长度 | R[i] | 一种最佳首段长度 |
|---:|---|---:|---:|
| 0 | 没有钢条可卖 | 0 | — |
| 1 | 2+0 | 2 | 1 |
| 2 | 2+2，5+0 | 5 | 2 |
| 3 | 2+5，5+2，9+0 | 9 | 3 |
| 4 | 2+9，5+5，9+2，10+0 | 11 | 1 |

填表的式子是 $R[i]=\max(p[j]+R[i−j])$。从小到大填，因为右侧只读更短的长度。若问“怎样切”，从 4 查表拿到 1，余下 3 再查得 3，直到长度为 0。这里先切 3 也同样好。只写最大收益 11 就没有回答切法。表有 n+1 格，第 i 格试 i 次，合计 $\Theta(n²)$ 时间，收益和首段表共 $O(n)$ 空间。

同一条式子也能自顶向下写。递归求 R[4] 时，查到已经计算的 R[2] 便直接返回，这叫记忆化搜索。自底向上则事先安排好计算次序。两种写法都要保证依赖沿着更小问题前进。

### 把最后一次选择画在前缀上

对一整行数字或者文字，先画出 n+1 个边界。前 i 项的最后一段若从第 j+1 项开始，它前面恰好是前 j 项。于是只要枚举 j，比较“前 j 项的答案加上最后一段的贡献”。

| 原题条件 | 最后一步 | 应读取的旧状态 |
|---|---|---|
| 连续段和不能超过 B | 检查最后一段是否合格，加该段最大值 | 分隔线之前的最小代价 |
| 按词质量分词 | 决定最后一个词，加它的质量 | 最后一个词开始前的最大得分 |
| 带权活动不能重叠 | 选或放弃按结束时间排好的第 i 场 | 选它时退到最后一场能与它相容的活动 |
| 相邻位置不能同选 | 选或放弃第 i 项 | 选它时退到 i−2，若还限总和，容量也要扣除 |

向左枚举最后一段时，可以一边加和一边更新最大值。若所有数非负，总和第一次超限后就可停止。若允许负数，继续扩展可能重新合格。例如 $B=5$，从右看 [−3,7]，先看 7 超限，再加 −3 却可行。这个条件直接决定能否提前退出。

环形仓库还有首尾这一条冲突边。合法方案至少漏掉首尾中的一个，分别禁用首间、禁用末间，得到两条链，取两次答案的较大者。对允许转向一次的滑雪道，需要记录末高度、当前升降方向和是否已经转向。判断状态是否足够的办法是设想两条历史在同一格相遇，若下一步允许做的事不同，就还缺信息。

### 两个序列怎样决定读上格还是左上格

令 D[i,j] 表示两个前缀的最长公共子序列长度。先看短串 ABC 与 AC。行表示已经读过的第一串，列表示已经读过的第二串。

| D | 空 | A | AC |
|---|---:|---:|---:|
| 空 | 0 | 0 | 0 |
| A | 0 | 1 | 1 |
| AB | 0 | 1 | 1 |
| ABC | 0 | 1 | 2 |

右下角的两个 C 可以配成一对，于是从左上格的 1 加到 2。回到 AB 与 A，末字符不同，跳过 B 仍能保留长度 1。再配上两个 A，倒序回溯得到公共子序列 AC。

- **公共子串**必须连续。把一格的含义改成“恰好在这两个位置结束的公共后缀长度”。失配归零，答案取全表最大值。上面的两串只能得到长度 1。
- **相似子序列**把相等改为差的绝对值不超过阈值。仍要保持两组下标严格递增，比较配对与跳过的结果。
- **编辑距离**把目标改成最少操作。上格表示删除一个源字符，左格表示插入一个目标字符，左上表示匹配或替换。空串变成长度 j 的串要 j 次插入，所以边界不再全是 0。
- **单个序列的上升问题**固定最后一项，向前找可以接上的前驱。提速时为每种长度保存最小末值。严格上升找首个大于等于当前值的位置，允许相等就找首个严格大于的位置。

### 区间内为何要枚举最后一个切口

矩阵链 A、B、C 保持先后顺序，括号决定先算哪个乘积。若最后一次计算是 (AB)×C，左子问题就必须交回 AB 的最小计算成本。设 Aᵢ 的尺寸为 pᵢ₋₁×pᵢ，D[l,r] 为连续矩阵 l 到 r 的最少标量乘法次数。选切口 k 后，最后两块的尺寸已由端点决定。

`D[l,r] = min(D[l,k] + D[k+1,r] + p[l-1] × p[k] × p[r])`

单个矩阵费用为 0。长度 2 的区间先算，再算长度 3，直到整条链。共有 $O(n²)$ 个区间，每个最多试 $O(n)$ 个切口，总时间 $O(n³)$。记录取到最小值的 k 就能还原括号。

把这个思路换到其他题，先问“最后一步多付了什么”。合并相邻石堆时多付整段总重量，用前缀和常数时间取得。最优搜索树选根后，经过该根的所有查询都多一次比较，要加上这段成功概率和相关失败间隙的概率。插入字符变回文时先比较两个端点，若已相等就可同时向内收缩。

MSC 中的表达式题还限制乘号总数。设 F[l,r,k] 恰好使用 k 个乘号。最后用加号时，两边的乘号数加起来是 k。最后用乘号时，只剩 k−1 个可分。单个数字仅允许 $k=0$。原题数字全为正，可以把左右子式分别取最大值。如果允许负数，两个很小的负数相乘也可能得到最大正数，通常要同时维护最小值和最大值。

### 背包的初始化和扫描方向

同样是一件重 2、价值 3 的物品，容量为 4。把容量从 0 到 4 写在纸上，先只求不超过容量的最大值。未处理任何物品时，每一格都可选择空集，初始全为 0。

| 模型 | 容量 0 | 1 | 2 | 3 | 4 | 读到的是什么 |
|---|---:|---:|---:|---:|---:|---|
| 零一背包 | 0 | 0 | 3 | 3 | 3 | 放这件前的旧行 |
| 完全背包 | 0 | 0 | 3 | 3 | 6 | 已经允许放这件的新行 |
| 零一且恰好装满 | 0 | 不可达 | 3 | 不可达 | 不可达 | 只有精确重量可达才转移 |

二维表压成一行后，零一背包倒着算容量 4、3、2，算 4 时容量 2 尚未更新，确保只用一次。完全背包正着算，算 4 时能再次用到容量 2 的新值。恰好装满时，用不可达标记区分“没有方案”和“有方案但价值为零”，加价值前先判断前驱是否合法。

多重背包可以把 13 件拆成 1、2、4、6 四组，前三组拼出 0 到 7，加入末组又能拼出 6 到 13。每组当成零一物品。分组背包则是每组最多选一件，组内所有候选都从上一组的表读。三个背包要分别记三份容量，不能把它们相加。整数划分用“允许的加数”作外层循环，才能让 2+3 和 3+2 只贡献一次。

### 最大子段为何要分清局部答案与全局答案

固定右端 i，任何非空连续段只有两种来源，单独从 a[i] 开始，或把它接到以上一位结束的某个段后面。因此更新 $end=\max(a[i],end+a[i])$，再用 best 记录所有 end 的最大值。对 [−4,3,−1,5,−8]，end 依次为 −4、3、2、7、−1。最后一个 end 已降为 −1，历史最大值仍是 7。

若还要数有多少段同样最优，改看前缀和 S。固定右端 b 时，最大区间和等于 S[b] 减此前最小前缀。那个最小值出现了几次，就对应几个起点。先统计答案，再用当前 S[b] 更新最小前缀，才能避免把空段算进去。

矩形题可以固定上下两行，把夹在中间的每一列压成一个和，于是左右边界就对应一维子段的起止位置。枚举较短维的边界，复杂度为 $O(\min(n,m)²·\max(n,m))$。

### 树、路径和棋盘怎样安排计算次序

有些状态没有天然的“上一行”，要从依赖关系找顺序。

| 数据结构 | 一格要保存什么 | 为什么按这个顺序算 |
|---|---|---|
| 数字三角形 | 从当前格到底边的最大路径和 | 先算底边，再向上读两个孩子 |
| 树上独立集 | 选根和不选根的两种子树最优值 | 孩子的结果先确定，父亲再决定能否选孩子 |
| 无环管网 | 到当前点的最大安全概率和前驱 | 拓扑序保证到达该点的前驱先处理 |
| 骨牌棋盘 | 上一列横放过来的占用掩码 | 当前列与下一列只通过这条边界相互影响 |
| 哈密顿路径 | 已访问集合 S 和终点 j | 每次添加一个新点，按集合大小递增 |

以棋盘为例，把左边伸入本列的位置记成 1，再猜本列有哪些横骨牌要伸向右边。两组 1 不能重叠，剩下连续的空格必须每段都是偶数，才能用竖骨牌补完。最后一列不允许再伸出，读掩码 0 的方案数。若掩码有 w 位，就有 2ʷ 种可能，选短边作宽度常能显著减少计算量。

写完任何一种动态规划，都可以用“状态总数 × 处理一个状态需要的工作”估计时间。背包容量 C 若以二进制输入，只占约 $\log_2 C$ 位，$O(nC)$ 属于伪多项式时间。子集掩码则可能直接产生指数多个状态。存表能消除重复计算，但状态总数仍需单独分析。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–03 前缀划分](#前缀划分) | 最后一段从哪里开始？前面还需要分几段？ | [连续划分使各段最大值之和最小](#02-连续划分使各段最大值之和最小) |
| [04–08 序列与字符串](#序列与字符串) | 字符失配时能否跳过？答案取右下角还是整张表的最大值？ | [阈值相似的实数子序列](#05-阈值相似的实数子序列) |
| [09–13 区间动态规划](#区间动态规划) | 最后一次合并在哪里断开？哪些附加限制也要记进状态？ | [固定乘号数量使表达式最大](#10-固定乘号数量使表达式最大) |
| [14–22 背包与子集和](#背包与子集和) | 物品能取几次？容量是上限还是必须恰好用完？ | [三个不同容量的零一背包](#17-三个不同容量的零一背包) |
| [23–27 间隔选择与调度](#间隔选择与调度) | 选中当前项以后，前面最后一个还能用的位置是哪一个？ | [连续三个数最多选一个](#24-连续三个数最多选一个) |
| [28–30 最大子段与子矩阵](#最大子段与子矩阵) | 固定一个端点或两行边界后，剩下的是哪个一维问题？ | [最大子矩阵的和与行列范围](#30-最大子矩阵的和与行列范围) |
| [31–33 树形与路径动态规划](#树形与路径动态规划) | 哪些节点的答案必须先算好？需要记录父节点是否被选吗？ | [天然气管网中最安全的路径](#33-天然气管网中最安全的路径) |
| [34–35 状态压缩](#状态压缩) | 哪些已用位置会影响下一步？能否只用一组二进制位记录？ | [蒙德里安的梦想与骨牌铺法计数](#34-蒙德里安的梦想与骨牌铺法计数) |

### 前缀划分

#### 01 钢条怎样切割才能获得最大收益

**题目**　一根长 n 的钢条切成整数长度出售，长度 1、2、3、4 的售价依次为 1、5、8、9。长 4 时求最大收益及切法。

> **练习来源**　课件 04 第 14–19 页　·　[回看讲解](#从一张五格的表推导转移)

**题目解析（Step-by-step analysis）**　从短到长记表。长度 0 收入是 0。长 1 只能卖 1，长 2 可整卖得 5 或分开卖得 2，故记 5。长 3 再用已知答案，取 1+5、5+1、8 中最大值。

长 4 先切 1 会剩 3，收入 1+8。先切 2 会剩 2，收入 5+5。还须试切 3 和整根出售。为给出切法，每次刷新最大值时要一起记下选中的第一段长度。

**参考解答（Worked solution）**　令 $R[0]=0$。依次对 $L=1$…n，试第一段 $i=1$…L，取 `R[L]=max(p[i]+R[L−i])`，保存获胜的 i，允许 $i=L$表示不切。

| L | 各第一段的候选收益 | R[L] |
|---|---|---:|
| 1 | 1 | 1 |
| 2 | 2、5 | 5 |
| 3 | 6、6、8 | 8 |
| 4 | 9、10、9、9 | 10 |

所以取 **2+2** 两段。第一段确定后，余段若能多卖，就能改善整个方案。时间 $O(n²)$，空间 $O(n)$。给定一批小钢条要买最少原料的题，可用装箱近似法，目标是使原料根数尽可能少。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　price[i] 为长度 i+1 的售价，返回最高收入和各段长度。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

pair<ll, vi> cutRod(const vl& price) {
    int n = price.size();
    vl dp(n + 1, -INF);
    dp[0] = 0;
    vi first(n + 1), pieces;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= i; j++) {
            ll v = price[j - 1] + dp[i - j];
            if (v > dp[i]) {
                dp[i] = v;
                first[i] = j;
            }
        }
    for (int i = n; i; i -= first[i]) pieces.push_back(first[i]);
    return {dp[n], pieces};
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
    auto [value, cuts] = cutRod({1, 5, 8, 9});
    cout << value << endl;
    show(cuts);
    return 0;
}
```

**运行结果**　第一行是最大收益，第二行说明切成两段，长度各为 2。

```text
10
2 2
```

</details>

#### 02 连续划分使各段最大值之和最小

**题目**　把整数序列分成若干个非空连续段，每段的和 ≤B。求各段最大值之和的最小值，说明最优子结构与重叠性。原例 [2,2,2,8,1,8,2,1]，$B=17$。

> **出处**　2015 秋 Q6 · 20 分 · 课件 04 第 69 页　·　[回看讲解](#把最后一次选择画在前缀上)
>
> **作答提示**　求最小代价，说明最优子结构和重叠子问题。下文按原例的连续分段解释。

**题目解析（Step-by-step analysis）**　先画出最后一道分隔线。线右的代价已经确定，线左仍是同类前缀问题。固定右端向左延长时，段和只需加上新元素，段最大值只需与新元素取一次较大值。

两个 8 若各占一段，光这两段就至少花 16。中间的 1 让它们恰好能组成和为 17 的一段，只付一次 8。再看左右两段各需多少。这解释了为什么尽量把每一段塞满可能错过好方案。

**参考解答（Worked solution）**　D[i] 表示前 i 项的最小代价。$D[0]=0$，其余初始 +∞。固定右端 i，向左枚举最后一段的起点 j。

```text
for i = 1 … n:
    sum = 0, high = −∞
    for j = i … 1 递减:
        sum += a[j], high = max(high,a[j])
        if sum ≤ B and D[j−1]+high < D[i]:
            D[i] = D[j−1]+high
            prev[i] = j−1
```

原例 D[0..8]=**[0,2,2,2,8,8,10,12,12]**。可分 [2,2,2]、[8,1,8]、[2,1]，代价 2+8+2=12。沿 prev 从 n 回溯可以恢复一种最优切法。

任意最优解去掉最后一段后，前缀必须最优，否则替换会更好。不同末段会复用同一个前缀状态。时间 $O(n²)$，空间 $O(n)$。D[n]=+∞ 说明无解。若含负数，向左加一项可能重新符合容量，超限不能直接 break。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回最小代价和每段的右端点后一位，左端从 0 或上一段终点接起。无解返回 nullopt。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <optional>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

optional<pair<ll, vi>> splitCost(const vi& a, ll B) {
    int n = a.size();
    vl d(n + 1, INF);
    vi from(n + 1), ends;
    d[0] = 0;
    for (int i = 1; i <= n; i++) {
        ll sum = 0, high = -INF;
        for (int j = i - 1; j >= 0; --j) {
            sum += a[j];
            high = max(high, ll(a[j]));
            if (sum <= B && d[j] != INF && d[j] + high < d[i]) {
                from[i] = j;
                d[i] = d[j] + high;
            }
        }
    }
    if (d[n] == INF) return nullopt;
    for (int i = n; i; i = from[i]) ends.push_back(i);
    reverse(ends.begin(), ends.end());
    return pair{d[n], ends};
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
    auto plan = splitCost({2, 2, 2, 8, 1, 8, 2, 1}, 17);
    if (!plan) {
        cout << "无解" << endl;
        return 0;
    }
    cout << plan->first << endl;
    show(plan->second);
    return 0;
}
```

**运行结果**　先输出最小代价，再给出切分边界。分别取 [0,3)、[3,6)、[6,8)。

```text
12
3 6 8
```

</details>

#### 03 最优分词的质量总和

**题目**　将 y[1..n] 切成若干连续词，任意词的 quality 可在 $O(1)$ 时间取得。求质量和最高的切法。例如“确实在理”可分成“确实 / 在理”或“确 / 实在 / 理”。

> **练习来源**　课件 04 第 70 页 · 课件 04e 第 68–69 页　·　[回看讲解](#把最后一次选择画在前缀上)

**题目解析（Step-by-step analysis）**　在字符之间以及首尾画出 n+1 个边界。词从边界 l 延伸到 r，就相当于从 l 走向 r，所得分值是该词的质量。到达 r 的最后一步可能来自任何更小的 l，因此逐个比较。

为便于演算，设“确实”和“在理”各得 5，“实在”得 4，单字得 1，其余词得 0。若最后用“在理”，前面最优得 5。若最后用“理”，前面可取“确 / 实在”得 5。比较两种总分，再沿获胜的边界还原。

**参考解答（Worked solution）**　$D[0]=0$，其他为 −∞。依次算 `D[i]=max_{0≤j<i}(D[j]+quality(y[j+1..i]))`。无效词跳过。每次记下获胜的 j，从 n 一直跳回 0，将词序反转即可。

例如比较这两种切法时，分别算 quality(确实)+quality(在理) 和 quality(确)+quality(实在)+quality(理)。比较后还应检查其余合法切法。

固定末词后，前缀的最优切法独立，故不会漏解。传入字符串边界而避免复制，时间 $O(n²)$，空间 $O(n)$。若词的质量可能为负，初始全 0 会错误地允许跳字。

手算示范可令“确实”和“在理”各得 5 分，“实在”得 4 分，单字各得 1 分，其余词均为 0 分。两种切法得 10 和 6 分，最优切口在第二字后。这里的质量分为演示另设。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　quality(l,r) 给出字符区间 [l,r) 的质量。返回总分和各词的左右边界。

```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <iterator>
#include <limits>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;
using pii = pair<int, int>;

pair<double, vector<pii>> wordBreakBest(int n, function<double(int, int)> quality) {
    vector<double> d(n + 1, -numeric_limits<double>::infinity());
    vi prev(n + 1);
    d[0] = 0;
    for (int r = 1; r <= n; r++)
        for (int l = 0; l < r; l++) {
            double v = d[l] + quality(l, r);
            if (v > d[r]) {
                d[r] = v;
                prev[r] = l;
            }
        }
    vector<pii> ans;
    for (int r = n; r; r = prev[r]) ans.emplace_back(prev[r], r);
    reverse(ans.begin(), ans.end());
    return {d[n], ans};
}

int main() {
    auto score = [](int i, int j) {
        if ((i == 0 && j == 2) || (i == 2 && j == 4)) return 5;
        if (i == 1 && j == 3) return 4;
        return j - i == 1 ? 1 : 0;
    };
    auto [value, words] = wordBreakBest(4, score);
    cout << value << endl;
    for (auto [l, r] : words) cout << "[" << l << "," << r << ")" << endl;
    return 0;
}
```

**运行结果**　两段下标按字符编号，依次表示“确实”和“在理”，分数相加为 10。

```text
10
[0,2)
[2,4)
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 序列与字符串

#### 04 最长公共子序列与回溯

**题目**　求 $X=ABCBDAB$与 $Y=BDCABA$的最长公共子序列，给出长度与一个具体序列。

> **练习来源**　课件 04 第 20–30 页 · 扫描资料第 16 页　·　[回看讲解](#两个序列怎样决定读上格还是左上格)

**题目解析（Step-by-step analysis）**　让表的行列分别代表两串前缀长度，空前缀所在行列全为 0。末字符相同可用左上角加一，末字符不同时至少跳过一边。回溯时只有真正配对的斜向移动会输出字符。

先看 X 的末尾 B 与 Y 的末尾 A。它们不能配对，必须比较去掉 B 和去掉 A 后的两个前缀。相邻格同分可以任选一条回溯，最后把倒序收集的字符翻转，并逐个核对它们在两串中的先后顺序。

**参考解答（Worked solution）**　D[i,j] 为 X 前 i 个、Y 前 j 个字符的最长公共子序列长度。空前缀整行整列填 0。末字符相同时可用 `D[i−1,j−1]+1`，否则用 `max(D[i−1,j],D[i,j−1])`。

末字符不等时不能同时配成一对，至少丢一个。相等时可让最后一对使用这两个末字符，不会减少前面的匹配。由左上填到右下，最后一行是 [0,1,2,2,3,4,4]。从右下沿获胜方向回溯，对角匹配时记字符，逆序得到 **BCBA** 等长为 4 的解。时间 $O(mn)$，存表 $O(mn)$，只求长度可滚动到 $O(\min(m,n))$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回一个最长公共子序列，长度直接取返回串的 size()。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

using namespace std;
using vi = vector<int>;

string lcs(const string& a, const string& b) {
    int n = a.size(), m = b.size();
    vector<vi> d(n + 1, vi(m + 1));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            d[i][j] = a[i - 1] == b[j - 1] ? d[i - 1][j - 1] + 1
                                           : max(d[i - 1][j], d[i][j - 1]);
    string ans;
    while (n && m) {
        if (a[n - 1] == b[m - 1]) {
            ans += a[--n];
            --m;
        } else if (d[n - 1][m] >= d[n][m - 1])
            --n;
        else
            --m;
    }
    reverse(ans.begin(), ans.end());
    return ans;
}

int main() {
    string s = lcs("ABCBDAB", "BDCABA");
    cout << s.size() << " " << s << endl;
    return 0;
}
```

**运行结果**　输出长度与一种可行序列。多解时，回溯的并列选择会影响具体序列。

```text
4 BCBA
```

</details>

#### 05 阈值相似的实数子序列

**题目**　给两个长 n 的实数序列和 T，若 |A[i]−B[j]|≤T 就算相似。各选一个等长子序列，要求对应元素相似，求最大长度 m 及时间。

> **出处**　2020 南京 Q6 · 15 分　·　[回看讲解](#两个序列怎样决定读上格还是左上格)
>
> **作答提示**　求最大长度并分析时间。用严格递增的下标表示真正的子序列。

**题目解析（Step-by-step analysis）**　把每对满足阈值的元素画成一个格子。向右或向下走表示跳过元素，斜向走到可匹配的格子才贡献一次匹配。这样只改变匹配条件，仍可沿用两个前缀的状态。

取 $A=[1,4,8]$、$B=[2,5,6]$、$T=1$。前两对差都恰好为 1，必须接受等号。8 与 6 的差为 2，第三对无法接上。选择了 4 与 5 后，也不能再让 4 参与另一对。

**参考解答（Worked solution）**　两个方向都要求下标严格递增。原卷写了 ≤，若允许两边都重复同一位置，一对相似值就能无限复制。按通常子序列定义答题。

令 D[i,j] 表示两个序列分别取前 i、j 项时的最大匹配长度，初始 $D[i,0]=D[0,j]=0$。每格先取上、左较大者。若相似，再与左上角加一比较。最优匹配要么跳过某个末元素，要么让两末元素配对，三种情况已足够。返回 D[n,n]。

例 $A=[1,4,8]$，$B=[2,5,6]$，$T=1$，前两对可匹配，8 无处匹配，结果 **2**。时间 $O(n²)$，只求长度空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　两行滚动，匹配时也要和跳过某一项的方案比较。

```cpp
#include <algorithm>
#include <cmath>
#include <cstddef>
#include <cstdlib>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

int similarLength(const vector<double>& a, const vector<double>& b, double t) {
    vi d(b.size() + 1);
    for (double x : a) {
        vi next = d;
        for (size_t j = 1; j <= b.size(); j++) {
            next[j] = max(d[j], next[j - 1]);
            if (abs(x - b[j - 1]) <= t) next[j] = max(next[j], 1 + d[j - 1]);
        }
        d.swap(next);
    }
    return d.back();
}

int main() {
    cout << similarLength({1, 4, 8}, {2, 5, 6}, 1) << endl;
    return 0;
}
```

**运行结果**　两组可匹配的数是 1 与 2、4 与 5。

```text
2
```

</details>

#### 06 求两个字符串的最长公共子串

**题目**　给 A[1..m] 和 B[1..n]，找出一段在两串中都连续出现、长度最大的字符串。

> **出处**　2018 秋 Q2 · 10 分　·　[回看讲解](#两个序列怎样决定读上格还是左上格)
>
> **原题要求**　题目要求的是连续子串。原题未指定具体算法。

**题目解析（Step-by-step analysis）**　相同字符把左上角的公共后缀接长一位。不同字符令当前后缀长度归零，过去得到的最大值另存。若最优长度为 L、结束边界为 i，可从第一个字符串截取 [i−L,i)。

比较 abxc 与 abc。a、b 连续命中得到 2，x 切断这条匹配，后面的 c 只能重新从 1 开始。只看表的右下角会答 1，沿用公共子序列的跳过操作又会答 3。

**参考解答（Worked solution）**　D[i,j] 表示必须同时结束在 i、j 的公共后缀长度。空边界为 0。字符相等则 `D[i,j]=D[i−1,j−1]+1`，否则 $D[i,j]=0$。维护全表最大长度 L 和它在 A 中的结束位置 e。最后返回 A[e−L+1..e]，$L=0$返回空串。

例如 $A=ABCX$，$B=ABYC$。AB 连续，C 虽相同却与 AB 断开，最长公共子串是 **AB**，公共子序列可以是 ABC。原笔记在失配时取左上方邻格的较大值会跳过字符。

固定末端之后只能沿对角线继续，逐格穷尽所有末端。时间 $O(mn)$，用一行倒序更新 j 可用 $O(\min(m,n))$ 空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　j 倒序保证 d[j−1] 仍来自上一行。返回最长连续公共片段。

```cpp
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

using namespace std;
using vi = vector<int>;

string commonBlock(const string& a, const string& b) {
    if (a.size() < b.size()) return commonBlock(b, a);
    vi d(b.size() + 1);
    int len = 0, end = 0;
    for (int i = 1; i <= int(a.size()); i++)
        for (int j = b.size(); j > 0; --j) {
            d[j] = a[i - 1] == b[j - 1] ? d[j - 1] + 1 : 0;
            if (d[j] > len) {
                len = d[j];
                end = i;
            }
        }
    return a.substr(end - len, len);
}

int main() {
    cout << commonBlock("abxc", "abc") << endl;
    return 0;
}
```

**运行结果**　相同的 c 前面未连续匹配，最长连续部分为 ab。

```text
ab
```

</details>

#### 07 最长非降子序列与严格上升子序列

**题目**　给长度 N 的数组，求最长非降子序列长度。扫描资料中的严格上升版本要改哪里？

> **练习来源**　课件 04 第 71 页 · 课件 04e 第 74 页 · 扫描资料第 15 页　·　[回看讲解](#两个序列怎样决定读上格还是左上格)

**题目解析（Step-by-step analysis）**　给每种已达到的长度只记最小末值。同长度下更小的末值能接上至少同样多的后续元素。这些末值有序，可用二分找到当前数可替换的第一个位置。表长即答案，表本身未必是合法子序列。

依次读 1、1、2。第二个 1 在非降版可以接在第一个后面，在严格版只能替换第一个。于是后一种找首个大于等于当前数的位置，前一种要越过所有相等项。

**参考解答（Worked solution）**　D[i] 是以第 i 项结尾的最长长度。先设 1，再对每个 j<i 且 $A[j]≤A[i]$，取 $D[i]=\max(D[i],D[j]+1)$。每条非单元素子序列都有倒数第二项，故转移完整。答案是全表最大值，空数组返回 0。时间 $O(N²)$，空间 $O(N)$。

**提速**　tails[k−1] 存长度 k 的最小可能末尾。新数 x 替换第一个 >x 的位置，找不到则追加。此前末尾均 ≤x，故能接长，且更小的末尾不会妨碍以后扩展。严格上升改成找第一个 ≥x 的位置。例 [2,2,1,3]，非降可取 2,2,3 长 **3**，严格上升长 **2**。二分版 $O(N \log N)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　默认求最长非降子序列。传入 true 改为严格递增。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using vi = vector<int>;

int increasingLength(const vi& a, bool strict = false) {
    vi tail;
    for (int x : a) {
        auto it = strict ? lower_bound(tail.begin(), tail.end(), x)
                         : upper_bound(tail.begin(), tail.end(), x);
        if (it == tail.end())
            tail.push_back(x);
        else
            *it = x;
    }
    return tail.size();
}

int main() {
    vi a{1, 1, 2};
    cout << increasingLength(a) << " " << increasingLength(a, true) << endl;
    return 0;
}
```

**运行结果**　左边允许相等，右边要求严格上升。

```text
3 2
```

</details>

#### 08 两个字符串的最短编辑距离

**题目**　允许插入、删除、替换一个字符，每次成本 1，求两个字符串之间的最少操作数。

> **练习来源**　扫描资料第 16 页　·　[回看讲解](#两个序列怎样决定读上格还是左上格)

**题目解析（Step-by-step analysis）**　给二维表边界赋值。空串变成 j 个字符需 j 次插入，i 个字符变为空串需 i 次删除。最后一步若为替换或匹配，看左上格，若为删除看上格，若为插入看左格。

把 kitten 变成 sitting，可先将 k 换成 s，再将 e 换成 i，末尾补 g。这个过程只证明至多三次。要说明两次做不到，还要比较所有可能的末步，让表中每个前缀对都取得最小值。

**参考解答（Worked solution）**　D[i,j] 是 A 的前 i 个字符变成 B 前 j 个的最小代价。$D[i,0]=i$，$D[0,j]=j$。

```text
D[i,j] = min(
    D[i−1,j]+1,                       删除 A 的末字符
    D[i,j−1]+1,                       在 A 末尾补 B[j]
    D[i−1,j−1]+指示值(A[i]≠B[j])       相同直接保留，否则替换
)
```

任一最优对齐的最后一列恰属这三种之一。例 cat→cut 只需把 a 换成 u，结果 **1**。时间 $O(mn)$，全表 $O(mn)$，只求距离可用两行 $O(\min(m,n))$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　初始行表示把空串变成 b 的各个前缀。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

int editCost(const string& a, const string& b) {
    vi dp(b.size() + 1);
    iota(dp.begin(), dp.end(), 0);
    for (int i = 1; i <= int(a.size()); i++) {
        vi next(b.size() + 1);
        next[0] = i;
        for (int j = 1; j <= int(b.size()); j++)
            next[j] =
                min({dp[j] + 1, next[j - 1] + 1, dp[j - 1] + (a[i - 1] != b[j - 1])});
        dp.swap(next);
    }
    return dp.back();
}

int main() {
    cout << editCost("kitten", "sitting") << endl;
    return 0;
}
```

**运行结果**　两次替换、一次插入恰好达到最优值。

```text
3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 区间动态规划

#### 09 矩阵连乘怎样加括号

**题目**　矩阵 A、B、C 的维数为 10×100、100×5、5×50。两种括号各用多少次标量乘法？推广到 n 个矩阵。

> **练习来源**　课件 04 第 5–13 页　·　[回看讲解](#区间内为何要枚举最后一个切口)

**题目解析（Step-by-step analysis）**　一个 p×q 矩阵乘 q×r 矩阵，结果有 pr 个位置，每个位置做 q 次标量乘法。对任意连续子链，最终的行数由最左矩阵决定，列数由最右矩阵决定，可以提前确定。

先乘 AB 只产生 10×5 的小矩阵，先乘 BC 却产生 100×50 的大矩阵。两条路线都要再算一次乘法。推广时枚举最后一次相乘的分界，把两边内部的费用和最后相乘的费用相加。

**参考解答（Worked solution）**　先算 AB 得 10×5，代价 10×100×5=5000。再乘 C 花 2500，共 **7500**。先算 BC 花 25000，再用 A 乘花 50000，共 75000。应取 (AB)C。

设第 i 个矩阵尺寸为 p[i−1]×p[i]。D[i,j] 是连乘 i…j 的最少次数，$D[i,i]=0$。按长度递增填
`D[i,j]=min_{i≤k<j}(D[i,k]+D[k+1,j]+p[i−1]p[k]p[j])`。
两侧乘积的维数只由端点决定，故能各自换成最省的算法。答案 D[1,n]，存最优 k 后递归输出括号。时间 $O(n³)$，空间 $O(n²)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入维数向量 p，第 i 个矩阵为 p[i] 行、p[i+1] 列。返回最少乘法次数和括号方案。

```cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using Matrix = vector<vl>;

pair<ll, string> matrixChain(const vl& p) {
    int n = int(p.size()) - 1;
    if (n <= 0) return {0, ""};
    Matrix dp(n, vl(n));
    vector<vi> cut(n, vi(n));
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len <= n; i++) {
            int j = i + len - 1;
            dp[i][j] = INF;
            for (int k = i; k < j; k++) {
                ll v = dp[i][k] + dp[k + 1][j] + p[i] * p[k + 1] * p[j + 1];
                if (v < dp[i][j]) {
                    dp[i][j] = v;
                    cut[i][j] = k;
                }
            }
        }
    string ans;
    auto show = [&](auto&& self, int i, int j) -> void {
        if (i == j) {
            ans += "A" + to_string(i + 1);
            return;
        }
        ans += '(';
        self(self, i, cut[i][j]);
        self(self, cut[i][j] + 1, j);
        ans += ')';
    };
    show(show, 0, n - 1);
    return {dp[0][n - 1], ans};
}

int main() {
    auto [cost, formula] = matrixChain({10, 100, 5, 50});
    cout << cost << " " << formula << endl;
    return 0;
}
```

**运行结果**　括号中 A1、A2、A3 依次表示题目的 A、B、C。

```text
7500 ((A1A2)A3)
```

</details>

#### 10 固定乘号数量使表达式最大

**题目**　N 个 1 至 9 的数字保持顺序，每两个相邻数字间放一个符号。恰用 K 个乘号和 N−1−K 个加号，括号任意。求最大值，说明最优子结构和重叠子问题。原例 [1,2,3,4,5]，$K=2$。

> **出处**　2015 春 Q5 · 20 分 · 课件 04 第 69 页 · MSC 第 3 段 33:25–35:08　·　[回看讲解](#区间内为何要枚举最后一个切口)
>
> **原题要求**　固定符号数量、保持顺序、允许加括号。还要说明最优子结构和子问题重叠。

**题目解析（Step-by-step analysis）**　先练三个数 1、2、3。只用加号时为 6，恰用一个乘号时可以得到 (1+2)×3=9，只存一个最大值会丢失另一种可用方案。长度为 m 的区间只有 m−1 个空隙，配额超出就不可行。

对 [1,2,3] 和 [4,5] 这个切口，若最后用乘号，留给两边的乘号只有一个。分给右边得到 6×20=120，分给左边得到 9×9=81。最后改用加号时要重新分配两个名额。还要检查其他切口，不能仅凭一次试算断言最优。

**参考解答（Worked solution）**　最后算的一步把整个式子切成两个连续区间，两边可能都带乘号。令 F(l,r,k) 为 l…r 恰用 k 个乘号的最大值。单个数字 $F(i,i,0)=a[i]$，其余不可行状态跳过。按区间长度递增填表。

```text
for 每个切口 t = l … r−1:
    for p = 0 … k:
        若两段可行，尝试 F(l,t,p) + F(t+1,r,k−p)
        若 p<k 且两段可行，尝试 F(l,t,p) × F(t+1,r,k−1−p)
F(l,r,k) 取所有合法候选的最大值
```

**原例手算**　先算 $F(1,3,0)=6$，$F(4,5,1)=20$。最外层用乘法，得到 `(1+2+3)×(4×5)=120`。还需要排除其他切法给出更大值的可能。下表逐个固定最后一次运算的位置。每格已在所有合法的乘号分配中取最大值。

| 在哪个数后切开 | 最后做加法，两边共用 2 个乘号 | 最后做乘法，两边共用 1 个乘号 |
|---|---:|---:|
| 1 | 1+100=101 | 1×45=45 |
| 2 | 3+60=63 | 3×35=105 |
| 3 | 9+20=29 | 6×20=120 |
| 4 | 36+5=41 | 24×5=120 |

以第二行右格为例，左边只做加法得到 1+2=3。右边用一个乘号，取 (3+4)×5=35，两边相乘得到 105。把乘号让给左边只能得到 (1×2)×(3+4+5)=24。比较全表可知 F(1,5,2)=**120**。最后两行都能达到这个值，写出一种最优括号方案即可。

**证明**　每个合法括号表达式都有最后一个运算，故枚举无遗漏。所有量为正，任一侧替换为同配额下更大的值都不会使结果变差。比如 F(1,2,0) 会在不同外层切口中重复出现，存表只算一次。记录获胜的 (t,p,运算符) 可递归还原。按算术操作计，时间 $O(N³(K+1)²)$，空间 $O(N²(K+1))$。

若 N 大到使表达式结果超过 64 位整数范围，需将状态值换成任意精度整数。下方函数用于能在 64 位内完成运算的输入。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　以 −1 标记不可行状态。返回最大值和一种带括号的表达式，乘号数量不合法时返回 nullopt。

```cpp
#include <algorithm>
#include <iostream>
#include <optional>
#include <string>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;
using Matrix = vector<vl>;

optional<pair<ll, string>> bestFormula(const vi& a, int K) {
    int n = a.size();
    if (K < 0 || K >= n) return nullopt;
    vector<Matrix> d(n, Matrix(n, vl(K + 1, -1)));

    struct Cut {
        int t, p, op;
    };

    vector<vector<vector<Cut>>> choice(n, vector<vector<Cut>>(n, vector<Cut>(K + 1)));
    for (int i = 0; i < n; i++) d[i][i][0] = a[i];
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len <= n; i++) {
            int j = i + len - 1;
            for (int k = 0; k <= min(K, len - 1); k++)
                for (int t = i; t < j; t++)
                    for (int p = 0; p <= k; p++)
                        for (int op = 0; op <= 1 && p + op <= k; op++) {
                            ll x = d[i][t][p], y = d[t + 1][j][k - p - op];
                            if (x < 0 || y < 0) continue;
                            ll v = op ? x * y : x + y;
                            if (v > d[i][j][k]) {
                                d[i][j][k] = v;
                                choice[i][j][k] = {t, p, op};
                            }
                        }
        }
    string expr;
    auto trace = [&](auto&& self, int i, int j, int k) -> void {
        if (i == j) {
            expr += to_string(a[i]);
            return;
        }
        auto [t, p, op] = choice[i][j][k];
        expr += '(';
        self(self, i, t, p);
        expr += op ? '*' : '+';
        self(self, t + 1, j, k - p - op);
        expr += ')';
    };
    trace(trace, 0, n - 1, K);
    return pair{d[0][n - 1][K], expr};
}

int main() {
    auto ans = bestFormula({1, 2, 3, 4, 5}, 2);
    if (ans)
        cout << ans->first << " " << ans->second << endl;
    else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　程序输出最优值和一种括号方案。两个星号分别对应最外层乘法和 4 乘 5。

```text
120 ((1+(2+3))*(4*5))
```

</details>

#### 11 最少插入多少字符能得到回文串

**题目**　给定字符串 str，允许在任意位置插入字符，使其成为回文串。求最少插入次数，原例为 abcd。

> **出处**　2024–2025-2 Q2 · 14 分　·　[回看讲解](#区间内为何要枚举最后一个切口)
>
> **原题要求**　求最少插入数并分析时间，允许在任意位置插入。

**题目解析（Step-by-step analysis）**　若左右字符不同，最外层要保住其中一端，就在另一侧补一个相同字符，再处理缩短的区间。以 ab 为例，补 a 得 aba，补 b 得 bab，都是一次。区间长度每次严格变小，可以从短区间开始填表。

abcd 两端 a、d 不同，先补 a 会留下 bcd，先补 d 会留下 abc。两个三字符区间都要用到 bc，这就是重复子问题。若两端相等，如 abca，只需处理 bc，不必再为 a 付费。

**参考解答（Worked solution）**　D[l,r] 表示区间 l…r 变回文最少插入数。长度 0 或 1 时为 0，按区间长度递增填表。

- 两端相同，保留两端，$D[l,r]=D[l+1,r−1]$。
- 两端不同，补一个左端字符到右侧，或补一个右端字符到左侧。取 `1+min(D[l+1,r],D[l,r−1])`。

不同端点无法互配，至少一个端点要与新字符配对。相同端点可以直接配成外层，额外插入在外侧没有必要。abcd 的长 2、3、4 区间依次需 1、2、3 次，插到前面得到 **dcbabcd**。输出 D[1,n]，时间 $O(n²)$，空间 $O(n²)$。也可算 n−LCS(str,reverse(str)) 得次数。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　区间按左端点从大到小填表。空串直接返回 0。

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

using namespace std;
using vi = vector<int>;

int palindromeInsert(const string& s) {
    int n = s.size();
    if (!n) return 0;
    vector<vi> d(n, vi(n));
    for (int i = n - 2; i >= 0; i--)
        for (int j = i + 1; j < n; j++)
            d[i][j] =
                s[i] == s[j] ? d[i + 1][j - 1] : 1 + min(d[i + 1][j], d[i][j - 1]);
    return d[0][n - 1];
}

int main() {
    cout << palindromeInsert("abcd") << endl;
    return 0;
}
```

**运行结果**　长度 4 的 abcd 至少要再插入 3 个字符。

```text
3
```

</details>

#### 12 相邻石堆合并的最小费用

**题目**　一行 n 堆石子，每次只能合并相邻两堆，代价为两堆重量之和，合为一堆的最少总代价是多少？

> **练习来源**　扫描资料第 16 页　·　[回看讲解](#区间内为何要枚举最后一个切口)

**题目解析（Step-by-step analysis）**　想象只剩最后一次操作。无论此前怎样合并，最终两堆总能写成一个前缀和一个后缀，且最后一次费用固定为整段重量。用前缀和预处理区间重量后，每个切口只需两次查表再加一次固定费用。

[1,2,3] 先并 1、2 的费用为 3，再并花 6。先并 2、3 花 5，再并也花 6。比较的差异来自前面的子问题。普通 Huffman 任取最小两堆，在这里可能选到不相邻的堆。

**参考解答（Worked solution）**　用前缀和 S 快速算区间总重。$D[i,i]=0$。从长度 2 到 n，试最后一次合并的切口 k，取
`D[l,r]=min_{l≤k<r}(D[l,k]+D[k+1,r])+S[r]−S[l−1]`。

最后一次费用对所有切口相同，之前两边可以独立优化。例 [3,1,2]，先合左边花 4+6=10，先合右边花 3+6=**9**。返回 D[1,n]，时间 $O(n³)$，空间 $O(n²)$。任意两堆都能合并时才可以直接套每次取最小两堆的策略。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　s 为前缀和，区间 [i,j] 的总重量为 s[j+1]−s[i]。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vl = vector<ll>;
using Matrix = vector<vl>;

ll mergeStones(const vl& a) {
    int n = a.size();
    if (!n) return 0;
    vl s(n + 1);
    partial_sum(a.begin(), a.end(), s.begin() + 1);
    Matrix d(n, vl(n));
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len <= n; i++) {
            int j = i + len - 1;
            d[i][j] = INF;
            for (int k = i; k < j; k++)
                d[i][j] = min(d[i][j], d[i][k] + d[k + 1][j] + s[j + 1] - s[i]);
        }
    return d[0][n - 1];
}

int main() {
    cout << mergeStones({1, 2, 3}) << endl;
    return 0;
}
```

**运行结果**　先合并前两堆，费用依次为 3、6。

```text
9
```

</details>

#### 13 最优二叉搜索树的平均比较次数

**题目**　键为 10、20、30，成功概率 $p=(0.5,0.1,0.05)$，四个间隙失败概率 $q=(0.15,0.1,0.05,0.05)$。构造平均比较次数最小的二叉搜索树。

> **练习来源**　课件 04 第 31–48 页　·　[回看讲解](#区间内为何要枚举最后一个切口)

**题目解析（Step-by-step analysis）**　把每个失败间隙放在相邻两个键之间。只有一个键时，查这个键和落入左右间隙都要比较一次。多一个根时，进入该区间的所有查询都会多付一次，增量等于区间内成功概率和失败概率之和。

先在 10、20、30 两边补上四个间隙。若以 20 作根，10 的子树承担前两个间隙，30 的子树承担后两个。分别计算三种根的期望再比较。只按成功概率排序会忽略失败查询。

**参考解答（Worked solution）**　按课件只数与真实键的比较。C(i,j) 包含键 i+1…j 和间隙 i…j，空树 $C(i,i)=0$。令 W(i,j) 为这些 p 与 q 的总和。选根 k 后所有查询都先比较一次，余下查询分别进入左右子树。

`C(i,j)=W(i,j)+min_{i<k≤j}(C(i,k−1)+C(k,j))`。

单键代价依次为 0.75、0.25、0.15。两键时 $C(0,2)=0.9+0.25=1.15$，$C(1,3)=0.35+0.15=0.50$。全树分别选三个根，代价为 1.50、1.90、2.15。最优为 **10 作根，右孩子 20，再向右 30**，期望 1.50 次。

每个子树都是连续键区间，换成同区间更优的树只会降低总代价。前缀和算 W，区间从短到长，时间 $O(n³)$，空间 $O(n²)$。若把虚叶也算一次，所有方案统一多出 Σq。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回最优期望和根表。root[i][j] 为键区间 [i,j) 的根下标 k，再查 [i,k) 和 [k+1,j) 就能还原左右子树。

```cpp
#include <iostream>
#include <limits>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<double, vector<vi>> optimalBST(const vector<double>& p, const vector<double>& q) {
    int n = p.size();
    vector<vector<double>> d(n + 1, vector<double>(n + 1));
    vector<vi> root(n + 1, vi(n + 1, -1));
    for (int i = n - 1; i >= 0; i--) {
        double w = q[i];
        for (int j = i + 1; j <= n; j++) {
            w += p[j - 1] + q[j];
            d[i][j] = numeric_limits<double>::infinity();
            for (int k = i; k < j; k++) {
                double v = w + d[i][k] + d[k + 1][j];
                if (v < d[i][j]) {
                    d[i][j] = v;
                    root[i][j] = k;
                }
            }
        }
    }
    return {d[0][n], root};
}

int main() {
    auto [cost, root] = optimalBST({.5, .1, .05}, {.15, .1, .05, .05});
    vi keys{10, 20, 30};
    cout << "期望比较次数 " << cost << endl << "根 " << keys.at(root[0][3]) << endl;
    return 0;
}
```

**运行结果**　根表存下标，示例在打印时换回真实键值。

```text
期望比较次数 1.5
根 10
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 背包与子集和

#### 14 零一背包的最大价值

**题目**　物品 i 重 wᵢ，价值 vᵢ，容量 C 为非负整数，每件只能整取一次或不取。求最大价值并还原所选物品。

> **练习来源**　课件 04 第 61–67 页 · 扫描资料第 14 页　·　[回看讲解](#背包的初始化和扫描方向)

**题目解析（Step-by-step analysis）**　令一行代表新增一种物品。当前容量不够，只能抄上一行。够用时比较直接抄和“上一行剩余容量的值加本件价值”。还原方案要留表或记录决定。若只求值，可把行压成一维并从大容量往小更新。

容量 4，物品为 (重2,值3) 和 (重3,值4)。若第一行从小往大更新，容量 4 会读到刚算出的容量 2，又放一次第一件，错误得到 6。正确表要在 3、4 之间选，不能凭空多出第二件同类物品。

**参考解答（Worked solution）**　D[i,b] 表示前 i 件在容量 b 内的最大价值。$D[0,b]=0$。若 wᵢ>b，只能沿用上一行。否则取 `max(D[i−1,b],D[i−1,b−wᵢ]+vᵢ)`。答案是 D[n,C]。

若与上一行相等可不选，否则记下 i 并扣减容量，再退一行。每个解必属选或不选之一，固定选择后其余物品必须最优。时间 $O(nC)$，存表 $O(nC)$。只求值时容量逆序更新，空间 $O(C)$。正序可能重复拿同一件。

例容量 4，物品 (重,值) 为 (3,5)、(2,3)、(2,3)，选后两件得 **6**。按单位价值先取重 3 的只能得 5。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入重量 w、价值 v 和容量 C。返回最大价值与选中物品的原始下标。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;
using Matrix = vector<vl>;

pair<ll, vi> bag01(const vi& w, const vl& v, int C) {
    int n = w.size();
    Matrix dp(n + 1, vl(C + 1));
    vi ids;
    for (int i = 0; i < n; i++)
        for (int b = 0; b <= C; b++) {
            dp[i + 1][b] = dp[i][b];
            if (w[i] <= b) dp[i + 1][b] = max(dp[i][b], v[i] + dp[i][b - w[i]]);
        }
    for (int i = n - 1, b = C; i >= 0; --i)
        if (dp[i + 1][b] > dp[i][b]) {
            ids.push_back(i);
            b -= w[i];
        }
    reverse(ids.begin(), ids.end());
    return {dp[n][C], ids};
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
    auto [value, ids] = bag01({2, 3}, {3, 4}, 4);
    cout << value << endl;
    show(ids);
    return 0;
}
```

**运行结果**　第二行的 1 是物品下标，表示选了重量 3、价值 4 的第二件。

```text
4
1
```

</details>

#### 15 零一背包恰好装满

**题目**　每件物品有大小 sᵢ 和价值 vᵢ，要求恰好填满 C。写出迭代式。

> **练习来源**　课件 04 第 71 页 · 课件 04e 第 72 页　·　[回看讲解](#背包的初始化和扫描方向)

**题目解析（Step-by-step analysis）**　没有物品时，只有重量 0 对应空集合。其余位置记为不可达，只有前驱可达时才允许加上当前价值。保留上一行的值表示放弃该物品，更新时仍需遵守一次使用的限制。

用重量 2、3 各一件试算，可达重量只有 0、2、3、5。容量 5 应选两件，容量 4 无法装满。若初始全置 0，就相当于虚构了重量 1 的免费填充物，第二件会从那里转移到 4。

**参考解答（Worked solution）**　把状态改成恰好重 b。只有 $D[0,0]=0$，D[0,b>0]=−∞。转移仍在不取与从上一行 b−sᵢ 加上 vᵢ 之间取大，越界或不可达的候选跳过。D[n,C]=−∞ 表示无解，时间 $O(nC)$。

例只有重 2 值 5 一件，$C=3$。不超重时得 5，恰好装满时无解。把整行初始化为 0 会捏造出重量 1 的填充物。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　仅容量 0 初始可达。无法装满返回 nullopt，避免和负价值混淆。

```cpp
#include <algorithm>
#include <iostream>
#include <optional>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;

optional<ll> exactBag(const vi& w, const vl& v, int C) {
    vl d(C + 1, -INF);
    d[0] = 0;
    for (int i = 0; i < int(w.size()); i++)
        for (int b = C; b >= w[i]; b--)
            if (d[b - w[i]] != -INF) d[b] = max(d[b], d[b - w[i]] + v[i]);
    if (d[C] == -INF) return nullopt;
    return d[C];
}

int main() {
    for (int c : {5, 4}) {
        auto ans = exactBag({2, 3}, {3, 4}, c);
        if (ans)
            cout << *ans << endl;
        else
            cout << "无解" << endl;
    }
    return 0;
}
```

**运行结果**　两次调用的容量依次为 5 和 4，前一次恰好装满，后一次无解。

```text
7
无解
```

</details>

#### 16 动态规划一定是多项式时间吗

**题目**　判断“动态规划都能在多项式时间内求解”。

> **出处**　2018 秋 Q1e · 2 分 · 2020 南京 Q1d · 2 分　·　[回看讲解](#背包的初始化和扫描方向)
>
> **原题要求**　判断全称命题。给出一个反例即可。

**题目解析（Step-by-step analysis）**　先数状态，再乘每个状态的转移代价。若输入为二进制整数，新增一位可让其数值扩大约一倍。记忆化只保证相同状态无需重复求解，不能保证不同状态的总数很少。

判断全称命题时找一个反例即可。让容量为 2ᵇ，写出来只用 b+1 位，按容量展开的背包表却有 2ᵇ+1 列。即使每格只用常数步，填完整张表也不能按 b 的固定次幂估计。

**参考解答（Worked solution）**

**错**。复杂度取决于状态数与转移代价。二进制表示容量 C 只用 $\Theta(\log(C+1))$ 位，$O(nC)$ 随 C 的位数可呈指数增长，是伪多项式时间。旅行商的子集状态也有指数多个。

**答题要点**　举容量编码长度与状态数量不一致的反例，已经足以否定全称命题。

#### 17 三个不同容量的零一背包

**题目**　给 n 件物品 (价值 vᵢ,重量 wᵢ)，分别装进容量 C₁、C₂、C₃ 的三个包。每件至多进一个包。求总价值最大值。

> **出处**　2019 南京 Q7 · 15 分　·　[回看讲解](#背包的初始化和扫描方向)
>
> **原题要求**　原题明确指定动态规划，须体现三个独立的容量约束。

**题目解析（Step-by-step analysis）**　把一个状态画成三个容量刻度。放入第二个包就只扣第二个刻度，其他两个保持不变。所有放入分支都回到处理上一件物品的层，因此同一件不会在两个包里重复出现。

容量为 1、1、1 时，总容量虽然是 3，单件重量 2 仍放不进去。把三包合成一包会错误放宽条件。再试两件重量均为 1、价值 2 和 3 的物品，最优总值为 5，第三个包可以空着。

**参考解答（Worked solution）**　Dᵢ(a,b,c) 表示前 i 件物品、各包可用容量为 a,b,c 的最优值。第 0 层全为 0。令 P 为上一层，w、v 是当前物品的重量和价值。

```text
Dᵢ(a,b,c) = max(
    P(a,b,c),
    P(a−w,b,c)+v,    若 a≥w
    P(a,b−w,c)+v,    若 b≥w
    P(a,b,c−w)+v     若 c≥w
)
```

答案 Dₙ(C₁,C₂,C₃)。四种去向互斥且穷尽，从上一层取值杜绝一件多装。比如容量 (2,2,1)，只有一件重 2、值 7 的物品，答案 **7**，不能把三个包分别算完相加。时间 $O(n(C₁+1)(C₂+1)(C₃+1))$，只留两层可省去空间中的 n。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　同一物品在三个容量维上全都倒序遍历，防止装入多个包。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;
using Matrix = vector<vl>;

ll tripleBag(const vi& w, const vl& v, int A, int B, int C) {
    vector<Matrix> d(A + 1, Matrix(B + 1, vl(C + 1)));
    for (int t = 0; t < int(w.size()); t++)
        for (int i = A; i >= 0; i--)
            for (int j = B; j >= 0; j--)
                for (int k = C; k >= 0; k--) {
                    int x = w[t];
                    ll best = d[i][j][k];
                    if (i >= x) best = max(best, v[t] + d[i - x][j][k]);
                    if (j >= x) best = max(best, v[t] + d[i][j - x][k]);
                    if (k >= x) best = max(best, v[t] + d[i][j][k - x]);
                    d[i][j][k] = best;
                }
    return d[A][B][C];
}

int main() {
    cout << tripleBag({1, 1}, {2, 3}, 1, 1, 1) << endl;
    return 0;
}
```

**运行结果**　两件分别放入不同背包，贡献 2+3。

```text
5
```

</details>

#### 18 整数集合能否凑出 B

**题目**　给 n 个整数和整数 B，找一个和恰为 B 的子集。写伪多项式动态规划转移（6 分）并特别讨论初始化（4 分）。

> **出处**　2018 秋 Q5 · 10 分　·　[回看讲解](#背包的初始化和扫描方向)
>
> **原题要求**　明确要求用动态规划。伪多项式迭代公式占 6 分，初始化占 4 分。

**题目解析（Step-by-step analysis）**　把 0 看成不选任何数就能到达的起点。每加入 x，将旧集合中的每个和 s 复制一份到 s+x，再与旧集合合并。必须从旧层读取，否则一轮内同一个 x 会被连续加入。

对 [−5,3] 求 −2，先要保存小于目标的 −5，再加 3。存在负数时，限在 0 到 B 的表会丢解。可用所有负数之和与正数之和作为左右界，也可只保存已经到达的和。

**参考解答（Worked solution）**　令 L 为所有负数之和，U 为所有正数之和。B 不在 [L,U] 直接无解。D[i,s] 表示前 i 项能否凑出 s，用列号 s−L 存。允许空集时仅 D[0,0]=真，其余 D[0,s]=假。区间外均按假处理。

`D[i,s] = D[i−1,s] 或 D[i−1,s−aᵢ]`。第一项代表不用 i，第二项代表选 i，两者穷尽。返回 D[n,B]。回溯时上一行同列为真就跳过，否则取 i 并将 s 减 aᵢ。

例 [5,−2,8] 凑 3，必须先保留 5 再加 −2。只开 0…3 会漏。时间 $O(n(U−L+1))$，只判可行滚动两行空间 $O(U−L+1)$。若全非负且 $B≥0$可只保留 0…B。要求非空时需另记是否已选。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　负数也可用。返回一组原始下标，空集合可凑出 0，无解返回 nullopt。

```cpp
#include <iostream>
#include <optional>
#include <vector>

using namespace std;
using vi = vector<int>;

optional<vi> subsetTarget(const vi& a, int target) {
    int low = 0, high = 0;
    for (int x : a)
        if (x < 0)
            low += x;
        else
            high += x;
    if (target < low || target > high) return nullopt;
    int w = high - low + 1, n = a.size();
    vector<vi> d(n + 1, vi(w));
    d[0][-low] = 1;
    for (int i = 0; i < n; i++) {
        d[i + 1] = d[i];
        for (int j = 0; j < w; j++)
            if (d[i][j]) d[i + 1][j + a[i]] = 1;
    }
    int j = target - low;
    if (!d[n][j]) return nullopt;
    vi ids;
    for (int i = n - 1; i >= 0; --i)
        if (!d[i][j]) {
            ids.push_back(i);
            j -= a[i];
        }
    return ids;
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
    auto ids = subsetTarget({-5, 3}, -2);
    if (ids)
        show(*ids);
    else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　输出的是一组下标。按此顺序取数得到 3+(−5)=−2。

```text
1 0
```

</details>

#### 19 完全背包中每种物品不限件数

**题目**　给 n 种物品，正整数体积 vᵢ、价值 wᵢ，每种无限件。容量 C 内最大价值是多少？

> **练习来源**　扫描资料第 14 页 · 扫描资料第 15 页　·　[回看讲解](#背包的初始化和扫描方向)

**题目解析（Step-by-step analysis）**　把容量按从小到大扫描。当前容量减去一件体积后，对应位置可能已经取过同种物品，接着再取正好符合无限供应。若倒序扫描，该位置仍是上一种物品处理完的结果。

体积 2、价值 3、容量 5。容量 2 与 3 均可放一件，算到 4 时应读到容量 2 的新值，再放一件得 6。容量 5 也只能放两件，剩下一格可以空着。

**参考解答（Worked solution）**　令 D[b] 为不超过 b 的最大价值，初始全 0。外层遍历物品，内层 b 从 vᵢ 到 C 递增，更新 `D[b]=max(D[b],D[b−vᵢ]+wᵢ)`。容量递增意味着右侧状态可能已含本种物品，恰好允许重复。

例仅有体积 2、价值 3 的物品，容量 6。依次得到 $D[2]=3$、$D[4]=6$、D[6]=**9**。任一非空最优方案拿掉一件后必是余下容量的最优方案，故递推正确。时间 $O(nC)$，空间 $O(C)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入体积、价值与总容量，体积为正整数。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;

ll unboundedBag(const vi& volume, const vl& value, int C) {
    vl d(C + 1);
    for (int i = 0; i < int(volume.size()); i++)
        for (int b = volume[i]; b <= C; b++)
            d[b] = max(d[b], value[i] + d[b - volume[i]]);
    return d[C];
}

int main() {
    cout << unboundedBag({2}, {3}, 5) << endl;
    return 0;
}
```

**运行结果**　容量 5 能放两件体积为 2 的物品，总价值为 6。

```text
6
```

</details>

#### 20 多重背包中每种物品有数量上限

**题目**　容量 C，物品 i 有 sᵢ 件，每件体积 vᵢ、价值 wᵢ，求最高价值。如何比逐件展开更快？

> **练习来源**　扫描资料第 15 页　·　[回看讲解](#背包的初始化和扫描方向)

**题目解析（Step-by-step analysis）**　例如 13 件拆成 1、2、4、6。前三组可拼出 0 到 7，再取最后一组能覆盖 6 到 13。最后一组允许小于下一个二次幂。各组总数恰为上限，任何组合都不会超额。

当体积 2、价值 3 的物品最多 3 件时，拆为一件组和两件组，等效物品分别为 (2,3)、(4,6)。容量 12 仍最多得 9。若对各组做正序完全背包，会把一组重复取用。

**参考解答（Worked solution）**　取件数块 1、2、4、8…，最后一块取剩余数量。每块 q 成为体积 qvᵢ、价值 qwᵢ 的一件虚拟物品。对每块做容量从 C 到 qvᵢ 的逆序零一背包。

例如 13 件拆成 1、2、4、6。取 9 件可以选 1+2+6。若已有块可表示 0…a，新增 $q≤a+1$就能表示 0…a+q。由归纳可知刚好覆盖 0…sᵢ，不会超额。时间 $O(C·\Sigma\log(sᵢ+1))$，空间 $O(C)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　limit[i] 是该物品可用数量。先按容量截断，再拆成几包。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;

ll boundedBag(const vi& volume, const vl& value, const vi& limit, int C) {
    vl d(C + 1);
    for (int i = 0; i < int(volume.size()); i++) {
        ll left = min(limit[i], C / volume[i]);
        for (ll p = 1; left; p *= 2) {
            ll take = min(p, left);
            left -= take;
            int w = take * volume[i];
            for (int b = C; b >= w; --b) d[b] = max(d[b], d[b - w] + take * value[i]);
        }
    }
    return d[C];
}

int main() {
    cout << boundedBag({2}, {3}, {3}, 12) << endl;
    return 0;
}
```

**运行结果**　容量有余，但最多只能取三件，每件价值 3。

```text
9
```

</details>

#### 21 分组背包中每组最多取一件

**题目**　物品被分成若干组，组内最多选一件，各件有体积和价值。求总容量 C 内的最高价值。

> **练习来源**　扫描资料第 15 页　·　[回看讲解](#背包的初始化和扫描方向)

**题目解析（Step-by-step analysis）**　固定一组和一个容量，先把整组不选的结果作为基准，再试每个单独选项。所有选项都从处理本组之前的表读值，这保证任何候选方案只加了一件本组物品。

第一组有两件体积 1、价值分别 2 和 5 的物品，第二组有一件体积 1、价值 3 的物品。即使容量 3 足够容纳三件，也只能选 5 与 3。按普通零一物品逐件更新会把同组两件都选上。

**参考解答（Worked solution）**　按组处理。上一组结果记 P，本组先复制 $D=P$表示跳过。对每个容量 b 和本组能装下的 (v,w)，令 `D[b]=max(D[b],P[b−v]+w)`。本组全部完成后再令 $P=D$。

例如容量 4，同组有 (2,5)、(2,6)，正确答案是 **6**。若拿更新后的 D 继续加同组物品，可能错误得到 11。每个方案在末组的选择只有不取或某一件，枚举完整。共 n 件、各组非空，时间 $O(nC)$，空间 $O(C)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每组用若干 (体积,价值) 表示。读取旧行，写入新行。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;
using pii = pair<int, int>;

ll groupBag(const vector<vector<pii>>& groups, int C) {
    vl d(C + 1);
    for (const auto& g : groups) {
        vl next = d;
        for (auto [w, v] : g)
            for (int b = w; b <= C; b++) next[b] = max(next[b], d[b - w] + v);
        d.swap(next);
    }
    return d[C];
}

int main() {
    cout << groupBag({{{1, 2}, {1, 5}}, {{1, 3}}}, 3) << endl;
    return 0;
}
```

**运行结果**　两组分别选价值 5 和 3 的物品。

```text
8
```

</details>

#### 22 整数划分方案数

**题目**　把正整数 n 写成若干正整数之和，调换顺序视为同一种，问有多少种拆法。

> **练习来源**　扫描资料第 16 页　·　[回看讲解](#背包的初始化和扫描方向)

**题目解析（Step-by-step analysis）**　把正整数 1 到 n 当作无限供应的物品。容量代表目标和，表中存的是方案数。空和有一种凑法，为加入第一个加数提供起点。固定最大允许加数后，正序更新让它可以重复使用。

以 5 为例，2+3 与 3+2 应只记一次。先处理所有 2 再处理 3，就只会在加入 3 的阶段生成这组数。若外层枚举目标和、内层枚举最后一个数，就会把两个次序分开计算。

**参考解答（Worked solution）**　$D[0]=1$，其他为 0。外层取数值 $x=1$…n，内层总和 $s=x$…n 正序更新 `D[s]+=D[s−x]`。原 D[s] 不含 x，新增项恰为至少含一份 x 的拆分，删掉一份 x 与较小总和的拆分一一对应。

$n=4$有 4、3+1、2+2、2+1+1、1+1+1+1，共 **5** 种。正序允许重复用 x，外层固定数值消除了顺序重复。时间 $O(n²)$，空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　按允许的最大部件递增，每个部件可以重复使用。结果需在整数范围内。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

ll partitionCount(int n) {
    vl d(n + 1);
    d[0] = 1;
    for (int x = 1; x <= n; x++)
        for (int j = x; j <= n; j++) d[j] += d[j - x];
    return d[n];
}

int main() {
    cout << partitionCount(5) << endl;
    return 0;
}
```

**运行结果**　5 的七种拆法包括单独的 5，调换加数顺序不另计。

```text
7
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 间隔选择与调度

#### 23 总权重最大的不冲突活动

**题目**　活动 i 有开始时间 sᵢ、结束时间 fᵢ、权重 vᵢ。选若干互不重叠的活动使总权重最大，证明正确性。

> **出处**　2016 秋 Q7 · 15 分 · 课件 04 第 70 页 · 课件 04e 第 70 页　·　[回看讲解](#把最后一次选择画在前缀上)
>
> **作答提示**　求带权最优方案并证明正确性。题面写闭区间，作答先说明同一时刻能否交接。

**题目解析（Step-by-step analysis）**　用二分查找找到最后一个不与当前活动冲突的下标 p。若选当前活动，前面的方案只能在这个前缀内挑选。若放弃，就让此前所有活动自由竞争。是否允许首尾相接决定二分比较用等号还是严格小于。

两场短活动 (1,3)、(3,5) 各值 3，长活动 (1,6) 值 10。按最早结束选能排两场，却只得 6。考虑最后一场时比较 6 与 10，就能看到为什么需要记前缀最优权重。

**参考解答（Worked solution）**　沿用贪心课件允许首尾相接的约定。按结束时间升序，对 i 在前 i−1 项中二分最后一个 fⱼ≤sᵢ 的下标 p(i)，不存在记 0。若严格按闭区间不相交，把 ≤ 改为 <。

$D[0]=0$，`D[i]=max(D[i−1],vᵢ+D[p(i)])`。不取 i 时最多为前一项的最优值。取 i 时其余全部落在兼容前缀中，换成该前缀的最优解不会冲突。归纳得 D[n] 最优。回溯时取 i 就跳到 p(i)，否则退一格。

例 (1,3,3)、(3,5,3)、(1,6,10)。D 依次为 0、3、6、10。选最早结束能拿两场，却不及最后一场的 **10**。时间 $O(n \log n)$，空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入 (开始,结束,权重)。返回最大总权重和按执行顺序排列的原下标。若按闭区间判冲突，传入 false。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <numeric>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;

pair<ll, vi> weightedSchedule(const vector<tuple<int, int, ll>>& a, bool touch = true) {
    int n = a.size();
    vi order(n), ends(n), prev(n), ans;
    vl d(n + 1);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(),
         [&](int i, int j) { return get<1>(a[i]) < get<1>(a[j]); });
    for (int i = 0; i < n; i++) {
        auto [s, f, v] = a[order[i]];
        ends[i] = f;
        auto l = ends.begin(), r = l + i;
        prev[i] = (touch ? upper_bound(l, r, s) : lower_bound(l, r, s)) - l;
        d[i + 1] = max(d[i], d[prev[i]] + v);
    }
    for (int i = n; i > 0;)
        if (d[i] == d[i - 1])
            --i;
        else {
            ans.push_back(order[i - 1]);
            i = prev[i - 1];
        }
    reverse(ans.begin(), ans.end());
    return {d[n], ans};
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
    auto [weight, ids] = weightedSchedule({{1, 3, 3}, {3, 5, 3}, {1, 6, 10}});
    cout << weight << endl;
    show(ids);
    return 0;
}
```

**运行结果**　第一行是总权重，第二行下标 2 对应第三场长活动。

```text
10
2
```

</details>

#### 24 连续三个数最多选一个

**题目**　正整数数组中任意连续三个位置至多选一个，求所选数的最大总和。

> **出处**　2019 南京 Q3 · 10 分　·　[回看讲解](#把最后一次选择画在前缀上)
>
> **原题要求**　求最大和，原题未指定具体算法。要明确连续三项的约束如何限制前驱。

**题目解析（Step-by-step analysis）**　把选择写成 0、1 串。若第 i 位为 1，它左边相邻两位都必须是 0，所以能自由选择的部分到 i−3 截止。若第 i 位为 0，前 i−1 位只需满足原约束。

看 [5,6,2,8,1] 的第 4 项。前 3 项的最优值是 6，但其中的 6 离第 4 项太近。若选 8，能接上的最优前缀只有第一项 5。需要比较 5+8 与放弃 8 后的 6。

**参考解答（Worked solution）**　按两次选择至少相隔 3 个下标理解。令 D[i] 为前 i 项的最优和，$i≤0$时为 0。`D[i]=max(D[i−1],a[i]+D[i−3])`。选 i 就必须跳过紧邻的两个位置，反之能接上任意前 i−3 项的合法方案。

例如 [5,6,2,8,1] 的 D 为 5、6、6、13、13，选第 1 和 4 项得 **13**。时间 $O(n)$，滚动三个值空间 $O(1)$。若严格只禁止完整三元组，n<3 时没有三元组，特判全选。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　三个滚动变量依次存放 D[i−3]、D[i−2]、D[i−1]。按两次选择至少间隔三个下标计算。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

ll spacedSum(const vi& a) {
    ll x = 0, y = 0, z = 0;
    for (int v : a) {
        ll best = max(z, x + v);
        x = y;
        y = z;
        z = best;
    }
    return z;
}

int main() {
    cout << spacedSum({5, 6, 2, 8, 1}) << endl;
    return 0;
}
```

**运行结果**　选择第 1 和第 4 项，相隔三个下标，和为 13。

```text
13
```

</details>

#### 25 相邻不能同选且总和有上限

**题目**　给正整数序列与上限 B，选出的下标不能相邻，和不得超过 B，要求和最大，使用动态规划。

> **出处**　2020 南京 Q5 · 15 分　·　[回看讲解](#把最后一次选择画在前缀上)
>
> **原题要求**　明确指定动态规划，求出满足两项约束的最优子序列。

**题目解析（Step-by-step analysis）**　固定前缀长度后，为每一种剩余预算准备一个最优值。选了当前数，就向前跳两行并扣除它的数值。若只记每个前缀最大的和，一个较小但能为后续留出预算的方案就会被丢掉。

[4,5,3] 的上限为 8。单看预算，5+3 刚好用完，但它们相邻。选最后的 3 时只能在第一项中用剩下的 5，得到 4+3。再同不选 3 的结果比较。

**参考解答（Worked solution）**　记 D[i,b] 为前 i 个位置、上限 b 下的最大和。$i≤0$或 $b=0$时为 0。先沿用 D[i−1,b]。若 $a[i]≤b$，再取它与 `a[i]+D[i−2,b−a[i]]` 的较大者。输出 D[n,B]。

选中 i 同时扣掉容量和一个相邻位置，所以不能从 i−1 行拿值。例如 [4,5,3]，$B=8$，5 和 3 相邻不能选，4 和 3 得到 **7**。时间 $O(nB)$，保留最近两行及当前行，空间 $O(B)$。

还原时从 (n,B) 倒推。若本行与上一行同值，跳过第 i 项。否则记录它，扣掉它的值并将 i 减 2。最后逆序输出。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　此处保留整表以还原子序列，空间 $O(nB)$。返回最大和与选中的数。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<int, vi> cappedSum(const vi& a, int B) {
    int n = a.size();
    vector<vi> d(n + 1, vi(B + 1));
    for (int i = 1; i <= n; i++)
        for (int b = 0; b <= B; b++) {
            d[i][b] = d[i - 1][b];
            int x = a[i - 1];
            if (b >= x) d[i][b] = max(d[i][b], x + d[max(0, i - 2)][b - x]);
        }
    vi seq;
    for (int i = n, b = B; i > 0;) {
        if (d[i][b] == d[i - 1][b])
            --i;
        else {
            seq.push_back(a[i - 1]);
            b -= a[i - 1];
            i -= 2;
        }
    }
    reverse(seq.begin(), seq.end());
    return {d[n][B], seq};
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
    auto [sum, ids] = cappedSum({4, 5, 3}, 8);
    cout << sum << endl;
    show(ids);
    return 0;
}
```

**运行结果**　第二行给出选中的值 4 与 3，二者在原数组中被 5 隔开。

```text
7
4 3
```

</details>

#### 26 环形仓库中有些房间不能使用

**题目**　房间 r₁…rₙ 围成环，容量 cᵢ。杂物间不能放化学品，允许紧邻化学品间。两个相邻房间不可同时放化学品。求最大存量。

> **出处**　2021 秋 Q5 · 15 分　·　[回看讲解](#把最后一次选择画在前缀上)
>
> **原题要求**　给出算法思路、过程和时间复杂度。需要处理首尾相邻和杂物间。

**题目解析（Step-by-step analysis）**　任何合法方案至少有一个端点没选。分别禁止第一个和最后一个房间，剩下的两条链就能套用选或不选的转移。禁用房间只能跳过，不能把房间从数组中删掉再重新连接邻居。

容量 [5,2,6,1] 的第二间禁用。第一和第三间隔着它，允许一起选到 11。若直接删除第二间，这两间会被错误地当成邻居。只有一间房时要单独检查它能否使用。

**参考解答（Worked solution）**　定义 line(l,r) 求一条直线上的答案。维护前两步的最优值 u、v，初始均为 0。按顺序处理 i。若是杂物间，$w=v$。否则 $w=\max(v,u+c$ᵢ)。随后同时令 (u,v)=(v,w)，最终返回 v。

$n≥2$时取 `max(line(1,n−1),line(2,n))`。首尾不可兼得，这两种线性问题覆盖全部合法方案，且各自结果在环上也合法。$n=1$看该间能否使用，空集返回 0。

例如 [8,3,6,10] 且第 2 间已满，排末可取 8+6=14，排首至多 10，答案 **14**。不能把 8 和 10 同选。时间 $O(n)$，空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　blocked[i] 为真表示该房间不可用。分别去掉首、尾房间后求链上最优值。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

ll warehouse(const vl& c, const vector<bool>& blocked) {
    int n = c.size();
    if (!n) return 0;
    if (n == 1) return blocked[0] ? 0 : max(0LL, c[0]);
    auto line = [&](int l, int r) {
        ll x = 0, y = 0;
        for (int i = l; i < r; i++) {
            ll best = blocked[i] ? y : max(y, x + c[i]);
            x = y;
            y = best;
        }
        return y;
    };
    return max(line(0, n - 1), line(1, n));
}

int main() {
    cout << warehouse({5, 2, 6, 1}, {false, true, false, false}) << endl;
    return 0;
}
```

**运行结果**　选首间和第三间，两者不相邻，合计 11。

```text
11
```

</details>

#### 27 用最少修改构造一段或两段滑雪道

**题目**　给 n 个整数高度 a[0..n−1]，只能降低一些位置。使最终高度严格递增或递减，或由两段这样的坡道拼成。求最少改动的位置数。例如 [1,100,2] 已经是先升后降的两段坡，若限定只能形成一段坡，就至少要改两处，例如改为 [0,1,2]。

> **出处**　2017 秋 Q4 · 15 分　·　[回看讲解](#把最后一次选择画在前缀上)
>
> **作答提示**　目标是最少修改的位置数。原题没有指定必须用动态规划。

**题目解析（Step-by-step analysis）**　相隔 d 个位置的两个保留点若在同一上坡，后者至少高 d，否则中间没有足够的不同整数。除末高度外，还要知道最近向上还是向下，以及是否已经换过方向，才能判断下一步是否合法。

在 [1,100,2] 中，若只降低中间的 100，严格上升要求新值同时大于 1 且小于 2，不存在这样的整数。若允许中间作峰顶，原数组已符合要求。这说明普通最长上升子序列长度不能直接换算为修改数。

**参考解答（Worked solution）**　这里采用严格单调、允许峰或谷、至多转向一次。代价按改过几个位置算。普通最长递增子序列会漏掉整数间隙。例如 [1,100,2] 的 1 和 2 之间插不进第三个严格居中的整数。

**第一步，有限化高度。** 设 $L=\min(a)−n$，$H=\max(a)$。保留任意可行解中未改的点，按最终每对相邻点从矮到高连边，形成无环图。把其余点的下界设为 L，未改点下界为原值，按拓扑序让每点至少比前驱高 1。来自保留点的约束不会超过原可行解，来自 L 的链长至多 n−1，因而也不超过各点原高度。所以只需考虑 L…H。若规定非负则改取 $L=0$，并检测无解。

**第二步，转移。** U、D 表示一直上升、一直下降，P、V 表示已由升转降、由降转升。每个状态记录处理到 i 且末高度为 h 的最小改动数。只允许 $h≤a[i]$。令 c 为 $h≠a[i]$时的 1，否则为 0。旧行记为小写。

```text
U[h] = c + min_{g<h} u[g]
D[h] = c + min_{g>h} d[g]
P[h] = c + min_{g>h} min(u[g],p[g])
V[h] = c + min_{g<h} min(d[g],v[g])
```

首点 U、D 取 c，P、V 为 +∞。空范围也取 +∞。最终对高度与四态取最小值。单坡只取前两态。每条合法折线按最后方向和是否转过向唯一落入相应转移，反过来每次转移均满足约束。

**代价**　用前缀、后缀最小值使每次查询 $O(1)$。设 $R=H−L+1$，时间 $O(nR)$，空间 $O(R)$，这是伪多项式算法。高度跨度很大时，用上述拓扑构造可知必要候选只含 L 或某个原高度再加 0…n−1。将这些数排序去重后按值比较，至多 $O(n²)$ 个，时间 $O(n³)$。若允许平坡，把严格比较改为非严格。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　高度跨度适中时用四个滚动状态，按升、降、峰、谷排列。two 为 false 时只允许单坡。

```cpp
#include <algorithm>
#include <array>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

int skiChanges(const vi& a, bool two = true) {
    if (a.empty()) return 0;
    int n = a.size(), L = *min_element(a.begin(), a.end()) - n,
        R = *max_element(a.begin(), a.end()) - L + 1;
    int bad = n + 1;
    using Row = array<int, 4>;
    Row blank{bad, bad, bad, bad};
    vector<Row> d(R, blank);
    for (int h = 0; h <= a[0] - L; h++) d[h][0] = d[h][1] = (h + L != a[0]);
    for (int i = 1; i < n; i++) {
        vector<Row> next(R, blank);
        int up = bad, valley = bad;
        for (int h = 0; h < R; h++) {
            int cost = h + L != a[i];
            if (h + L <= a[i]) {
                next[h][0] = up + cost;
                next[h][3] = valley + cost;
            }
            up = min(up, d[h][0]);
            valley = min({valley, d[h][1], d[h][3]});
        }
        int down = bad, peak = bad;
        for (int h = R - 1; h >= 0; --h) {
            int cost = h + L != a[i];
            if (h + L <= a[i]) {
                next[h][1] = down + cost;
                next[h][2] = peak + cost;
            }
            down = min(down, d[h][1]);
            peak = min({peak, d[h][0], d[h][2]});
        }
        d.swap(next);
    }
    int ans = bad;
    for (auto row : d)
        for (int k = 0; k < (two ? 4 : 2); k++) ans = min(ans, row[k]);
    return ans;
}

int main() {
    vi a{1, 100, 2};
    cout << skiChanges(a, false) << " " << skiChanges(a, true) << endl;
    return 0;
}
```

**运行结果**　分别按单坡和允许转向一次计算，输出最少修改位置数。

```text
2 0
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 最大子段与子矩阵

#### 28 最大子数组和的两种算法

**题目**　含正负整数的数组中找和最大的非空连续段。先给 $O(n \log n)$ 分治法，再给 $O(n)$ 算法。原例 [0,−2,3,5,−1,2] 与 [−9,−2,−3,−5,−3]。

> **练习来源**　课件 03 第 66 页 · 课件 04 第 71 页　·　[回看讲解](#最大子段为何要分清局部答案与全局答案)

**题目解析（Step-by-step analysis）**　固定右端 i，最优非空段要么从 i 开始，要么接在以 i−1 结尾的最优段后。旧和为负会拖低后面的和，可以重新开始。记录当前结尾的最优值之外，还要保留所有结尾中的最大值。

对 3、5、−1、2 这一段，读到 −1 时局部和从 8 降到 7，但仍能帮 2 得到 9。遇到负数就断开会丢解。第二组全为负数，若允许空段参加比较又会错误地答 0。

**参考解答（Worked solution）**　分治时单元素直接返回它。左右递归，再从中点向左扫最大非空后缀、向右扫最大非空前缀，二者相加得到最佳跨界段。三者取最大。每个区间必属三类之一，故递推 2T(n/2)+$O(n)$，时间 $O(n \log n)$，递归栈 $O(\log n)$。

**线性法**　以第一个数初始化 end 和 best。遍历后续 x，令 `end=max(x,end+x)`，再令 `best=max(best,end)`。每个以此处结尾的段，要么从这里开始，要么延续前一段。若重新开始，同步记录起点。刷新 best 时保存两端。

第一例逐步的 end 是 0、−2、3、8、7、9，答案 **9**。第二例答案 **−2**，初始化为 0 会错误地允许空段。时间 $O(n)$，额外空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　两个函数均要求非空输入，分别实现分治法和线性法。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;

ll maxSegmentDivide(const vi& a) {
    auto rec = [&](auto&& self, int l, int r) -> ll {
        if (r - l == 1) return a[l];
        int m = (l + r) / 2;
        ll x = -INF, y = -INF, s = 0;
        for (int i = m - 1; i >= l; --i) {
            s += a[i];
            x = max(x, s);
        }
        s = 0;
        for (int i = m; i < r; i++) {
            s += a[i];
            y = max(y, s);
        }
        return max({self(self, l, m), self(self, m, r), x + y});
    };
    return rec(rec, 0, a.size());
}

ll maxSegment(const vi& a) {
    ll best = -INF, end = 0;
    for (int x : a) {
        end = max(0LL, end) + x;
        best = max(best, end);
    }
    return best;
}

int main() {
    for (const vi& a : vector<vi>{{0, -2, 3, 5, -1, 2}, {-9, -2, -3, -5, -3}})
        cout << maxSegmentDivide(a) << " " << maxSegment(a) << endl;
    return 0;
}
```

**运行结果**　每行左边是分治结果，右边是线性扫描结果。第二行用全负数组检查是否错误地选了空段。

```text
9 9
-2 -2
```

</details>

#### 29 有多少个最大和子段

**题目**　长 n 的整数数组 A 允许相同元素。子段 (a,b) 满足 1≤$a≤b≤n$。求和达到全局最大的子段个数，要求最坏 $O(n)$。

> **出处**　2022 人工智能应用 Q4 · 10 分　·　[回看讲解](#最大子段为何要分清局部答案与全局答案)
>
> **原题要求**　最坏时间须为 $O(n)$，输出达到最大和的子段个数。

**题目解析（Step-by-step analysis）**　把数组写成前缀和。右端固定时，目标是减去此前最小的前缀。若最小值在多个下标出现，就有多个不同起点得到同一个最大和，因此最小值和出现次数需要一起维护。

先试 [0,0,0]。处理第二个 0 之前已有两个值为 0 的前缀，意味着以它结尾有两种选法。若先把当前前缀也登记进去，就会多算一个起点在终点之后的空段。

**参考解答（Worked solution）**　记前缀和 $S[0]=0$。区间和等于 S[b]−S[a−1]。对每个 b，减去之前最小的前缀和 lo 即可。若 lo 有 freq 个下标，就有 freq 个同样优秀的起点。

```text
s = lo = 0, freq = 1, best = −∞, count = 0
for x in A:
    s += x
    v = s−lo
    if v > best: best = v, count = freq
    else if v == best: count += freq
    if s < lo: lo = s, freq = 1
    else if s == lo: freq += 1
return count
```

**先算候选再更新最小前缀**，否则会把空段计入。以 [0,0,0] 验证，三个右端各贡献 1、2、3 段，共 **6**，只给每个末尾加一会漏 3 段。若新纪录出现，旧答案作废，应重置计数。所有段按右端分组互不重复。时间 $\Theta(n)$，空间 $O(1)$，计数最大 n(n+1)/2。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回最大和以及取到该和的非空区间个数。

```cpp
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;

pair<ll, ll> countBest(const vi& a) {
    ll sum = 0, low = 0, freq = 1, best = -INF, count = 0;
    for (int x : a) {
        sum += x;
        ll v = sum - low;
        if (v > best) {
            best = v;
            count = freq;
        } else if (v == best)
            count += freq;
        if (sum < low) {
            low = sum;
            freq = 1;
        } else if (sum == low)
            ++freq;
    }
    return {best, count};
}

int main() {
    auto [value, count] = countBest({0, 0, 0});
    cout << value << " " << count << endl;
    return 0;
}
```

**运行结果**　左边为最大和，右边为达到最大和的非空区间数。

```text
0 6
```

</details>

#### 30 最大子矩阵的和与行列范围

**题目**　给 n×m 的矩阵 A，元素可正可负可为零。找连续行、连续列围出的非空子矩阵，使总和最大。还要输出它的行列范围。

> **出处**　2024–2025-2 Q5 · 14 分 · 课件 04 第 69 页　·　[回看讲解](#最大子段为何要分清局部答案与全局答案)
>
> **原题要求**　输出最大矩形和及对应的行、列范围，分析时间。

**题目解析（Step-by-step analysis）**　固定上边，先把列和清零。每把下边移一行就逐列累加这一行，再做一次非空最大子段扫描。重新起段时更新临时左边，刷新全局最优时把四个边界一起复制出来。

对两行 [1,−2,3] 和 [−4,5,6]，只看第二行最好得 11。上下两行一起压缩得到 [−3,3,9]，最后两列和为 12。虽然第一行含负数，把它纳入仍能提高总和。

**参考解答（Worked solution）**　枚举上边界 top，每次先将长度 m 的 col 清零。下边界 bottom 从 top 逐步向下，把新行累加到 col。此时 col[j] 正好是第 j 列在两行界之间的和。对 col 跑一次非空最大子数组算法，同时记录起止列。刷新全局最大值时存下四个边界。

例如 `[[1,−5,2],[3,4,−1]]`，只用第 1 行得 2，两行合并为 [4,−1,1] 得 4，只用第 2 行得 **7**，范围是第 2 行、第 1 至 2 列。

每个矩形有唯一上下界，固定后最优列段不会遗漏。答案从 −∞ 开始，全负时返回最大单元。时间 $O(n²m)$，空间 $O(m)$。枚举较短维度的两条边可得 $O(\min(n,m)²·\max(n,m))$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　非空矩阵，返回 (最大和,上,下,左,右)，边界均含端点。行多于列时交换扫描方向。

```cpp
#include <iostream>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vl = vector<ll>;
using Matrix = vector<vl>;

tuple<ll, int, int, int, int> bestRectangle(const Matrix& a) {
    int n = a.size(), m = a[0].size();
    bool flip = n > m;
    if (flip) swap(n, m);
    ll best = -INF;
    int top = 0, bottom = 0, left = 0, right = 0;
    for (int i = 0; i < n; i++) {
        vl col(m);
        for (int j = i; j < n; j++) {
            ll cur = 0;
            int l = 0;
            for (int r = 0; r < m; r++) {
                col[r] += flip ? a[r][j] : a[j][r];
                if (cur < 0) {
                    cur = 0;
                    l = r;
                }
                cur += col[r];
                if (cur > best) {
                    best = cur;
                    top = i;
                    bottom = j;
                    left = l;
                    right = r;
                }
            }
        }
    }
    if (flip) {
        swap(top, left);
        swap(bottom, right);
    }
    return {best, top, bottom, left, right};
}

int main() {
    auto [sum, r1, r2, c1, c2] = bestRectangle({{1, -2, 3}, {-4, 5, 6}});
    cout << sum << endl << r1 << " " << c1 << " " << r2 << " " << c2 << endl;
    return 0;
}
```

**运行结果**　第一行是最大和。第二行按左上角行列、右下角行列输出，下标从 0 起，包含两端。

```text
12
0 1 1 2
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 树形与路径动态规划

#### 31 数字三角形的最大路径和

**题目**　三角形中，从一个数只能走到下一行正下方或右下方。求从顶到底的最大和。扫描讲义的五行依次为 [7]、[3,8]、[8,1,0]、[2,7,4,4]、[4,5,2,6,5]。

> **练习来源**　扫描资料第 15 页　·　[回看讲解](#树路径和棋盘怎样安排计算次序)

**题目解析（Step-by-step analysis）**　从底层开始，底层每个格子的答案等于自身。向上移动时先比较两个孩子能取得的完整路径和，再加上本格。使用一行数组时从左向右覆盖，这样右边孩子仍是上一层的数据。

顶点 7 下面是 3 和 8。直接选 8 看似赚了 5，却可能失去左侧更好的后续路径。先算倒数第二行第一个格子，2 加上 4、5 中较大者得到 7，再照此向上推。

**参考解答（Worked solution）**　末行 D[j] 初始化为各元素。对 i 从倒数第二行向上，j 从左至右执行 `D[j]=A[i,j]+max(D[j],D[j+1])`。从左到右保证两个旧值未被覆盖。子路径只有两种第一步，选更好的就能得到该位置的最优解。

逐行往上计算，第四行为 [7,12,10,10]，第三行为 [20,13,10]，第二行为 [23,21]，顶点为 7+23=**30**，走 7→3→8→7→5。共 n 行时 $O(n²)$ 时间，$O(n)$ 空间。负数也照常初始化，不让不存在的子节点提供 0。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　从底行向上滚动，返回最大路径和。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;
using Matrix = vector<vl>;

ll triangleBest(const Matrix& a) {
    if (a.empty()) return 0;
    vl d = a.back();
    for (int i = int(a.size()) - 2; i >= 0; i--)
        for (int j = 0; j <= i; j++) d[j] = a[i][j] + max(d[j], d[j + 1]);
    return d[0];
}

int main() {
    cout << triangleBest({{7}, {3, 8}, {8, 1, 0}, {2, 7, 4, 4}, {4, 5, 2, 6, 5}})
         << endl;
    return 0;
}
```

**运行结果**　一条最优路径为 7→3→8→7→5。

```text
30
```

</details>

#### 32 树上黑点不能相邻但白点可以相邻

**题目**　根为 r 的树着黑白色，不能有相邻黑点，允许相邻白点。求最多黑点数。扫描资料“没有上司的舞会”对应带权版，上下级不能同时参加。

> **练习来源**　课件 04 第 70 页 · 课件 04e 第 67 页 · 扫描资料第 17 页　·　[回看讲解](#树路径和棋盘怎样安排计算次序)

**题目解析（Step-by-step analysis）**　先定根，从叶子往上算。叶子选中贡献自身权重，不选贡献 0。父亲选中时，所有孩子必须不选。父亲不选时，各孩子可以单独选对自己最有利的状态，子树之间没有边。

根连两个叶子且权重均为 1，选根只能得 1，不选根可让两叶都黑得到 2。若根权重改为 5，选择会反转。允许白白相邻意味着不能简单按深度奇偶二染色。

**参考解答（Worked solution）**　后序遍历。令 B[u] 和 W[u] 分别表示 u 选中、不选中时整棵子树的最优值。点权 w[u] 在原题一律为 1，舞会版本取快乐值。

```text
B[u] = w[u] + Σ W[v]
W[u] = Σ max(B[v],W[v])         # v 遍历 u 的孩子
```

叶子为 (w[u],0)，输出 max(B[r],W[r])。父亲决定后孩子的子树彼此独立，因此可把各自最优值相加。时间 $O(n)$，空间 $O(n)$。

**区分 2017 Q6**　两个中心相连，每个中心各带两片叶子。这里可让两中心都白，四片叶子全黑，得 **4**。若相邻不能同色，只能得 **3**。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　g 为无向树的邻接表。所有 w 设成 1 就得到最多黑点数。

```cpp
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;

ll treeIndependent(const vector<vi>& g, const vl& w, int root) {
    auto dfs = [&](auto&& self, int u, int p) -> pair<ll, ll> {
        ll no = 0, yes = w[u];
        for (int v : g[u])
            if (v != p) {
                auto [skip, take] = self(self, v, u);
                no += max(skip, take);
                yes += skip;
            }
        return {no, yes};
    };
    auto [x, y] = dfs(dfs, root, -1);
    return max(x, y);
}

int main() {
    cout << treeIndependent({{1, 2}, {0}, {0}}, {1, 1, 1}, 0) << endl;
    return 0;
}
```

**运行结果**　根为白色时，两片叶子都可选为黑色。

```text
2
```

</details>

#### 33 天然气管网中最安全的路径

**题目**　有向无环图中给起点 s、终点 t。管道 e 的事故概率为 pₑ，路径安全性定义为沿途各 (1−pₑ) 的乘积。求最安全的实际路径。

> **出处**　2021 秋 Q4 · 15 分　·　[回看讲解](#树路径和棋盘怎样安排计算次序)
>
> **原题要求**　给出最安全的实际路径、算法过程和时间复杂度。

**题目解析（Step-by-step analysis）**　到同一个点的两条前缀若安全率分别为 a、b，接上共同后缀 q 后得到 aq、bq。因为 q 非负，较优前缀不会变差，故每个点只需保留一个最大值和对应前驱。

直达事故概率 0.2，绕行两段各为 0.1。直接相加会误判为平局。分别算安全率 0.8 与 0.9×0.9 后，再记录终点是从哪一个前驱得到改进，才能交付实际路线。

**参考解答（Worked solution）**　拓扑排序。$best[s]=1$，其余为 −1 表示不可达。按拓扑序处理可达点 u，对每条 u→v 算 `q=best[u]×(1−pₑ)`。若 q>best[v]，更新并记 $pred[v]=u$。最后由 t 沿 pred 回到 s 再反转。若仍为 −1 则无路。

例直达安全率 0.8，两段各为 0.9，0.9×0.9=**0.81**，应走两段。固定最后一条边，乘数非负，最大前缀不会更差。拓扑序保证所有前驱都已算完。时间 $O(V+E)$，额外空间 $O(V)$。0 也是合法安全率，不能拿它代替不可达标记。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　邻接表的每一项为 (终点,事故概率)。返回安全概率和顶点序列，无法到达时返回 −1 和空路径。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <queue>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<double, vi> safestPath(const vector<vector<pair<int, double>>>& g, int s, int t) {
    int n = g.size();
    vi deg(n), prev(n, -1), path;
    vector<double> d(n, -1);
    d[s] = 1;
    for (auto& row : g)
        for (auto e : row) deg[e.first]++;
    queue<int> q;
    for (int i = 0; i < n; i++)
        if (!deg[i]) q.push(i);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (auto [v, p] : g[u]) {
            if (d[u] >= 0 && d[u] * (1 - p) > d[v]) {
                d[v] = d[u] * (1 - p);
                prev[v] = u;
            }
            if (!--deg[v]) q.push(v);
        }
    }
    if (d[t] >= 0)
        for (int v = t; v != -1; v = prev[v]) path.push_back(v);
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
    auto [prob, path] = safestPath({{{1, .1}, {2, .2}}, {{2, .1}}, {}}, 0, 2);
    cout << prob << endl;
    show(path);
    return 0;
}
```

**运行结果**　先给最大安全率，再给依次经过的节点。

```text
0.81
0 1 2
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 状态压缩

#### 34 蒙德里安的梦想与骨牌铺法计数

**题目**　用无限张 1×2 或 2×1 的骨牌恰好铺满 n 行 m 列的矩形，问铺法数。这里骨牌没有点数和编号。

> **练习来源**　扫描资料第 17 页　·　[回看讲解](#树路径和棋盘怎样安排计算次序)

**题目解析（Step-by-step analysis）**　给当前列画两组标记，一组来自左列，另一组伸向右列。两组不能重叠。剩下的连续空格只能用竖骨牌填，所以每段空格数必须为偶数。给定这两组标记，竖放方式就唯一确定。

2×3 的第一列要么竖放一张，要么横放两张。竖放后余下 2×2 有两种，横放后余下 2×1 只有一种。最后一列不能向外伸出，故只读最终掩码为零的计数。

**参考解答（Worked solution）**　令 D[j,b] 为处理完前 j 列、向第 j+1 列伸出的占用掩码为 b 的方案数。$D[0,0]=1$，其他为 0。上一列带来的掩码为 a，新的为 b。两者不能重叠，且 a 或 b 均未占的每一段连续空行长度必须是偶数。

满足条件时 `D[j,b]+=D[j−1,a]`。因为剩余空行只能竖着两两铺，偶数段恰有一种铺法。所有列遍历后返回 D[m,0]，禁止伸出最后一列。2×3 有 **3** 种，面积为奇数必为 0。预处理掩码对 $O(n·4ⁿ)$，逐列 $O(m·4ⁿ)$，滚动数组 $O(2ⁿ)$，若缓存所有转移另占 $O(4ⁿ)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　令较短的边作掩码宽度。预先判断每个合并掩码的空段是否全为偶数。

```cpp
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;
using vl = vector<ll>;

ll dominoCount(int n, int m) {
    if (n > m) swap(n, m);
    int S = 1 << n;
    vi ok(S, 1);
    for (int mask = 0; mask < S; mask++) {
        int run = 0;
        for (int i = 0; i < n; i++)
            if (mask >> i & 1) {
                if (run % 2) ok[mask] = 0;
                run = 0;
            } else
                run++;
        if (run % 2) ok[mask] = 0;
    }
    vl d(S);
    d[0] = 1;
    for (int j = 0; j < m; j++) {
        vl next(S);
        for (int a = 0; a < S; a++)
            if (d[a])
                for (int b = 0; b < S; b++)
                    if (!(a & b) && ok[a | b]) next[b] += d[a];
        d.swap(next);
    }
    return d[0];
}

int main() {
    cout << dominoCount(2, 3) << endl;
    return 0;
}
```

**运行结果**　两行三列有三种铺法，分别由第一列竖放或横放递推得到。

```text
3
```

</details>

#### 35 用状态压缩求最短哈密顿路径

**题目**　给 n 个顶点的距离矩阵，求从 0 出发、每个点恰访问一次、在 n−1 结束的最短路径。

> **练习来源**　扫描资料第 17 页　·　[回看讲解](#树路径和棋盘怎样安排计算次序)

**题目解析（Step-by-step analysis）**　两条部分路径只要已访问集合相同且终点相同，未来可以走的点就一样，保留更短的一条即可。从状态删除当前终点，再枚举上一步所在顶点，得到更小集合的子问题。

三点图从 0 出发必须在 2 结束，即使 0→2 只花 1，也不能直接结束。合法次序只能是 0→1→2，费用 2+3。终点必须固定在完整集合上，不能在所有末点中随意取最小。

**参考解答（Worked solution）**　D[S,j] 表示从 0 出发，已访问集合恰为 S，当前停在 j 的最短长度。$D[{0},0]=0$，其他初始 +∞。枚举含 0 的集合，对 $j∈S$且 $j≠0$，试倒数第二个点 i，取
`D[S,j]=min_{i∈S−{j}}(D[S−{j},i]+w[i,j])`。

去掉最后一点后必为一个规模小一的同类状态，反向追加 j 不重复。答案 D[全集,n−1]。例如 0→1=2、1→2=3、0→2=1，仍须经过 1，故答案 **5**。时间 $O(n²·2ⁿ)$，空间 $O(n·2ⁿ)$。要求回路时对所有末点再加回到 0 的边取最小。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　权重矩阵中 INF 表示不可走。返回最短路径长度，无解为 INF。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vl = vector<ll>;
using Matrix = vector<vl>;

ll hamiltonPath(const Matrix& w) {
    int n = w.size(), S = 1 << n;
    Matrix d(S, vl(n, INF));
    d[1][0] = 0;
    for (int mask = 1; mask < S; mask += 2)
        for (int u = 0; u < n; u++)
            if (d[mask][u] != INF)
                for (int v = 0; v < n; v++)
                    if (!(mask >> v & 1) && w[u][v] != INF) {
                        ll& x = d[mask | (1 << v)][v];
                        x = min(x, d[mask][u] + w[u][v]);
                    }
    return d[S - 1][n - 1];
}

int main() {
    cout << hamiltonPath({{0, 2, 1}, {2, 0, 3}, {1, 3, 0}}) << endl;
    return 0;
}
```

**运行结果**　唯一可行的顶点顺序为 0、1、2。

```text
5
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

[上一章 · 分治与排序](./chapter-divide-and-conquer-and-sorting.md)　·　[返回总目录](./README.md)　·　[下一章 · 贪心算法](./chapter-greedy-algorithms.md)
