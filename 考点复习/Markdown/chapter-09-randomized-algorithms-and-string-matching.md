# Chapter 09 — Randomized Algorithms and String Matching

> 中文章节：随机算法与字符串匹配

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-09-randomized-algorithms-and-string-matching.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


把输入固定，运行两次同一个算法。若算法内部要抽签选主元、抽样本或选一个模数，两次可能走过不同的计算过程。分析时先找出随机选择发生在哪一步，再问它究竟影响解的正确性、运行时间，还是估计值的精度。

| 课件中的类别 | 主要关注什么 | 如何描述结果 |
|---|---|---|
| 随机数值算法 | 样本平均与真实量之间的偏差 | 估计值、样本量、误差如何变化 |
| Monte Carlo | 在有限次试验后可能作出错误判断 | 哪个方向会错，错的概率多大 |
| Las Vegas | 一旦返回解，解一定正确 | 期望需要多少次尝试或多少时间 |
| Sherwood | 用随机化减弱特定输入顺序对效率的影响 | 固定输入后对内部随机选择求期望 |

这几类强调的角度可以重叠。先随机洗牌再快排，输出仍须有序，随机化的作用是让输入原来的顺序不容易反复造成极端划分。随机指纹若只比余数，碰撞可能导致误判。给指纹命中的窗口加上逐字符复核，结果就可保证正确，碰撞只会增加工作量。

> **本章材料**　课件 07 第 3–56 页，扫描资料第 3–4 页，期末考试分析第 5.5 节，以及历年抽样、随机选择、指纹和 KMP 题。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[从等概率抽样推到重复试验](#从等概率抽样推到重复试验)　·　[期望线性的随机选择](#期望线性的随机选择)　·　[面积与积分怎样变成样本平均](#面积与积分怎样变成样本平均)　·　[先手推 KMP 的回退，再看怎样复用](#先手推-kmp-的回退再看怎样复用)　·　[指纹相等为什么还要验证](#指纹相等为什么还要验证)　·　[另外两种随机化的保证](#另外两种随机化的保证)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 四类随机算法与随机 Select](#01-四类随机算法与随机-select) · [02 随机算法和近似算法有什么异同](#02-随机算法和近似算法有什么异同) · [03 等概率抽两个物体](#03-等概率抽两个物体) |
| **Core practice / 核心** | [04 估计 π 和定积分](#04-估计-π-和定积分) · [06 用快速模幂检验 561 的素性](#06-用快速模幂检验-561-的素性) · [07 手算 KMP 的 next 表](#07-手算-kmp-的-next-表) |
| **Advanced / 提高** | [05 随机点能证明函数恒为零吗](#05-随机点能证明函数恒为零吗) · [08 用随机指纹比较长串并寻找子串](#08-用随机指纹比较长串并寻找子串) |
| **Extension / 拓展** | [09 用随机化加速平面最近点对](#09-用随机化加速平面最近点对) |

### 从等概率抽样推到重复试验

从 A、B、C、D 四个物体中无放回抽两个。第一次有四个等可能结果，第二次只在剩余三个中等概率选一个。抽到先 A 后 C 的概率为 1/12，若只要求最后是 A 和 C，次序还可以相反，概率是 1/6。推广到 n 个物体，指定有序对为 1/[n(n−1)]，指定无序对为 2/[n(n−1)]。

若两次都从原范围抽，碰到重复就简单把第二个换成固定位置，会让部分结果过多。可把第二次的 n−1 个编号依次映射到剩余位置。假如第一次抽中编号 2，第二次的 1、2、3 就依次映射到 1、3、4。每个可选位置只对应一个原编号。

判断复杂函数是否恒为零时，一次发现非零点就足以否定。若每次独立抽到非零点的概率至少为 p，连续 r 次没抽到的概率至多是 (1−p)ʳ。要把漏检率压到 δ 以下，在 0<p<1、0<δ<1 时取 r≥ln(δ)/ln(1−p)，向上取整。没有正的命中概率下界，就不能凭几次全零试验证明恒等。

### 期望线性的随机选择

只求第 k 小时，随机选一个主元 p，将元素分成小于、等于、大于 p 的三组。比较 k 与前两组的累计大小即可决定下一步。相等的一整组占据连续排名，落在这段内就结束。这个判断与抽到哪个主元无关，随机性只改变下一轮还需处理多少元素。

以 100 个互异键为例，主元排名在第 26 到 75 位时，两侧最多 74 个元素。均匀选主元约有一半机会实现这样的缩小。独立地重新选主元时，等到一次好划分平均只要常数轮。每次划分都只扫描当前范围，总期望工作受常数倍的 n+3n/4+(3/4)²n+… 控制，所以为 $O(n)$。连续选到极端排名时，单次完整运行仍可能花 $\Theta(n²)$。

### 面积与积分怎样变成样本平均

在单位正方形里均匀投点。给每个样本一个指示值，落在 x²+y²≤1 内记 1，外面记 0。指示值的期望是四分之一圆的面积 π/4。将样本平均乘 4 就是 π 的估计。若 1000 次中命中 783 次，估计为 3.132。

同样地，若 X 在 [a,b] 上均匀，函数值 g(X) 的期望就是该区间的积分除以 b−a。估计积分时先累加样本函数值并求平均，最后乘区间长度。独立同分布且方差有限时，样本平均的标准误差随 1/√n 缩小。要让典型误差减半，通常要把样本量增到四倍，单次试验的绝对误差并不保证每次都缩小。

### 先手推 KMP 的回退，再看怎样复用

文本中已经匹配了模式串开头的 abab，下一个字符失配。此时末尾的 ab 本身也是模式串开头，已有两个字符仍可用。KMP 预先记录这种最长重合长度，使文本指针不必退回。

以模式串 ababa 为例，π[i] 表示到下标 i 为止的前缀中，最长相同真前后缀的长度。“真”表示不能把整个前缀本身拿来比较。

| 已读前缀 | 最长相同真前后缀 | π 值 |
|---|---|---:|
| a | 空 | 0 |
| ab | 空 | 0 |
| aba | a | 1 |
| abab | ab | 2 |
| ababa | aba | 3 |

若已匹配 j 个字符，尝试用新字符接到 P[j]。失败则令 j=π[j−1]，再试同一个文本字符。若仍失败就继续缩短，直至能接上或退到 0。每个字符最多让 j 新增 1，回退消耗此前的增长量，所以总匹配时间 $O(n)$，建表 $O(m)$。课件用失配位置编号时，$next[0]=−1$，next[j]=π[j−1]。手算前先声明是哪一张表。

### 指纹相等为什么还要验证

二进制串可以逐位计算 h=(2h+新位) mod p。等长串若指纹不同，原串一定不同。若相同，两串也可能相差 p 的整倍数。比如模 5 时，001 和 110 都得到 1。若从 K 个不同素数中均匀选一个，误判只发生在这个素数整除两串数值差时。长度 m 的非零差小于 2ᵐ，至多含 m 个不同素因子，因此碰撞概率至多 min(1,m/K)。

把长度 m 的窗口右移一格，旧首位 b 的权重为 2^(m−1)。先减去它，再乘 2 加上新位，最后取模。预先算出最高位的模值，每个窗口就能在常数次模运算内更新。命中后逐字复核可以保证准确，在大量碰撞或大量真匹配时，复核总代价仍可能达到 $O(nm)$。

### 另外两种随机化的保证

**最近点对。** 随机抽取部分点得到的最近距离是全体最近距离的上界。以此为格宽，相距更近的一对不会越过一整格，所以检查同格与邻格不会漏解。但样本距离不能直接保证每格很少有点。随机增量法维护已插入点的精确最近距离 d。每格分成四个半宽小格后，每小格至多容纳一个旧点。第 i 个点让距离严格变小才重建，它必须属于前 i 个点的某一固定最近对，随机次序下概率至多 2/i。重建一次花 $O(i)$，该轮重建的期望开销为 $O(1)$。若取整与哈希查找的期望代价为常数，总期望时间为 $O(n)$。发现重合点时直接返回 0。

**素性检验。** 对奇数 n>3，先把 n−1 写成 2ˢ·d，d 为奇数。给定底数 a，用快速模幂求 aᵈ 的余数，之后按次平方。如果起始余数为 1，或在规定的平方序列中遇到 n−1，这个底数通过。若从非 1 且非 −1 的余数平方得到 1，就出现了素数模下不可能的情况。找到反例即可判合数，只通过一轮不能断定是素数。手算题应把平方链列出，避免只写最后一个余数。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–03 随机选择与抽样](#随机选择与抽样) | 随机性影响耗时还是答案？每个候选被选中的概率相同吗？ | [等概率抽两个物体](#03-等概率抽两个物体) |
| [04–06 数值估计与随机检验](#数值估计与随机检验) | 一次试验能证明什么？重复试验能降低哪种错误的概率？ | [用快速模幂检验 561 的素性](#06-用快速模幂检验-561-的素性) |
| [07–08 字符串匹配](#字符串匹配) | 失配后能复用多长的前缀？指纹相同时是否需要复核？ | [手算 KMP 的 next 表](#07-手算-kmp-的-next-表) |
| [09 随机几何](#随机几何) | 当前最短距离如何限制需要检查的网格？ | [用随机化加速平面最近点对](#09-用随机化加速平面最近点对) |

### 随机选择与抽样

#### 01 四类随机算法与随机 Select

**题目**　简述课程中随机算法的分类及特点（4 分），设计找第 k 小元素的随机算法并分析代价（6 分）。

> **出处**　2022 人工智能应用 Q6 · 10 分 · 课件 07 第 5–9 页 · 课件 07 第 15–20 页　·　[回看讲解](#期望线性的随机选择)
>
> **原题要求**　随机算法分类 4 分。随机选择第 k 小占 6 分，明确要求用自然语言简述并分析时间。

**题目解析（Step-by-step analysis）**　随机选择第 k 小时，把主元看成一个随机排名。划分后，只保留含目标排名的部分。主元落在中间一半时，下一轮最多保留约四分之三的元素。坏划分会出现，连续坏划分的概率却会下降。

[7,2,7,1,9] 选第 3 小。若主元为 7，严格小于它的只有 1、2，两个 7 占据第 3 和第 4 位，已经能回答。若先抽到 1，下一轮应在剩余四个数里找第 2 小，答案不受抽样次序影响。

**参考解答（Worked solution）**

| 类别 | 关注点 | 课程例子 |
|---|---|---|
| 随机数值 | 用样本估计数值，关注误差 | 估 π、积分 |
| Monte Carlo | 允许小概率判断错误 | 字符串指纹 |
| Las Vegas | 给出的结果正确，运行时间随机 | 随机 Select |
| Sherwood | 随机化输入或顺序，减弱坏输入影响 | 洗牌后快排 |

选一个均匀随机下标，以该值为主元 p，把元素分成小于、等于、大于 p 的 L、E、G 三组。k 从 1 数。k≤|L| 时只在 L 中选第 k 小。若 |L|<k≤|L|+|E| 就返回 p。否则进入 G，减去前两组的大小。单元素直接返回。三组顺序保证秩变换不变。

例如 [7,2,7,1,9] 找第 3 小，选 7 作主元，小于它有 2 个，等于它有 2 个，立刻返回 **7**。至少约一半主元秩落在中间一半，遇到这种划分后规模最多为原来的约 3/4。平均常数轮就有一次这样的缩小，总代价为几何级数，期望 $\Theta(n)$。连续选极值最坏 $\Theta(n²)$。迭代原地三路划分只需 $O(1)$ 额外空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　第 k 小的 k 从 1 开始。原题按自然语言描述，下面用三路划分演示，原地修改 a。

```cpp
#include <iostream>
#include <random>
#include <stdexcept>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

int randomSelect(vi& a, int k, mt19937& rng) {
    if (k < 1 || k > int(a.size())) throw out_of_range("k");
    int l = 0, r = a.size();
    --k;
    while (true) {
        int pivot = a[uniform_int_distribution<int>(l, r - 1)(rng)];
        int i = l, m = l, j = r;
        while (m < j) {
            if (a[m] < pivot)
                swap(a[i++], a[m++]);
            else if (a[m] > pivot)
                swap(a[m], a[--j]);
            else
                ++m;
        }
        if (k < i)
            r = i;
        else if (k >= j)
            l = j;
        else
            return pivot;
    }
}

int main() {
    vi a{7, 2, 7, 1, 9};
    mt19937 rng(42);
    cout << randomSelect(a, 3, rng) << endl;
    return 0;
}
```

**运行结果**　两个 7 分别占第 3、4 位，随机选主元不改变第 3 小的值。

```text
7
```

</details>

#### 02 随机算法和近似算法有什么异同

**题目**　比较两者，并判断“随机算法可能得到最优解”。

> **出处**　2015 秋 Q1 · 7 分 · 2019 南京 Q1e · 2 分　·　[回看讲解](#算法概念)
>
> **原题要求**　2015 秋问相同点与不同点，2019 南京判断随机算法能否得到最优解。

**题目解析（Step-by-step analysis）**　分开问两个问题。一是固定输入反复执行时，路径或结果是否会随随机选择变化。二是输出必须精确，还是只需满足某个与最优值相关的界。前者用概率和期望描述，后者用近似比描述。

随机选主元的快速排序走过的划分过程可以不同，最终仍需给出正确排序。确定性的双机调度也可能只承诺近似比。要回答能否得到最优解，可举随机排列后枚举所有可行方案、保留最好者这一直接例子。

**参考解答（Worked solution）**

**判断为真**。两者都常用于降低计算代价，都需要说明可以给出什么保证。随机算法在运行中使用随机选择，可分析出错概率或期望时间，例如随机 Select 返回的秩是准确的。近似算法针对优化问题，关心可行解与最优值的最坏比例，比如双机列表调度的 3/2。近似算法可以完全确定，也可能随机化，两类可以重叠。

**答题要点**　随机性描述做选择的方式，近似比描述结果质量。既随机又近似的算法也存在。

#### 03 等概率抽两个物体

**题目**　给 n 个不同物体，计算抽到指定两个物体的概率，给出等概率选出两个不同物体的思路和伪代码。

> **出处**　2019 南京 Q8 · 10 分 · 课件 07 第 9 页　·　[回看讲解](#从等概率抽样推到重复试验)
>
> **原题要求**　明确要求概率分析、算法思想和伪代码。卷面保留下面的伪代码与均匀性证明。

**题目解析（Step-by-step analysis）**　第一次从 n 个下标均匀抽一个。第二次只从 n−1 个编号中抽，把不小于第一个下标的编号整体后移一位。这个映射无重复、无遗漏，每个剩余物体得到相同概率。

取四个物体 A、B、C、D。第一次抽到 B 时，第二次的三个编号要分别映射到 A、C、D。抽到 B 再 C 的概率是 1/12，先 C 后 B 也有 1/12。问无序组合时把两项加起来。

**参考解答（Worked solution）**　假设 $n≥2$，随机整数接口在闭区间上均匀且两次调用独立。数组从 1 开始。

```text
i = UniformInt(1,n)
j = UniformInt(1,n−1)
if j ≥ i: j += 1
return {A[i],A[j]}
```

映射 j 跳过 i，剩余每个位置恰有一个原像。给定有序对的概率是 1/[n(n−1)]，指定无序对有两种次序，故概率为 **2/[n(n−1)]**。例如 $n=4$时 6 对各为 1/6。单个指定物体入选的概率为 2/n。时间、额外空间均 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　函数返回两个不同下标。生成器从外部传入，多次抽样沿用同一个生成器。

```cpp
#include <iostream>
#include <random>
#include <stdexcept>
#include <utility>

using namespace std;
using pii = pair<int, int>;

pii drawTwo(int n, mt19937& rng) {
    if (n < 2) throw invalid_argument("n");
    int i = uniform_int_distribution<int>(0, n - 1)(rng);
    int j = uniform_int_distribution<int>(0, n - 2)(rng);
    if (j >= i) ++j;
    return {i, j};
}

int main() {
    mt19937 rng(42);
    auto [i, j] = drawTwo(4, rng);
    cout << i << " " << j << endl;
    return 0;
}
```

**运行结果**　这里输出从 0 开始的两个不同下标，固定随机种子便于复现单次抽样。

```text
2 0
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 数值估计与随机检验

#### 04 估计 π 和定积分

**题目**　如何用均匀随机点估计 π？如何计算 a 到 b 上函数 g 的积分？

> **练习来源**　课件 07 第 10–14 页　·　[回看讲解](#面积与积分怎样变成样本平均)

**题目解析（Step-by-step analysis）**　把“是否落在圆内”编码成 0 或 1，它的样本平均就是命中频率。一般函数可直接对函数值求平均，再乘区间长度。这样即使函数值有负数，也能自然得到带符号的积分。

单位正方形内的四分之一圆面积是 π/4，所以命中比例还要乘 4。再用常函数 $g(x)=2$、区间 [0,3] 检查第二个公式，平均值为 2，积分应是 6，漏乘区间长度就会出错。

**参考解答（Worked solution）**　在单位正方形独立均匀投 n 个点，落在 x²+y²≤1 内有 k 个。四分之一圆的面积为 π/4，故 **4k/n** 是 π 的无偏估计。例如命中 785/1000，估计为 3.14。

对积分令 X 在 [a,b] 上均匀，E[g(X)] 等于积分除以 b−a。返回 `(b−a)·Σg(Xᵢ)/n`。独立同分布且方差有限时，标准误差随 1/√n 缩小，样本翻四倍才约减半。一次函数求值按常数计，时间 $O(n)$，累计求和空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　n 为正样本数。estimatePi 在单位正方形内投点，integralMC 计算区间上的样本均值再乘区间长度。

```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <random>

using namespace std;

double estimatePi(int n, mt19937& rng) {
    uniform_real_distribution<double> u(0, 1);
    int count = 0;
    for (int i = 0; i < n; i++) {
        double x = u(rng), y = u(rng);
        if (x * x + y * y <= 1) count++;
    }
    return 4.0 * count / n;
}

double integralMC(double a, double b, int n, function<double(double)> g, mt19937& rng) {
    uniform_real_distribution<double> u(a, b);
    double sum = 0;
    for (int i = 0; i < n; i++) sum += g(u(rng));
    return (b - a) * sum / n;
}

int main() {
    mt19937 rng(42);
    cout << estimatePi(50000, rng) << endl;
    cout << integralMC(0, 3, 5, [](double) { return 2.; }, rng) << endl;
    return 0;
}
```

**运行结果**　第一行是投点估计，第二行用常函数核验积分。随机估计不要求每次与下面的小数相同。

```text
3.14016
6
```

</details>

#### 05 随机点能证明函数恒为零吗

**题目**　在区域 D 中抽若干个点，检查复杂函数 f 是否恒为零。结论有多可靠？

> **练习来源**　课件 07 第 3 页　·　[回看讲解](#从等概率抽样推到重复试验)

**题目解析（Step-by-step analysis）**　若每次独立抽样发现反例的概率至少为 p，单次漏检概率至多 1−p。只有每次都漏掉才会错过非零区域，所以把各次概率相乘。这里 p 由函数和抽样分布共同决定。

若非零区域占均匀抽样范围的一成，连续 30 次没发现它的概率至多 0.9³⁰，约 4.24%。若函数只在某一个点非零，连续均匀分布命中该点的概率为零，重复再多次也无法给出同样保证。

**参考解答（Worked solution）**　只要一次取值非零，就已找到反例。若非零区域在抽样分布下的概率至少为 p>0，独立抽 n 次都没碰到的概率至多 (1−p)ⁿ。若没有这个前提，单靠全零样本不能保证恒等，尤其非零集合可能只有一个点。

函数遇到绝对值超过 eps 的样本就返回它。若 eps>0，检验的事件也相应改成 |f(x)|>eps。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　由 sample 负责按要求在区域中独立取样。找到反例时返回该点，否则返回 nullopt，含义仅为本次未检出。

```cpp
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <optional>
#include <random>

using namespace std;

template <class Sample, class Function>
auto nonzeroWitness(int n, Sample sample, Function f, double eps = 0)
    -> optional<decltype(sample())> {
    for (int i = 0; i < n; i++) {
        auto x = sample();
        if (abs(f(x)) > eps) return x;
    }
    return nullopt;
}

int main() {
    mt19937 rng(42);
    uniform_int_distribution<int> draw(-5, 5);
    auto x =
        nonzeroWitness(10, [&]() { return draw(rng); }, [](int v) { return v * v; });
    if (x)
        cout << "x = " << *x << ", f(x) = " << *x * *x << endl;
    else
        cout << "未找到反例" << endl;
    return 0;
}
```

**运行结果**　输出一个使平方函数非零的抽样点及其函数值。

```text
x = 1, f(x) = 1
```

</details>

#### 06 用快速模幂检验 561 的素性

**题目**　先说明怎样算 a^41 mod n。再用底数 7 检验 561，解释为何只看费马等式不够。

> **练习来源**　课件 07 第 47–56 页　·　[回看讲解](#另外两种随机化的保证)

**题目解析（Step-by-step analysis）**　指数每多读一个二进制位，就相当于把旧指数乘二再加这一位。对应到幂值，先平方，若新位为 1 再乘底数。每步取余不会改变最终余数，同时能控制中间整数大小。

41 可以写成 32+8+1。对 561，先把 560 中的 2 全部提出，得到奇数 35。观察 7 的 35、70、140、280 次幂，若某个余数既非 1 也非 −1，平方却得到 1，就找到了合数证据。

**参考解答（Worked solution）**　41 的二进制为 101001。结果从 1 开始，每读一位先平方，遇 1 再乘 a，每步取模。指数依次为 1、2、5、10、20、41，共 $O(\log 41)$ 次量级的模乘。一般指数 m 需 $O(\log m)$ 次。

对奇数 n>3 写 n−1=2^s·d，d 为奇数。先算 $x=a^d mod n$。若 $x=1$或 n−1，本轮通过。否则再平方至多 s−1 次，见 n−1 则通过，始终未见则判合数。

561−1=2⁴×35。底数 7 的余数依次为 **241、298、166、67**，都不是 560，首项也不是 1，故 561 是合数。再平方 67 得 1，说明仅检查 7^560≡1 会漏掉。素数模下 x²=1 只有 ±1 两根。每轮 $O(\log n)$ 次模乘，多轮通过只表示可能为素数。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　模数为正的 32 位整数，乘法使用 64 位。对奇数 n>3 选 2≤$a≤n−2$，返回 true 只表示通过这一轮。

```cpp
#include <iostream>

using namespace std;
using ll = long long;

ll modPow(int a, int e, int n) {
    ll result = 1 % n, x = a % n;
    while (e) {
        if (e & 1) result = result * x % n;
        x = x * x % n;
        e >>= 1;
    }
    return result;
}

bool passesRound(int n, int a) {
    if (n < 4) return n >= 2;
    if (n % 2 == 0) return false;
    int d = n - 1, s = 0;
    while (!(d & 1)) {
        d /= 2;
        s++;
    }
    ll x = modPow(a, d, n);
    if (x == 1 || x == n - 1) return true;
    for (int i = 1; i < s; i++) {
        x = x * x % n;
        if (x == n - 1) return true;
    }
    return false;
}

int main() {
    cout << modPow(7, 560, 561) << endl << boolalpha << passesRound(561, 7) << endl;
    return 0;
}
```

**运行结果**　第一行是费马等式中的余数，第二行表示底数 7 没有通过更强的检验。

```text
1
false
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 字符串匹配

#### 07 手算 KMP 的 next 表

**题目**　判断长度 m 的模式串能否用 $O(\log m)$ 时间显式算完 next 表。说明如何求表并匹配长 n 的文本。试算模式 ababcababax，再将倒数第二个字符改为 e。

> **出处**　2018 秋 Q1b · 2 分 · 课件 07 第 29–39 页 · 扫描资料第 3 页　·　[回看讲解](#先手推-kmp-的回退再看怎样复用)
>
> **作答提示**　2018 年判断题只考 next 表的构造时间。手算和匹配属于课件练习。

**题目解析（Step-by-step analysis）**　例如 abab 的最长相同真前后缀是 ab。若匹配完 abab 后下一字符失配，末尾 ab 已经吻合，可以把已匹配长度从 4 降到 2，再用当前文本字符试一次。文本指针无需退回。

先区分以结尾位置编号的前缀函数和以失配位置编号的 next。求 next[10] 只看前十个字符，最后的 x 还没参与。将倒数第二个字符改成 e 会破坏原来的公共后缀，因此最后一格需要重算。

**参考解答（Worked solution）**

**错**，输出 m 个表项就要 $\Omega(m)$。先用 π[i] 表示 P[0..i] 的最长相等真前后缀长度。

```text
π[0] = 0
for i = 1 … m−1:
    j = π[i−1]
    while j > 0 and P[i] ≠ P[j]: j = π[j−1]
    if P[i] == P[j]: j += 1
    π[i] = j
```

该模式 π 为 **[0,0,1,2,0,1,2,3,4,3,0]**。课件用失配位置作下标，$next[0]=−1$，next[j]=π[j−1]，因此 next 为 **[−1,0,0,1,2,0,1,2,3,4,3]**。

第 10 号位置失配前已经读完 ababcababa，最长相同真前后缀为 aba，长度 3。换成 ababcababex，读到 e 后没有非空公共前后缀，next[10] 改为 0。

匹配时令 $j=0$，逐个读文本字符，用同样的 while 回退和 if 前进，$j=m$就找到一次，接着置 j=π[m−1] 可继续找重叠匹配。每次回退都严格减少 j，总下降不超过总增长。建表 $\Theta(m)$，匹配 $O(n)$，额外空间 $O(m)$。空模式可直接返回起点。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　prefixTable 求 π，failureTable 转成课件的 next。kmp 返回所有匹配的起始下标，允许重叠。

```cpp
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

using namespace std;
using vi = vector<int>;

vi prefixTable(const string& p) {
    vi pi(p.size());
    for (int i = 1, j = 0; i < int(p.size()); i++) {
        while (j && p[i] != p[j]) j = pi[j - 1];
        if (p[i] == p[j]) j++;
        pi[i] = j;
    }
    return pi;
}

vi failureTable(const string& p) {
    vi pi = prefixTable(p), next(p.size(), -1);
    for (int j = 1; j < int(p.size()); j++) next[j] = pi[j - 1];
    return next;
}

vi kmp(const string& text, const string& p) {
    if (p.empty()) return {0};
    vi pi = prefixTable(p), ans;
    int m = p.size();
    for (int i = 0, j = 0; i < int(text.size()); i++) {
        while (j && text[i] != p[j]) j = pi[j - 1];
        if (text[i] == p[j]) j++;
        if (j == m) {
            ans.push_back(i - m + 1);
            j = pi[j - 1];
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
    show(failureTable("ababcababax"));
    show(failureTable("ababcababex"));
    show(kmp("aaa", "aa"));
    return 0;
}
```

**运行结果**　前两行是修改前后的 next，第三行是 aa 在 aaa 中重叠出现的两个起始下标。

```text
-1 0 0 1 2 0 1 2 3 4 3
-1 0 0 1 2 0 1 2 3 4 0
0 1
```

</details>

#### 08 用随机指纹比较长串并寻找子串

**题目**　两个长二进制串如何用短消息检验相等？将这一思想用于长 n 文本中查找长 m 的模式。

> **练习来源**　课件 07 第 21–28 页 · 扫描资料第 4 页　·　[回看讲解](#指纹相等为什么还要验证)

**题目解析（Step-by-step analysis）**　逐位读二进制串时，旧数乘 2 再加新位即可。滑动固定宽度的窗口时先减掉最高位贡献，再乘 2 并补入新位。对碰撞敏感的任务可以在余数相同时逐字符复核。

取模数 3，001 表示 1，100 表示 4，两者余数都为 1，说明哈希命中还需核验。文本 010101 中查 010 时，起点 0 和 2 的窗口有重叠，扫描仍应每次只向右移一位。

**参考解答（Worked solution）**　先比较长度。双方约定随机素数 p，把各串视为二进制数，逐位计算 `h=(2h+bit) mod p`。只需比较余数。若原数之差非零，只有 p 整除这个差才会误判。若在 K 个不同素数中均匀选一个，长度 m 的非零差绝对值小于 2^m，至多有 m 个不同素因子，碰撞概率至多 min(1,m/K)。

对一般字符选进制 B。用多项式哈希，窗口首字符值 x、下一字符 y，右移后 `h′=((h−x·B^(m−1))·B+y) mod p`。预先算好高位权，负余数要规范化。主扫描 $O(n+m)$。仅用哈希可能误报，命中后逐字核实则保证正确，极端碰撞最坏 $O(nm)$。

课件实例 $X=maintenance$，$Y=ten$。依次滑过 mai、ain、int、nte，第五个窗口 ten 匹配，起点按 0 起算为 4，按 1 起算为 5。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　p 为双方预先选定的随机素数，字符串只含 0 和 1。查找时对命中的窗口逐字符复核。

```cpp
#include <iostream>
#include <string>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

ll fingerprint(const string& bits, int p) {
    ll h = 0;
    for (char c : bits) h = (2 * h + (c - '0')) % p;
    return h;
}

vi bitMatches(const string& text, const string& pattern, int p) {
    int m = pattern.size(), n = text.size();
    if (!m) return {0};
    if (m > n) return {};
    ll goal = fingerprint(pattern, p), h = fingerprint(text.substr(0, m), p), power = 1;
    for (int i = 1; i < m; i++) power = 2 * power % p;
    vi ans;
    for (int i = 0; i + m <= n; i++) {
        if (h == goal && text.compare(i, m, pattern) == 0) ans.push_back(i);
        if (i + m < n)
            h = (2 * (h - (text[i] - '0') * power + p) + text[i + m] - '0') % p;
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
    show(bitMatches("010101", "010", 3));
    return 0;
}
```

**运行结果**　下标 0 和 2 的窗口均经逐字符核验。

```text
0 2
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 随机几何

#### 09 用随机化加速平面最近点对

**题目**　课件从样本求距离 δ，再按 δ 划网格。为什么不会漏掉最近点对？怎样得到期望线性的一种实现？

> **练习来源**　课件 07 第 40–44 页　·　[回看讲解](#另外两种随机化的保证)

**题目解析（Step-by-step analysis）**　以已知最近距离 δ 为格宽。若两个点的距离小于 δ，横纵方向相差都小于 δ，因此格号在两个方向上最多各差一格。新点只需检查自身和周围八格。若最短距离变小，旧网格才需要重建。

先区分两种 δ。样本距离是全集最优值的上界，能保证候选不漏，却未限制所有未采样点的密度。增量算法用的是已插入点的精确距离，才能约束每格已有点数，再用随机次序分析重建频率。

**参考解答（Worked solution）**　样本只是全集的一部分，样本最短距离 δ 不小于真实最短距离。若 δ=0 即可结束。以 δ 为格宽，距离小于 δ 的两点在横纵方向上都至多差一个格，检查本格和周围八格即可。课件抽约 √n 个点来确定初始尺度。只靠这个上界无法直接断言每格常数个点。

**便于证明的随机增量写法**　随机打乱，前两个点的距离初始化 δ。维护已插入点的精确最近距离与网格。每来一个点，先在九格里比较。若距离变小就按新 δ 重建网格，否则只插入。每格分成四个半宽小格，每小格至多一个旧点，故查询只比常数次。

对前 i 点固定选定一对最近点。若第 i 点使距离严格变小，它必是该对的端点，概率至多 2/i。重建费 $O(i)$，期望每轮 $O(1)$。在常数时间取整和期望常数哈希假设下总期望 $O(n)$，空间 $O(n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　随机增量网格法，返回距离与点对。输入至少两点，坐标除以格宽后的格号须能放入 ll。

```cpp
#include <algorithm>
#include <cmath>
#include <cstddef>
#include <functional>
#include <iostream>
#include <iterator>
#include <random>
#include <tuple>
#include <unordered_map>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using Point = pair<double, double>;

tuple<double, Point, Point> randomNearest(vector<Point> a, mt19937& rng) {
    shuffle(a.begin(), a.end(), rng);
    Point first = a.at(0), second = a.at(1);
    auto dist = [](Point x, Point y) {
        return hypot(x.first - y.first, x.second - y.second);
    };
    double d = dist(first, second);
    using Cell = pair<ll, ll>;

    struct Hash {
        size_t operator()(Cell p) const {
            return hash<ll>{}(p.first) * 1000003ULL + hash<ll>{}(p.second);
        }
    };

    unordered_map<Cell, vector<Point>, Hash> table;
    auto cell = [&](Point p) -> Cell {
        return {ll(floor(p.first / d)), ll(floor(p.second / d))};
    };
    if (d == 0) return {d, first, second};
    table[cell(first)].push_back(first);
    table[cell(second)].push_back(second);
    for (int i = 2; i < int(a.size()); i++) {
        auto [x, y] = cell(a[i]);
        double old = d;
        for (int dx = -1; dx <= 1; dx++)
            for (int dy = -1; dy <= 1; dy++) {
                auto it = table.find({x + dx, y + dy});
                if (it == table.end()) continue;
                for (auto q : it->second) {
                    double w = dist(q, a[i]);
                    if (w < d) {
                        d = w;
                        first = q;
                        second = a[i];
                    }
                }
            }
        if (d == 0) break;
        if (d < old) {
            table.clear();
            for (int j = 0; j < i; j++) table[cell(a[j])].push_back(a[j]);
        }
        table[cell(a[i])].push_back(a[i]);
    }
    return {d, first, second};
}

int main() {
    mt19937 rng(42);
    auto [d, u, v] = randomNearest({{-1, 2}, {4, 4}, {3, 4}}, rng);
    cout << d << endl
         << u.first << " " << u.second << endl
         << v.first << " " << v.second << endl;
    return 0;
}
```

**运行结果**　首行是距离，下面两行是点的坐标。随机顺序不影响最短距离。

```text
1
3 4
4 4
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

[上一章 · 复杂度与摊还分析](./chapter-complexity-and-amortized-analysis.md)　·　[返回总目录](./README.md)　·　[下一章 · NP完全性与近似算法](./chapter-np-completeness-and-approximation.md)
