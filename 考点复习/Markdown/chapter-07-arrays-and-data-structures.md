# Chapter 07 — Arrays and Data Structures

> 中文章节：数组与数据结构

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-07-arrays-and-data-structures.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


数组有 n 个数，挑两个不同位置共有 n(n−1)/2 种组合。题目要求线性或接近线性时间时，关键是证明有一批组合可以一起处理，或证明早先见过的大部分信息以后再也用不到。

这类证明要说清**循环不变式**。它是一条每轮开始和结束都成立的事实。例如扫描到第 j 项以前，M 始终是前 j−1 项的最大值。只要这句话成立，找“前大后小的最大差”时就不用再看所有旧元素。写证明时分三步，第一轮前为什么成立，每次更新后为什么仍成立，循环结束时怎样由它得到答案。

| 后续问题需要的信息 | 适合保存的内容 | 可以丢弃的内容 |
|---|---|---|
| 两个数的和是否达到目标 | 排序后的左右边界 | 已证明不可能配成的端点 |
| 某个右端能覆盖多少点 | 当前窗口最左的合法下标 | 已经太远的旧位置 |
| 以前最大的数是什么 | 最大值和它的下标 | 其余较小的旧值 |
| 窗口移走旧极值后谁接替 | 单调队列中的候选下标 | 被更新且更优的元素永久取代的候选 |

在排序前先检查答案是否依赖原位置。两数之和只问存在性，排序保留了所有数值配对。最大逆序差要求 i<j，排序会改变先后关系。若只需要最后输出原编号，排序时把数值与编号一起保存即可。

> **本章材料**　课件 03 第 67 页，MSC 第 3 段关于两数之和的讲解，扫描资料第 2–4 页，以及历年绳子覆盖、逆序差、多数元素和查找题。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[双指针如何一次排除一行候选](#双指针如何一次排除一行候选)　·　[从绳子覆盖学会滑动窗口](#从绳子覆盖学会滑动窗口)　·　[单次扫描到底应该留下什么](#单次扫描到底应该留下什么)　·　[单调队列为什么能扔掉还没过期的数](#单调队列为什么能扔掉还没过期的数)　·　[按编号改堆和按键查树](#按编号改堆和按键查树)　·　[字典树和哈希表分别如何查找](#字典树和哈希表分别如何查找)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 两数之和是否等于目标值](#01-两数之和是否等于目标值) · [02 统计和为正的数对](#02-统计和为正的数对) · [04 一根绳子最多覆盖几个点](#04-一根绳子最多覆盖几个点) |
| **Core practice / 核心** | [03 两个数组各取一个数使差最小](#03-两个数组各取一个数使差最小) · [05 最大的逆序差](#05-最大的逆序差) · [06 寻找出现次数过半的数](#06-寻找出现次数过半的数) · [08 滑动窗口的最小值和最大值](#08-滑动窗口的最小值和最大值) |
| **Advanced / 提高** | [07 不在数组中的最小自然数](#07-不在数组中的最小自然数) · [09 用索引堆按插入编号删除或修改](#09-用索引堆按插入编号删除或修改) · [10 二叉搜索树中最接近给定值的节点](#10-二叉搜索树中最接近给定值的节点) |
| **Extension / 拓展** | [11 用字典树查询字符串出现次数](#11-用字典树查询字符串出现次数) · [12 用拉链法维护整数集合](#12-用拉链法维护整数集合) |

### 双指针如何一次排除一行候选

在 [1,3,4,8,10] 里找两个位置使和为 11。最左和最右恰好得到 11。为了看懂为什么可以移动指针，把目标改为 12。

| 当前端点 | 和 | 可以排除谁 |
|---|---:|---|
| 1 与 10 | 11 | 最大伙伴都不够，排除 1 |
| 3 与 10 | 13 | 最小伙伴都超出，排除 10 |
| 3 与 8 | 11 | 排除 3 |
| 4 与 8 | 12 | 命中，两个位置不同 |

每一轮缩短一个候选区间，扫描本身为 $O(n)$。若输入无序，排序增加 $O(n \log n)$。MSC 讲的分治版本则按原位置把可能的数对分为左侧内部、右侧内部和跨越中点三类。子问题同时返回有序数组，跨段时从左段最小和右段最大开始相向扫描，最后线性归并。

改成统计和为正的对数时，若最小加最大已经大于 0，最大值就可以和范围内所有其他数配成一对，一次加 r−l，再右端左移。改成在两个数组中各选一个数使差最小时，两个数组都从最小项开始，先记录当前差，再推进较小值所在数组。每种移动都要依据当前的目标重新解释。

### 从绳子覆盖学会滑动窗口

坐标按从小到大排列，绳长为 L。固定右端点 a[r]，能被盖住的点恰好落在 [a[r]−L,a[r]]。右端每向右走一步，允许的最左坐标也只会右移。上次已经移出窗口的点，这次不可能再被覆盖。

以坐标 [1,2,5,6,7]、$L=3$为例，右端到 5 时左端 1 超限，移到 2 后差正好为 3，仍可保留。右端到 6 时 2 也超限，移到 5。右端到 7 时窗口是 [5,6,7]，最多覆盖 3 个点。窗口内点数用 r−l+1，绳子跨度用 a[r]−a[l]，两者不要混用。

外层右端移动 n 次，内层左端总共也只移动至多 n 次。这就是看似双重循环却能做到线性时间的原因。若题目改成限制窗口元素和，只有在元素非负等能保证单调性的条件下才能照搬这种收缩逻辑。

### 单次扫描到底应该留下什么

**留下最优前缀。** 找最大逆序差时，先拿当前位置与旧的前缀最大值比较，再把当前值纳入前缀。次序颠倒会把自己当成自己的左端。若还要返回一组下标，记录最大值时同时保存来源。

**留下抵消后的候选。** 多数投票每遇见两个不同元素就把它们配成一对删除。若某值原本占严格多数，每次至多删去它一个，同时总数减二，剩余部分仍占多数。扫描结束的候选还需要再计数。没有多数时，抵消后也可能剩下任意一个值。

**用下标代表存在性。** 长 n 的数组总有一个 1 至 n+1 的整数缺失。若允许改原数组，尽量把 x 放入下标 x−1。每次交换前检查 x 在有效范围内，目标位置也还没有 x。每次成功至少多一个永久归位的数，故总交换次数不超过 n。最后按顺序找到第一个错位点。

### 单调队列为什么能扔掉还没过期的数

窗口每次移动一格，普通的单个最小值在过期后需要重新计算。双端队列能保存后备候选。以求最小值为例，队内下标递增，所对应的数值也保持递增。新来的值若不大于队尾，旧值就同时具备两个劣势，数值不更小，而且更早过期。

对 [4,2,5,1]，窗口宽为 3。读到 4 时队列是 [4]，读到 2 先删 4，变成 [2]。读到 5 保留它作为后备，变成 [2,5]，首个窗口最小为 2。读到 1 时从尾部依次删 5、2，新窗口最小为 1。实际队列存的是下标，才能根据左边界判断队首是否过期。求最大值把队尾比较方向反过来。

### 按编号改堆和按键查树

最小堆只保证父亲不大于孩子。根是最小值，但第 k 个插入的元素可能早已不在位置 k。用 heap[i] 保存当前位置的历史编号，用 where[k] 保存历史编号所在的位置，始终有 where[heap[i]]=i。交换两个堆位置时也要更新两条反向记录。修改后若新值比父亲小就上浮，否则检查孩子并下沉，时间 $O(\log n)$。

二叉搜索树提供另一种顺序信息。若目标比当前键小，右子树全都不小于当前键。只要先把当前节点记入最近值候选，右边就无需再查。沿一条路径走到空节点或精确命中即可，时间为树高 $O(h)$。只有树高受控时才能保证对数时间。

### 字典树和哈希表分别如何查找

字典树沿字符逐层走。插入 ab 与 abc 会共用前两条边。若只在完整词尾增加次数，查询前缀 a 时即便路径存在也返回 0。查询耗时主要由字符串长度决定。若改成统计以某前缀开头的词数，就要在路径上的每个节点另记经过次数。

拉链哈希把整数 x 映射到余数桶，再在桶内逐项比较。C++ 的负余数可在小于 0 时加上桶数。桶号相同只代表需要在同一处查找。平均每桶元素少、分布合理时查询通常很快，全部键落进同一个桶时仍会退化成线性扫描。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–04 双指针与滑动窗口](#双指针与滑动窗口) | 移动哪一端能排除一整批不可能的数对或区间？ | [统计和为正的数对](#02-统计和为正的数对) |
| [05–07 单次扫描与原位处理](#单次扫描与原位处理) | 之前看过的数能否用一个极值、一个候选或原数组中的位置来表示？ | [最大的逆序差](#05-最大的逆序差) |
| [08–09 单调队列与堆](#单调队列与堆) | 需要频繁删除过期值，还是按插入编号修改任意元素？ | [滑动窗口的最小值和最大值](#08-滑动窗口的最小值和最大值) |
| [10–12 查找与集合维护](#查找与集合维护) | 要查最近的键、字符串前缀，还是某个值是否出现过？ | [二叉搜索树中最接近给定值的节点](#10-二叉搜索树中最接近给定值的节点) |

### 双指针与滑动窗口

#### 01 两数之和是否等于目标值

**题目**　给 n 个整数和目标 x，在 $O(n \log n)$ 内判断是否存在两个不同位置的数相加等于 x。课件版本允许实数，明确要求用分治。

> **出处**　2017 秋 Q5 · 15 分 · 课件 03 第 67 页 · MSC 第 3 段 24:00–32:00　·　[回看讲解](#双指针如何一次排除一行候选)
>
> **作答提示**　2017 年试卷要求 $O(n \log n)$，课件另有指定分治法的版本。两种写法都给出。

**题目解析（Step-by-step analysis）**　若最小值搭配当前最大值都偏小，它和其他任何剩余值也不会成功，可以移走左端。若和偏大，排除右端。每次至少缩短一个位置，直到两指针相遇。

目标 8 时，[4,4] 有两个合法位置，而 [4] 没有。若题目指定分治，还要单独找一个在左半、一个在右半的解。让每次递归返回有序数组，就能用相向扫描处理跨区间的部分。

**参考解答（Worked solution）**　真题可先升序排序，再令 $l=0$，$r=n−1$。只要 l<r，就比较两端之和与 x。相等返回真，偏小令 l 加一，偏大令 r 减一。相遇还没找到就返回假。

例如 [1,3,4,9] 找 7，1+9 太大排除 9，1+4 太小排除 1，最后 3+4 命中。保留原下标可输出位置。只有一个 3 时不能拿它和自己凑 6。

**课件要求分治时**　递归函数同时返回有序表与布尔答案。长度小于 2 返回原表与假。左右各递归一次，跨区间配对从左表最小、右表最大开始，和小推进左指针，和大后退右指针。将左右答案和跨区间答案取逻辑或，再线性归并返回。

**证明**　和偏小时，当前最小数与余下任何数相加都太小。和偏大时对最大数同理。分治三类位置关系穷尽所有配对。每层线性，时间 $O(n \log n)$，归并辅助空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　第一种适合只限时间的试卷版。第二种按课件分治，返回前把左右两半归并，避免反复排序。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

bool twoSum(vi a, ll target) {
    sort(a.begin(), a.end());
    int l = 0, r = int(a.size()) - 1;
    while (l < r) {
        ll s = ll(a[l]) + a[r];
        if (s == target) return true;
        if (s < target)
            l++;
        else
            r--;
    }
    return false;
}

bool divideTwoSum(vector<double> a, double target) {
    vector<double> temp(a.size());
    auto rec = [&](auto&& self, int l, int r) -> bool {
        if (r - l < 2) return false;
        int m = (l + r) / 2;
        if (self(self, l, m) || self(self, m, r)) return true;
        int i = l, j = r - 1;
        while (i < m && j >= m) {
            double x = a[i] + a[j];
            if (x == target) return true;
            if (x < target)
                i++;
            else
                j--;
        }
        merge(a.begin() + l, a.begin() + m, a.begin() + m, a.begin() + r,
              temp.begin() + l);
        copy(temp.begin() + l, temp.begin() + r, a.begin() + l);
        return false;
    };
    return rec(rec, 0, a.size());
}

int main() {
    cout << boolalpha << twoSum({4, 4}, 8) << endl
         << divideTwoSum({4, 2, 1, 7}, 9) << endl;
    return 0;
}
```

**运行结果**　第一行用整数双指针检查两个 4，第二行用分治检查 2 与 7。

```text
true
true
```

</details>

#### 02 统计和为正的数对

**题目**　给长为 N 的数组，按 i<j 计数，求满足 a[i]+a[j]>0 的对数。原例为 [3,−2,1]。

> **出处**　2024–2025-2 Q4 · 14 分　·　[回看讲解](#双指针如何一次排除一行候选)
>
> **原题要求**　统计严格大于 0 的下标对，分析时间。不同位置分别计数。

**题目解析（Step-by-step analysis）**　把数组升序排好，若两端和为正，右端与当前范围内其余每个数的和都为正，一次就能确定一批。若两端和不为正，左端找不到任何搭档，直接跳过。

[3,−2,1] 排成 [−2,1,3]。−2 加 3 已经大于零，故 3 同时贡献两对。移除 3 后只剩 −2 和 1，不能再加。若恰好等于零也必须排除。

**参考解答（Worked solution）**　升序排序。若 `a[l]+a[r]>0`，从 l 到 r−1 的每个下标都能与 r 配对，累加 r−l 并将 r 减一。否则连最大值都不能救 l，令 l 加一。循环到 $l≥r$。

原例排序为 [−2,1,3]，第一轮加 2，第二轮 −2+1≤0，答案 **2**。按被移除的端点分组，既不漏也不重。排序 $O(N \log N)$，扫描 $O(N)$，计数器需容纳 N(N−1)/2。相同数值在不同位置仍分开计数。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　排序后固定大端，若最小值也能与它配对就一次加入整段。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

ll positivePairs(vi a) {
    sort(a.begin(), a.end());
    ll count = 0;
    int l = 0, r = int(a.size()) - 1;
    while (l < r)
        if (ll(a[l]) + a[r] > 0) {
            count += r - l;
            --r;
        } else
            ++l;
    return count;
}

int main() {
    cout << positivePairs({3, -2, 1}) << endl;
    return 0;
}
```

**运行结果**　3 可以分别与 −2 和 1 组成正和。

```text
2
```

</details>

#### 03 两个数组各取一个数使差最小

**题目**　数组 A、B 长度分别为 n、m，未说明有序。各取一个数使绝对差最小，输出这对数并分析代价。

> **出处**　2020 南京 Q3 · 15 分　·　[回看讲解](#双指针如何一次排除一行候选)
>
> **原题要求**　找出两个实际元素，并分析时间代价。

**题目解析（Step-by-step analysis）**　同时查看两数组尚未处理的最小数 a、b。若 a<b，继续增大 b 只会让 a 离它更远。先记录当前差，再推进 a 所在数组。若两值相等，差已达到理论下界零。

把 [5,1] 和 [4,10] 分别排序。先比较 1、4，差为 3。保留 4 并把 1 换到 5，差降到 1。这时要一并记住两个实际数值，不能只保存最小差。

**参考解答（Worked solution）**　分别升序排序，i、j 从 0 开始，最优差初值为 +∞。每次先用 |A[i]−B[j]| 更新最优差和对应元素，再移动较小者的指针。相等立即返回。任一表耗尽就结束。

若 A[i]<B[j]，后面的 B 只会更大，与 A[i] 的差不会更小，因此可以安全丢弃 A[i]。另一边对称。例如 $A=[9,1,5]$、$B=[12,4]$，先比较 1 与 4，再比较 5 与 4，最优对为 **(5,4)**。

排序 $O(n \log n+m \log m)$，扫描 $O(n+m)$，扫描额外空间 $O(1)$。要返回原下标就连同下标排序。任一数组为空时无解。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回 A 和 B 各自选中的数。有一个数组为空则无解。

```cpp
#include <algorithm>
#include <cmath>
#include <cstddef>
#include <cstdlib>
#include <iostream>
#include <iterator>
#include <optional>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using pii = pair<int, int>;

optional<pii> nearestValues(vi a, vi b) {
    sort(a.begin(), a.end());
    sort(b.begin(), b.end());
    size_t i = 0, j = 0;
    ll best = INF;
    optional<pii> ans;
    while (i < a.size() && j < b.size()) {
        ll v = abs(ll(a[i]) - b[j]);
        if (v < best) {
            best = v;
            ans = pii{a[i], b[j]};
        }
        if (a[i] < b[j])
            ++i;
        else
            ++j;
    }
    return ans;
}

int main() {
    auto p = nearestValues({5, 1}, {4, 10});
    if (p) cout << p->first << " " << p->second << endl;
    return 0;
}
```

**运行结果**　在第一组取 5，第二组取 4，绝对差为 1。

```text
5 4
```

</details>

#### 04 一根绳子最多覆盖几个点

**题目**　从左至右给出 n 个不等距坐标 a[1..n]，绳长 $L≥0$，端点也算覆盖。给出 $O(n²)$ 和 $O(n)$ 两种方法。

> **出处**　2019 南京 Q6 · 15 分　·　[回看讲解](#从绳子覆盖学会滑动窗口)
>
> **原题要求**　分两问，先写 $O(n²)$ 算法，再说明 $O(n)$ 的可行性和要点。

**题目解析（Step-by-step analysis）**　固定最右一个被覆盖的点，把绳子右端贴到该点，左端就已尽量靠左。右端向右移动时，旧窗口左侧已经太远的点以后也不会重新进入窗口，左指针可以只增不减。

坐标 [1,3,4,7]、长度 3，右端在 4 时可以同时覆盖 1、3、4。移动到 7，原来的 1 和 3 都要移出，4 恰好在边界应留下。朴素法从头找左端，线性法接着上次的位置找。

**参考解答（Worked solution）**　朴素法枚举左端点 a[l]，逐个向右找最后一个满足 a[r]−$a[l]≤L$的点，取最大 r−l+1。绳子可平移到左端恰好压住第一个被覆盖的点，故枚举足够。

**线性法**　令 $l=1$，$best=0$。r 从 1 扫到 n，只要 a[r]−a[l]>L 就让 l 加一。退出内层循环后更新 $best=\max(best,r−l+1)$。先前被移走的起点，对更大的右端仍超长。

例如 [1,2,4,8,9]，$L=3$，窗口 [1,4] 正好含 **3** 点。左右指针各走至多 n 步，时间 $O(n)$，空间 $O(1)$。无序输入须先排序。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　坐标须已排序。slow 每次重新寻找左端，fast 保留上次的左端。

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

int slowRope(const vi& a, ll L) {
    int ans = 0;
    for (int r = 0; r < int(a.size()); r++) {
        int l = 0;
        while (ll(a[r]) - a[l] > L) ++l;
        ans = max(ans, r - l + 1);
    }
    return ans;
}

int fastRope(const vi& a, ll L) {
    int ans = 0, l = 0;
    for (int r = 0; r < int(a.size()); r++) {
        while (ll(a[r]) - a[l] > L) ++l;
        ans = max(ans, r - l + 1);
    }
    return ans;
}

int main() {
    vi a{1, 3, 4, 7};
    cout << slowRope(a, 3) << " " << fastRope(a, 3) << endl;
    return 0;
}
```

**运行结果**　两种方法都找到三个点，分别打印以便对照。

```text
3 3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 单次扫描与原位处理

#### 05 最大的逆序差

**题目**　在 A[0..n−1] 中取 i<j 且 $A[i]≥A[j]$，最大化 A[i]−A[j]。给出做法和时间。原卷修订公式有重叠，依文字条件理解。

> **出处**　2021 秋 Q1 · 14 分　·　[回看讲解](#单次扫描到底应该留下什么)
>
> **作答提示**　写出算法思路、过程和时间复杂度。按 i<j 且左端值不小于右端值解读。

**题目解析（Step-by-step analysis）**　从第二项开始扫描。先用此前最大值减当前值，差非负才是合法候选。比较完再允许当前值参与前缀最大值的更新。这一顺序保证不会用同一个位置减自己。

[5,8,2,7] 的 8 刚出现时不能和自己配对，但它会替代 5 成为后续左端候选。到 2 时得到差 6。还要区分严格递增数组没有合法对与相等元素能产生差 0 两种情况。

**参考解答（Worked solution）**　n<2 无合法对。以 A[0] 初始化前缀最大值 M 和位置。令答案初始为无解。对 $j=1$…n−1，若 $M≥A[j]$就用 M−A[j] 更新答案及下标。之后才把 A[j] 纳入前缀。

例如 [5,8,2,7] 扫到 2 时，前面最大为 8，差 **6**。每一轮固定 j，所有可用左端中 M 最优，因此遍历所有右端就得到全局最优。时间 $\Theta(n)$，空间 $O(1)$。

若严格递增没有合法对，应声明无解，若课程约定无逆序时返回 0 则采用该约定。[3,3] 在题设 ≥ 下有合法的零差。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回 (最大差,左下标,右下标)，无合法对返回 nullopt。

```cpp
#include <iostream>
#include <optional>
#include <tuple>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

optional<tuple<ll, int, int>> largestDrop(const vi& a) {
    int pos = 0;
    optional<tuple<ll, int, int>> ans;
    for (int j = 1; j < int(a.size()); j++) {
        ll drop = ll(a[pos]) - a[j];
        if (drop >= 0 && (!ans || drop > get<0>(*ans))) ans = make_tuple(drop, pos, j);
        if (a[j] > a[pos]) pos = j;
    }
    return ans;
}

int main() {
    auto ans = largestDrop({5, 8, 2, 7});
    if (ans) {
        auto [d, i, j] = *ans;
        cout << d << " " << i << " " << j << endl;
    } else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　最大差为 6，取下标 1 的 8 减去下标 2 的 2。

```text
6 1 2
```

</details>

#### 06 寻找出现次数过半的数

**题目**　若整数出现次数严格超过 n/2，称为多数元素。分别给出 $O(n \log n)$ 和 $O(n)$ 的方法，可能不存在。

> **出处**　2018 秋 Q8 · 10 分　·　[回看讲解](#单次扫描到底应该留下什么)
>
> **原题要求**　原卷可选答。$O(n \log n)$ 版 6 分，$O(n)$ 版 10 分。

**题目解析（Step-by-step analysis）**　把候选和票数想成还没配对消掉的一组相同数字。遇到相同数就增加，遇到不同数就抵消一张，票数归零时允许下一个数重新成为候选。扫描结束还需数一次真实频次。

[2,2,1] 抵消后只剩 2，再数确认出现两次。换成 [1,2,3] 也会留下候选 3，却只有一次，不能直接返回。排序法可用中间位置找候选，同样需核实次数。

**参考解答（Worked solution）**　排序后若有多数，它必占据中间位置。取中间值再统计，时间 $O(n \log n)$。

线性法令票数为 0。扫描 x，票数为 0 时把候选改成 x。随后若 x 等于候选则加 1，否则减 1。扫描结束再数候选出现次数，只有大于 n/2 才返回它。

例如 [2,1,2,3,2] 的票数为 1、0、1、0、1，复核 2 出现 3 次。每次抵消移走两个不同元素，真正多数最多损失一个，剩余中仍占严格多数。[1,2,3] 会留下候选 3 却无法通过复核。时间 $O(n)$，空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　先给排序版，再给线性投票版。两种都验证频率。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <optional>
#include <vector>

using namespace std;
using vi = vector<int>;

optional<int> majoritySorted(vi a) {
    if (a.empty()) return nullopt;
    sort(a.begin(), a.end());
    int x = a[a.size() / 2];
    if (count(a.begin(), a.end(), x) > int(a.size() / 2)) return x;
    return nullopt;
}

optional<int> majorityVote(const vi& a) {
    int x = 0, balance = 0;
    for (int v : a) {
        if (balance == 0) x = v;
        balance += v == x ? 1 : -1;
    }
    if (count(a.begin(), a.end(), x) > int(a.size() / 2)) return x;
    return nullopt;
}

int main() {
    vi a{2, 2, 1};
    for (auto x : {majoritySorted(a), majorityVote(a)}) {
        if (x)
            cout << *x << endl;
        else
            cout << "无多数元素" << endl;
    }
    return 0;
}
```

**运行结果**　排序和投票两种方法分别返回同一多数元素。

```text
2
2
```

</details>

#### 07 不在数组中的最小自然数

**题目**　长 n 数组存放互不相同的正整数。要求平均 $O(n)$ 时间找最小缺失自然数。

> **出处**　2022 人工智能应用 Q3 · 10 分　·　[回看讲解](#单次扫描到底应该留下什么)
>
> **原题要求**　题面要求平均 $O(n)$，下文给出最坏也为 $O(n)$ 的原位法。

**题目解析（Step-by-step analysis）**　把下标 i 当作数字 i+1 的固定位置。遇到范围内的 x 就把它送到 x−1，再检查被换回来的值，直到不能继续。交换前先看目标位是否已有相同的值，防止一直原地交换。

[3,4,1,8] 中 3 应在第三格，4 应在第四格。8 没有专属位置，暂时放在空出的格子即可。最后从头看哪里第一次不对应。若课程把 0 算入自然数，本题全为正数，答案直接是 0。

**参考解答（Worked solution）**　若自然数从 0 起，正整数数组必缺 **0**。以下按最小缺失正整数解。答案必在 1…n+1。把数 x 尽量放在下标 x−1 的位置。

```text
for i = 0 … n-1:
    while 1 ≤ A[i] ≤ n and A[A[i]-1] ≠ A[i]:
        j = A[i]-1
        swap(A[i],A[j])
for i = 0 … n-1:
    if A[i] ≠ i+1: return i+1
return n+1
```

例 [3,4,1,8] 归位为 [1,8,3,4]，首个空缺为 **2**。每次交换至少多一个元素永久归位，所以总交换次数不超过 n，最坏 $O(n)$，额外空间 $O(1)$。不能改原数组时用 $O(n)$ 布尔表。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入正整数。按最小缺失正整数求解，若课程把 0 也计入自然数，传入 true。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

int missing(vi& a, bool includeZero = false) {
    if (includeZero) return 0;
    int n = a.size();
    for (int i = 0; i < n; i++)
        while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i]) {
            int j = a[i] - 1;
            swap(a[i], a[j]);
        }
    for (int i = 0; i < n; i++)
        if (a[i] != i + 1) return i + 1;
    return n + 1;
}

int main() {
    vi a{3, 4, 1, 8};
    cout << missing(a) << endl;
    cout << missing(a, true) << endl;
    return 0;
}
```

**运行结果**　第一行按正整数起算，第二行把 0 也计入自然数。

```text
2
0
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 单调队列与堆

#### 08 滑动窗口的最小值和最大值

**题目**　给数组和窗口长度 k，输出每个完整窗口中的最大、最小元素。扫描模板只给操作，这里用 [1,3,−1,−3,5]、$k=3$演示。

> **练习来源**　扫描资料第 2 页　·　[回看讲解](#单调队列为什么能扔掉还没过期的数)

**题目解析（Step-by-step analysis）**　求最小时，后来且更小的值既更优又更晚失效，旧的大值可从队尾移除。队首若已越过窗口左边界就删除。求最大值时把大小关系反过来。保存下标可以区分相同值的不同到期时刻。

窗口 [1,3,−1] 的最小值为 −1。读入 −3 时，−1 今后不可能再压过 −3，最小队列可以弹掉它。最大队列中的 3 却还没过期，第二个窗口的极值应为 −3 与 3。

**参考解答（Worked solution）**　求最大值时用双端队列存下标。处理 i 时从队首移除 ≤i−k 的过期下标。从队尾删除值 ≤A[i] 的下标，再追加 i。窗口满时队首给最大值。求最小值把队尾判断改成 ≥。

被删除的尾元素不优于新元素，还会更早过期，故无法再影响答案。最大值序列 **[3,3,5]**，最小值序列 **[−1,−3,−3]**。每个下标最多进出各一次，时间 $O(n)$，空间 $O(k)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每个窗口返回 (最小值,最大值)，队列中存原下标。

```cpp
#include <deque>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;
using pii = pair<int, int>;

vector<pii> windowEnds(const vi& a, int k) {
    vector<pii> ans;
    if (k <= 0) return ans;
    deque<int> lo, hi;
    for (int i = 0; i < int(a.size()); i++) {
        while (!lo.empty() && lo.front() <= i - k) lo.pop_front();
        while (!hi.empty() && hi.front() <= i - k) hi.pop_front();
        while (!lo.empty() && a[lo.back()] >= a[i]) lo.pop_back();
        while (!hi.empty() && a[hi.back()] <= a[i]) hi.pop_back();
        lo.push_back(i);
        hi.push_back(i);
        if (i >= k - 1) ans.emplace_back(a[lo.front()], a[hi.front()]);
    }
    return ans;
}

int main() {
    for (auto [low, high] : windowEnds({1, 3, -1, -3, 5}, 3))
        cout << low << " " << high << endl;
    return 0;
}
```

**运行结果**　每行对应一个窗口，先给最小值，再给最大值。

```text
-1 3
-3 3
-3 5
```

</details>

#### 09 用索引堆按插入编号删除或修改

**题目**　维护最小堆，支持插入、查询最小值、删除最小值、删除第 k 个插入的数、修改第 k 个插入的数。k 是历史编号。

> **练习来源**　扫描资料第 4 页　·　[回看讲解](#按编号改堆和按键查树)

**题目解析（Step-by-step analysis）**　维护两张互逆的表，一张从堆位置找编号，另一张从编号找当前位置。交换两项后两个方向都要改。删除时先用末项填补空位，只需沿父链或孩子链修复局部堆序。

依次插入 8、3、6 后，最小的 3 在堆顶，它的插入编号却是 2。修改编号 1 时应先找到值 8 所在的位置。将它改为 1 后它会上浮，再删除编号 1 应恢复原来的最小值 3。

**参考解答（Worked solution）**　设 val[i] 为堆位置 i 的值，id[i] 为该位置的历史编号，pos[k] 为编号 k 在堆中的位置。每次交换两个位置必须同时交换值、编号，并更新两条反向映射，始终满足 pos[id[i]]=i。

新数放末尾并上浮。删除 k 时用 pos[k] 找到它，与末尾交换、缩堆并将 pos[k] 置为无效。若换来的元素比父亲小就上浮，否则下沉。修改 k 后同理。删除最小值即删除根的编号。

例按顺序插入 8、3、6，根为编号 2。把编号 1 改成 1 后它上浮成根，删除编号 1 后根恢复为 3。查询最小值 $O(1)$，增删改 $O(\log n)$，两个方向的映射占 $O(历史插入数)$ 空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　插入编号从 1 开始。只操作尚未删除的编号，查询和弹出时堆非空。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

struct IndexedHeap {
    vi heap{0}, where{0}, value{0};

    void exchange(int i, int j) {
        swap(heap[i], heap[j]);
        where[heap[i]] = i;
        where[heap[j]] = j;
    }

    int key(int i) const { return value[heap[i]]; }

    void fix(int i) {
        while (i > 1 && key(i) < key(i / 2)) {
            exchange(i, i / 2);
            i /= 2;
        }
        while (2 * i < int(heap.size())) {
            int j = 2 * i;
            if (j + 1 < int(heap.size()) && key(j + 1) < key(j)) j++;
            if (key(i) <= key(j)) break;
            exchange(i, j);
            i = j;
        }
    }

    int insert(int x) {
        int k = value.size();
        value.push_back(x);
        where.push_back(heap.size());
        heap.push_back(k);
        fix(where[k]);
        return k;
    }

    int minimum() const { return key(1); }

    void change(int k, int x) {
        value[k] = x;
        fix(where[k]);
    }

    void erase(int k) {
        int i = where[k];
        exchange(i, heap.size() - 1);
        heap.pop_back();
        where[k] = 0;
        if (i < int(heap.size())) fix(i);
    }

    void pop() { erase(heap[1]); }
};

int main() {
    IndexedHeap h;
    int k = h.insert(8);
    h.insert(3);
    h.insert(6);
    cout << h.minimum() << endl;
    h.change(k, 1);
    cout << h.minimum() << endl;
    h.erase(k);
    cout << h.minimum() << endl;
    return 0;
}
```

**运行结果**　三行依次为初始插入后、修改后、删除后的最小值。

```text
3
1
3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 查找与集合维护

#### 10 二叉搜索树中最接近给定值的节点

**题目**　给二叉搜索树和 x，求使 |key−x| 最小的节点，分析时间。

> **出处**　2021 秋 Q3 · 15 分　·　[回看讲解](#按编号改堆和按键查树)
>
> **原题要求**　找到具体节点，写出过程并分析时间。

**题目解析（Step-by-step analysis）**　每经过一个节点就算它与目标的绝对差，并更新最近候选。若目标小于当前键，右子树的所有键只会更远或相等，因此只往左走。命中相同值时差为零，可立刻停止。

目标 10，根为 8，先把 8 记作候选。向右见到 14，虽然距离更大，它的左子树还可能更好。继续走到 11 后差减至 1，说明不能在第一次距离变大时停止。

**参考解答（Worked solution）**　从根出发，每次先与历史最优比较，等距可约定选较小键。若 x 等于当前键立即返回。若 x 更小，所有右子树键都更大，绝不会比当前节点更近，只往左走。若 x 更大则往右走。走到空指针返回历史最优，空树无解。

例如根 8，右孩子 14，14 的左孩子 11。查 10，候选距离依次为 2、4、1，返回 **11**。剪去的子树都无法改善答案。迭代时间 $O(h)$，平衡时 $O(\log n)$，退化时 $O(n)$，额外空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回最近节点指针，等距优先较小键，空树返回空指针。

```cpp
#include <cmath>
#include <cstdlib>
#include <iostream>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
};

Node* closestKey(Node* root, int x) {
    Node* best = nullptr;
    ll dist = INF;
    while (root) {
        ll d = abs(ll(root->key) - x);
        if (d < dist || (d == dist && root->key < best->key)) {
            best = root;
            dist = d;
        }
        if (!d) break;
        root = x < root->key ? root->left : root->right;
    }
    return best;
}

int main() {
    Node a{11}, b{14, &a}, c{8, nullptr, &b};
    auto p = closestKey(&c, 10);
    if (p) cout << p->key << endl;
    return 0;
}
```

**运行结果**　与 10 最接近的节点键值为 11。

```text
11
```

</details>

#### 11 用字典树查询字符串出现次数

**题目**　维护只含小写英文字母的词表，支持反复插入与精确查询。若先插入 ab、abc、ab，查询 a、ab、abc 各得多少？

> **练习来源**　扫描资料第 3 页　·　[回看讲解](#字典树和哈希表分别如何查找)

**题目解析（Step-by-step analysis）**　从根开始依次跟随字母对应的边。插入时缺边就建新节点，只有读到词尾才增加结束次数。查询时遇到缺边立即返回 0，走完整个词就读最后一个节点的结束次数。

插入 ab 和 abc 后，两者共用 a、b 两条边。再插入 ab 只会增加 b 节点的结束计数，不会增加 a 或 c。分别查询 a、ab、abc 就能检验程序是否区分前缀和完整词。

**参考解答（Worked solution）**　根代表空前缀。依字符找子节点，不存在就新建。插完只给最后节点的 end 加一。查询沿相同路线，缺边返回 0，走完返回 end。答案依次为 **0、2、1**。每条根路径对应唯一前缀，只有明确在这里结束的插入才计数。固定字母表下单次时间 $O(串长)$，空间与不同前缀总数同阶。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每个节点开 26 条可能的边，编号 0 同时用作根和空指针标记。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

using namespace std;

struct Trie {
    struct Vertex {
        int next[26]{};
        int count = 0;
    };

    vector<Vertex> tree{Vertex{}};

    void insert(const string& s) {
        int u = 0;
        for (char ch : s) {
            int c = ch - 'a';
            if (!tree[u].next[c]) {
                tree[u].next[c] = tree.size();
                tree.emplace_back();
            }
            u = tree[u].next[c];
        }
        tree[u].count++;
    }

    int query(const string& s) const {
        int u = 0;
        for (char ch : s) {
            u = tree[u].next[ch - 'a'];
            if (!u) return 0;
        }
        return tree[u].count;
    }
};

int main() {
    Trie t;
    t.insert("ab");
    t.insert("abc");
    t.insert("ab");
    cout << t.query("a") << " " << t.query("ab") << " " << t.query("abc") << endl;
    return 0;
}
```

**运行结果**　依次输出 a、ab、abc 三个完整单词的出现次数。

```text
0 2 1
```

</details>

#### 12 用拉链法维护整数集合

**题目**　支持插入整数和查询整数是否出现。如何处理同余冲突与负数？若桶数是 5，插入 −1、4 后查询 9 应答什么？

> **练习来源**　扫描资料第 4 页　·　[回看讲解](#字典树和哈希表分别如何查找)

**题目解析（Step-by-step analysis）**　对正桶数 m，先计算余数，如果为负就加 m，让下标落在 0 至 m−1。插入前扫描该桶避免重复。若所有键碰巧落在一个桶，查询会退化成在整条链上查找。

$m=5$时，−1 的余数调整后是 4，键 4 和 9 也在桶 4。查询 9 时虽然桶非空，逐项比较却只有 −1 和 4，必须返回未出现。

**参考解答（Worked solution）**　对任意 x 用 `((x mod M)+M) mod M` 得到 0…M−1 的桶号。每个桶维护一条存放实际键值的链。插入时可先检查重复，查询时仅遍历该桶并逐个比较原值。

−1、4、9 都落入 4 号桶，但链内只有 −1 和 4，所以查 9 应返回 **不存在**。相同键总落在同桶，检索完整链即可。哈希分布均匀且负载率有界时每次期望 $O(1)$，冲突集中时最坏 $O(n)$，总空间 $O(M+n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　m 为正桶数。桶中保留原值，重复插入不增加新元素。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using vi = vector<int>;

struct ChainSet {
    vector<vi> bucket;

    explicit ChainSet(int m) : bucket(m) {}

    int index(int x) const {
        int m = bucket.size(), r = x % m;
        return r < 0 ? r + m : r;
    }

    bool contains(int x) const {
        const auto& b = bucket[index(x)];
        return find(b.begin(), b.end(), x) != b.end();
    }

    void insert(int x) {
        if (!contains(x)) bucket[index(x)].push_back(x);
    }
};

int main() {
    ChainSet s(5);
    s.insert(-1);
    s.insert(4);
    cout << boolalpha << s.contains(-1) << " " << s.contains(9) << endl;
    return 0;
}
```

**运行结果**　−1 已插入，9 虽与它同桶却没有插入。

```text
true false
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

[上一章 · 搜索与分支限界](./chapter-search-and-branch-and-bound.md)　·　[返回总目录](./README.md)　·　[下一章 · 复杂度与摊还分析](./chapter-complexity-and-amortized-analysis.md)
