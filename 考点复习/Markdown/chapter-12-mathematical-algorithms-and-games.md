# Chapter 12 — Mathematical Algorithms and Games

> 中文章节：数学算法与博弈

[返回总目录](./README.md)　·　[算法概念](#算法概念)　·　[算法学习](#算法学习)　·　[配套例题](#配套例题)　·　[按年份查题](./README.md#逐卷定位)　·　[运行说明](#代码约定)　·　[Interactive HTML](../HTML/chapter-12-mathematical-algorithms-and-games.html)

## 算法概念

> **PPT knowledge first.** 本节先提取课件定义、适用条件、核心不变量和复杂度结论；读完再进入算法推导与题解。公式已按 GitHub 数学标记格式整理。


数论、计数和博弈题看起来相差很远，动笔前却都可以先问一句“是否有一种更小的表示，足够回答题目”。例如知道 360 的质因数分解，就能算出正约数有多少个。统计从 1 到一亿出现了几次数字 7，只需看每一位的循环规律。普通 Nim 问先手能否获胜，只需要各堆石子数的异或值。

先区分三种不同的输出。只求结果除以 p 的余数，可以在合适的运算后立即取模。要求完整十进制结果，就要保存每一位，或先用质因数的指数把分子分母约完。问能不能赢时，除了判断当前局面，还要解释为什么能把对手送到不利局面。

| 数学对象 | 保存什么 | 得到的好处 |
|---|---|---|
| 一组约数 | 各质因子的指数范围 | 直接用乘法原理计数 |
| 很多组合数询问 | 阶乘及相应的模逆元 | 将重复连乘变成几次查表 |
| 一个十进制区间 | 每一位的完整周期数和尾部 | 只按位数循环 |
| 多个独立游戏 | 各局面的 SG 值 | 用异或判断合在一起的胜负 |

> **本章材料**　扫描资料第 1 页的高精度运算、第 11–14 页的素数、组合计数与博弈，以及第 16–17 页的数位统计练习。本章按这些练习涉及的方法组织。

## 算法学习

> **Guided learning:** 按难度路线从小例子开始；先跟推导，再尝试题目，最后对照证明与复杂度。


[从一对约数到整张素数表](#从一对约数到整张素数表)　·　[组合数为什么有三种不同算法](#组合数为什么有三种不同算法)　·　[容斥怎样修正重复计数](#容斥怎样修正重复计数)　·　[按数位计算出现次数](#按数位计算出现次数)　·　[用十进制数组模拟竖式](#用十进制数组模拟竖式)　·　[从单堆输赢到多堆异或](#从单堆输赢到多堆异或)

### Difficulty roadmap / 难度路线

按“基础 → 核心 → 提高 → 拓展”推进。每题先读题并尝试独立推导，再看逐步分析和参考解答。

| Stage | Suggested problems |
|---|---|
| **Foundation / 入门** | [01 试除判素与约数统计](#01-试除判素与约数统计) · [02 用素数筛找出范围内的全部质数](#02-用素数筛找出范围内的全部质数) · [03 多次询问组合数模素数](#03-多次询问组合数模素数) |
| **Core practice / 核心** | [05 能被指定质数整除的数](#05-能被指定质数整除的数) · [06 统计区间中每个数字的出现次数](#06-统计区间中每个数字的出现次数) · [07 超过机器整数范围的加减和乘法](#07-超过机器整数范围的加减和乘法) |
| **Advanced / 提高** | [08 普通 Nim 与台阶 Nim](#08-普通-nim-与台阶-nim) · [09 集合限制下的 Nim](#09-集合限制下的-nim) |

### 从一对约数到整张素数表

若正整数 n 可以写成 d×q，则 d、q 至少有一个不大于 √n。判质数只需从 2 试到平方根，遇到一个整除者即可断定为合数。1 只有一个正约数，不能算质数。列出所有约数时还要试 1，找到 d 后同时加入 n/d。若 $d=n/d$，只加一次。程序里用 $d≤n/d$可避免 d×d 溢出。

看 72=2³×3²。任何正约数都唯一写成 2ⁱ×3ʲ，其中 i 有 0、1、2、3 四种选择，j 有 0、1、2 三种选择，总数为 4×3=12。把所有乘积加起来，可以先用分配律写成 (1+2+4+8)(1+3+9)=195。这样数约数、算约数和都不用真的列出十二项。

若要找 1 到 N 的全部质数，逐个试除重复工作很多。埃氏筛从每个未标记的质数 p 开始划去 p²、p²+p、…，因为更早的合数倍已经由较小质因子处理。总时间 $O(N \log \log N)$。线性筛对每个 i 按从小到大顺序枚举质数 p，标记 i×p，遇到 p 整除 i 时停止。这样每个合数只会由自己的最小质因子生成一次，时间 $O(N)$。

### 组合数为什么有三种不同算法

C(n,k) 表示从 n 个不同对象中选出 k 个且不计顺序。把选择按是否包含最后一个对象分开，得到 $C(n,k)=C(n−1,k)+C(n−1,k−1)$，两边界 $C(n,0)=C(n,n)=1$。这种方法只用加法，模数不是素数也能做，适合范围不大的表格。

**多次询问且 n 小于素数 p。** 由 $C(n,k)=n$!/[k!(n−k)!]，先存阶乘。模运算下除以非零的 a，等价于乘一个使 a·x≡1 的逆元 x。在模素数 p 且 a 不被 p 整除时，可用快速幂求 a^(p−2) 的余数。只算一次最大阶乘的逆元，再按 (i−1)! 的逆元等于 i 乘 i! 的逆元倒推。之后每次查询只需三项相乘取模。

**n 已达到 p。** 这时 n! 中含有 p，余数为零，前面的求逆步骤会失效。Lucas 定理允许把 n、k 按 p 进制拆开，对相同数位分别求组合数后相乘。例如 C(12,6) 模 5，12=2×5+2，6=1×5+1，得到 C(2,1)×$C(2,1)=4$。若某一位要选的数比该位总数还大，这一位贡献零。

**要求完整大整数。** 对每个素数 p，n! 中 p 的总指数为 ⌊n/p⌋+⌊n/p²⌋+…。例如 10! 中的 2 有 5+2+1=8 个，因为 4 与 8 等数会提供多层因子。再减去 k! 和 (n−k)! 中的指数，把剩余素因子逐个乘进高精度数组，就不会先构造两个巨大的阶乘再相除。

### 容斥怎样修正重复计数

设 A、B、C 分别为能被 2、3、5 整除的正整数集合。若把三种倍数的个数直接相加，30 会被数三次。减去三个两两交集后，它又被减去三次，所以还要把三者共同的交集加回来。

在 1 到 30 中，单集合计数为 15+10+6=31。两两交集分别为 6、10、15 的倍数，个数为 5+3+2=10。三者交集只有 30，最终 31−10+1=22。一般枚举非空子集，项数为奇数就加、偶数就减。交集对应最小公倍数，只有因子两两互质时才可直接使用乘积。m 个因子有 2ᵐ−1 个非空子集，适合 m 较小的输入。

### 按数位计算出现次数

先把任意区间 [a,b] 化成两个前缀。设 F(n,x) 是从 1 写到 n 时数字 x 的总次数，答案为 F(b,x)−F(a−1,x)。同一个数里有两个目标数字，就让两个位置分别计数。

看 1 到 253 的十位上出现了多少个 5。每经过 100 个数，十位从 0 到 9 各连续出现 10 次。前两个完整周期贡献 20。剩下 200 到 253，只有 250、251、252、253 的十位是 5，再加 4，答案为 24。

推广到位权 w，将 n 分成高位 high、当前位 cur、低位 low。非零目标 x 的完整周期贡献 high×w，尾部按下面三种关系计算。

| 当前位与 x 的关系 | 尾部新增次数 | 原因 |
|---|---:|---|
| cur 小于 x | 0 | 尚未走到目标所在区间 |
| cur 等于 x | low+1 | 低位从 0 一直取到 low |
| cur 大于 x | w | 已经走完整个目标区间 |

统计 0 时还要排除前导零。若 $high=0$，这一位没有合法的 0。若 high>0，先把完整周期改为 (high−1)×w，再按表处理尾部。以 1 到 13 为例，个位的 0 只来自 10，不能给 1 到 9 各补一个十位零。

### 用十进制数组模拟竖式

读取长整数时先去掉多余的前导零，数值为零则保留一个 0。比较大小先比较有效长度，长度相同再从最高位查第一个不同的数位。运算时把字符串倒过来存，让下标 0 对应个位。

加法沿低位向高位更新，当前和除以 10 的余数留在本位，商传给下一位。减法先比较两数并确定符号，再用大数减小数，本位不够就向高位借 1。乘法利用 10ⁱ×10ʲ=10ⁱ⁺ʲ，将两位的乘积累加到第 i+j 位，再统一进位。长度分别为 n、m 时，竖式乘法要做 nm 次数位相乘，结果最多有 n+m 位。

### 从单堆输赢到多堆异或

按最后一步获胜的规则，无路可走时当前玩家输。若某个局面有一步能走到对方的必败局面，它就是必胜局面。若所有走法都会把对手送到必胜局面，它就是必败局面。有限游戏中，可以从终局向前推。

普通 Nim 每次只改变一堆，计算各堆数量的按位异或 X。若 $X=0$，改变一堆必然让它非零。若 $X≠0$，找出 X 最高的 1 所在位，再找一堆也具有该位的石子数 a。把 a 降为 a xor X，这个最高位由 1 变 0，因此确实变小，新异或则恰好为 0。终局属于零异或局面，这两条性质就给出了必胜策略。

在台阶 Nim 中从奇数级搬到下一低级会减少某一堆奇数级石子。若对手从偶数级搬到奇数级，可以把刚搬来的相同数量再往下搬一级。于是只需对奇数级做异或。这个结论依赖允许一次搬任意正数及第 0 级不能再动的规则。

若只能拿走集合 S 中的数量，就先计算单堆的 SG 值。它等于全部可到达局面 SG 值集合中缺少的最小非负整数，记作 mex。以 $S={1,2}$为例。

| 石子数 | 后继的 SG 值集合 | 当前 SG |
|---:|---|---:|
| 0 | 空 | 0 |
| 1 | {0} | 1 |
| 2 | {0,1} | 2 |
| 3 | {1,2} | 0 |
| 4 | {0,2} | 1 |

三颗石子并非终局，SG 却已经是 0。因为只能取一或两颗，都会把对手送到能直接取完的局面。多个独立堆组合时，将每堆的真实数量换成它的 SG 值再异或。只有每一步恰好改变一个独立子游戏，才能直接这样合并。

---

## 配套例题

> **Worked problems:** 每题按题意、来源、逐步分析、参考解答和边界/复杂度组织。题目中的课件页码指回本章知识提取。


### 题型导航

| 题型 | 先想一想 | 代表题 |
|---|---|---|
| [01–02 素数与约数](#素数与约数) | 只处理一个数，还是预先找出一整段范围内的素数？ | [用素数筛找出范围内的全部质数](#02-用素数筛找出范围内的全部质数) |
| [03–06 组合与计数](#组合与计数) | 是否需要取模？交集会不会被重复统计？前导零是否被多算？ | [能被指定质数整除的数](#05-能被指定质数整除的数) |
| [07 高精度计算](#高精度计算) | 用什么顺序存储数位才方便进位和借位？ | [超过机器整数范围的加减和乘法](#07-超过机器整数范围的加减和乘法) |
| [08–09 博弈与异或](#博弈与异或) | 可以一步到达哪些局面？哪些局面使下一个行动的人必败？ | [普通 Nim 与台阶 Nim](#08-普通-nim-与台阶-nim) |

### 素数与约数

#### 01 试除判素与约数统计

**题目**　用试除法判断正整数是否是质数并求其约数。扫描资料以 360 为例，求正约数的个数及和。

> **练习来源**　扫描资料第 11 页　·　[回看讲解](#从一对约数到整张素数表)

> **先想一步 / Try first:** 将 360 分解为几个质数的幂。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 正约数成对出现。如果 $d$ 整除 $n$，另一个因子就是 $n/d$。除完全平方数中心的一对外，每对都有一个小于平方根的因子。

**计算、证明与边界核对**

1. 360 为 $2^{3}\times 3^{2}\times 5$。约数对每个指数可独立选取 0 到上限，所以有 $4\times 3\times 2=24$ 个。若求约数和，应分别用幂和相乘。

**题目解析（Step-by-step analysis）**　从 1 开始试除，写成 $d≤n/d$可以避免直接计算 d² 溢出。整除时同时保存小因子与大因子。若二者相等只记一次。大于 1 且正约数恰有两个的整数才是质数。

360 在 $d=1$时得到 1 与 360，在 $d=2$时又找到 2 与 180，已经能排除质数。题目还要统计约数，不能提前退出。再用 360 的素因数分解独立核对约数个数和总和。

**参考解答（Worked solution）**　小于 2 不是质数。若 n 合成，必有一个不超过 √n 的非平凡因子。枚举 d 从 2 起，满足 $d≤n/d$，反复除尽 d 并记次数，最后剩数若大于 1 也记为质因子。列约数时从 1 到原数的平方根试整除，成对加入 d 与 n/d，完全平方根只加一次。

360=2³×3²×5。约数可独立选择三种指数，个数 **4×3×2=24**。把所有选择展开，和为 (1+2+4+8)(1+3+9)(1+5)=**1170**。试除 $O(√n)$ 次量级，输出排序另计。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回是否为素数、全部正约数、个数以及和。枚举同时处理成对因子，完全平方数只算一次。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <tuple>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

tuple<bool, vl, ll, ll> divisors(ll n) {
    vl low, high;
    ll total = 0;
    for (ll i = 1; i <= n / i; i++)
        if (n % i == 0) {
            low.push_back(i);
            total += i;
            if (i != n / i) {
                high.push_back(n / i);
                total += n / i;
            }
        }
    low.insert(low.end(), high.rbegin(), high.rend());
    return {low.size() == 2, low, ll(low.size()), total};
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
    auto [prime, factors, count, total] = divisors(360);
    cout << boolalpha << prime << " " << count << " " << total << endl;
    show(factors);
    return 0;
}
```

**运行结果**　第一行依次为是否为质数、约数个数及约数和。第二行列出所有正约数。

```text
false 24 1170
1 2 3 4 5 6 8 9 10 12 15 18 20 24 30 36 40 45 60 72 90 120 180 360
```

</details>

#### 02 用素数筛找出范围内的全部质数

**题目**　分别说明埃氏筛和线性筛，给出 $n=20$的结果。

> **练习来源**　扫描资料第 11 页　·　[回看讲解](#从一对约数到整张素数表)

> **先想一步 / Try first:** 筛到 5 时，为什么 10 和 15 不用再从头划掉？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 素数筛把一批整数的判素工作合并起来。埃氏筛按素数标记倍数，线性筛为每个合数指定唯一的最小素因子。

1. 把合数按因子标掉，线性筛让每个合数只被最小质因子筛一次。

**计算、证明与边界核对**

1. 它们已有更小的质因子 2 和 3。埃氏筛从平方开始，20 以内 5 的平方已越界。线性筛又进一步规定每个合数由最小质因子生成。

**题目解析（Step-by-step analysis）**　埃氏筛处理 p 时，小于 p² 的倍数已由更小的素因子处理。线性筛从小到大枚举素数 p 标记 i×p，遇到 p 整除 i 就停止，这样 p 始终是新合数的最小素因子。

到 20 为止，先由 2 划去 4、6、8 等偶数，再由 3 从 9 开始标记，15 也被排除。到 5 时平方已超过 20，不需要再筛。两种方法应得到完全相同的有序素数表。

**参考解答（Worked solution）**　埃氏筛从 2 扫到 n。遇未标记的 p 就输出，标记 p²、p²+p 等不超过 n 的倍数。更小倍数已有更小的因子。时间 $O(n \log \log n)$，空间 $O(n)$。

线性筛维护质数表。每个 i 若未被标就加入表，然后从小到大枚举素数 p，若 ip>n 则停，标记 ip，若 p 整除 i 则立即停。于是 p 恰为 ip 的最小质因子，每个合数只生成一次，时间 $O(n)$，空间 $O(n)$。两法输出 **2、3、5、7、11、13、17、19**。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　两个函数都返回从 2 到 n 的所有素数。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

vi eratosthenes(int n) {
    vector<bool> composite(n + 1);
    vi primes;
    for (int i = 2; i <= n; i++)
        if (!composite[i]) {
            primes.push_back(i);
            for (ll j = ll(i) * i; j <= n; j += i) composite[j] = true;
        }
    return primes;
}

vi linearPrimes(int n) {
    vi primes, least(n + 1);
    for (int i = 2; i <= n; i++) {
        if (!least[i]) {
            least[i] = i;
            primes.push_back(i);
        }
        for (int p : primes) {
            if (p > least[i] || p > n / i) break;
            least[p * i] = p;
        }
    }
    return primes;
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
    show(eratosthenes(20));
    show(linearPrimes(20));
    return 0;
}
```

**运行结果**　两行依次是埃氏筛和线性筛输出的素数。

```text
2 3 5 7 11 13 17 19
2 3 5 7 11 13 17 19
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 组合与计数

#### 03 多次询问组合数模素数

**题目**　反复求 C(n,k) mod p，p 为素数。若所有 n<p，怎样预处理？$n≥p$时如何用 Lucas 递推？

> **练习来源**　扫描资料第 12 页　·　[回看讲解](#组合数为什么有三种不同算法)

> **先想一步 / Try first:** 取模数 5，尝试给 5 的阶乘求模逆。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 组合数可以写成阶乘之比。模素数 $p$ 时，只有分母在模 $p$ 下非零才有乘法逆元。

1. 先看参数规模和是否取模，再决定用阶乘、数位拆分或因子指数。

1. $n<p$ 时可预存阶乘和逆阶乘。只需对表尾做一次快速幂求逆，再从后往前推完整张表。若 $n\ge p$，$n!$ 已含因子 $p$，直接用同一张阶乘表会遇到零，应按 $p$ 进制拆位。

**计算、证明与边界核对**

1. $C(6,2)=15$，在模 7 下等于 1。再看模 5 的 $C(8,3)$，8 写成 $13_{5}$，3 写成 $03_{5}$。高位取 $C(1,0)$，低位取 $C(3,3)$，相乘也为 1。若任一位下标超过上标，该位直接贡献零。

1. 阶乘已含因子 5，余数为零，不能取逆。预处理阶乘逆元要求下标小于模数。更大下标可按素数进制分位计算。

1. 若 $n\le N<p$，先算 $0\ldots N$ 的阶乘 fac，再用快速幂求 $\mathrm{inv}[N]=\mathrm{fac}[N]^{p-2} \mod p$，逆推 $\mathrm{inv}[i-1]=i\cdot \mathrm{inv}[i] \mod p$。回答 $\mathrm{fac}[n]\cdot \mathrm{inv}[k]\cdot \mathrm{inv}[n-k] \mod p$。预处理 $O(N+\log p)$，单次 $O(1)$，$k$ 越界返回 0。

1. 若 $n\ge p$，阶乘可能模 $p$ 为 0。写成 $p$ 进制，按位相乘 $C(n,k)$≡$\prod C(n_{i},k_{i}) \mod p$。这是因为模 $p$ 时 $(1+x)^p$≡$1+x^p$，按位分解并比较系数即可。例 $C(8,3) \mod 5=C(1,0)C(3,3)=$**1**。预处理到 $p-1$ 后查询 $O(\log _{p} n)$。

**题目解析（Step-by-step analysis）**　n<p 时可预存阶乘和逆阶乘。只需对表尾做一次快速幂求逆，再从后往前推完整张表。若 $n≥p$，n! 已含因子 p，直接用同一张阶乘表会遇到零，应按 p 进制拆位。

$C(6,2)=15$，在模 7 下等于 1。再看模 5 的 C(8,3)，8 写成 13₅，3 写成 03₅。高位取 C(1,0)，低位取 C(3,3)，相乘也为 1。若任一位下标超过上标，该位直接贡献零。

**参考解答（Worked solution）**　若 $n≤N$<p，先算 0…N 的阶乘 fac，再用快速幂求 $inv[N]=fac[N]^(p−2) mod p$，逆推 $inv[i−1]=i·inv[i] mod p$。回答 fac[n]·inv[k]·inv[n−k] mod p。预处理 $O(N+\log p)$，单次 $O(1)$，k 越界返回 0。

若 $n≥p$，阶乘可能模 p 为 0。写成 p 进制，按位相乘 `C(n,k)≡∏C(nᵢ,kᵢ) mod p`。这是因为模 p 时 (1+x)^p≡1+x^p，按位分解并比较系数即可。例 C(8,3) mod 5=C(1,0)C(3,3)=**1**。预处理到 p−1 后查询 $O(\logₚ n)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　素数 p 用 int 保存，预处理至 N<p。普通查询 $n≤N$，Lucas 任意位查询需取 $N=p−1$，因此只适合表能放下的 p。

```cpp
#include <iostream>
#include <stdexcept>
#include <vector>

using namespace std;
using ll = long long;
using vl = vector<ll>;

struct CombMod {
    int p;
    vl fac, inv;

    CombMod(int prime, int N) : p(prime), fac(N + 1, 1), inv(N + 1, 1) {
        if (N >= p) throw invalid_argument("N >= p");
        for (int i = 1; i <= N; i++) fac[i] = fac[i - 1] * i % p;
        ll a = fac[N];
        for (int e = p - 2; e; e >>= 1) {
            if (e & 1) inv[N] = inv[N] * a % p;
            a = a * a % p;
        }
        for (int i = N; i; i--) inv[i - 1] = inv[i] * i % p;
    }

    ll choose(int n, int k) const {
        if (k < 0 || k > n) return 0;
        return fac.at(n) * inv[k] % p * inv[n - k] % p;
    }

    ll lucas(ll n, ll k) const {
        if (k < 0 || k > n) return 0;
        ll ans = 1;
        while (n || k) {
            ans = ans * choose(n % p, k % p) % p;
            n /= p;
            k /= p;
        }
        return ans;
    }
};

int main() {
    CombMod a(7, 6), b(5, 4);
    cout << a.choose(6, 2) << " " << b.lucas(8, 3) << endl;
    return 0;
}
```

**运行结果**　两个结果分别对应 C(6,2) 模 7 和 C(8,3) 模 5。

```text
1 1
```

</details>

#### 04 不取模时精确计算大组合数

**题目**　结果超出普通整数范围时怎样精确求 C(n,k)？

> **练习来源**　扫描资料第 12 页 · 扫描资料第 13 页　·　[回看讲解](#组合数为什么有三种不同算法)

> **先想一步 / Try first:** 计算从 5 个里选 2，先看分子分母分别含几个因子 2。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 精确组合数可以先在素因子的指数上完成约分，再把剩余乘积逐位写出。这样既不需要保存巨大阶乘，也不需要做高精度除法。

**计算、证明与边界核对**

1. 5 的阶乘含三个，2 和 3 的阶乘各含一个，剩一个。把各质数指数先减掉再做高精度乘法，可以避免巨大阶乘的整除。

**题目解析（Step-by-step analysis）**　计算 p 在 n! 中出现多少次。每个 p 的倍数提供一次，每个 p² 的倍数还要多算一次，依此类推。用 n! 的指数减去 k! 和 (n−k)! 的指数，余数就是最终要乘入的次数。

先用 C(5,2) 核对。5! 中有三个因子 2，减去 2! 和 3! 中各一个，只剩一个。3 全部约去，5 留一个，所以结果是 2×5=10。扩大到 C(100,50) 时约分规则相同，只需改用数字数组保存乘积。

**参考解答（Worked solution）**　筛出不超过 n 的素数 p。n! 中 p 的指数为 ⌊n/p⌋+⌊n/p²⌋+…，减去 k! 和 (n−k)! 中相同指数。将剩下的质数幂逐个乘入大整数。例 $C(6,2)=2$⁰·3·5=**15**。每个 p 只需 $O(\logₚ n)$ 次整除，另计大整数乘法。这样全程无需大整数除法。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　调用 linearPrimes。每次将一个素因子乘进倒序十进制数组，返回正序十进制字符串。

```cpp
#include <iostream>
#include <string>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

vi linearPrimes(int n) {
    vi primes, least(n + 1);
    for (int i = 2; i <= n; i++) {
        if (!least[i]) {
            least[i] = i;
            primes.push_back(i);
        }
        for (int p : primes) {
            if (p > least[i] || p > n / i) break;
            least[p * i] = p;
        }
    }
    return primes;
}

string exactChoose(int n, int k) {
    if (k < 0 || k > n) return "0";
    vi digits{1};
    for (int p : linearPrimes(n)) {
        auto exponent = [&](int x) {
            int e = 0;
            while (x) {
                x /= p;
                e += x;
            }
            return e;
        };
        int power = exponent(n) - exponent(k) - exponent(n - k);
        while (power--) {
            ll carry = 0;
            for (int& d : digits) {
                ll v = ll(d) * p + carry;
                d = v % 10;
                carry = v / 10;
            }
            while (carry) {
                digits.push_back(carry % 10);
                carry /= 10;
            }
        }
    }
    string out;
    for (auto it = digits.rbegin(); it != digits.rend(); it++) out += char('0' + *it);
    return out;
}

int main() {
    cout << exactChoose(100, 50) << endl;
    return 0;
}
```

**运行结果**　直接输出 C(100,50) 的完整十进制表示。

```text
100891344545564193334812497256
```

</details>

#### 05 能被指定质数整除的数

**题目**　给 n 和 m 个互异质数，求 1…n 中至少被一个给定质数整除的整数个数。

> **练习来源**　扫描资料第 13 页　·　[回看讲解](#容斥怎样修正重复计数)

> **先想一步 / Try first:** 在 1 到 20 里数 2 和 5 的倍数，先写出被重复覆盖的数。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. “至少被一个数整除”对应若干倍数集合的并集。容斥原理通过交替加减交集大小纠正重复计数。

1. 至少命中一项要加单项、减两项交集、再加三项交集。

**计算、证明与边界核对**

1. 10 和 20 同时被计入，结果 $10+4-2=12$。若除数不再互质，交集要用最小公倍数，不能直接相乘。

**题目解析（Step-by-step analysis）**　先把每个集合的大小相加，再减去两两交集。若一个数同时在三个集合中，它被加了三次又减了三次，还要加回一次。交集计数用最小公倍数，互异质数时就是它们的乘积。

1 到 10 中有五个 2 的倍数、三个 3 的倍数。6 同时出现两次，应减去一次，得到七个。扩大到更多质数时，可在乘下一个因子前检查当前乘积是否已超过 n 除以该因子。

**参考解答（Worked solution）**　枚举非空子集。子集质数乘积为 d，它们同时整除的数有 ⌊n/d⌋ 个。子集大小为奇就加、为偶就减。为避免溢出，若再乘 p 前已有 d>n/p，就跳过该子集。

例 $n=20$，质数 2、3、5。结果为 10+6+4−3−2−1+0=**14**。一个数若命中 t 种质数，总权为 1−(1−1)^$t=1$，保证只算一次。时间 $O(m·2ᵐ)$，枚举掩码时额外空间 $O(1)$。非互质除数须改用最小公倍数。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入互异质数。乘前先检查当前乘积是否已超过 n 除以下一质数的商。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using ll = long long;
using vi = vector<int>;

ll divisibleCount(ll n, const vi& primes) {
    auto rec = [&](auto&& self, int start, ll product) -> ll {
        ll sum = 0;
        for (int i = start; i < int(primes.size()); i++)
            if (product <= n / primes[i]) {
                ll v = product * primes[i];
                sum += n / v - self(self, i + 1, v);
            }
        return sum;
    };
    return rec(rec, 0, 1);
}

int main() {
    cout << divisibleCount(10, {2, 3}) << endl;
    return 0;
}
```

**运行结果**　有七个不同整数可被 2 或 3 整除，6 只计一次。

```text
7
```

</details>

#### 06 统计区间中每个数字的出现次数

**题目**　给正整数区间 [a,b]，输出各十进制数字出现的次数，不计前导零。如何先算 1…n 中数字 x 的总次数？

> **练习来源**　扫描资料第 16 页 · 扫描资料第 17 页　·　[回看讲解](#按数位计算出现次数)

> **先想一步 / Try first:** 从 1 写到 13，0 实际出现几次？

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 数字出现次数按数位独立累计。一个数若在多个位置出现同一个数字，每个位置都要贡献一次。

1. 固定一个数位，把原数拆成高位、当前位、低位来数出现次数。

**计算、证明与边界核对**

1. 只在 10 的个位出现一次。把 1 到 9 写成两位会额外引入九个十位零。区间用两个前缀相减时还要处理左端为 1。

**题目解析（Step-by-step analysis）**　固定位权 w 后，数字按长度 10w 的周期变化。每个完整周期中某个数字连续占 w 个位置。不足一周期的尾部，看当前位是否已经越过目标数字。统计零还要删除最高位之前虚构出来的零。

从 1 到 13，11 中的两个 1 应分别算入个位和十位，数字 1 到 9 前面没有十位零。要求任意区间时，把从 1 数到右端的结果减去从 1 数到左端前一位的结果。

**参考解答（Worked solution）**　对权值 w=1,10,100,…≤n，令 high=⌊n/(10w)⌋、cur=⌊n/w⌋ mod 10、$low=n mod w$。非零 x 每个完整周期出现 w 次，先加 high·w。若 cur>x 加 w，若 $cur=x$加 low+1，若小于则不加。

$x=0$时不能把前导零算入。若 $high=0$这一位贡献 0，否则先加 (high−1)w，再按 cur 与 0 的比较加尾数。求和得 F(n,x)，$n≤0$定义为 0。答案 F(b,x)−F(a−1,x)。

例 1…13 的个位 1 出现在 1、11，十位 1 在 10…13，共 **6** 次。0 只在 10 中出现一次。每个数字 $O(\log b)$ 时间、$O(1)$ 空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　输入正整数闭区间，返回下标 0 至 9 对应的出现次数。用除法避免构造 10×最高位权。

```cpp
#include <array>
#include <iostream>

using namespace std;
using ll = long long;

array<ll, 10> digitCounts(ll a, ll b) {
    auto prefix = [](ll n) {
        array<ll, 10> ans{};
        for (ll f = 1; f <= n;) {
            ll high = n / f / 10, cur = n / f % 10, low = n % f;
            for (int x = 0; x < 10; x++) {
                if (!x && !high) continue;
                ans[x] += (high - (x == 0)) * f;
                if (cur > x)
                    ans[x] += f;
                else if (cur == x)
                    ans[x] += low + 1;
            }
            if (f > n / 10) break;
            f *= 10;
        }
        return ans;
    };
    auto l = prefix(a - 1), r = prefix(b);
    for (int i = 0; i < 10; i++) r[i] -= l[i];
    return r;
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
    show(digitCounts(1, 13));
    return 0;
}
```

**运行结果**　从左到右依次给出数字 0 到 9 的出现次数。

```text
1 6 2 2 1 1 1 1 1 1
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 高精度计算

#### 07 超过机器整数范围的加减和乘法

**题目**　输入两个长度可达 n、m 的非负十进制整数串。比较大小并计算和、差、积。怎样避免直接转为固定宽度整数？

> **练习来源**　扫描资料第 1 页　·　[回看讲解](#用十进制数组模拟竖式)

> **先想一步 / Try first:** 计算 99 乘 99，先不进位，按最低位开始列出三列乘积。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 高精度整数用一串十进制位保存数值。加法进位、减法借位和乘法错位相加都可以直接按纸笔竖式实现。

1. 用数组保存每一位，逐位处理进位和借位。

**计算、证明与边界核对**

1. 三列为 81、162、81。低位写 1 进 8，中间写 0 进 17，高位得到 98，倒序读出 9801。最高位可能再多占一格。

**题目解析（Step-by-step analysis）**　先去掉前导零并给数值零保留一位。比较时先看有效长度，再看同长度字符串的字典序。计算时把个位放在下标 0，乘法中第 i 位与第 j 位的积累加到 i+j 位，再从低到高处理进位。

00099 去零后只有两位，所以小于 101。做 99−101 时先确定负号，再用 101−99 求绝对值。两数相加会连续进位，乘积还可用 (100−1)(100+1) 独立核对。

**参考解答（Worked solution）**　去掉多余前导零，先比长度，再按高位字典序比较。计算时把数字倒序放入数组，使相同下标对应同一数位。

- 加法逐位算 $t=a$ᵢ+bᵢ+carry，写 t mod 10，进位为 ⌊t/10⌋。末位仍有进位就追加。
- 减法先做大数减小数，再补符号。$t=a$ᵢ−bᵢ−borrow，若为负就加 10 并向高位借 1，最后去掉多余高位零。
- 乘法把各 aᵢbⱼ 累加到位置 i+j，再从低位向高位进位。为避免单元累加过大，也可每处理一个部分积就进位。

例如 999+2=1001，1000−1=999，123×45=5535。每次处理完的低位不会被更高数位改变。加减与比较 $O(n+m)$，普通乘法 $O(nm)$，空间 $O(n+m)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　返回比较结果（−1、0、1）、和、带符号差与积。输入是非负十进制整数串。

```cpp
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <iterator>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

using namespace std;
using vi = vector<int>;

tuple<int, string, string, string> decimalOps(string a, string b) {
    auto trim = [](string s) {
        size_t p = s.find_first_not_of('0');
        return p == string::npos ? string("0") : s.substr(p);
    };
    a = trim(a);
    b = trim(b);
    int cmp =
        a == b ? 0 : ((a.size() != b.size() ? a.size() < b.size() : a < b) ? -1 : 1);
    if (cmp < 0) swap(a, b);
    reverse(a.begin(), a.end());
    reverse(b.begin(), b.end());
    int n = a.size(), m = b.size();
    vi sum(n + 1), diff(n), prod(n + m);
    int borrow = 0;
    for (int i = 0; i < n; i++) {
        int x = a[i] - '0', y = i < m ? b[i] - '0' : 0;
        sum[i] += x + y;
        sum[i + 1] = sum[i] / 10;
        sum[i] %= 10;
        int v = x - y - borrow;
        borrow = v < 0;
        diff[i] = v + 10 * borrow;
        int carry = 0;
        for (int j = 0; j < m; j++) {
            int t = prod[i + j] + x * (b[j] - '0') + carry;
            prod[i + j] = t % 10;
            carry = t / 10;
        }
        prod[i + m] = carry;
    }
    auto show = [&](const vi& num) {
        string s;
        for (auto it = num.rbegin(); it != num.rend(); it++) s += char('0' + *it);
        return trim(s);
    };
    return {cmp, show(sum), (cmp < 0 ? "-" : "") + show(diff), show(prod)};
}

int main() {
    auto [cmp, sum, diff, product] = decimalOps("00099", "101");
    cout << cmp << " " << sum << " " << diff << " " << product << endl;
    return 0;
}
```

**运行结果**　依次给出大小比较、和、差、积。−1 表示第一个数较小。

```text
-1 200 -2 9999
```

</details>

[↑ 回到题型导航](#题型导航)　·　[回看算法学习](#算法学习)

---

### 博弈与异或

#### 08 普通 Nim 与台阶 Nim

**题目**　普通 Nim 每次从一堆取任意正数，取完最后一颗者胜。怎么判先手？台阶版每次从某级搬任意正数到下一级，0 级不能再动。

> **练习来源**　扫描资料第 13 页　·　[回看讲解](#从单堆输赢到多堆异或)

> **先想一步 / Try first:** 对三堆 1、2、3 按位异或，再把第三堆降到 2 重新计算。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 普通 Nim 的局面由各堆数量的按位异或决定。异或中相同的位出现偶数次会抵消，改变一堆就会改变总异或。

1. 异或和为零时无法一步走到另一个零局面。

**计算、证明与边界核对**

1. 原来异或为零，改后为 1。普通规则下任意改变一堆都会破坏零异或。台阶版只计奇数级，不能把所有台阶当成互相独立的普通堆。

**题目解析（Step-by-step analysis）**　若总异或为非零 X，找一堆在 X 的最高有效位上也为 1。将这一堆与 X 异或后，该最高位从 1 变 0，更高位不动，因此确实能通过拿走若干颗实现。新总异或随之归零。

3、4、5 的二进制为 011、100、101，异或得 010。把 3 降到 1 后三堆异或为零。台阶版若从偶数级往下搬，下一手可把相同数量继续向下搬，恢复奇数级的原有数量。

**参考解答（Worked solution）**　普通版计算 $X=a$₁ xor … xor aₙ。零局面改变一堆必使异或非零。非零时找含 X 最高位 1 的一堆 a，把它降成 a xor X，该值更小且新异或为零。终局异或为 0，故 **$X≠0$时先手必胜**。例 [3,4,5] 的异或是 2，把 3 降到 1 即可。

台阶版只异或奇数级。奇数级往下搬相当于从一堆取走，可按普通版归零。对方若从偶数级搬到奇数级，就将同样数量继续往下搬一级，恢复奇数级原状。总高度势严格下降保证结束。两版均 $O(n)$ 时间、$O(1)$ 额外空间。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　stairs 为真时 a[0] 代表第 1 级，只异或奇数级。返回是否先手必胜。

```cpp
#include <iostream>
#include <vector>

using namespace std;
using vi = vector<int>;

bool nimWin(const vi& a, bool stairs = false) {
    int x = 0;
    for (int i = 0; i < int(a.size()); i++)
        if (!stairs || i % 2 == 0) x ^= a[i];
    return x != 0;
}

int main() {
    vi a{3, 4, 5};
    cout << boolalpha << nimWin(a) << " " << nimWin(a, true) << endl;
    return 0;
}
```

**运行结果**　两行依次判断普通 Nim 和台阶 Nim，true 表示先手有必胜策略。

```text
true true
```

</details>

#### 09 集合限制下的 Nim

**题目**　若每步只能取集合 S 中规定的正数，怎样判断多堆胜负？

> **练习来源**　扫描资料第 13 页 · 扫描资料第 14 页　·　[回看讲解](#从单堆输赢到多堆异或)

> **先想一步 / Try first:** 若允许取 1 或 2，先算 0、1、2、3 颗的后继值集合。

**深入推演 / Expanded walkthrough**

**理解题意与选择方法**

1. 取走数量受限时，一堆的等效 Nim 值由它能到达的局面决定。mex 是一个集合中未出现的最小非负整数。

**计算、证明与边界核对**

1. 依次是空集、只有 0、含 0 与 1、含 1 与 2。对应最小缺数为 0、1、2、0。合并多堆时异或这些值，不能直接异或石子数。

**题目解析（Step-by-step analysis）**　从没有石子的局面开始填表。对大小 x 的堆，枚举允许且不超过 x 的取法，收集所有后继的 SG 值。若后继值为 0 和 2，缺少的最小值为 1，当前 SG 就是 1。

允许取 1 或 3 时，两颗石子只能取一颗，留给对方恰好一颗，因此两颗虽然非空却是必败局面。把每堆真实数量换成 SG 值再做异或，才适用于多堆游戏。

**参考解答（Worked solution）**　令 $SG[0]=0$，`SG[x]=mex{SG[x−s] : s∈S 且 s≤x}`，mex 为未出现的最小非负整数。按 x 递增填到最大堆 M。所有堆 SG 值异或非零则先手胜。

由 mex 定义，无法移向同 SG 值，但能移向任何较小 SG 值，因此与普通 Nim 的归零证明一致。例 $S={1,3}$时 $SG[0..4]=[0,1,0,1,0]$。用标记表求 mex，时间 $O(M|S|+n)$，空间 $O(M+|S|)$。

<details>
<summary>展开完整 C++17 程序与运行结果</summary>

**程序说明**　moves 为正整数取法集合。每个堆大小的 SG 值至多是合法取法数。

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

using namespace std;
using vi = vector<int>;

bool subtractionWin(const vi& heaps, const vi& moves) {
    int n = heaps.empty() ? 0 : *max_element(heaps.begin(), heaps.end());
    vi sg(n + 1), seen(moves.size() + 1, -1);
    for (int x = 1; x <= n; x++) {
        for (int k : moves)
            if (k <= x) seen[sg[x - k]] = x;
        while (seen[sg[x]] == x) ++sg[x];
    }
    int total = 0;
    for (int h : heaps) total ^= sg[h];
    return total != 0;
}

int main() {
    cout << boolalpha << subtractionWin({1}, {1, 3}) << endl;
    return 0;
}
```

**运行结果**　一颗石子可直接取完，先手获胜。

```text
true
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

[上一章 · 在线算法](./chapter-online-algorithms.md)　·　[返回总目录](./README.md)
