# Chapter 01 — Divide-and-Conquer and Sorting

> 中文章节：分治与排序

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-01-divide-and-conquer-and-sorting.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


一叠试卷分给两个人，各自找出自己那一半的最高分。收回的两个数再比一次，就能知道全班最高分。如果改成求全班的分数排名，每人只交一个最高分就远远不够。两个人各交一张排好序的名单，才能从头到尾把名单合成一张。

这就是分治设计的核心。**先想清楚父问题需要什么信息，再决定子问题返回什么。** 分治法把问题分成规模更小的同类问题，递归求解，最后由各部分的结果恢复原问题的解。课件把这三步称为划分、求解、合并。还要为递归写明停止条件，例如一个数已经有序，空区间没有逆序对。

| 要求 | 一半算完后交回什么 | 合起来还缺什么 |
|---|---|---|
| 找最大值 | 一个局部最大值 | 两个结果做一次比较 |
| 归并排序 | 一段有序序列 | 两段有序序列的归并 |
| 统计逆序对 | 有序序列和内部逆序数 | 左右各取一个形成的跨段逆序数 |
| 画天际线 | 按横坐标递增的高度变化点 | 两条轮廓同时存在时的可见高度 |

判断分治是否正确，可以暂时假定左右子问题的答案都正确，然后追问“原问题中的每个候选，是否一定会在某一步被检查到”。例如数对只有左左、右右、左右三种位置关系。前两类交给递归，第三类是合并阶段的责任。若题目还要求计数，就要说明三类互不重叠。

> **本章材料**　课件 03 第 3–67 页，MSC 第 3 段的中位数、建筑轮廓线与跨区间配对，期末考试分析第 5.1 节。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[先跟完一次归并，再把它改成计数](#先跟完一次归并再把它改成计数)　·　[用递归树看出成本花在哪里](#用递归树看出成本花在哪里)　·　[二分时到底在找哪个位置](#二分时到底在找哪个位置)　·　[比较快排、选择与堆排序](#比较快排选择与堆排序)　·　[几何题怎样处理分界线](#几何题怎样处理分界线)　·　[数值分治怎样少做一次乘法](#数值分治怎样少做一次乘法)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 在有序表中二分查找](#01-在有序表中二分查找) · [06 归并排序手算](#06-归并排序手算) |
| **Core practice / 核心** | [03 两个等长有序数组的中位数](#03-两个等长有序数组的中位数) · [07 实数序列的逆序对](#07-实数序列的逆序对) · [09 用最小堆归并多个有序数组](#09-用最小堆归并多个有序数组) |
| **Advanced / 提高** | [14 天际线的关键点](#14-天际线的关键点) · [18 平面中最近的两个点](#18-平面中最近的两个点) |
| **Extension / 拓展** | [19 用 Karatsuba 算法乘大整数](#19-用-karatsuba-算法乘大整数) · [20 用 Strassen 算法减少矩阵乘法次数](#20-用-strassen-算法减少矩阵乘法次数) · [21 快速傅里叶变换](#21-快速傅里叶变换) |

### 先跟完一次归并，再把它改成计数

把 [4,1,3,2] 从中间切开。左边递归得到 [1,4]，内部有一对 (4,1)。右边递归得到 [2,3]，内部有一对 (3,2)。现在左右段都已排好，但要记住左段的每个元素在原数组中都比右段的元素先出现。

| 左边未取 | 右边未取 | 取谁 | 新增的跨段逆序 |
|---|---|---|---|
| 1,4 | 2,3 | 取左边的 1 | 0，右边没有比 1 更小的数 |
| 4 | 2,3 | 取右边的 2 | 1，即 (4,2) |
| 4 | 3 | 取右边的 3 | 1，即 (4,3) |
| 4 | 空 | 复制剩余的 4 | 0 |

结果为 [1,2,3,4]，逆序数为 1+1+2=4。这里用到了有序性。若当前右值比左首值小，它也比左边还没取完的每个数都小，直接加上左边剩余的长度即可。相等时优先取左值，既保住了稳定性，也不会把相等值算成逆序。

从两路推广到多路时，每一条有序输入只需派出一个候选。用最小堆管理各路当前的首项，输出谁就从谁的输入中补一个。共 N 个数、k 路输入，读取各路并建堆后，处理一个数花 $O(\log(k+1))$。

### 用递归树看出成本花在哪里

在同一棵平分树上，找最大值的每个内部节点只比一次。8 个元素先比 4 次，再比 2 次，最后比 1 次，总共 7 次。归并排序则在每层都要读完全部 8 个元素，共处理 3 层。划分方式相同，合并工作不同，时间就不同。

写成递推式，若每个问题产生 a 个规模为 n/b 的子问题，拆分与合并共花 f(n)，则 $T(n)=aT(n/b)+f(n)$。归并排序的 $a=2$、$b=2$、$f(n)=\Theta(n)$，总时间 $\Theta(n \log n)$。二分查找每次只继续一侧，$a=1$，额外只做常数次比较，得到 $\Theta(\log n)$ 的最坏时间。规模不均时应先写实际左右长度，不能默认它们都是 n/2。

### 二分时到底在找哪个位置

普通查找保留的是“还可能包含目标的下标区间”。循环移位后要找的是升序被截断的地方。比较中点和右端值时，若中点更小，它自己可能恰好是最小值，要保留它。若元素能重复，相等的一次比较可能没有提供方向，最坏就无法保证每次减半。

MSC 中的两个数组中位数问题还可以把二分对象换成**从第一行拿走多少个数**。设两行长度分别为 m、n，左边合计需要 H=⌊(m+n+1)/2⌋ 个。第一行拿 i 个后第二行就拿 H−i 个。沿切口想象下表。

| 行 | 切口左边 | 切口右边 |
|---|---|---|
| 第一行 | 1,4 | 8 |
| 第二行 | 2 | 6,7 |

两行各自有序，只需交叉检查 4≤6、2≤8。若第一行左末值过大，就少拿第一行。若第二行左末值过大，就多拿第一行。上表左侧恰有三个数，且都不大于右侧。总长为偶数，取左侧最大值 4 和右侧最小值 6 的平均值 5。总长为奇数只取左侧最大值。空的左半用负无穷参加比较，空的右半用正无穷，避免越界。

### 比较快排、选择与堆排序

把 [4,1,5,2,3] 按主元 3 分成小于、等于、大于三段。即使左段 [1,2] 或右段 [4,5] 内部还没有排好，也已经知道 3 排在第 3 位。这一步提供的是排名信息。

- **快速排序**继续排左右两段。若连续选到最小值，一边总为空，扫描长度从 n−1 降到 1，总和为 $\Theta(n²)$。随机洗牌使互异键的期望时间达到 $\Theta(n \log n)$。
- **求第 k 小**只走含目标排名的一边。若小于段有 a 个、等于段有 b 个，转入右段后要找第 k−a−b 小。五元组法再用组中位数的中位数作主元。至少约一半的组各能提供三个不大于主元的元素，另一侧对称，因此最坏也能排除约三成，连同选主元的代价仍是线性。
- **堆排序**利用父节点不小于孩子的次序。先从最后一个非叶节点向前下沉建最大堆，随后反复把根换到未排序区末尾、缩小堆并修复根。底层节点多却几乎不用下沉，建堆只花 $\Theta(n)$，逐次取顶合计 $O(n \log n)$。

### 几何题怎样处理分界线

**建筑轮廓。** 两边分别输出一串高度变化点。扫描到某个横坐标时，把该位置的所有起落一次读完，再比较左右当前高度。若左楼从 9 降到 0，右楼仍高 6，真正的新高度是 6。若两栋楼在同一点交接且等高，这个位置根本不用输出。

**最近点对。** 左右分别找到最短距离，取较小者 d。跨线距离若小于 d，两点必都在中线左右各 d 的窄带里，纵坐标差也小于 d。把宽 2d、高 d 的区域按中线左右各切成四个边长 d/2 的小格。每个小格中同侧至多一个点，否则该侧早有距离小于 d 的一对。按纵坐标扫描时只需看常数个后继。递归要保留纵向次序，避免每层重新排序。

**凸包。** 对点 a、b、c，用叉积 (bₓ−aₓ)(cᵧ−aᵧ)−(bᵧ−aᵧ)(cₓ−aₓ) 判断转向。正值为左转，负值为右转，零表示共线。沿下边界从左向右扫，若新点让边界右转，就弹掉中间点再检查。Graham 扫描先按极角排序，平分合并法按点数切开后合并凸链。选离基线最远的点也能找到边界，但不能保证余下点均分。

### 数值分治怎样少做一次乘法

按位长拆成 $X=aB+b$、$Y=cB+d$，普通展开要计算 ac、ad、bc、bd。最终只需要 ad+bc 的和，因此可用 (a+b)(c+d)−ac−bd 恢复它。以 23×14 为例，$ac=2$、$bd=12$、两和相乘得 25，中间项为 11，合并得到 200+110+12=322。Karatsuba 由此把四次半长乘法降为三次。

Strassen 把同样的想法用在矩阵块上。普通分块要做八次半阶矩阵乘法，改用七个组合乘积，额外加减花 $\Theta(n²)$，所以递推为 7T(n/2)+$\Theta(n²)$。展开核算时保持矩阵的左右顺序。

FFT 利用另一种复用。把多项式按系数下标奇偶分成 $A(x)=E(x$²)+xO(x²)。x 与 −x 的平方相同，算一次 E、O 就能用一次加法和一次减法同时得到两个值。做线性卷积时先补零到至少 m+n−1 的二次幂长度，变换后逐点相乘，再逆变换并归一化。否则高次项会绕回低次项。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–05 二分查找与中位数](#二分查找与中位数) | 一次比较能排除哪些候选位置？ | [两个等长有序数组的中位数](#03-两个等长有序数组的中位数) |
| [06–09 归并与逆序对](#归并与逆序对) | 右边先取出一个数，左边还有几个数没有取出？ | [电路板导线交叉](#08-电路板导线交叉) |
| [10–12 快速排序与选择](#快速排序与选择) | 划分后要处理两边，还是只处理含第 k 小元素的一边？ | [最右主元与逆序数组](#10-最右主元与逆序数组) |
| [13 堆排序](#堆排序) | 每次移出堆顶后，哪些位置还属于堆？ | [堆排序的建堆与出堆](#13-堆排序的建堆与出堆) |
| [14–18 平面几何](#平面几何) | 左右两边各自算好以后，边界上还有什么要比较？ | [天际线的关键点](#14-天际线的关键点) |
| [19–21 数值分治](#数值分治) | 能否复用中间结果，减少规模减半后的递归次数？ | [用 Strassen 算法减少矩阵乘法次数](#20-用-strassen-算法减少矩阵乘法次数) |

### 二分查找与中位数

#### 01 在有序表中二分查找

**题目**　在 [10,20,30,40,50,60] 中查找 40，给出比较过程与最坏时间。

> **练习来源**　课件 03 第 7–9 页 · 扫描资料第 1 页　·　[回看讲解](#二分时到底在找哪个位置)

> **先想一步 / Try first:** 写出第一次比较后剩余的下标范围。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 有序表把“比较大小”变成了“排除一整段”。二分查找的候选区间始终包含所有还可能命中的位置。

1. 每次比较都必须排除一段不可能含答案的区间。

**计算、证明与边界核对**

1. 中点已经比较过，下一轮不能再包含它。只剩一格仍要查，三次依次读到 30、50、40。

**题目解析（Step-by-step analysis）**　先约定两端是否可取。闭区间 [l,r] 长度是 r−l+1，$l=r$时还剩一次比较。若中点值偏小，它左边只会更小，下一轮从 m+1 开始。偏大时同理，右端改成 m−1。

先在数组下方写出 0 至 5 的下标。偶数个位置有两个中点，为使比较过程唯一，这里始终向下取整。目标 40 比第一次读出的 30 大，前三个数一次全部排除。接下来要在剩余区间重新取中点。

**参考解答（Worked solution）**　闭区间 [0,5] 取下中点 2，30 太小，转到 [3,5]。中点 4 对应 50 太大，转到 [3,3]，命中下标 **3**。若左界超过右界就报告缺失。每次剩余长度至多减半，时间 $O(\log n)$，迭代空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回从 0 开始的下标，找不到返回 −1。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using vi = vector<int>;

int binaryFind(const vi& a, int x) {
    int l = 0, r = int(a.size()) - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] == x) return m;
        if (a[m] < x)
            l = m + 1;
        else
            r = m - 1;
    }
    return -1;
}

int main() {
    vi a{10, 20, 30, 40, 50, 60};
    cout << binaryFind(a, 40) << endl;
    return 0;
}
```

**运行结果**　下标从 0 起算，结果 3 对应表中第 4 个数。

```text
3
```

</details>

#### 02 循环右移了多少位

**题目**　升序数组向右循环移动若干位。只给移动后数组，求移动量。

> **练习来源**　课件 03 第 66 页 · 课件 03e 第 65 页　·　[回看讲解](#二分时到底在找哪个位置)

> **先想一步 / Try first:** 试把 $[4,5,1,2,3]$ 在下降处切开。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 循环右移会把原数组切成两段，各段内部仍然有序。移位量按数组长度取余，正好等于原来第一个元素的新位置。

**计算、证明与边界核对**

1. 最小值的位置给出右移量。若有重复，首尾可能同为最小值，要找真正下降的位置；全相等时移动量并不唯一。

**题目解析（Step-by-step analysis）**　把右端元素看作参照。中点值比它大，说明从中点走向右端必有一次下降。中点值更小时，最小值还可能在中点本身。遇到相等时，单次比较就未必能判断断点的方向。

对 [4,5,1,2,3]，中点 1 已经落在较小的一段。若像普通查找那样直接丢掉中点，恰好会漏掉答案。再试 [1,1,1,2,1]，只找第一个最小值会误报 0。

**参考解答（Worked solution）**　互异时，最小值原在下标 0。令 $l=0$，$r=n−1$。只要 l<r，取下中点 m。若 A[m]>A[r]，断点必在 m 之后，置 $l=m+1$。否则右半有序，最小值可能正是 m，置 $r=m$。返回 l，即移位数模 n。

[4,5,1,2,3] 的区间从 [0,4] 变 [0,2] 再到 [2,2]，右移 **2** 位。时间 $O(\log n)$，空间 $O(1)$。允许重复时可线性找第一个严格下降处，若全相等则无法唯一确定移位量。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　互异时返回最小值下标。允许重复时返回一个能还原有序序列的切口。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using vi = vector<int>;

int rightShift(const vi& a) {
    int l = 0, r = int(a.size()) - 1;
    while (l < r) {
        int m = (l + r) / 2;
        if (a[m] > a[r])
            l = m + 1;
        else if (a[m] < a[r])
            r = m;
        else {
            if (a[r - 1] > a[r]) return r;
            --r;
        }
    }
    return l;
}

int main() {
    cout << rightShift({4, 5, 1, 2, 3}) << endl;
    cout << rightShift({1, 1, 1, 2, 1}) << endl;
    return 0;
}
```

**运行结果**　第一行是互异数组的右移量，第二行是含重复元素时找到的有效切口。

```text
2
4
```

</details>

#### 03 两个等长有序数组的中位数

**题目**　两个非递减数组 X、Y 各有 n 个数，要求用 $O(\log n)$ 的分治算法求合并后的中位数，并证明时间界。偶数个数取中间两数的均值。

> **出处**　2015 春 Q4 · 15 分 · 课件 03 第 64 页 · MSC 第 3 段 00:00–13:00　·　[回看讲解](#二分时到底在找哪个位置)
>
> **作答提示**　用分治求中位数，并证明运行时间为 $O(\log n)$。二分切口是满足这两个条件的一种做法。

> **先想一步 / Try first:** 两边各有 4 项，左半合计为何只能取 4 项？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 中位数由排名决定。合并后有 $2n$ 个数，只要知道第 $n$ 小与第 $n+1$ 小，就能得到答案。

1. 先数左边应有几个数，再检查两条交叉不等式。

**计算、证明与边界核对**

1. 若 $X$ 少拿一项，$Y$ 必须多拿一项。只比较各自中位数而不守住左半人数，会读错合并后的排名。

**题目解析（Step-by-step analysis）**　在两行有序数上各画一条竖线。线左边总共放 n 个，右边也有 n 个。每行内部已满足左小右大，所以只剩两项交叉比较。通过后，左侧两行末尾的较大值和右侧两行开头的较小值恰好夹住中线。

直接归并一半仍需线性时间。改为猜 X 在左侧放几个数，Y 的数量随之确定。若 X 放得太少，Y 左端部分的最大数会超过 X 右侧最小数。此时应把一个或更多名额从 Y 让给 X，另一种越界则反向调整。

**参考解答（Worked solution）**　把一条切线想成两个切口。左半必须有 n 个数。若 X 贡献 i 个，Y 就贡献 $j=n−i$个。只要左半所有数的最大值不大于右半所有数的最小值，切口就找对了。

```text
lo = 0, hi = n                      # 数组下标从 0 开始
while lo ≤ hi:
    i = floor((lo+hi)/2), j = n-i
    a,b = X[i-1],X[i]               # 左空用 −∞，右空用 +∞
    c,d = Y[j-1],Y[j]               # 先判边界，再读数组
    if a > d: hi = i-1
    else if c > b: lo = i+1
    else: return (max(a,c)+min(b,d))/2
```

**为什么能删一半**　若 a>d，再多拿 X 只会使 a 更大或不变、d 更小或不变，所有更大的 i 都无效。另一方向对称。合法时左侧恰为最小的 n 个，边界两数就是第 n 与第 n+1 小。每轮最多只读四个数，时间 $O(\log(n+1))$，额外空间 $O(1)$。

**手算**　$X=[1,3,8]$，$Y=[2,7,9]$。试 $i=1$时 7>3，右移到 $i=2$，左侧最大 3，右侧最小 7，答案 **5**。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　传入两个非空等长数组。每轮只比较切口旁的四个值。

```cpp
#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;

double equalMedian(const vi& x, const vi& y) {
    int n = x.size(), l = 0, r = n;
    while (l <= r) {
        int i = (l + r) / 2, j = n - i;
        ll a = i ? x[i - 1] : -INF, b = i < n ? x[i] : INF, c = j ? y[j - 1] : -INF,
           d = j < n ? y[j] : INF;
        if (a > d)
            r = i - 1;
        else if (c > b)
            l = i + 1;
        else
            return (max(a, c) + min(b, d)) / 2.0;
    }
    throw invalid_argument("unsorted");
}

int main() {
    cout << equalMedian({1, 3, 8}, {2, 7, 9}) << endl;
    return 0;
}
```

**运行结果**　中间两数是 3、7，取平均值。

```text
5
```

</details>

#### 04 两个不等长有序数组的中位数

**题目**　两个非递减数组 X、Y 的长度分别为 m、n，且总长非零。如何在 $O(\log(m+n))$ 时间内求中位数？

> **练习来源**　课件 03 第 64 页　·　[回看讲解](#二分时到底在找哪个位置)

> **先想一步 / Try first:** 短表为空时，两条切线各放在哪里？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 两个数组长短不同时，分割仍按合并后的排名进行。总长为奇数时，约定让左半多拿一个元素。

**计算、证明与边界核对**

1. 短表在 0 处切，另一表单独承担左半人数。若总长也为零，要另报无中位数，不能把无穷哨兵拿来求平均。

**题目解析（Step-by-step analysis）**　先算左边需要的总数 H，再决定两边各拿多少。若短数组一个都不拿，其左边没有最大值，用负无穷代替。若全拿完，右边没有最小值，用正无穷代替。这两个哨兵只参与比较。

用 [1] 和 [2,3] 试算，$H=2$。短数组不拿会把 2、3 放在左侧而把 1 留在右侧，顺序显然不对。改为各拿一个，左侧最大数 2 就是中位数。切口还要满足长数组能提供足够的数。

**参考解答（Worked solution）**　令 H=⌊(m+n+1)/2⌋，取 $j=H−i$。由 0≤$j≤n$，二分范围改成 `[max(0,H−n), min(m,H)]`。令 a、b 分别为 X 切口左、右紧邻的数，c、d 为 Y 切口左、右紧邻的数。左边空记作 −∞，右边空记作 +∞。若 a>d，就减小 i。若 c>b，就增大 i。否则左侧的 H 个数就是最小的 H 个数。总长奇数时返回 max(a,c)，偶数时返回 (max(a,c)+min(b,d))/2。

在较短的数组上二分，时间 $O(\log(\min(m,n)+2))$，空间 $O(1)$。其中一数组为空时直接读另一数组中央即可。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　两个数组至少有一个非空。

```cpp
#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;

double medianSorted(const vi& x, const vi& y) {
    if (x.size() > y.size()) return medianSorted(y, x);
    int m = x.size(), n = y.size(), l = 0, r = m;
    if (!n) throw invalid_argument("empty");
    while (l <= r) {
        int i = (l + r) / 2, j = (m + n + 1) / 2 - i;
        ll a = i ? x[i - 1] : -INF, b = i < m ? x[i] : INF, c = j ? y[j - 1] : -INF,
           d = j < n ? y[j] : INF;
        if (a > d)
            r = i - 1;
        else if (c > b)
            l = i + 1;
        else if ((m + n) % 2)
            return max(a, c);
        else
            return (max(a, c) + min(b, d)) / 2.0;
    }
    throw invalid_argument("unsorted");
}

int main() {
    cout << medianSorted({1}, {2, 3}) << endl;
    return 0;
}
```

**运行结果**　合并后总长度为奇数，取第 2 小的 2。

```text
2
```

</details>

#### 05 有序数组加入两个数后的中位数

**题目**　非递减正整数数组 A 长 n，另给 x、y。求这 n+2 个数的中位数，区分奇偶并分析时间。

> **出处**　2020 南京 Q2 · 15 分　·　[回看讲解](#二分时到底在找哪个位置)
>
> **作答提示**　分奇偶求中位数并分析时间。未限定必须二分，利用只有两个新数可做到常数时间。

> **先想一步 / Try first:** 在纸上列出左半包含新数的所有可能数量。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 向有序数组加入常数个新数后求中位数，本质是从两个有序序列中选指定排名。

**计算、证明与边界核对**

1. 新数较大者若进入左边，较小者也必须进入。三种取法逐一检查两侧边界，只需常数次比较。

**题目解析（Step-by-step analysis）**　插入一个元素只会把原元素的排名向后推至多一位。加入两个元素，中央排名在原数组中最多偏两位。把新增元素先排序，左半若拿一个，就一定拿两者中较小的那个。

把三种可能按新数进入左半的个数列出。每种情况下只读长数组切口旁至多两个数，检查两侧大小关系即可。题目只要中位数，若把新数真正插入连续存储的数组，移动元素会平白引入线性开销。

**参考解答（Worked solution）**　先把 x、y 排成长度为 2 的短数组。令 H=⌊(n+3)/2⌋。在短数组上试 $i=0$、1、2 三种切法，长数组取前 H−i 个，越界跳过。把取出的数看成左半边，剩余的看成右半边。只需比较切口旁的数。当左边最大值 L 不超过右边最小值 R 时，切法合法。空的一侧用对应的无穷边界。总长为奇数返回 L，偶数返回 (L+R)/2。随机访问数组只需 **$O(1)$ 时间和空间**，无需真的插入。

例如 $A=[1,3,7,9]$，新数 2、8。短数组取 1 个，长数组取 2 个，左边最大 3，右边最小 7，中位数为 5。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 medianSorted，短数组长度固定为 2。

```cpp
#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;

double medianSorted(const vi& x, const vi& y) {
    if (x.size() > y.size()) return medianSorted(y, x);
    int m = x.size(), n = y.size(), l = 0, r = m;
    if (!n) throw invalid_argument("empty");
    while (l <= r) {
        int i = (l + r) / 2, j = (m + n + 1) / 2 - i;
        ll a = i ? x[i - 1] : -INF, b = i < m ? x[i] : INF, c = j ? y[j - 1] : -INF,
           d = j < n ? y[j] : INF;
        if (a > d)
            r = i - 1;
        else if (c > b)
            l = i + 1;
        else if ((m + n) % 2)
            return max(a, c);
        else
            return (max(a, c) + min(b, d)) / 2.0;
    }
    throw invalid_argument("unsorted");
}

double medianWithTwo(const vi& a, int x, int y) {
    return medianSorted({min(x, y), max(x, y)}, a);
}

int main() {
    cout << medianWithTwo({1, 3, 7, 9}, 2, 8) << endl;
    return 0;
}
```

**运行结果**　两个新数分别落在中线两侧，中央两数是 3、7。

```text
5
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 归并与逆序对

#### 06 归并排序手算

**题目**　将 [21,25,49,25′,16,8,31,41] 升序排列，两个 25 用撇号区分原始位置。

> **练习来源**　课件 03 第 5 页 · 扫描资料第 1 页　·　[回看讲解](#先跟完一次归并再把它改成计数)

> **先想一步 / Try first:** 给相同的 25 加不同记号，写出第一次相遇时谁先出列。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 归并排序先递归排好两个短序列，再把它们合成一条有序序列。稳定性指原先排在前面的相等元素仍在前。

1. 右半先出队一次，可能一次贡献多个逆序对。

**计算、证明与边界核对**

1. 若值相等先取右边，数值表仍然有序，却把原来的次序颠倒了。保留标号才能发现这个错误。

**题目解析（Step-by-step analysis）**　用两个下标分别指向尚未取出的第一个元素。两段剩下的最小值必在这两个位置中。取走较小者时只移动该段下标。若相等先取左段，因为左段元素在原数组里先出现。

先把 8 个数拆成 4 对，每对排好再两两合并。左半第二对会从 [49,25′] 变为 [25′,49]。接下来观察 25 与 25′ 相遇的那一步，仅写排好序的数字不能说明稳定性。

**参考解答（Worked solution）**　平分直至单元素。合并时每次取两表表头较小者，相等取左边，最后复制剩下的元素。左右半分别成为 [21,25,25′,49]、[8,16,31,41]，最终为 **[8,16,21,25,25′,31,41,49]**。每次取的都是未输出元素中最小的，且 25 和 25′ 保持原顺序。时间 $\Theta(n \log n)$，辅助数组 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回稳定排序结果。区间均为左闭右开。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using vi = vector<int>;

vi mergeSorted(vi a) {
    vi b(a.size());
    auto rec = [&](auto&& self, int l, int r) -> void {
        if (r - l <= 1) return;
        int m = (l + r) / 2;
        self(self, l, m);
        self(self, m, r);
        merge(a.begin() + l, a.begin() + m, a.begin() + m, a.begin() + r,
              b.begin() + l);
        copy(b.begin() + l, b.begin() + r, a.begin() + l);
    };
    rec(rec, 0, a.size());
    return a;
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
    show(mergeSorted({21, 25, 49, 25, 16, 8, 31, 41}));
    return 0;
}
```

**运行结果**　两个 25 的数值相同，稳定性要结合合并时先取左侧的条件检查。

```text
8 16 21 25 25 31 41 49
```

</details>

#### 07 实数序列的逆序对

**题目**　统计 i<j 且 a[i]>a[j] 的下标对，要求分治并分析复杂度。原例 [4,3,2]。

> **出处**　2015 秋 Q5 · 20 分 · 课件 03 第 67 页　·　[回看讲解](#先跟完一次归并再把它改成计数)
>
> **原题要求**　须使用分治法，并分析时间复杂度。

> **先想一步 / Try first:** 只数 $[3,4]$ 和 $[1,2]$ 合并时出现的跨段逆序。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 逆序对是位置靠前但数值严格更大的两个元素。每一对按位置恰好属于左半内部、右半内部或跨越中点三类之一。

**计算、证明与边界核对**

1. 1 和 2 各越过两项，合计四对。一次只加一会少算两对。左右内部的对已经在递归时算过。

1. $[4,3]$ 内部 1 对，归并 $[3,4]$ 与 $[2]$ 时再加 2，共 **3** 对。每对只在两端首次分属不同子表时计一次。相等不计。时间 $Θ(n \log n)$，空间 $O(n)$。

**题目解析（Step-by-step analysis）**　左右各自排好后，若当前右值小于当前左值，那么左段余下所有数都比它大。一次加上左段剩余长度，就能统计一个右值产生的全部跨段逆序。相等时取左值，避免把相等对算进去。

把 [4,3,2] 切成 [4] 和 [3,2]。右段内部先数出 (3,2)，再让 4 依次与排好的 2、3 比较。若只对归并时发生的交换次数计数，长数组中一次跨过多个左值的贡献会被漏掉。

**参考解答（Worked solution）**　递归先数两半内部，再合并计跨区间的对。左右半有序以后，如果右表头小于左表头，它也小于左表所有剩余数。

```text
count(A):
    if len(A) ≤ 1: return (A,0)
    L,x = count(左半), R,y = count(右半)
    i = j = 0, ans = x+y, out = []
    while i < len(L) and j < len(R):
        if L[i] ≤ R[j]: 追加 L[i]，i += 1
        else: 追加 R[j]，ans += len(L)-i，j += 1
    依次追加两表未读部分
    return (out,ans)
```

[4,3] 内部 1 对，归并 [3,4] 与 [2] 时再加 2，共 **3** 对。每对只在两端首次分属不同子表时计一次。相等不计。时间 $\Theta(n \log n)$，空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每次右段更小，直接加上左段剩余长度。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;

ll inversions(vector<double> a) {
    vector<double> b(a.size());
    auto rec = [&](auto&& self, int l, int r) -> ll {
        if (r - l < 2) return 0;
        int m = (l + r) / 2, i = l, j = m;
        ll ans = self(self, l, m);
        ans += self(self, m, r);
        for (int k = l; k < r; k++) {
            if (j == r || (i < m && a[i] <= a[j]))
                b[k] = a[i++];
            else {
                b[k] = a[j++];
                ans += m - i;
            }
        }
        copy(b.begin() + l, b.begin() + r, a.begin() + l);
        return ans;
    };
    return rec(rec, 0, a.size());
}

int main() {
    cout << inversions({4, 3, 2}) << endl;
    return 0;
}
```

**运行结果**　三个下标对都满足前面的值严格更大。

```text
3
```

</details>

#### 08 电路板导线交叉

**题目**　上排焊点 i 接下排 π(i)，要求分治求交叉对数，时间不超过 $O(n \log n)$。按上排编号依次连接 [3,1,6,8,2,5,4,7]。

> **出处**　2019 南京 Q5 · 15 分　·　[回看讲解](#先跟完一次归并再把它改成计数)
>
> **原题要求**　须使用分治法，时间不能超过 $O(n \log n)$。

> **先想一步 / Try first:** 在下排编号 6 后面，圈出所有比 6 小的编号。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 两排端点之间的直线段是否相交，取决于这两个端点在上下两排的左右顺序是否相反。

**计算、证明与边界核对**

1. 对应 2、5、4 共三项。对每个位置重复这项检查得十对。手算用于核图，正式算法仍要用归并达到所限时间。

**题目解析（Step-by-step analysis）**　固定上排从左到右编号。对任意 i<j，若下排 π(i)>π(j)，两条线的相对位置从左变右，必在两排之间相交一次。每个这样的下标对恰好贡献一次，按线对计数。

先用小规模手算检查口径。第一根落在 3，后面落在 1 和 2 的两根都与它交叉。再从每个位置向右数比它小的编号求和，最后用归并计数复核。这样即使题面标数有误，也能说明答案从何而来。

**参考解答（Worked solution）**　保持上排顺序，读取下排编号。两端左右顺序相反当且仅当两条直线交叉，即一个逆序对。递归统计各半内部的逆序对，合并时每次从右段取出严格较小的元素，就加上左段尚未取出的元素个数。逐位置核对，右边比它小的数量为 [2,0,3,4,0,1,0,0]，合计 **10**。试卷标注为 9，按上面的排列和下标对定义计算为 10。可逐项复核下标对 (1,2)、(1,5)、(3,5)、(3,6)、(3,7)、(4,5)、(4,6)、(4,7)、(4,8)、(6,7)。时间 $O(n \log n)$，空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入按上排顺序列出的下排编号，调用 inversions。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

ll inversions(vector<double> a) {
    vector<double> b(a.size());
    auto rec = [&](auto&& self, int l, int r) -> ll {
        if (r - l < 2) return 0;
        int m = (l + r) / 2, i = l, j = m;
        ll ans = self(self, l, m);
        ans += self(self, m, r);
        for (int k = l; k < r; k++) {
            if (j == r || (i < m && a[i] <= a[j]))
                b[k] = a[i++];
            else {
                b[k] = a[j++];
                ans += m - i;
            }
        }
        copy(b.begin() + l, b.begin() + r, a.begin() + l);
        return ans;
    };
    return rec(rec, 0, a.size());
}

ll wireCrossings(const vi& bottom) {
    return inversions(vector<double>(bottom.begin(), bottom.end()));
}

int main() {
    cout << wireCrossings({3, 1, 6, 8, 2, 5, 4, 7}) << endl;
    return 0;
}
```

**运行结果**　各位置贡献 2、0、3、4、0、1、0、0 对，求和得到 10。

```text
10
```

</details>

#### 09 用最小堆归并多个有序数组

**题目**　第 k 个有序数组含 nₖ 个元素。将全部 $N=\Sigman$ₖ 个数按非递减顺序输出，给出过程和复杂度。

> **出处**　2021 秋 Q2 · 14 分　·　[回看讲解](#先跟完一次归并再把它改成计数)
>
> **原题要求**　写出有序输出过程，分析时间复杂度。原题未指定必须使用堆。

> **先想一步 / Try first:** 三个序列首项为 2、5、1，取走 1 后谁有资格新入堆？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 多路归并从若干条已经排好序的输入中不断选出全局最小值。最小堆维护各条输入当前的候选值。

**计算、证明与边界核对**

1. 只有第三路的下一项。把整路倒入会破坏每路至多一个候选的空间界，某一路读完就跳过它。

**题目解析（Step-by-step analysis）**　一条有序输入中，后面的元素不会先于它的首个未读元素输出。堆里为每条非空输入保留一个三元组，记下数值、来自哪一条、在该条中的位置。弹出后只需从同一条补入后继。

以 [1,3]、空数组和 [2,4] 为例，堆初始只装 1 和 2。取出 1 补入 3，下一次最小值就来自另一条。处理空数组和读完的数组时不要补入越界元素。堆大小由路数控制。

**参考解答（Worked solution）**　把每个非空数组的首元素连同数组号、下标组成三元组，一次建成最小堆。反复弹出 (值,k,i)，输出值。若 i+1 仍在第 k 个数组内，压入该数组的下一个三元组。

例如 [1,5]、[1,3]、[2]。初始候选 1、1、2，弹出第一路的 1 后补 5，下一次弹出第二路的 1 并补 3，最后输出 2、3、5。重复值不去重。

每一路未读部分的最小值都在堆顶候选中，所以全局最小一定是堆顶。初始化 $O(K)$，其后 $O(N \log(K+1))$，辅助空间 $O(K)$。空数组跳过，单路可以直接输出。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　堆元素保存数值、来源数组、数组内下标。

```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <tuple>
#include <vector>

using namespace std;
using vi = vector<int>;

vi mergeK(const vector<vi>& a) {
    using Item = tuple<int, int, int>;
    priority_queue<Item, vector<Item>, greater<Item>> q;
    vi ans;
    for (int i = 0; i < int(a.size()); i++)
        if (!a[i].empty()) q.emplace(a[i][0], i, 0);
    while (!q.empty()) {
        auto [x, i, j] = q.top();
        q.pop();
        ans.push_back(x);
        if (++j < int(a[i].size())) q.emplace(a[i][j], i, j);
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
    show(mergeK({{1, 3}, {}, {2, 4}}));
    return 0;
}
```

**运行结果**　结果跨过空数组，合并了另外两条有序输入。

```text
1 2 3 4
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 快速排序与选择

#### 10 最右主元与逆序数组

**题目**　说明划分的作用。以最右元素为主元，对 [600,500,400,300,200,100] 升序快排，列出过程并解释分治中的平衡。

> **出处**　2022 人工智能应用 Q1 · 12 分 · 课件 03 第 18–20 页　·　[回看讲解](#比较快排选择与堆排序)
>
> **原题要求**　指定快速排序和最右主元。写出执行过程，还要解释划分的作用与平衡性。

> **先想一步 / Try first:** 先圈出 100 的最终位置，再看下一轮会选谁。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 快排的一次划分把主元放到最终位置，左右两段内部仍可无序。划分比例决定后续递归要扫描多少层。

1. 分区只保证主元两侧有序关系，主元最终位置决定子问题大小。

**计算、证明与边界核对**

1. 每次都只确定一个极端值，未处理的长度从 5 降到 1。数清各轮比较次数才能解释不平衡的代价。

**题目解析（Step-by-step analysis）**　用一个指针标记下一项小元素该放的位置，另一个指针从左到右检查。扫描结束再把主元送到分界处。记过程时同时记录当前区间、主元和值的变化，不能让已归位的主元再次参与递归。

最右端的 100 是全局最小值，第一轮扫描一次也不扩大小元素区。交换后 600 跑到最右端，下一轮又选中最大值。这两轮分别留下长度 5、4 的单个大子问题，已经能看出为什么递归树会很高。

**参考解答（Worked solution）**　采用 Lomuto 划分。主元 $x=A[r]$，写入位置 $p=l$。从 l 到 r−1 扫描，遇到 ≤x 的数就与 A[p] 交换并令 p 加一。最后交换 A[p] 与 A[r]。于是 p 左侧均 ≤x，右侧均 >x。递归处理两侧，长度至多 1 时停止。

| 当前范围（从 1 数） | 主元 | 划分后的整个数组 |
|---|---:|---|
| 1–6 | 100 | 100 500 400 300 200 600 |
| 2–6 | 600 | 100 500 400 300 200 600 |
| 2–5 | 200 | 100 200 400 300 500 600 |
| 3–5 | 500 | 100 200 400 300 500 600 |
| 3–4 | 300 | 100 200 300 400 500 600 |

每次剥离一个极值，比较 5+4+3+2+1=15 次。最坏 $\Theta(n²)$，递归深度 $\Theta(n)$。若每次较大一侧都不超过固定比例 cn（c<1），高度 $O(\log n)$，每层总扫描 $O(n)$，时间 $O(n \log n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　原地排序。回调 visit 在主元归位后接收当前数组和主元下标，可用于记录手算过程。

```cpp
#include <functional>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

void quickRight(vi& a, function<void(const vi&, int)> visit = {}) {
    auto rec = [&](auto&& self, int l, int r) -> void {
        if (l >= r) return;
        int p = l;
        for (int j = l; j < r; j++)
            if (a[j] <= a[r]) swap(a[j], a[p++]);
        swap(a[p], a[r]);
        if (visit) visit(a, p);
        self(self, l, p - 1);
        self(self, p + 1, r);
    };
    rec(rec, 0, int(a.size()) - 1);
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
    vi a{600, 500, 400, 300, 200, 100};
    quickRight(a, [](const vi& row, int p) {
        cout << "主元下标 " << p << "   ";
        show(row);
    });
    return 0;
}
```

**运行结果**　每行先给出刚归位的主元下标，再给出全数组。下标 0 对应手算表的第 1 个位置。

```text
主元下标 0   100 500 400 300 200 600
主元下标 5   100 500 400 300 200 600
主元下标 1   100 200 400 300 500 600
主元下标 4   100 200 400 300 500 600
主元下标 2   100 200 300 400 500 600
```

</details>

#### 11 换成首元素主元或先洗牌

**题目**　课件取 21 为首主元，划分 [21,25,49,25′,16,8]。怎样减弱输入顺序对快排的影响？

> **练习来源**　课件 03 第 19 页 · 课件 07 第 20 页　·　[回看讲解](#比较快排选择与堆排序)

> **先想一步 / Try first:** 找出所有严格小于首主元 21 的项。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 快排对主元排名很敏感。随机打乱输入后，固定位置的主元在互异元素中等可能取得任一排名。

**计算、证明与边界核对**

1. 8 和 16 在左边，21 的排名为第三。交换次序可以不同。洗牌改变坏划分的概率，不能消灭最坏输入。

**题目解析（Step-by-step analysis）**　首元素作主元时先把它留在原位，只在后面维护“小于主元”的连续区域。最后把主元与这段的末元素交换。洗牌要从剩下的全部位置中均匀抽取，逐次固定一个位置。

本题只需要先辨认哪些数小于 21。25、49、25′ 都不动小区边界，读到 16、8 才各扩大一次。两项都来自原数组后部，所以即使第一次划分正确，两个 25 的相对顺序也可能改变。

**参考解答（Worked solution）**　把小于 21 的 16 和 8 依次放入主元后面的连续小区，得到 [21,16,8,25′,25,49]，再将 21 换到小区末端，得到 **[8,16,21,25′,25,49]**。先用 Fisher–Yates 从末尾往前将位置 i 和 [0,i] 上均匀随机的位置交换，或每轮随机选主元。互异键期望 $\Theta(n \log n)$，极端划分仍可能 $\Theta(n²)$。大量相等键可划分成小于、等于、大于三段。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　firstPivot 执行一轮首主元划分。shuffledSort 先洗牌，再调用快速排序。

```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <iterator>
#include <random>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

void quickRight(vi& a, function<void(const vi&, int)> visit = {}) {
    auto rec = [&](auto&& self, int l, int r) -> void {
        if (l >= r) return;
        int p = l;
        for (int j = l; j < r; j++)
            if (a[j] <= a[r]) swap(a[j], a[p++]);
        swap(a[p], a[r]);
        if (visit) visit(a, p);
        self(self, l, p - 1);
        self(self, p + 1, r);
    };
    rec(rec, 0, int(a.size()) - 1);
}

int firstPivot(vi& a) {
    if (a.empty()) return -1;
    int p = 0;
    for (int j = 1; j < int(a.size()); j++)
        if (a[j] < a[0]) swap(a[j], a[++p]);
    swap(a[0], a[p]);
    return p;
}

void shuffledSort(vi& a, mt19937& rng) {
    shuffle(a.begin(), a.end(), rng);
    quickRight(a);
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
    vi a{21, 25, 49, 25, 16, 8};
    cout << "首轮主元下标 " << firstPivot(a) << endl;
    show(a);
    mt19937 rng(42);
    shuffledSort(a, rng);
    show(a);
    return 0;
}
```

**运行结果**　前两行展示首主元的位置与首轮划分结果。末行展示洗牌后完成排序的结果。

```text
首轮主元下标 2
8 16 21 25 25 49
8 16 21 25 25 49
```

</details>

#### 12 最坏线性时间找第 k 小

**题目**　无序数组长 n，1≤$k≤n$，要求无论输入怎样都能在线性时间内选出第 k 小。

> **练习来源**　课件 03 第 21–24 页　·　[回看讲解](#比较快排选择与堆排序)

> **先想一步 / Try first:** 先给 15 个互异数分三组，每组五个。中位数的中位数保证哪些数不会被保留？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 选择问题只求一个排名。五元组中位数法通过给主元两侧的元素数量设下界，控制最坏情况下的递归规模。

1. 五个一组挑主元，保证每次排除固定比例的元素。

**计算、证明与边界核对**

1. 两组中至少各三项不大于主元，另一侧同理。处理非整组和主元本组时扣掉常数，不能直接声称每轮必减半。

**题目解析（Step-by-step analysis）**　每个完整五元组的中位数两侧各至少有两个数。再取各组中位数的中位数 p，至少约一半完整组能保证三个元素不大于 p，另一方向同理。除去不完整组等常数项，每轮可排除约三成。

把数组分成小于、等于、大于 p 的三段。若前两段长度为 a、b，则第 a+1 至 a+b 小都等于 p。进入右段要扣去 a+b 个排名。证明线性时间时，还须把递归找 p 的代价算进去。

**参考解答（Worked solution）**　小数组直接排序取第 k 个。其余每 5 个一组，各排出中位数。递归找这些中位数的中位数 p。一次扫描分成 L、E、G，分别小于、等于、大于 p。

若 k≤|L| 就在 L 中选第 k 小。若 k≤|L|+|E| 则返回 p。否则在 G 中找第 k−|L|−|E| 小。三段按值有序，因此秩调整准确。

约一半完整组的中位数 ≥p，每组至少 3 个数 ≥p。另一方向相同，较大递归侧至多 7n/10+$O(1)$。于是 `T(n)≤T(⌈n/5⌉)+T(7n/10+O(1))+O(n)`。两项比例和为 0.9，逐层工作按几何级数缩小，最坏 $\Theta(n)$。显式分组可用 $O(n)$ 空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　k 从 1 开始，重复元素按出现次数计入排名。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <stdexcept>
#include <vector>

using namespace std;
using vi = vector<int>;

int selectFive(vi a, int k) {
    if (k < 1 || k > int(a.size())) throw out_of_range("k");
    if (a.size() <= 5) {
        sort(a.begin(), a.end());
        return a[k - 1];
    }
    vi mid, low, high;
    for (int l = 0; l < int(a.size()); l += 5) {
        int r = min(l + 5, int(a.size()));
        sort(a.begin() + l, a.begin() + r);
        mid.push_back(a[(l + r) / 2]);
    }
    int p = selectFive(mid, (mid.size() + 1) / 2), eq = 0;
    for (int x : a)
        if (x < p)
            low.push_back(x);
        else if (x > p)
            high.push_back(x);
        else
            ++eq;
    int m = low.size();
    if (k <= m) return selectFive(low, k);
    if (k <= m + eq) return p;
    return selectFive(high, k - m - eq);
}

int main() {
    cout << selectFive({5, 4, 1, 1, 3, 2, 8}, 4) << endl;
    return 0;
}
```

**运行结果**　从小到大依次是 1、1、2、3、4、5、8。第 4 个数为 3。

```text
3
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 堆排序

#### 13 堆排序的建堆与出堆

**题目**　对 [21,25,49,25′,16,8] 建最大堆，再原地升序排列。

> **练习来源**　课件 03 第 25–28 页 · 扫描资料第 4 页　·　[回看讲解](#比较快排选择与堆排序)

> **先想一步 / Try first:** 长度为 6 且下标从 0 起，最后一个有孩子的位置是几？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最大堆只要求每个父节点不小于孩子，堆顶因而是全局最大值。用数组存储时，下标 $i$ 的孩子是 $2i+1$ 和 $2i+2$。

1. 最大堆反复把当前最大数移到未排序区末尾。

**计算、证明与边界核对**

1. 下标 2 的左孩子为 5。建堆从那里往前，出堆后先缩小有效范围，否则刚排好的最大值会再次被卷入。

**题目解析（Step-by-step analysis）**　叶子本来就是合法的小堆。从最后一个非叶节点逆序处理，每次和较大孩子交换，能同时满足两个孩子的大小要求。取出最大值时将它换到末端，缩小有效长度，只修复新的堆顶。

长度 6 的最后一个非叶节点为下标 2，值 49，只有孩子 8。检查完下标 2、1 后再处理根 21，根应先与 49 交换。之后在纸上画出堆边界，防止把已排好的后缀再次拿来比较。

**参考解答（Worked solution）**　从下标 ⌊n/2⌋−1 倒着下沉。每次与较大的孩子交换，直到父亲不小于两个孩子。建堆得 [49,25,21,25′,16,8]。交换堆顶和末尾并缩小堆，依次得到以下状态，竖线右侧已经排好。

```text
25 25′ 21  8 16 | 49
25′ 16 21  8    | 25 49
21 16  8        | 25′ 25 49
16  8           | 21 25′ 25 49
 8              | 16 21 25′ 25 49
```

每次堆顶都是剩余最大值。按高度 h 汇总下沉成本为 $O(n·\Sigmah/2^h)$=$O(n)$，随后 n 次取顶最坏 $O(n \log n)$。迭代版额外空间 $O(1)$，相等元素可能交换顺序。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　原地排序，down 只在前 n 个元素组成的堆里下沉。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

void heapOrder(vi& a) {
    auto down = [&](int i, int n) {
        while (2 * i + 1 < n) {
            int j = 2 * i + 1;
            if (j + 1 < n && a[j + 1] > a[j]) ++j;
            if (a[i] >= a[j]) break;
            swap(a[i], a[j]);
            i = j;
        }
    };
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; --i) down(i, n);
    while (n > 1) {
        swap(a[0], a[--n]);
        down(0, n);
    }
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
    vi a{21, 25, 49, 25, 16, 8};
    heapOrder(a);
    show(a);
    return 0;
}
```

**运行结果**　得到升序数组。只看整数无法分辨两个 25 的原位置，需对照上文带撇号的过程。

```text
8 16 21 25 25 49
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 平面几何

#### 14 天际线的关键点

**题目**　每栋楼以 (左端,右端,高) 表示。用 $O(n \log n)$ 时间输出高度发生变化时的 (横坐标,新高度)。原例为 `(1,5,11),(2,7,6),(3,9,13),(12,16,7),(14,25,3),(19,22,18),(23,29,13),(24,28,4)`。

> **出处**　2016 秋 Q6 · 15 分 · 课件 03 第 65 页 · MSC 第 3 段 13:00–24:00　·　[回看讲解](#几何题怎样处理分界线)
>
> **作答提示**　要求 $O(n \log n)$ 时间。分治归并能达到这一界。

> **先想一步 / Try first:** 横坐标 3 处哪几栋楼同时存在？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 天际线是所有建筑高度函数在每个横坐标上的最大值。关键点只记录高度改变的位置。

1. 每个横坐标只更新一次，输出两侧轮廓的较高值。

**计算、证明与边界核对**

1. 此时屋顶最高为 13。到 5 时高度 11 的楼结束，最高值仍是 13，不能把每个端点都报为转折。

**题目解析（Step-by-step analysis）**　把建筑视为左闭右开的区间，在左端升高、右端退出。合并两条轮廓时，即使某条轮廓在当前位置没有事件，它上一次记录的高度仍然有效。若左右同时发生事件，要读完再取最大值。

从左往右看，$x=2$新楼高 6，低于当前 11，不产生关键点。到 $x=3$才升到 13。判断下降时也要看被遮住的楼能否重新露出，例如 $x=16$时第一眼看到的是 7 结束，还要检查高 3 的楼。

**参考解答（Worked solution）**　空集返回空表。一栋楼 (a,b,h) 产生 (a,h)、(b,0)。按楼的数量平分，递归取得两条按横坐标有序的轮廓 L、R。

```text
hL = hR = last = 0
while L 或 R 还有点:
    x = 两表下一个横坐标的较小值（空表视作 +∞）
    读完 L 中横坐标为 x 的点，逐个更新 hL
    读完 R 中横坐标为 x 的点，逐个更新 hR
    h = max(hL,hR)
    if h ≠ last: 输出 (x,h)，last = h
```

例如到 $x=5$时第一栋楼结束，但第三栋仍高 13，不能写 (5,0)。同一 x 先统一更新，才能避免生成宽度为零的台阶。

**原例答案**　`(1,11),(3,13),(9,0),(12,7),(16,3),(19,18),(22,3),(23,13),(29,0)`。

两相邻事件间每半的高度都不变，整体轮廓必为两者最大值。每层至多处理 2n 个端点，递推 `T(n)=2T(n/2)+O(n)`，共 $O(n \log n)$ 时间，及时释放子表时额外空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每栋楼为 {左端,右端,高度}，左端小于右端且高度为正。返回按横坐标排列的关键点。

```cpp
#include <algorithm>
#include <array>
#include <cstddef>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using pii = pair<int, int>;

vector<pii> skyline(const vector<array<int, 3>>& b) {
    using Line = vector<pii>;
    auto rec = [&](auto&& self, int l, int r) -> Line {
        if (l == r) return {};
        if (r - l == 1) return {{b[l][0], b[l][2]}, {b[l][1], 0}};
        int m = (l + r) / 2;
        auto a = self(self, l, m), c = self(self, m, r);
        Line ans;
        size_t i = 0, j = 0;
        int h = 0, g = 0;
        while (i < a.size() || j < c.size()) {
            int x = (j == c.size() || (i < a.size() && a[i].first < c[j].first))
                        ? a[i].first
                        : c[j].first;
            if (i < a.size() && a[i].first == x) h = a[i++].second;
            if (j < c.size() && c[j].first == x) g = c[j++].second;
            if (ans.empty() || ans.back().second != max(h, g))
                ans.emplace_back(x, max(h, g));
        }
        return ans;
    };
    return rec(rec, 0, b.size());
}

int main() {
    auto line = skyline({{1, 5, 11},
                         {2, 7, 6},
                         {3, 9, 13},
                         {12, 16, 7},
                         {14, 25, 3},
                         {19, 22, 18},
                         {23, 29, 13},
                         {24, 28, 4}});
    for (auto [x, h] : line) cout << x << " " << h << endl;
    return 0;
}
```

**运行结果**　每行给出发生变化的横坐标和从此处开始的新高度，0 表示落回地面。

```text
1 11
3 13
9 0
12 7
16 3
19 18
22 3
23 13
29 0
```

</details>

#### 15 凸包的平分与合并

**题目**　给 n 个平面点。分成点数相差至多 1 的两组（4 分），合并两个子凸包（4 分），分析代价（2 分）。

> **出处**　2018 秋 Q3 · 10 分 · 课件 03 第 46–60 页　·　[回看讲解](#几何题怎样处理分界线)
>
> **原题要求**　分别交代均分、合并和代价。只给出另一种凸包算法会遗漏前两问。

> **先想一步 / Try first:** 画一条竖线穿过多个横坐标相同的点，怎样仍按人数平分？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 凸包是包含全部点的最小凸集。极点是最外圈真正拐弯的顶点，边中间的点可以用两端点表示。

1. 按点的数量平分，合并时只考虑两个子凸包上的点。

**计算、证明与边界核对**

1. 用横坐标再用纵坐标排序，按排名分开。若每层都把边界点重新排序，合并就失去线性界。

**题目解析（Step-by-step analysis）**　用叉积判断三点转向。沿下边界从左往右走，应连续左转。若追加新点后向右拐，中间那个点就落在新边的内侧，删去再检查前一组三点。上边界可以反向扫描。

题目把分组和合并分别计分。先用所有点都集中在左侧的例子说明为什么按几何宽度切半没有数量保证。再说明只需要保留两个子凸包的顶点，合并阶段按已有顺序扫描，避免每层重新排序。

**参考解答（Worked solution）**　先按 (x,y) 字典序排序。按中间下标切分，左右各 ⌊n/2⌋、⌈n/2⌉ 个。横坐标相同也按序号分。只按几何中心切一刀，点数可能极不均匀。

递归返回按横坐标有序的上下凸链。合并时，将左右子凸包的顶点按字典序线性归并，重复点只留一个。正向扫下链，若栈末两点 a、b 与新点 c 满足
`(b.x−a.x)(c.y−a.y)−(b.y−a.y)(c.x−a.x) ≤ 0`，
弹出 b 并重试，再压入 c。逆向同法求上链，去掉重复端点后拼接。这相当于保留两条外侧弧并用上下公切线连接。

**为什么可行**　子凸包内部的点已能由其顶点凸组合表示，不可能变成合并后的极点。每个候选最多入栈、出栈各一次，合并线性。至多两个不同点直接返回，全共线只留两端。预排序 $O(n \log n)$，递归 `2T(n/2)+O(n)`，总时间 $O(n \log n)$，辅助空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回逆时针顶点，不重复起点。递归保留从左向右排列的上下链，合并时两条链分别扫描一次。turn 也供第 16、17 题使用。

```cpp
#include <algorithm>
#include <array>
#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

using namespace std;
using Point = pair<double, double>;

double turn(Point a, Point b, Point c) {
    return (b.first - a.first) * (c.second - a.second) -
           (b.second - a.second) * (c.first - a.first);
}

vector<Point> splitHull(vector<Point> a) {
    sort(a.begin(), a.end());
    a.erase(unique(a.begin(), a.end()), a.end());
    if (a.size() < 3) return a;
    using Chains = array<vector<Point>, 2>;
    auto rec = [&](auto&& self, int l, int r) -> Chains {
        Chains h;
        if (r - l == 1) {
            for (auto& row : h) row.push_back(a[l]);
            return h;
        }
        int m = (l + r) / 2;
        auto x = self(self, l, m), y = self(self, m, r);
        for (int side = 0; side < 2; side++) {
            auto& v = h[side];
            v = x[side];
            for (auto p : y[side]) {
                while (v.size() >= 2 &&
                       (side ? -1 : 1) * turn(v[v.size() - 2], v.back(), p) <= 0)
                    v.pop_back();
                v.push_back(p);
            }
        }
        return h;
    };
    auto h = rec(rec, 0, a.size());
    for (int i = int(h[1].size()) - 2; i > 0; --i) h[0].push_back(h[1][i]);
    return h[0];
}

int main() {
    auto hull = splitHull({{0, 0}, {1, 1}, {1, 0}, {0, 1}, {.5, .5}});
    for (auto [x, y] : hull) cout << x << " " << y << endl;
    return 0;
}
```

**运行结果**　每行是一个极点的横纵坐标，中心点没有进入结果。

```text
0 0
1 0
1 1
0 1
```

</details>

#### 16 按最远点递归一定平衡吗

**题目**　取两个极端点为基线，怎样递归求一侧凸包？能否保证按点数平分时的 $O(n \log n)$ 时间界？

> **练习来源**　课件 03 第 58–60 页　·　[回看讲解](#几何题怎样处理分界线)

> **先想一步 / Try first:** 让每次最远点都靠近基线一端，估计剩下的大分支有多大。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 按最远点划分的凸包算法借助一条基线，把同侧最外面的点确定为边界候选，再分别求两条更短的边界链。

**计算、证明与边界核对**

1. 一次可能只去掉一个点。把每层扫描量相加近似为等差数列，不能引用均分递推。

**题目解析（Step-by-step analysis）**　同一条基线长度固定，点到直线的距离与叉积绝对值成正比。选择最远点 P 后，三角形内部点已被包住。余下的点只需按它们在两条新有向边的哪一侧分类。

令基线从 (0,0) 到 (2,0)，(1,1) 比 (1,0) 离得远，后者位于基线上可忽略。这个例子能解释几何筛选，却没有给出两堆点数的上界。时间分析要另外考虑每次只确定一个点的情况。

**参考解答（Worked solution）**　若一侧没有点，基线即边。否则取该侧距直线最远的点 P，并列时取支撑线上的端点。三角形内部无需再检查。沿起点到 P、P 到终点各取外侧点递归。P 在支撑线上，故选取有效。若反复只剥离一个点，时间会达 $\Theta(n²)$。这说明题中要求的按数量均分需要单独落实。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 turn。返回有向线段 a→b 左侧的凸包链，包含两个端点。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using Point = pair<double, double>;

double turn(Point a, Point b, Point c) {
    return (b.first - a.first) * (c.second - a.second) -
           (b.second - a.second) * (c.first - a.first);
}

vector<Point> farChain(Point a, Point b, const vector<Point>& points) {
    vector<Point> ans{a};
    auto rec = [&](auto&& self, Point u, Point v, const vector<Point>& s) -> void {
        double best = 0;
        Point p;
        for (auto z : s)
            if (turn(u, v, z) > best) {
                best = turn(u, v, z);
                p = z;
            }
        if (best == 0) {
            ans.push_back(v);
            return;
        }
        vector<Point> x, y;
        for (auto z : s) {
            if (turn(u, p, z) > 0) x.push_back(z);
            if (turn(p, v, z) > 0) y.push_back(z);
        }
        self(self, u, p, x);
        self(self, p, v, y);
    };
    rec(rec, a, b, points);
    return ans;
}

int main() {
    auto chain = farChain({0, 0}, {2, 0}, {{1, 1}, {1, 0}});
    for (auto [x, y] : chain) cout << x << " " << y << endl;
    return 0;
}
```

**运行结果**　返回从起点经最远点到终点的上侧链。

```text
0 0
1 1
2 0
```

</details>

#### 17 用 Graham 扫描求凸包

**题目**　给平面上的有限点集，要求按逆时针顺序输出凸包极点，边上中间点可以省略。

> **练习来源**　课件 03 第 47–57 页　·　[回看讲解](#几何题怎样处理分界线)

> **先想一步 / Try first:** 三个点在同一直线上，只需极点时中间点是否保留？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. Graham 扫描把二维凸包化为按方向有序的一次遍历，栈中保存当前仍可能成为边界的点。

1. 按极角安排顺序，遇到向内凹的转弯就回退。

**计算、证明与边界核对**

1. 共线时要知道哪一个更远。按极角及距离排序后弹掉中间点，才能避免在同一条边上来回走。

**题目解析（Step-by-step analysis）**　选最低靠左的点作原点，其他向量处在同一个半平面内，可以用叉积符号比较极角。角度相同时按距离从近到远处理，弹出共线的中间点。每次弹栈后需重新检查新栈顶。

正方形中心和右上角相对左下角方向相同。若把两者都当成拐点，输出会多一个内部点。还要单独想全体共线与重复输入，这两种情况下可能根本凑不出三个不同方向的点。

**参考解答（Worked solution）**　去重，选 y 最小、并列时 x 最小的点 P。其余点按相对 P 的极角递增排列，同方向只留最远者。依次入栈，只要栈顶两点与新点构成右转或共线，就弹出栈顶。剩余点就是逆时针边界。

例取正方形四角及中心。中心与对角顶点在同一射线上，保留较远的角，最后只剩四角。被弹出的点位于新包围区域内或边上，不能成为极点。排序 $O(n \log n)$，每点至多入栈出栈各一次，扫描 $O(n)$，空间 $O(n)$。共线点只留两端。

若所有点共线，扫描只保留首尾两点。实现以浮点坐标为例，近共线时需注意舍入误差。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 turn。最低点作极点，角度相同的点由近及远排列。

```cpp
#include <algorithm>
#include <cmath>
#include <iostream>
#include <iterator>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using Point = pair<double, double>;

double turn(Point a, Point b, Point c) {
    return (b.first - a.first) * (c.second - a.second) -
           (b.second - a.second) * (c.first - a.first);
}

vector<Point> graham(vector<Point> a) {
    if (a.empty()) return {};
    auto byY = [](Point p, Point q) {
        return tie(p.second, p.first) < tie(q.second, q.first);
    };
    swap(a[0], *min_element(a.begin(), a.end(), byY));
    Point o = a[0];
    auto dist = [&](Point p) { return hypot(p.first - o.first, p.second - o.second); };
    sort(a.begin() + 1, a.end(), [&](Point p, Point q) {
        double d = turn(o, p, q);
        return d == 0 ? dist(p) < dist(q) : d > 0;
    });
    a.erase(unique(a.begin(), a.end()), a.end());
    vector<Point> h;
    for (auto p : a) {
        while (h.size() > 1 && turn(h[h.size() - 2], h.back(), p) <= 0) h.pop_back();
        h.push_back(p);
    }
    return h;
}

int main() {
    auto hull = graham({{0, 0}, {1, 1}, {2, 2}, {2, 0}, {0, 2}});
    for (auto [x, y] : hull) cout << x << " " << y << endl;
    return 0;
}
```

**运行结果**　只输出四个角，输入中的 (1,1) 在凸包内部。

```text
0 0
2 0
2 2
0 2
```

</details>

#### 18 平面中最近的两个点

**题目**　给 n 个二维点，求欧氏距离最小的一对，目标 $O(n \log n)$。

> **练习来源**　课件 03 第 29–35 页　·　[回看讲解](#几何题怎样处理分界线)

> **先想一步 / Try first:** 假设两半目前最短都是 2，跨界候选横向最多离分界线多远？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 最近点对是使欧氏距离最小的两点。分治后，最优对可能完全落在某一半，也可能分居中线两侧。

**计算、证明与边界核对**

1. 仅需查距离分界线小于 2 的点。窄带按纵坐标维护，逐层重新排序会额外多出一层对数。

**题目解析（Step-by-step analysis）**　设左右最短距离的较小值为 d。跨线的两点若能更优，各自到中线的水平距离和彼此的竖直距离都小于 d。把宽 2d、高 d 的局部区域按两侧各分成四个小格，同侧每格至多一点，否则与 d 的定义矛盾。

先按横坐标平分，递归返回距离时同时保留按纵坐标排好的点。若每层都重新排序窄带，时间会多出一个对数因子。窄带里只需看有限个后继，遇到重合点即可直接返回 0。

**参考解答（Worked solution）**　各按 x、y 排好一份。按 x 排名平分，用点编号将 y 表线性分到左右。至多 3 个点直接两两比较，不足 2 个返回 +∞。递归取左右最短距离的较小值 δ。δ=0 可直接结束。

收集到分界线水平距离小于 δ 的点，维持 y 顺序。逐点只与后面纵差小于 δ 的至多 7 个候选比较，随时更新距离和点对。

**为什么是常数个**　宽 2δ、高 δ 的候选矩形分为左右各四个边长 δ/2 的小方格。同一侧同格两点距离必小于 δ，与子问题最短距离矛盾，故总共至多 8 个，减去自身还剩 7 个。预排序一次，每层 $O(n)$，时间 $O(n \log n)$，空间 $O(n)$。若每层重排 y 会多一个对数因子。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回最短距离和两个点。递归先按 x 切分，返回前将该段按 y 排好。少于两点时距离为正无穷。

```cpp
#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <iterator>
#include <limits>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using Point = pair<double, double>;

tuple<double, Point, Point> nearestPair(vector<Point> a) {
    sort(a.begin(), a.end());
    vector<Point> buf(a.size());
    double d = numeric_limits<double>::infinity();
    Point p{}, q{};
    auto rec = [&](auto&& self, int l, int r) -> void {
        if (r - l < 2) return;
        int m = (l + r) / 2;
        double x = a[m].first;
        self(self, l, m);
        self(self, m, r);
        merge(a.begin() + l, a.begin() + m, a.begin() + m, a.begin() + r,
              buf.begin() + l, [](Point u, Point v) { return u.second < v.second; });
        copy(buf.begin() + l, buf.begin() + r, a.begin() + l);
        vector<Point> strip;
        for (int i = l; i < r; i++)
            if (abs(a[i].first - x) < d) {
                for (int j = int(strip.size()) - 1;
                     j >= 0 && a[i].second - strip[j].second < d; --j) {
                    double w = hypot(a[i].first - strip[j].first,
                                     a[i].second - strip[j].second);
                    if (w < d) {
                        d = w;
                        p = a[i];
                        q = strip[j];
                    }
                }
                strip.push_back(a[i]);
            }
    };
    rec(rec, 0, a.size());
    return {d, p, q};
}

int main() {
    auto [d, u, v] = nearestPair({{0, 0}, {1, 1}, {2, 1}});
    cout << "距离 " << d << endl
         << u.first << " " << u.second << endl
         << v.first << " " << v.second << endl;
    return 0;
}
```

**运行结果**　第一行给距离，后两行给出两点坐标。两点次序可以交换。

```text
距离 1
2 1
1 1
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 数值分治

#### 19 用 Karatsuba 算法乘大整数

**题目**　将大整数拆成高低两半，能否把 4 次半长乘法降为 3 次？给出式子与代价。

> **练习来源**　课件 03 第 10–12 页 · 扫描资料第 1 页　·　[回看讲解](#数值分治怎样少做一次乘法)

> **先想一步 / Try first:** 先把 $(a+b)(c+d)$ 展开，划掉已经算过的两项。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. Karatsuba 的关键是中间项只需要两个交叉乘积的和。大整数乘法昂贵，按位加减和补零只需线性扫描。

**计算、证明与边界核对**

1. 扣掉 ac 和 bd 后恰好留下两个交叉项。拼回时高位要移两段，中间项移一段，可用 12 乘 34 验证。

**题目解析（Step-by-step analysis）**　把高位和低位看成某个大进制 B 下的两位数。相乘的三个系数依次对应 B²、B 和常数。先算高高、低低两个乘积，再用两组和的乘积一次取得剩下的系数。

用 12×34 验算，中间系数应为 1×4+2×3=10。若已经算出 1×3 和 2×4，只需再算 (1+2)(3+4)。注意中间系数允许大于 9，最后统一进位。

**参考解答（Worked solution）**　设 $X=aB+b$、$Y=cB+d$，B 为半长位对应的进制幂。计算 $P=ac$，$Q=bd$，$R=(a+b)(c+d)$。展开 R 得到交叉项 R−P−Q，故 `XY=P·B²+(R−P−Q)·B+Q`。

以十进制 12×34 为例，$B=10$，$P=3$，$Q=8$，$R=21$，结果 300+100+8=**408**。逐位加减、移位线性，短到一位直接相乘。递推按位长为 `T(n)=3T(n/2)+O(n)`，时间 $\Theta(n^(\$\log_2 3$))$，约 $\Theta(n^1.585)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入非负十进制字符串。内部数组从低位到高位，先求多项式乘积，再统一进位。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

string karatsuba(string x, string y) {
    int n = 1;
    while (n < int(max(x.size(), y.size()))) n *= 2;
    vl a(n), b(n);
    for (int i = 0; i < int(x.size()); i++) a[i] = x[x.size() - 1 - i] - '0';
    for (int i = 0; i < int(y.size()); i++) b[i] = y[y.size() - 1 - i] - '0';
    auto rec = [&](auto&& self, const vl& u, const vl& v) -> vl {
        if (u.size() == 1) return {u[0] * v[0], 0};
        int m = u.size() / 2;
        vl l(u.begin(), u.begin() + m), h(u.begin() + m, u.end()),
            s(v.begin(), v.begin() + m), t(v.begin() + m, v.end());
        auto z0 = self(self, l, s), z2 = self(self, h, t);
        for (int i = 0; i < m; i++) {
            l[i] += h[i];
            s[i] += t[i];
        }
        auto z1 = self(self, l, s);
        vl r(4 * m);
        for (int i = 0; i < 2 * m; i++) {
            r[i] += z0[i];
            r[i + m] += z1[i] - z0[i] - z2[i];
            r[i + 2 * m] += z2[i];
        }
        return r;
    };
    auto z = rec(rec, a, b);
    for (int i = 0; i + 1 < 2 * n; i++) {
        z[i + 1] += z[i] / 10;
        z[i] %= 10;
    }
    while (z.size() > 1 && !z.back()) z.pop_back();
    string ans;
    for (auto i = z.rbegin(); i != z.rend(); ++i) ans += char('0' + *i);
    return ans;
}

int main() {
    cout << karatsuba("12", "34") << endl;
    return 0;
}
```

**运行结果**　示例做十进制字符串乘法，输出 12 与 34 的积。

```text
408
```

</details>

#### 20 用 Strassen 算法减少矩阵乘法次数

**题目**　计算 n 阶方阵乘积。按行把左矩阵四块记为 a,b,c,d，右矩阵记为 e,f,g,h，写出七个乘积和结果。

> **练习来源**　课件 03 第 13–17 页　·　[回看讲解](#数值分治怎样少做一次乘法)

> **先想一步 / Try first:** 先写普通分块乘法的左上角应该是什么。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. Strassen 利用分块矩阵乘法的分配律，把八次半阶矩阵乘法改成七次，同时增加若干次矩阵加减。

1. 分块后用七次递归乘法换取若干次矩阵加减。

**计算、证明与边界核对**

1. 将给出的七个乘积代入左上角，消去相反项后必须只剩 ae 与 bg。乘法次序不能交换，矩阵通常不满足交换律。

1. 按左上、右上、左下、右下的顺序拼回结果。

**题目解析（Step-by-step analysis）**　先写普通结果的四块 ae+bg、af+bh、ce+dg、cf+dh。检查七个乘积时按原顺序展开，用加减消去多余项。矩阵乘法通常不可交换，任何一步都不能把 ae 改写成 ea。

判断是否加速要比较递归子问题个数和每层的非递归工作量。一次分块加减有约 n²/4 个位置要算，不能按一次标量加法计。先用二阶矩阵核对四块，再推广到补零后的方阵。

**参考解答（Worked solution）**　边长非 2 的幂时补零到最近的 2 的幂。递归到底直接乘标量。

```text
P1=(a+d)(e+h)   P2=(c+d)e      P3=a(f−h)   P4=d(g−e)
P5=(a+b)h       P6=(c−a)(e+f)  P7=(b−d)(g+h)

左上 P1+P4−P5+P7    右上 P3+P5
左下 P2+P4          右下 P1−P2+P3+P6
```

例如右上块等于 a(f−h)+(a+b)$h=af+bh$，其他三块展开同样还原普通块乘。乘法次序不可对调。递推 `7T(n/2)+Θ(n²)`，时间 $\Theta(n^(\$\log_2 7$))$，约 $\Theta(n^2.807)$。补零只使边长增加到原来的两倍以内。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　对同阶方阵先补零到二的幂，返回时截回原大小。

```cpp
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;
using Matrix = vector<vl>;

Matrix strassen(Matrix x, Matrix y) {
    int n = x.size(), s = 1;
    while (s < n) s *= 2;
    for (Matrix* m : {&x, &y}) {
        m->resize(s);
        for (auto& row : *m) row.resize(s);
    }
    auto add = [](Matrix a, const Matrix& b, int sign = 1) {
        for (size_t i = 0; i < a.size(); i++)
            for (size_t j = 0; j < a.size(); j++) a[i][j] += sign * b[i][j];
        return a;
    };
    auto rec = [&](auto&& self, const Matrix& u, const Matrix& v) -> Matrix {
        if (u.size() == 1) return {{u[0][0] * v[0][0]}};
        int m = u.size() / 2;
        auto part = [&](const Matrix& w, int i, int j) {
            Matrix z(m, vl(m));
            for (int k = 0; k < m; k++) copy_n(w[i + k].begin() + j, m, z[k].begin());
            return z;
        };
        auto a = part(u, 0, 0), b = part(u, 0, m), c = part(u, m, 0), d = part(u, m, m);
        auto e = part(v, 0, 0), f = part(v, 0, m), g = part(v, m, 0), h = part(v, m, m);
        auto p = self(self, add(a, d), add(e, h)), q = self(self, add(c, d), e),
             r = self(self, a, add(f, h, -1)), w = self(self, d, add(g, e, -1)),
             t = self(self, add(a, b), h), j = self(self, add(c, a, -1), add(e, f)),
             k = self(self, add(b, d, -1), add(g, h));
        Matrix z(2 * m, vl(2 * m));
        for (int i = 0; i < m; i++)
            for (int l = 0; l < m; l++) {
                z[i][l] = p[i][l] + w[i][l] - t[i][l] + k[i][l];
                z[i][l + m] = r[i][l] + t[i][l];
                z[i + m][l] = q[i][l] + w[i][l];
                z[i + m][l + m] = p[i][l] - q[i][l] + r[i][l] + j[i][l];
            }
        return z;
    };
    auto z = rec(rec, x, y);
    z.resize(n);
    for (auto& row : z) row.resize(n);
    return z;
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
    auto c = strassen({{1, 2}, {3, 4}}, {{5, 6}, {7, 8}});
    for (const auto& row : c) show(row);
    return 0;
}
```

**运行结果**　每行是乘积矩阵的一行，左上角由 1×5+2×7=19 得到。

```text
19 22
43 50
```

</details>

#### 21 快速傅里叶变换

**题目**　给长 n 的系数向量 a，n 为 2 的幂，取 ω=exp(2πi/n)。求多项式在 1,ω,…,ωⁿ⁻¹ 上的值，并说明如何做卷积。

> **练习来源**　课件 03 第 36–45 页　·　[回看讲解](#数值分治怎样少做一次乘法)

> **先想一步 / Try first:** 将四项多项式按幂的奇偶分两组。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 离散傅里叶变换把系数表示变成在一组单位根上的取值表示。在同一组点上，多项式相乘只需逐点相乘。

1. 偶次与奇次系数分开递归，同一对子结果可合出两个频点。

**计算、证明与边界核对**

1. 偶组只含平方变量，奇组还要在外面乘一次原变量。代入相反的两个点时偶组不变，奇组恰变号，因而一次递归可供两格使用。

**题目解析（Step-by-step analysis）**　拆开偶次和奇次项后，两个子多项式都以 x² 为自变量。x 和 −x 的平方相同，所以算出一组子问题就能同时生成两个取值。逆变换把根取共轭并按长度归一化。

先用 $x=1$和 $x=−1$理解蝶形运算，一个取偶项和加奇项和，一个取两者之差。做卷积时，(1+2x)(2+3x) 有三项，若只用两个取值，最高次项会绕回常数项，故至少补到长度 4。

**参考解答（Worked solution）**　写成 `A(x)=E(x²)+xO(x²)`，其中 E 收偶数下标系数，O 收奇数下标系数。递归计算它们在半长单位根上的值。长度 1 原样返回。对 $k=0$…n/2−1，令 t=ω^k·O[k]，输出 E[k]+t 和 E[k]−t，分别放到 k 与 k+n/2。因为后一个根恰好取反，平方后两者相同。

例如 [1,2,3,4] 的偶组变换为 [4,−2]，奇组为 [6,−2]，按上述正号约定输出 **[10,−2−2i,−2,−2+2i]**。递推 2T(n/2)+$\Theta(n)$，时间 $\Theta(n \log n)$。线性卷积先补零到至少两长度之和减 1 的二次幂，分别变换、逐点乘，再用逆根做变换并除以 n。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　正变换使用正角。逆变换在每层除以 2，合起来就是除以 n。卷积输入按幂次从低到高排列。

```cpp
#include <cmath>
#include <complex>
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

using Spectrum = vector<complex<double>>;

void fft(Spectrum& a, bool inverse = false) {
    int n = a.size();
    if (n < 2) return;
    Spectrum even(n / 2), odd(n / 2);
    for (int i = 0; i < n / 2; i++) {
        even[i] = a[2 * i];
        odd[i] = a[2 * i + 1];
    }
    fft(even, inverse);
    fft(odd, inverse);
    auto unit = polar(1.0, (inverse ? -2 : 2) * acos(-1.0) / n);
    complex<double> w = 1;
    for (int i = 0; i < n / 2; i++) {
        a[i] = even[i] + w * odd[i];
        a[i + n / 2] = even[i] - w * odd[i];
        w *= unit;
    }
    if (inverse)
        for (auto& z : a) z /= 2;
}

Spectrum convolution(Spectrum a, Spectrum b) {
    if (a.empty() || b.empty()) return {};
    int m = a.size() + b.size() - 1, n = 1;
    while (n < m) n *= 2;
    a.resize(n);
    b.resize(n);
    fft(a);
    fft(b);
    for (int i = 0; i < n; i++) a[i] *= b[i];
    fft(a, true);
    a.resize(m);
    return a;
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
    auto c = convolution({1, 2}, {2, 3});
    vl coef;
    for (auto z : c) coef.push_back(llround(z.real()));
    show(coef);
    return 0;
}
```

**运行结果**　按从常数项到二次项的顺序输出，表示 2+7x+6x²。

```text
2 7 6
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

[返回总目录](./README.md)　·　[下一章 · 动态规划](./chapter-dynamic-programming.md)
