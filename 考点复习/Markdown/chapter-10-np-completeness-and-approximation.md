# Chapter 10 — NP-Completeness and Approximation

> 中文章节：NP完全性与近似算法

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-10-np-completeness-and-approximation.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


给一张图和一个整数 k，问“能否选不超过 k 个顶点，让每条边都碰到一个选中的点”，这是顶点覆盖的**判定问题**。改成“最少要选几个点”，就得到**优化问题**。前者只答是或否，后者要找最优值，通常还要交出具体方案。

如果别人交来一张选点名单，先检查数量，再扫描每条边的两个端点，就能很快核对它是否合格。没有名单时，直接枚举所有点集却有 2ⁿ 种。这说明找到证据与验证证据是两种不同的工作。某个枚举算法很慢，也不能据此证明不存在更快的算法。

| 类别 | 定义中要抓住的条件 | 如何使用 |
|---|---|---|
| P | 判定问题可由确定性算法在多项式时间内求解 | 给出算法并分析运行时间 |
| NP | 每个肯定实例都有一份长度为多项式、能够在多项式时间内核验的证据 | 写出证据和验证步骤 |
| NP-hard | 每个 NP 问题都能多项式归约到它 | 通常由已知困难问题作起点 |
| NP-complete | 同时属于 NP 且为 NP-hard | 既要验证证据，也要证明困难性 |

P 包含于 NP。若某个 NP 完全问题有多项式时间精确算法，就会推出 $P=NP$。对尚无已知高效精确解法的优化问题，可以转而问“能否快速交出一个一定可行、并能证明不会差太多的方案”。这就是本章后半部分研究的近似算法。

> **本章材料**　课件 08 的 NP 完全性与典型归约，课件 09 的近似比、覆盖、度量旅行商和子集和，以及期末考试分析中的双机调度、装箱与归约判断题。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[怎样判断归约方向](#怎样判断归约方向)　·　[从子句一步步走到集合覆盖](#从子句一步步走到集合覆盖)　·　[为什么数字的每一列可以表示一个约束](#为什么数字的每一列可以表示一个约束)　·　[近似比需要一个与最优值有关的界](#近似比需要一个与最优值有关的界)　·　[覆盖问题的三种证明](#覆盖问题的三种证明)　·　[哪些条件保证近似不会失控](#哪些条件保证近似不会失控)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 四类复杂性概念及其关系](#01-四类复杂性概念及其关系) · [06 近似算法的用途与近似比取值](#06-近似算法的用途与近似比取值) |
| **Core practice / 核心** | [02 五道真题中的四个归约命题](#02-五道真题中的四个归约命题) · [03 从 SAT 到团再到顶点覆盖和集合覆盖](#03-从-sat-到团再到顶点覆盖和集合覆盖) · [05 向负载较小的机器分配任务](#05-向负载较小的机器分配任务) · [09 无权顶点覆盖的两倍近似](#09-无权顶点覆盖的两倍近似) |
| **Advanced / 提高** | [10 七点图的顶点覆盖近似比](#10-七点图的顶点覆盖近似比) · [11 带权顶点覆盖的 LP 舍入](#11-带权顶点覆盖的-lp-舍入) · [12 无权集合覆盖](#12-无权集合覆盖) · [13 集合覆盖为什么选出四个集合](#13-集合覆盖为什么选出四个集合) |
| **Extension / 拓展** | [15 用最小生成树构造旅行商近似解](#15-用最小生成树构造旅行商近似解) · [16 用 Trim 近似求不超过上限的最大子集和](#16-用-trim-近似求不超过上限的最大子集和) |

### 怎样判断归约方向

A≤ₚB 表示有一个多项式时间变换 f，使 x 在 A 中的答案为是，当且仅当 f(x) 在 B 中的答案为是。若手里有 B 的求解器，先变换输入再调用它，就能解 A。因此要证明新问题 B 至少和已知难题 A 一样难，应该把 A 放在左边。

答证明题时先写出原实例如何变成新实例，包括阈值 k 怎样变。接下来从原问题的一份证据构造新问题的证据，再从任意新问题的证据恢复原问题的一份证据。最后统计输出规模和构造时间。缺少反向证明时，新实例可能额外接受本来无解的输入。

若 A 已经 NP 完全且 $B∈NP$，B≤ₚA 由 A 的定义直接成立。若又给出 A≤ₚB，则所有 NP 问题都可先归约到 A，再归约到 B，故 B 也是 NP 完全。推理用到了定义和传递性，单独一条归约一般不能倒过来。

### 从子句一步步走到集合覆盖

先把 SAT 里的“每个子句至少一项为真”变成图里的“从每组挑一个互不冲突的选择”。以 (x∨y∨z)∧(¬x∨w∨y) 为例，各子句建三个顶点。同一组内部不连边，跨组的两个文字只要不互为否定就相连。x 与 ¬x 不能同时为真，所以它们之间没有边。选择 x 和 w 则没有冲突。

推广到 m 个子句，大小 m 的团必须每组取一个顶点，且取出的文字可以同时赋真。反过来，从满足赋值中为每个子句挑一个真文字，任意两者都不冲突，就能形成 m 团。若子句很长，先引入新变量把长子句拆成三文字子句，既保留可满足性，又使构造长度只线性增加。

| 变换 | 元素怎样对应 | 数量条件怎样变 |
|---|---|---|
| 团到独立集 | 对图取补图，原来两两有边的顶点变成两两无边 | 仍取 k 个点 |
| 独立集到顶点覆盖 | 选独立集之外的所有顶点，否则会有一条边两端都在独立集内 | n 个点中至多选 n−k 个 |
| 顶点覆盖到集合覆盖 | 把边作为全集元素，每个顶点代表与它相接的边组成的集合 | 集合个数预算保持不变 |

可以拿三点链 a—b—c 检查最后一步。全集是 {ab,bc}，三个集合分别为 {ab}、{ab,bc}、{bc}。选中间那个集合就覆盖了全部元素，恰好对应选顶点 b。

### 为什么数字的每一列可以表示一个约束

从 3SAT 归约到子集和时，为每个变量准备一列，为每个子句再准备一列。每个变量提供真、假两个候选数，两数在本变量列都写 1，该列目标也为 1，因此必须恰选其中一个。某种赋值能满足哪个子句中的文字，就给相应子句列贡献相应的次数。

让每个子句列目标为 3，并给它两枚可独立选取的单位补数。零个真文字最多补到 2，一个真文字补两次，两个补一次，三个直接达标。变量列最多为 2，三文字子句列最多为 3+2=5，均小于十进制的 10，所以列之间不会互相进位。这个检查保证了逐列讨论的合法性。

### 近似比需要一个与最优值有关的界

对正目标值，按课件约定最小化问题比较 A/OPT，最大化问题比较 OPT/A。这里 A 是算法实际取得的值，OPT 是精确最优值。一次运行的比值只描述这个实例。要证明 ρ 近似，要对所有允许输入证明比值不超过 ρ。

双机调度中，设总处理量为 S，最后完工的作业长度为 p。哪怕完美平分，也需 S/2 时间。该作业不能拆，还必须至少用 p 时间。因此 OPT 同时不小于 S/2 和 p。若总把下一件交给当前较空的机器，最后完工作业开始于 t，分配当时另一台也至少已有 t 的负载，所以 2t≤S−p。代入得到 $A=t+p≤S/2+p/2≤3OPT/2$。再找 [1,1,2] 使比值达到 3/2，就证明了界是紧的。

装箱问题可把所有物品的体积和当作下界。用 Next Fit 时，新箱第一件放不进上一箱，所以相邻两箱的最终用量之和大于 1。将箱子两两成对，便能把总箱数与总体积联系起来。First Fit 会依次检查以前开过的箱子，装入第一个放得下的箱子，允许回填，手算序列可能不同。

### 覆盖问题的三种证明

**互不相交的边提供下界。** 无权顶点覆盖每次取一条未覆盖边，把两个端点都选中。每次促使选点的边互不共享端点，设共选了 m 条。任何覆盖至少要为这些边各出一个点，算法一共拿了 2m 个点，故不超过最优的两倍。

**按首次覆盖收费。** 无权集合覆盖每次取新增覆盖最多的集合。若这次新盖 r 个元素，就给每个收 1/r，恰好收回一次选集成本。看最优解中的一个集合，它还有 k 个元素没覆盖时，贪心本轮至少能盖 k 个。因此这些元素各自第一次被覆盖的收费总和至多是 1+1/2+…+1/|S|。再对最优方案的集合求和，就能得到调和数近似界。

**先松弛再舍入。** 最小化问题把变量从只能取 0、1 放宽到可取 [0,1] 中的任何值，分数最优值不会超过整数最优值。对边 uv，有 xᵤ+xᵥ≥1，至少一个端点达到 1/2。选取所有达到一半的点，既保住可行性，成本也至多放大两倍。若一个元素至多出现在 f 个集合，把阈值改为 1/f 就能得到相同结构的证明。

### 哪些条件保证近似不会失控

**度量旅行商**要求完全图、对称非负距离和三角不等式。最优回路删去一条边后是生成树，所以最小生成树权值不超过最优回路。把树边来回各走一次，总代价是树权两倍。跳过已访问点时用直达边替代绕路，三角不等式保证代价不增加。若图上没有直达边或直达更远，这一步就需要另作论证。

**子集和 Trim**控制的是多轮近似造成的累积误差。按升序保留可达和，若新值 y 不超过上一个保留值 x 的 1+δ 倍，就让 x 代表 y。较小的代表不会使后续加法超出原本可满足的容量，每轮最多损失一个 1+δ 的因子。经过 n 轮，取 δ=ε/n，可得 A≥OPT/(1+δ)ⁿ≥(1−ε)OPT。这里把误差分到每轮，避免把单轮允许的误差直接当成最终误差。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–04 复杂性分类与归约](#复杂性分类与归约) | 如何验证一个候选解？已知难题的实例怎样转成目标问题？ | [五道真题中的四个归约命题](#02-五道真题中的四个归约命题) |
| [05–08 近似比与调度装箱](#近似比与调度装箱) | 总工作量或物品总体积给最优值提供了什么下界？ | [最少买几根单位长度钢材](#07-最少买几根单位长度钢材) |
| [09–14 顶点覆盖与集合覆盖](#顶点覆盖与集合覆盖) | 要覆盖的是边还是元素？能用匹配或分数解得到下界吗？ | [无权顶点覆盖的两倍近似](#09-无权顶点覆盖的两倍近似) |
| [15–16 旅行商与子集和近似](#旅行商与子集和近似) | 缩短路线或删去相近的候选和，会带来多大误差？ | [用最小生成树构造旅行商近似解](#15-用最小生成树构造旅行商近似解) |

### 复杂性分类与归约

#### 01 四类复杂性概念及其关系

**题目**　解释四类问题及联系，任选一个 NP 完全或 NP 困难问题描述。2022 第一问 12 分、举例 4 分。

> **出处**　2015 秋 Q2 · 8 分 · 2016 秋 Q1 · 8 分 · 2022 人工智能应用 Q8 · 16 分 · 课件 08 第 3–12 页　·　[回看讲解](#算法概念)
>
> **原题要求**　解释四类问题及关系。2022 年另需举一个与试卷其他题不同的 NP 完全或 NP 困难问题。

> **先想一步 / Try first:** 拿一份给定顶点名单，检查它是不是团需要检查哪些关系？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 判定问题只要求回答是或否。$P$ 关注能否高效求出答案，NP 关注给出一个肯定答案的证据后能否高效核验。

1. 证明新问题难，要把已知困难问题变成新问题。

**计算、证明与边界核对**

1. 逐对检查名单里的点是否相连，还要检查数量。这个过程说明证据可快速验证，单独这一步不能推出求解也快，更不能直接证明困难性。

**题目解析（Step-by-step analysis）**　以图中是否有 k 团为例，证据是 k 个顶点的编号。核对编号不同，再逐一检查每对是否有边即可。找到这组顶点可能需要大量搜索，但核对只需检查 k(k−1)/2 对。

把四个概念沿两个问题组织。先问它本身能否被多项式时间验证，再问是否所有 NP 问题都可归约到它。举例时要区分“是否存在长度不超过 B 的回路”和“求最短回路”。

**参考解答（Worked solution）**　以下使用判定问题与多项式多对一归约。

| 概念 | 答题要点 |
|---|---|
| P | 确定性算法能在多项式时间内判断是或否。 |
| NP | 对每个“是”实例，存在多项式长度的证书，可用确定性算法在多项式时间内验证。 |
| NP-hard | 所有 NP 问题都可在多项式时间内归约到它。自身可以不在 NP。 |
| NP-complete | 既属于 NP 又是 NP-hard。 |

P 包含于 NP。若任一 NP 完全问题属于 P，则 $P=NP$。目前不能从 NP 完全直接推断已证明不存在多项式算法。

**举例**　团判定问题给无向图 G 和 k，问是否有 k 个顶点两两相邻。证书为 k 个不同顶点，查所有点对只需 $O(k²)$ 次邻接查询。下文从 3SAT 给出困难性证明。求最大团大小是相应优化问题，通常称 NP-hard。

**答题要点**　证明某个判定问题 NP 完全，要同时证明可多项式验证和 NP 困难。仅证明困难性还差一个条件。

#### 02 五道真题中的四个归约命题

**题目**　① A 为 NP 完全，$B∈NP$，已知 A≤ₚB，能否推出 B≤ₚA？② P 问题能否多项式验证？③ k 团可否归约到集合覆盖？④ 两个 NP 完全问题能否互相归约？

> **出处**　2017 秋 Q2 · 10 分 · 2018 秋 Q1c · 2 分 · 2019 南京 Q1b · 2 分 · 2019 南京 Q1c · 2 分 · 2020 南京 Q1c · 2 分 · 课件 08 第 8–10 页　·　[回看讲解](#怎样判断归约方向)
>
> **原题要求**　按命题判断归约方向，注意给定条件和定义中已经成立的部分。

> **先想一步 / Try first:** 先遮住 $A$ 能归约到 $B$ 这个额外条件，单凭 $A$ 完全和 $B$ 属于 NP 能推出什么？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. $A\le _{p}B$ 表示能用多项式时间把 $A$ 的实例转换成 $B$ 的实例，且两者是非答案相同。若会解 $B$，就能借它解决 $A$。

**计算、证明与边界核对**

1. 所有 NP 问题都能归约到 $A$，因此 $B$ 到 $A$ 已成立。若再给 $A$ 到 $B$，才可把 $A$ 的困难性传给 $B$。要分清用了哪条前提。

**题目解析（Step-by-step analysis）**　箭头沿转换方向画，解题能力可沿箭头反向使用。若 B 可高效求解，则 A 也可高效求解。若 A 已知困难，则困难性沿箭头传给 B。两个转换接起来仍为多项式时间。

第一问不能单靠反转箭头回答。应重新使用 A 为 NP 完全的定义，既然 B 属于 NP，B 就能归约到 A。其余小问分别检查验证器、具体构造和两个完全问题的定义。

**参考解答（Worked solution）**

**四个命题均成立**。① 对应 2017 Q2、2018 Q1c。由于 A 是 NP 完全，任一 $B∈NP$已有 B≤ₚA。额外条件 A≤ₚB 还可推出 B 也 NP 完全。② 对应 2019 Q1b，直接运行多项式判定器即可。③ 对应 2019 Q1c，以补图的边作全集，每个顶点对应其关联边集合。原图有 k 团等价于补图有 k 点独立集，其补集就是至多 |V|−k 个点的顶点覆盖，也就是同预算的集合覆盖。④ 对应 2020 Q1c，各自都在 NP 且对方都 NP-hard。

**方向检查**　X≤ₚY 需写出多项式变换 f，满足 x 是 X 的“是”实例当且仅当 f(x) 是 Y 的“是”实例。若有高效 Y 求解器就能解 X，故 Y 至少与 X 一样难。

**答题要点**　A≤ₚB 表示用 B 的求解器可以解决 A。要证明目标问题困难，把已知难题放在箭头左边。

#### 03 从 SAT 到团再到顶点覆盖和集合覆盖

**题目**　怎样从 CNF-SAT 构造 3CNF-SAT，再证明团、顶点覆盖的困难性，并把 k 团归约到集合覆盖？

> **练习来源**　课件 08 第 13–25 页　·　[回看讲解](#从子句一步步走到集合覆盖)

> **先想一步 / Try first:** 画两个子句的两排文字，分别选 $x$ 和非 $x$，能同时满足这两项选择吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 归约证明把原问题中的每个合法选择编码到另一个问题中。构造要在多项式时间内完成，并同时保留有解和无解的情况。

**计算、证明与边界核对**

1. 它们冲突，不能连边。团必须跨不同子句取相容文字。再转到补图时，团变独立集，取顶点补集才得到覆盖，阈值也随之改变。

**题目解析（Step-by-step analysis）**　先明确每个新对象代表什么。子句中的文字对应顶点，能同时为真的跨子句选择对应边。转到补图后，团变为独立集。再把边当成待覆盖元素，顶点就能表示为与它关联的边集合。

四文字子句拆成两个三文字子句，需要一个新变量连接两边。若原四项全假，新变量会被同时要求为真和为假。这一步确保转换没有让无解实例意外变成有解。后续各步都要做同样的双向检查。

**参考解答（Worked solution）**　每一步先明确输入映射，再分别证明两个方向。

1. **化三文字子句**　短子句可重复文字补足。长子句 (a∨b∨c∨d) 换成 (a∨b∨z)∧(¬z∨c∨d)，z 是新变量。原句至少一个真时总能选 z 使两句为真。若四者全假则同时要求 z 和 ¬z。更长子句重复拆分，新增长度线性。
2. **3SAT→团**　m 个子句各建三个文字顶点。只在不同子句之间、且文字不互为否定时连边。取 $k=m$。满足赋值可每句选一个真文字组成团。反之 m 团必各句取一且彼此不矛盾，可同时赋真。构图 $O(m²)$。
3. **团→顶点覆盖**　G 有 k 团等价于补图有大小 k 的独立集，等价于补图有大小至多 |V|−k 的顶点覆盖。因为独立集外的点必须碰到每条边，反过来也成立。补图 $O(V²)$。
4. **顶点覆盖→集合覆盖**　令补图的边为全集，每个顶点对应其关联边集合，预算不变。选点碰到所有边恰等价于选集合覆盖全部元素，构造 $O(V+E补)$。

这些判定问题的证书分别为赋值、顶点表、选中集合表，都能在多项式时间验证。已知 CNF-SAT 为 NP 完全即可沿链得到结论。若出现空子句，直接映射到一个有元素却没有集合可选的无解实例。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入变量个数和若干非空子句，用 ±i 表示第 i 个变量的正负文字。函数把整个归约串起来，返回集合覆盖的元素数、各集合与预算。空子句直接构造无解实例。

```cpp
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using vi = vector<int>;

struct CoverInstance {
    int n;
    vector<vi> sets;
    int budget;
};

CoverInstance cnfToCover(int vars, const vector<vi>& cnf) {
    vi literal;
    for (auto clause : cnf) {
        if (clause.empty()) return {1, {}, 0};
        int first = clause[0], i = 1;
        while (int(clause.size()) - i > 2) {
            int z = ++vars;
            literal.insert(literal.end(), {first, clause[i++], z});
            first = -z;
        }
        int second = i < int(clause.size()) ? clause[i++] : first;
        int third = i < int(clause.size()) ? clause[i] : second;
        literal.insert(literal.end(), {first, second, third});
    }
    int n = literal.size();
    vector<vi> sets(n);
    int edges = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (i / 3 == j / 3 || literal[i] == -literal[j]) {
                sets[i].push_back(edges);
                sets[j].push_back(edges++);
            }
    return {edges, sets, n - n / 3};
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
    auto cover = cnfToCover(4, {{1, 2, 3, 4}});
    cout << cover.n << " " << cover.sets.size() << " " << cover.budget << endl;
    for (const auto& s : cover.sets) show(s);
    return 0;
}
```

**运行结果**　第一行依次为全集大小、集合数和允许选择的集合数。之后每行列出一个集合覆盖的元素编号。

```text
7 6 4
0 1
0 2
1 2 3
3 4 5
4 6
5 6
```

</details>

#### 04 从 3SAT 到子集和

**题目**　用课件的十进制列构造证明子集和判定问题 NP 完全，特别说明为什么不会进位。

> **练习来源**　课件 08 第 26–29 页　·　[回看讲解](#为什么数字的每一列可以表示一个约束)

> **先想一步 / Try first:** 如果一个子句没有任何真文字，单靠两枚补数能否达到该列目标？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 子集和归约把逻辑条件编码成互不干扰的数位。某一列是否恰好达到目标，就在检验一个变量或一个子句的约束。

**计算、证明与边界核对**

1. 按目标 4、补数 1 与 2 的构造，最多补到 3，所以至少有一个真文字。还要检查变量列恰选一项，以及任意选择都不产生进位。

**题目解析（Step-by-step analysis）**　每个变量设置代表真和假的两个数，变量列的目标为 1，迫使恰选其一。每个子句列按被满足的文字数累加，再给两枚只能为该列加 1 的补数。所有列都要保证不会向更高位进位。

若一个子句有两个真文字，只需一枚补数即可凑到 3。三个都真时不补。若一个也不真，即使用完两枚也只能到 2。于是能否凑到 3 恰好刻画了这条子句是否满足。

**参考解答（Worked solution）**　有 n 个变量、m 个子句。每个数有 n+m 列。变量 i 建真、假两个数，都在第 i 个变量列写 1。各子句列写该赋值能满足的本变量文字出现次数。每个子句再建两枚单独在本列为 1 的补数，可分别选择。目标的变量列全是 1，子句列全是 3。

变量列至多 2，子句列原文字贡献至多 3，加补数至多 5，绝不进位。可满足时每个变量选一个赋值数，各子句已有 1 至 3，补齐到 3。反向若恰达目标，则每个变量恰选一种赋值，各子句单靠补数最多 2，所以一定有真文字。构造 2n+2m 个数，每个 n+m 位，规模多项式。选数下标可验证，因此属于 NP 且 NP-hard。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　数字用等宽字符串存储，前 n 列为变量列，后 m 列为子句列。两枚相同的补数有不同下标。

```cpp
#include <array>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

using namespace std;

pair<vector<string>, string> threeSatNumbers(int n,
                                             const vector<array<int, 3>>& clauses) {
    int m = clauses.size();
    vector<string> a(2 * n + 2 * m, string(n + m, '0'));
    for (int i = 0; i < n; i++) a[2 * i][i] = a[2 * i + 1][i] = '1';
    for (int j = 0; j < m; j++) {
        for (int v : clauses[j]) a[2 * (abs(v) - 1) + (v < 0)][n + j]++;
        a[2 * n + 2 * j][n + j] = a[2 * n + 2 * j + 1][n + j] = '1';
    }
    return {a, string(n, '1') + string(m, '3')};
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
    auto [numbers, target] = threeSatNumbers(3, {{1, -2, 3}});
    show(numbers);
    cout << target << endl;
    return 0;
}
```

**运行结果**　第一行是可选的数，末尾两个相同的补数按两个不同位置处理。第二行是目标数。

```text
1001 1000 0100 0101 0011 0010 0001 0001
1113
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 近似比与调度装箱

#### 05 向负载较小的机器分配任务

**题目**　n 个任务处理时间 pᵢ，两台相同机器。任务不可拆，每台同时只做一件，按输入顺序将下一件交给已分配总工时较少的一台。求最坏近似比并证明。

> **出处**　2015 春 Q6 · 10 分　·　[回看讲解](#近似比需要一个与最优值有关的界)
>
> **原题要求**　分析题面给定的列表调度算法，给出最坏近似比及证明。

> **先想一步 / Try first:** 最后完工的任务开始时，另一台机器已分到的总工时能否更少？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 两机列表调度把下一件工作放到当前累计工时较少的机器上。完工时间等于两台机器负载中较大的那个。

1. 取最后完工的任务，用总工时和单个任务长度分别给最优值设下界。

**计算、证明与边界核对**

1. 不能，否则按规则应放到另一台。把开始时刻上界与最后这项的时长相加，再分别用平均负载和最长任务压住，才得到近似保证。

**题目解析（Step-by-step analysis）**　证明近似比要找任何方案都绕不开的下界。两台机器平分总工作量仍需总和的一半，单个任务不能拆分还意味着工期至少等于任意一件的处理时间。两个下界可以分别控制不同项。

盯住最后完工的那件工作，而非输入表中最后出现的一件。它被安排时所选机器已积累 t 时间，另一台至少也有 t。除去这件工作，其余总工时至少 2t。再用小例检验上界能否取到。

**参考解答（Worked solution）**　设总工时 S，最后完工的那个任务长度 p，开始时刻 t。它被分配时另一台负载至少 t，所以 `2t≤S−p`。算法工期 $A=t+p≤S/2+p/2$。任何方案都满足 $OPT≥S/2$且 $OPT≥p$，代入得 **A≤3OPT/2**。

紧例 [1,1,2]。前两件各去一台，最后一件无论放哪台，工期都为 3。最优把两个 1 放一起，另台做 2，工期为 2。故最坏比恰为 **3/2**。时间 $O(n)$，只求工期空间 $O(1)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　按输入顺序逐项分配，返回完工时间和每项任务的机器号。近似比仍需用下界证明。

```cpp
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

pair<ll, vi> listSchedule(const vi& p) {
    ll load[2] = {0, 0};
    vi machine;
    for (int x : p) {
        int k = load[1] < load[0];
        machine.push_back(k);
        load[k] += x;
    }
    return {max(load[0], load[1]), machine};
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
    auto [time, plan] = listSchedule({1, 1, 2});
    cout << time << endl;
    show(plan);
    return 0;
}
```

**运行结果**　第一行给出算法工期，第二行按任务顺序记录机器编号。

```text
3
0 1 0
```

</details>

#### 06 近似算法的用途与近似比取值

**题目**　说明近似算法的必要性，判断“近似比可能小于 1”，并联系相对误差。2022 Q9 第一问占 4 分。

> **出处**　2016 秋 Q2 · 7 分 · 2017 秋 Q3 · 8 分 · 2019 南京 Q1d · 2 分 · 2022 人工智能应用 Q9 · 12 分 · 课件 09 第 3–7 页　·　[回看讲解](#近似比需要一个与最优值有关的界)
>
> **作答提示**　说明为何使用近似算法。判断题按课程使用的近似比定义回答。

> **先想一步 / Try first:** 最小化问题最优值 8，候选值 10，按课件约定哪一个放在分子？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 近似比用一个乘法因子刻画算法值与最优值的距离。相对误差则把绝对差除以最优值。两者的换算随目标方向变化。

**计算、证明与边界核对**

1. 较大的算法值放上面，得 1.25。最大化问题换方向。相对误差的分母仍用最优值，不能把这两个概念直接等同。

**题目解析（Step-by-step analysis）**　先固定正目标值。最小化时算法成本通常较大，把它放分子。最大化时最优收益较大，把最优值放分子。按这一约定，比值等于 1 表示已经最优。

成本 12、最优成本 10 时，近似比为 1.2，相对误差 20%。收益 8、最优收益 10 时，同样是 20% 误差，比值却变为 1.25。先写定义就能避免混用教材中的两种口径。

**参考解答（Worked solution）**　某些大规模优化问题的精确方法开销过大，尤其 NP-hard 问题尚无已知通用多项式精确算法。若业务允许一定偏差，可在可控时间内给出可行解和可证明的最坏质量界。

按课件正目标值约定，最小化取 A/OPT，最大化取 OPT/A，均 ≥1，所以 2019 Q1d 为 **错**。若比值至多 ρ，最小化相对误差至多 ρ−1，最大化至多 1−1/ρ。例如双机调度的近似比为 3/2 时，工期至多比最优工期长 50%。其他教材用完成比例 A/OPT 衡量最大化时口径会不同。

**答题要点**　先注明比例定义，再代入算法值与最优值。最小化与最大化对应的分子、分母正好互换。

#### 07 最少买几根单位长度钢材

**题目**　市场只卖长度 1 的钢材，要切出一批长度 0<aᵢ≤1 的小钢条，每一段不可拼接，忽略切缝。设计算法减少采购根数并证明近似比。

> **出处**　2015 秋 Q7 · 10 分 · 课件 09 第 40 页　·　[回看讲解](#近似比需要一个与最优值有关的界)
>
> **原题要求**　给出算法并分析近似比。原题未指定某一种装箱规则。

> **先想一步 / Try first:** 三段长度均为 0.6，总长度向上取整是几？实际至少买几根？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 一维装箱把每根原料看成容量为 1 的容器。每个需求段必须从同一根原料切出，总长度的向上取整是采购根数下界。

1. 相邻两箱总负载超过一箱容量，配对就能证明上界。

**计算、证明与边界核对**

1. 总长 1.8 只给下界 2。每根放不下两段，实际要 3 根。证明近似界时要解释剩余空间为何无法继续合并。

**题目解析（Step-by-step analysis）**　Next Fit 始终只有一根正在使用的原料。若下一段放不下，就封存当前原料并另开一根。新开那根的第一段和上一根已用部分合起来一定超过 1，这是近似证明所需的关键不等式。

输入 0.6、0.6、0.4、0.4。第二个 0.6 迫使开第二根，接着一个 0.4 填满第二根，最后一段只能开第三根。若重新配成两组 0.6+0.4，两根就够，说明算法确有浪费。

**参考解答（Worked solution）**　每根原料看成一个箱子。用 Next Fit，保留当前一根，下一段能切下就切，否则立即启用新的一根。记录每段在哪根上切。时间 $O(n)$，只数根数空间 $O(1)$。

开下一根的第一段放不进上一根，因此相邻两根的最终用量之和严格大于 1。若用 k 根，总长度 S，则 S>⌊k/2⌋。又 OPT≥⌈S⌉，所以非空输入有 **k≤2OPT−1**，得到绝对 2 近似。空输入为 0。

例 [0.6,0.6,0.4,0.4] 顺序切需 3 根，最优 2 根。原附答直接给降序首次适应的渐近常数，缺少适用条件。考场可采用上面能完整证明的界。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　Next Fit 只看最后一根钢材。返回每一根钢材分到的小段编号，结果长度就是采购根数。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using vi = vector<int>;

vector<vi> nextFit(const vector<double>& a) {
    vector<vi> bins;
    double used = 0;
    for (int i = 0; i < int(a.size()); i++) {
        if (bins.empty() || used + a[i] > 1) {
            bins.emplace_back();
            used = 0;
        }
        bins.back().push_back(i);
        used += a[i];
    }
    return bins;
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
    auto bins = nextFit({.6, .6, .4, .4});
    cout << bins.size() << endl;
    for (const auto& ids : bins) show(ids);
    return 0;
}
```

**运行结果**　先给所用钢材根数，随后每行列出从同一根原料切出的需求段下标。

```text
3
0
1 2
3
```

</details>

#### 08 同截面长方体装箱

**题目**　物体体积均不超过 1，箱子体积为 1，物体与箱子截面相同。如何用较少箱子并分析？这是第二问 8 分。

> **出处**　2022 人工智能应用 Q9 · 12 分 · 扫描资料第 22 页　·　[回看讲解](#近似比需要一个与最优值有关的界)
>
> **作答提示**　给出装箱方法并分析。此题与近似算法概念同属一题，下面也给出严格求最少箱数的办法。

> **先想一步 / Try first:** 同截面物体的高度给出后，还需要同时决定底面如何旋转吗？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 首次适应法保留所有已开箱的剩余容量，每次从最早开的箱子起查找，放入第一个装得下的箱子。

**计算、证明与边界核对**

1. 按同截面且沿高度叠放的模型，只需累加高度。若截面不一致，体积合格也可能放不进去，原一维证明便不够。

**题目解析（Step-by-step analysis）**　同截面让问题只剩一个容量维度。若两个已开箱最终能合在一箱，较晚那箱的第一件在当初也一定放得进早开的箱子，与当时必须开新箱矛盾。这一性质可以用来估计箱数。

顺序为 0.4、0.4、0.6、0.6 时，两个 0.4 会先挤进同一箱，后两件各开一箱。重新配对可用两箱。若题意要求精确最少，可以先把贪心得到的三箱作为搜索上界。

**参考解答（Worked solution）**　相同截面使容量约束简化为一维总长度或总体积。可用 First Fit，依次放入编号最小且剩余容量足够的箱子，找不到才开新箱。维护每箱剩余容量，朴素 $O(n²)$ 时间、$O(n)$ 空间。

任意早开的箱和晚开的箱，其用量之和都大于 1，否则晚开箱第一件原本就能放进早开箱。将相邻箱两两配成组，若用了 k 箱，物品总体积就大于 ⌊k/2⌋，故非空实例 $k≤2OPT−1$。若要求严格最少，可按体积降序回溯，试放入每个不同剩余容量的已有箱或一个新箱，已有箱数达到当前上界则剪枝。精确搜索最坏指数级。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　firstFit 给近似箱数。若必须求最优值，optimalBins 再用这个上界回溯。小数体积若可统一换算成整数，建议用整数容量避免边界舍入误差。

```cpp
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <set>
#include <vector>

using namespace std;

int firstFit(const vector<double>& a) {
    vector<double> used;
    for (double x : a) {
        size_t j = 0;
        while (j < used.size() && used[j] + x > 1) ++j;
        if (j == used.size()) used.push_back(0);
        used[j] += x;
    }
    return used.size();
}

int optimalBins(vector<double> a) {
    sort(a.rbegin(), a.rend());
    int best = firstFit(a);
    vector<double> used;
    auto rec = [&](auto&& self, int i) -> void {
        if (int(used.size()) >= best) return;
        if (i == int(a.size())) {
            best = used.size();
            return;
        }
        set<double> seen;
        for (int j = 0; j < int(used.size()); j++) {
            double old = used[j];
            if (old + a[i] > 1 || !seen.insert(old).second) continue;
            used[j] = old + a[i];
            self(self, i + 1);
            used[j] = old;
        }
        used.push_back(a[i]);
        self(self, i + 1);
        used.pop_back();
    };
    rec(rec, 0);
    return best;
}

int main() {
    vector<double> a{.4, .4, .6, .6};
    cout << firstFit(a) << " " << optimalBins(a) << endl;
    return 0;
}
```

**运行结果**　左边为首次适应法的箱数，右边为回溯得到的精确最优箱数。

```text
3 2
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 顶点覆盖与集合覆盖

#### 09 无权顶点覆盖的两倍近似

**题目**　给无向图，选尽量少的点，使每条边至少有一个端点入选。构造并证明一个 2 近似算法。

> **练习来源**　课件 09 第 8–10 页　·　[回看讲解](#覆盖问题的三种证明)

> **先想一步 / Try first:** 两条代表边若有共同端点，用它们推出最优值至少 2 是否可靠？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 顶点覆盖要让每条边至少接触一个选中的点。匹配是一组端点互不重叠的边，因而给覆盖规模提供下界。

1. 取互不共享端点的边作下界，带权时改用线性规划。

**计算、证明与边界核对**

1. 不可靠，公共端点能一起覆盖。删掉所有与已选端点相接的边，才能保证往后选出的代表边互不相交。

**题目解析（Step-by-step analysis）**　每次任取还没被覆盖的边，把两端都加入答案，并删掉这些端点关联的所有边。下次取的边就不可能与以前挑的边共用端点。最后得到的是无法再加边的极大匹配，证明不要求它是最大匹配。

三点链 0—1—2 上，先取边 0—1 的两端已经覆盖两条边。最优解只取中点 1。这既展示了为什么算法能完成覆盖，也展示了最坏时可能恰用两倍的点。

**参考解答（Worked solution）**　逐边扫描，若两端都尚未选，就把两端一起选入。所有促使我们选点的边构成匹配 M。每条扫描过的边都被覆盖。匹配边不共享端点，任意覆盖至少要 |M| 个点，算法选了 2|M| 个点，故不超过 2OPT。时间 $O(V+E)$。

例如星形图第一次选中心与一个叶子就覆盖全部边，最优只用中心，恰好达到 2 倍。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　按输入顺序处理无向边，若两端都未选，就把两端都加入覆盖。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;
using pii = pair<int, int>;

vi doubleCover(int n, const vector<pii>& edges) {
    vi chosen(n), ans;
    for (auto [u, v] : edges)
        if (!chosen[u] && !chosen[v]) {
            chosen[u] = chosen[v] = 1;
            ans.push_back(u);
            ans.push_back(v);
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
    show(doubleCover(3, {{0, 1}, {1, 2}}));
    return 0;
}
```

**运行结果**　第一条边的两个端点已能覆盖整条三点链，示例按下标输出。

```text
0 1
```

</details>

#### 10 七点图的顶点覆盖近似比

**题目**　给边 ab、bc、cd、ce、de、ef、df、dg，若依次挑 bc、ef、dg，这次结果和最优值各是多少？

> **练习来源**　课件 09 第 9 页　·　[回看讲解](#覆盖问题的三种证明)

> **先想一步 / Try first:** 标出 bc、ef、dg 六个端点，是否有重复？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 一次运行的实际近似比需要知道本例的最优值。要认定某个数就是最优值，既要给出达到它的方案，也要证明任何方案不能更小。

**计算、证明与边界核对**

1. 没有，所以任何覆盖至少要三个点。再找一个大小为三的实际覆盖才能确定最优值。只给下界最多能说明比值不超过 2。

**题目解析（Step-by-step analysis）**　用互不相交的边建立下界，用具体顶点集建立上界。逐边核对覆盖情况时，可以把每条边分给一个已选端点，凡是没有归属的边都说明方案还不完整。

bc、ef、dg 没有共同端点，所以至少选三个点。试取 b、d、e，b 照顾 ab 与 bc，e 处理 ce 与 ef，剩下的 cd、de、df、dg 都碰到 d。这样就能确定分母。

**参考解答（Worked solution）**　选取每条边的两端得到 {b,c,e,f,d,g}，共 6 个点。三条匹配边要求至少选 3 个点，同时 {b,d,e} 已覆盖所有边，因此最优是 **3**，这次比值为 **2**。可逐边检查 b、d、e。若取 b、c、d 则会漏掉 ef。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 doubleCover，再对七个点枚举 128 种子集来核验最优值。返回近似值和精确值。

```cpp
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;
using pii = pair<int, int>;

vi doubleCover(int n, const vector<pii>& edges) {
    vi chosen(n), ans;
    for (auto [u, v] : edges)
        if (!chosen[u] && !chosen[v]) {
            chosen[u] = chosen[v] = 1;
            ans.push_back(u);
            ans.push_back(v);
        }
    return ans;
}

pii coverExample() {
    vector<pii> edges{{1, 2}, {4, 5}, {3, 6}, {0, 1}, {2, 3}, {2, 4}, {3, 4}, {3, 5}};
    int best = 7;
    for (int mask = 0; mask < 128; mask++) {
        bool ok = true;
        for (auto [u, v] : edges)
            if (!(mask >> u & 1) && !(mask >> v & 1)) ok = false;
        if (ok) {
            int cnt = 0;
            for (int i = 0; i < 7; i++) cnt += mask >> i & 1;
            best = min(best, cnt);
        }
    }
    return {int(doubleCover(7, edges).size()), best};
}

int main() {
    auto [approx, optimal] = coverExample();
    cout << approx << " " << optimal << " " << double(approx) / optimal << endl;
    return 0;
}
```

**运行结果**　依次为算法解大小、最优解大小、二者之比。

```text
6 3 2
```

</details>

#### 11 带权顶点覆盖的 LP 舍入

**题目**　每个顶点有非负成本，怎样用分数解得到整数覆盖？另求课件例题 min 5x+4y，约束 5x+5y≥15、x+3y≥5、2x+$y≥5$，x,$y≥0$。

> **练习来源**　课件 09 第 21–29 页　·　[回看讲解](#覆盖问题的三种证明)

> **先想一步 / Try first:** 把 $(2,1)$ 代回三个约束，逐条检查是否可行。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 线性规划松弛允许原本只能取 0 或 1 的变量先取分数。最小化问题放宽约束后，最优值只会更小或保持不变，可作为下界。

**计算、证明与边界核对**

1. 左侧分别为 15、5、5，目标为 14。可行只是上界，还要用约束组合或极点比较证明最优。顶点覆盖的二分之一阈值来自每条边恰有两端。

**题目解析（Step-by-step analysis）**　覆盖一条边时，两端的分数相加至少为 1，故至少有一个达到一半。把达到一半的顶点全部选中就保住可行性。再逐个估算取整后的成本最多是原来分数成本的几倍。

分数 0.4、0.6 可以覆盖一条边，按一半阈值会选第二端。另一道二元规划另算，先将约束按非负倍数相加，尝试凑出目标函数 5x+4y，再找一个能让下界取等的可行点。

**参考解答（Worked solution）**　顶点覆盖令 0≤xᵥ≤1，对每条边 uv 加 xᵤ+xᵥ≥1，最小化 Σwᵥxᵥ。用多项式时间 LP 算法求解，选 xᵥ≥1/2 的点。每条边至少一端达阈值，且每个入选点的成本最多为原分数成本的两倍。分数最优值≤整数最优值，故为 2 近似。舍入 $O(V)$。

独立小例中 x+$y≥3$。将其乘 3 再加 2x+$y≥5$，得到 5x+4y≥14。点 **(2,1)** 满足所有约束并达到 14，故最优。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　本题要把已求得的 LP 分数解 x 舍入。函数输入顶点费用和分数解，返回选点成本及下标。例题的二维 LP 用上面的不等式直接求解。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<double, vi> roundVertices(const vector<double>& cost, const vector<double>& x) {
    vi ans;
    double sum = 0;
    for (int i = 0; i < int(x.size()); i++)
        if (x[i] >= .5) {
            ans.push_back(i);
            sum += cost[i];
        }
    return {sum, ans};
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
    auto [cost, ids] = roundVertices({2, 3}, {.4, .6});
    cout << cost << endl;
    show(ids);
    return 0;
}
```

**运行结果**　第一行是舍入后的成本，第二行是被选中的顶点下标。此处演示给定可行分数解的舍入步骤。

```text
3
1
```

</details>

#### 12 无权集合覆盖

**题目**　给大小为 n 的全集和 m 个子集，要求用尽量少的子集覆盖全集。写出贪心算法及近似比。

> **练习来源**　课件 09 第 11–15 页　·　[回看讲解](#覆盖问题的三种证明)

> **先想一步 / Try first:** 当前候选集合有六个元素，但其中五个已被覆盖。它本轮贡献多少？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 集合覆盖要用若干子集的并集包含所有元素。无权时每选一个集合成本都是 1，所以关心它当前能新覆盖多少元素。

1. 按新增覆盖量选择集合，用每个新覆盖元素分摊的成本证明。

**计算、证明与边界核对**

1. 只贡献一个。每轮应比较新增覆盖数，不能沿用集合原始大小。按新覆盖的元素分摊本次成本，才能累加出调和级数。

**题目解析（Step-by-step analysis）**　把每次选集合的成本平均分摊到新覆盖的元素上。一个元素只在第一次被覆盖时付费，总收费恰等于集合数。分析时再按最优方案中的集合重新汇总这些费用。

假设某个最优集合还剩 r 个元素没盖，它本身就能一次盖住 r 个。贪心选择的新覆盖量至少也为 r，所以此轮每个新元素至多付 1/r。随着 r 下降，把这些价格相加就出现了调和数。

**参考解答（Worked solution）**　每轮取覆盖未覆盖元素最多的集合，直至全部覆盖。若还有元素但最大新增量为 0 则无解。某轮新盖 k 个元素，给它们各记 1/k，总收费等于所选集合数。

看最优解中的任一集合 S，按其元素首次被覆盖的顺序计费。当还剩 r 个时，选择 S 至少能盖 r 个，贪心本轮至少一样好，每个收费至多 1/r。所以 S 的总收费至多 H_|S|≤Hₙ。对最优集合相加覆盖了所有费用，得到 **Hₙ≤1+ln n** 的近似保证。每轮扫描全部隶属关系 L，至多 n 轮，朴素 $O(nL)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　每个集合内的元素互异，从 0 到 n−1 编号。返回选中的集合下标，无法覆盖则返回 nullopt。

```cpp
#include <iostream>
#include <optional>
#include <vector>

using namespace std;
using vi = vector<int>;

optional<vi> greedyCover(int n, const vector<vi>& sets) {
    vi seen(n), ids;
    int left = n;
    while (left > 0) {
        int best = -1, gain = 0;
        for (int i = 0; i < int(sets.size()); i++) {
            int cnt = 0;
            for (int v : sets[i]) cnt += !seen[v];
            if (cnt > gain) {
                gain = cnt;
                best = i;
            }
        }
        if (!gain) return nullopt;
        left -= gain;
        ids.push_back(best);
        for (int v : sets[best]) seen[v] = 1;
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
    auto ids = greedyCover(3, {{0, 1}, {1, 2}});
    if (ids)
        show(*ids);
    else
        cout << "无解" << endl;
    return 0;
}
```

**运行结果**　先取第一个集合覆盖元素 0、1，再取第二个补上 2。

```text
0 1
```

</details>

#### 13 集合覆盖为什么选出四个集合

**题目**　将 4 行 3 列的 12 个点逐行编号 1…12。S₁={1,2,3,4,5,6}，S₂={5,6,8,9}，S₃={1,4,7,10}，S₄={2,5,7,8,11}，S₅={3,6,9,12}，S₆={10,11}。比较课件贪心方案和最优解。

> **练习来源**　课件 09 第 12–13 页　·　[回看讲解](#覆盖问题的三种证明)

> **先想一步 / Try first:** 取完包含前六个点的集合后，列出未覆盖的六个点。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 集合覆盖手算要在每一轮重新计算新增覆盖量。原集合的大小固定，尚未覆盖的部分却不断变化。

**计算、证明与边界核对**

1. 只剩 7 到 12。后续要重算与未覆盖部分的交集，并记下平局选择。固定的四步轨迹不表示任何平局顺序都一样。

**题目解析（Step-by-step analysis）**　在表中把已覆盖数字划掉，只数每行未划掉的项。若多个集合并列，先规定选编号较小者，才能复现具体路径。证明最优时还要寻找贪心选择之外的覆盖组合。

先取 S₁ 后还缺 7 到 12。S₄ 还有 7、8、11 三项，S₂ 只剩 8、9 两项，所以第二轮取 S₄。然后列出仍缺的 9、10、12，观察为什么还要再选两个集合。

**参考解答（Worked solution）**　S₁ 一次盖住 6 点，接着 S₄ 新盖 7、8、11。剩下 9、10、12，选 S₅ 再选 S₃ 得 **4** 个集合。直接选 S₃、S₄、S₅ 可以盖全，且任意两集合的大小之和不超过 6+5=11，故最优为 **3**。本例的实际比为 4/3。

并列时按集合编号从小到大取，第二轮开始的新增量依次为 3、2、1，选出的编号为 1、4、5、3。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 greedyCover，内部先转成从 0 开始编号。返回原题从 1 开始的集合编号。

```cpp
#include <iostream>
#include <optional>
#include <vector>

using namespace std;
using vi = vector<int>;

optional<vi> greedyCover(int n, const vector<vi>& sets) {
    vi seen(n), ids;
    int left = n;
    while (left > 0) {
        int best = -1, gain = 0;
        for (int i = 0; i < int(sets.size()); i++) {
            int cnt = 0;
            for (int v : sets[i]) cnt += !seen[v];
            if (cnt > gain) {
                gain = cnt;
                best = i;
            }
        }
        if (!gain) return nullopt;
        left -= gain;
        ids.push_back(best);
        for (int v : sets[best]) seen[v] = 1;
    }
    return ids;
}

vi coverTwelve() {
    vector<vi> sets{{1, 2, 3, 4, 5, 6}, {5, 6, 8, 9},  {1, 4, 7, 10},
                    {2, 5, 7, 8, 11},   {3, 6, 9, 12}, {10, 11}};
    for (auto& s : sets)
        for (int& x : s) --x;
    vi ids = greedyCover(12, sets).value();
    for (int& i : ids) ++i;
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
    show(coverTwelve());
    return 0;
}
```

**运行结果**　编号从 1 开始，按贪心选择的先后次序排列。

```text
1 4 5 3
```

</details>

#### 14 带权集合的频率界

**题目**　每个元素至多出现在 f 个集合中，每个集合 S 成本 cₛ≥0。怎样舍入 LP 解？

> **练习来源**　课件 09 第 30–33 页　·　[回看讲解](#覆盖问题的三种证明)

> **先想一步 / Try first:** 若一个元素只属于三个集合，三份分数加起来至少 1，能否都小于三分之一？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 元素频率指某个元素出现在几个集合中。最大频率 $f$ 限制了分数覆盖可以把对一个元素的责任分散到多少项。

**计算、证明与边界核对**

1. 不能，至少有一个达到阈值。用最大出现频率作分母，可同时保证所有元素都有选中的集合，非负费用再给出倍数上界。

**题目解析（Step-by-step analysis）**　覆盖约束要求所有包含该元素的集合所分得的权重加起来至少为 1。若至多 f 项且每项都严格小于 1/f，总和就不足 1。因此把达到阈值的集合全部选中，一定不会遗漏元素。

若一个元素恰在两个集合中，分数都为 0.5，则两者都达到阈值。若改用严格大于，反而一个都选不到。接下来只要把每个入选集合的完整成本与分数成本逐项比较。

**参考解答（Worked solution）**　令 xₛ∈[0,1]，最小化 Σcₛxₛ。每个元素所在集合的 x 之和至少 1。求分数最优解后取所有 xₛ≥1/f 的集合。每个元素至多分给 f 项，至少一项达标。逐项有入选成本≤f·cₛxₛ，总成本≤f·$LP≤f·OPT$。若某元素没有集合包含则无解。舍入扫描 $O(m)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　给定 LP 的分数解 x、成本和正频率上界 f，执行舍入并返回费用与选中集合下标。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

pair<double, vi> roundSets(const vector<double>& cost, const vector<double>& x, int f) {
    double sum = 0;
    vi ans;
    for (int i = 0; i < int(x.size()); i++)
        if (x[i] * f >= 1) {
            sum += cost[i];
            ans.push_back(i);
        }
    return {sum, ans};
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
    auto [cost, ids] = roundSets({3, 2}, {.5, .5}, 2);
    cout << cost << endl;
    show(ids);
    return 0;
}
```

**运行结果**　两个集合均恰好达到阈值，先输出总成本，再输出所选下标。

```text
5
0 1
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 旅行商与子集和近似

#### 15 用最小生成树构造旅行商近似解

**题目**　无向完全图上距离非负、对称且满足三角不等式。经过每个顶点一次再返回起点，求短回路并给出近似保证。

> **练习来源**　课件 09 第 16–20 页　·　[回看讲解](#哪些条件保证近似不会失控)

> **先想一步 / Try first:** 从一条最优巡回中删掉任意一条边，剩下什么？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 度量旅行商要求一条经过所有点又回到起点的回路。最小生成树成本提供下界，三角不等式允许把重复经过的顶点跳过去。

1. 最优环删边给树的下界，树边走两遍给路线的上界。

**计算、证明与边界核对**

1. 留下连通无环的生成路径，所以最小生成树不会更贵。复制边后可走欧拉回路，跳过重复点时要明确调用三角不等式。

**题目解析（Step-by-step analysis）**　从最优回路删去一条边会得到生成树，最小生成树不会更贵。反过来，把树的每条边走去再走回，就能得到经过全部点的闭合游走，长度是树权的两倍。

树上从 B 经 A 到 C，若 A 以前已经访问过，便直接从 B 连到 C。完全图保证这条边存在，三角不等式保证它不更长。起点虽然已访问，最后仍需补上返回起点的边。

**参考解答（Worked solution）**　求最小生成树 T，任选根深度优先遍历。按首次访问顺序连接各点并回到根。例如星形树中心 A、叶子 B,C,D，遍历 A-B-A-C-A-D-A，跳过重复点得到 A-B-C-D-A。

最优回路去一条边就成生成树，故 $w(T)≤OPT$。原遍历每条树边去回各一次，长 2w(T)。三角不等式保证跳过重复点不会增加距离，故答案 ≤2OPT。示例最小生成树的边是 ab、bc、bd、ae、ef、fg、fh。按 a 起步先访问 b 子树，先序近似环为 **a→b→c→d→e→f→g→h→a**。稠密图 Prim 为 $O(V²)$，遍历 $O(V)$。不满足三角不等式时不能直接用该证明。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入非空度量距离矩阵。先运行 Prim，再按树的先序走访，返回长度与含回程的路线。

```cpp
#include <iostream>
#include <utility>
#include <vector>

using namespace std;
using ll = long long;
constexpr ll INF = 1LL << 60;
using vi = vector<int>;
using vl = vector<ll>;
using Matrix = vector<vl>;

pair<ll, vi> metricTour(const Matrix& d) {
    int n = d.size();
    vi used(n), p(n, -1), order;
    vl key(n, INF);
    key[0] = 0;
    vector<vi> tree(n);
    for (int k = 0; k < n; k++) {
        int u = -1;
        for (int i = 0; i < n; i++)
            if (!used[i] && (u < 0 || key[i] < key[u])) u = i;
        used[u] = 1;
        if (p[u] >= 0) tree[p[u]].push_back(u);
        for (int i = 0; i < n; i++)
            if (!used[i] && d[u][i] < key[i]) {
                key[i] = d[u][i];
                p[i] = u;
            }
    }
    auto dfs = [&](auto&& self, int u) -> void {
        order.push_back(u);
        for (int v : tree[u]) self(self, v);
    };
    dfs(dfs, 0);
    order.push_back(0);
    ll sum = 0;
    for (int i = 0; i < n; i++) sum += d[order[i]][order[i + 1]];
    return {sum, order};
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
    auto [cost, path] = metricTour({{0, 1, 2}, {1, 0, 1}, {2, 1, 0}});
    cout << cost << endl;
    show(path);
    return 0;
}
```

**运行结果**　第一行是回路长度，第二行重复起点以表示闭合。

```text
4
0 1 2 0
```

</details>

#### 16 用 Trim 近似求不超过上限的最大子集和

**题目**　正整数 $S={3,4,5,7,10}$，$T=9$。求最佳子集，并说明如何压缩候选和。另按 δ=0.1 压缩 [10,11,12,15,20,21,22,23,24,29]。

> **练习来源**　课件 09 第 34–39 页　·　[回看讲解](#哪些条件保证近似不会失控)

> **先想一步 / Try first:** 按 3、4、5 的顺序处理，先写前两个数能凑成的所有和。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. Trim 用较小的可达和代表附近较大的可达和。保留值来自真实子集，所以以后接上相同的新数不会更容易超出上限。

1. 每轮合并两张有序表，再让较小的数代表附近较大的数。

**计算、证明与边界核对**

1. 得到 0、3、4、7。加 5 时要从这份旧表产生新候选，其中 $4+5=9$ 已达到上限。若一边添加一边再取，可能重复使用同一项。

1. 取 $0<ε<1$，$δ=ε/n$。每轮误差因子最多累乘一次，最终 $A\ge \mathrm{OPT}/(1+δ)^{n}\ge e^{-ε}\mathrm{OPT}\ge (1-ε)\mathrm{OPT}$。保留的正数按几何倍数增长，表长 $O(1+n \log (T+1)/ε)$，$n$ 次线性归并与压缩，时间 $O(n+n^{2} \log (T+1)/ε)$。

**题目解析（Step-by-step analysis）**　每来一个数先合并“选”和“不选”的有序结果，再按固定比例去掉过近的候选。比较基准始终是最后一个保留值。若误用上一个被删值作基准，多次小幅增长可能把很远的值也误删。

δ=0.1 时保留 10，11 恰在阈值上被删，12 则超过 11 要保留。保留 20 后会跳过 21、22，下一项是 23。对子集实例，4+5 已达上限 9，后面没有更好的可行值。

**参考解答（Worked solution）**　从 $L=[0]$开始。每个 x 使候选变为 L 与 L+x 的有序归并，分别对应不选与选，去掉大于 T 的和。原例前三轮未经压缩依次有 [0,3]、[0,3,4,7]、[0,3,4,5,7,8,9]。4+5=**9** 已到上限。

Trim 保留第一个数，后续 y 只有严格大于 (1+δ)×上一个保留值才留下。例表得到 **[10,12,15,20,23,29]**。每个被删值都有不大于它且至少为其 1/(1+δ) 的代表，不会破坏容量约束。

取 0<ε<1，δ=ε/n。每轮误差因子最多累乘一次，最终 A≥OPT/(1+δ)ⁿ≥e^(−ε)OPT≥(1−ε)OPT。保留的正数按几何倍数增长，表长 $O(1+n \log(T+1)/ε)$，n 次线性归并与压缩，时间 $O(n+n² \log(T+1)/ε)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　trimList 压缩有序表。trimSubset 返回可行和的近似值，eps 取 0 可保留全部不同的和来核验小例。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

vl trimList(const vl& a, long double delta) {
    vl ans;
    for (ll x : a)
        if (ans.empty() || x > (1 + delta) * ans.back()) ans.push_back(x);
    return ans;
}

ll trimSubset(const vl& a, ll T, long double eps) {
    if (a.empty()) return 0;
    vl d{0};
    for (ll x : a) {
        vl add, merged;
        for (ll y : d)
            if (y <= T - x) add.push_back(y + x);
        merge(d.begin(), d.end(), add.begin(), add.end(), back_inserter(merged));
        d = trimList(merged, eps / a.size());
    }
    return d.back();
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
    show(trimList({10, 11, 12, 15, 20, 21, 22, 23, 24, 29}, .1L));
    cout << trimSubset({3, 4, 5, 7, 10}, 9, .1L) << endl;
    return 0;
}
```

**运行结果**　第一行是压缩后的有序表，第二行是子集和实例的近似结果，本例恰好达到上限。

```text
10 12 15 20 23 29
9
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

[上一章 · 随机算法与字符串匹配](./chapter-randomized-algorithms-and-string-matching.md)　·　[返回总目录](./README.md)　·　[下一章 · 在线算法](./chapter-online-algorithms.md)
