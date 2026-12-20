# Algorithm Design and Analysis · Review Notes

[按算法复习](#按算法复习)　·　[易混题型](#易混题型)　·　[按年份查题](#逐卷定位)　·　[材料与口径](#材料与口径)

**12 类算法 · 177 组题解 · 10 套试卷的 77 道计分大题**

每章先学原理，再做题。点击下表中的章名从**算法概念**读起，进入**算法学习**可跟着小数据手算、推导公式、比较适用条件。想直接练习时，可选对应的**配套例题**，或按[年份和题号](#逐卷定位)查找真题。

## 按算法复习

| 章节与概念 | 算法学习 | 配套例题 |
|---|---|---|
| [01 Divide-and-Conquer and Sorting](./chapter-01-divide-and-conquer-and-sorting.md) | [从归并计数到二分切口、凸包与数值分治](./chapter-01-divide-and-conquer-and-sorting.md#算法学习) | [21 题](./chapter-01-divide-and-conquer-and-sorting.md#配套例题) |
| [02 Dynamic Programming](./chapter-02-dynamic-programming.md) | [状态定义、填表、转移和方案还原](./chapter-02-dynamic-programming.md#算法学习) | [35 题](./chapter-02-dynamic-programming.md#配套例题) |
| [03 Greedy Algorithms](./chapter-03-greedy-algorithms.md) | [交换证明、区间、调度与 Huffman 编码](./chapter-03-greedy-algorithms.md#算法学习) | [18 题](./chapter-03-greedy-algorithms.md#配套例题) |
| [04 Network Flow and Matching](./chapter-04-network-flow-and-matching.md) | [残余网络、增广、最小割与费用建模](./chapter-04-network-flow-and-matching.md#算法学习) | [15 题](./chapter-04-network-flow-and-matching.md#配套例题) |
| [05 Graph Algorithms](./chapter-05-graph-algorithms.md) | [松弛、前驱、生成树与树上遍历](./chapter-05-graph-algorithms.md#算法学习) | [12 题](./chapter-05-graph-algorithms.md#配套例题) |
| [06 Search and Branch and Bound](./chapter-06-search-and-branch-and-bound.md) | [状态空间、回溯剪枝、矩阵约简与 A 星](./chapter-06-search-and-branch-and-bound.md#算法学习) | [12 题](./chapter-06-search-and-branch-and-bound.md#配套例题) |
| [07 Arrays and Data Structures](./chapter-07-arrays-and-data-structures.md) | [双指针、窗口、单调队列与索引堆](./chapter-07-arrays-and-data-structures.md#算法学习) | [12 题](./chapter-07-arrays-and-data-structures.md#配套例题) |
| [08 Complexity and Amortized Analysis](./chapter-08-complexity-and-amortized-analysis.md) | [递归树、主定理、比较下界与摊还三法](./chapter-08-complexity-and-amortized-analysis.md#算法学习) | [11 题](./chapter-08-complexity-and-amortized-analysis.md#配套例题) |
| [09 Randomized Algorithms and String Matching](./chapter-09-randomized-algorithms-and-string-matching.md) | [抽样与误差、随机选择、KMP 与指纹](./chapter-09-randomized-algorithms-and-string-matching.md#算法学习) | [9 题](./chapter-09-randomized-algorithms-and-string-matching.md#配套例题) |
| [10 NP-Completeness and Approximation](./chapter-10-np-completeness-and-approximation.md) | [判定与验证、归约方向和近似比证明](./chapter-10-np-completeness-and-approximation.md#算法学习) | [16 题](./chapter-10-np-completeness-and-approximation.md#配套例题) |
| [11 Online Algorithms](./chapter-11-online-algorithms.md) | [租买阈值、竞争比、秘书问题与缓存](./chapter-11-online-algorithms.md#算法学习) | [7 题](./chapter-11-online-algorithms.md#配套例题) |
| [12 Mathematical Algorithms and Games](./chapter-12-mathematical-algorithms-and-games.md) | [约数、组合、数位统计、高精度与 SG 值](./chapter-12-mathematical-algorithms-and-games.md#算法学习) | [9 题](./chapter-12-mathematical-algorithms-and-games.md#配套例题) |

**第一轮**　按 MSC 第 2 段结尾的建议，先练分治、动态规划和贪心。可从[两个数组的中位数](./chapter-01-divide-and-conquer-and-sorting.md#03-两个等长有序数组的中位数)、[表达式最大化](./chapter-02-dynamic-programming.md#10-固定乘号数量使表达式最大)、[海岸基站](./chapter-03-greedy-algorithms.md#05-海岸线上最少建几个基站)这三道题开始。第二轮练网络流建模、搜索与证明题。

### 怎样使用例题

1. **题目**给出条件和目标，题干下方保留出处、分值与原题要求。可点“回看讲解”跳回本题对应的知识点。遇到指定算法或复杂度的题，先把这些限制写在草稿纸上。
2. **题目解析**说明如何从条件推导出解法。建议先自行尝试，再对照关键步骤和边界情况。
3. **标准答案**给出按题意整理的解法、计算或论证。13 组纯理论题以推导和答题要点收尾。这里的标准答案是复习用参考解答，原题存在歧义时会说明采用的解释。

其余 164 组在标准答案后附有独立的 C++17 程序。展开题末的“完整 C++17 程序与运行结果”，把单题的代码块保存成 `main.cpp`。标准头文件、辅助函数、题解函数及调用它的 `main()` 都包含在同一段代码中。

```sh
c++ -std=c++17 main.cpp -o main
./main
```

`main()` 用题目数据或文中补充的例子调用题解函数，直接运行即可核对输出。换一组输入时修改示例参数。随机题在不同标准库上可能产生不同样本。若存在多种最优解，优先核对约束和目标值。

## 易混题型

| 看清题目条件 | 按条件选题 |
|---|---|
| 背包里可以拿多少 | [可切分](./chapter-03-greedy-algorithms.md#08-分数背包与单位重量价值)　·　[每件一次](./chapter-02-dynamic-programming.md#14-零一背包的最大价值)　·　[件数不限](./chapter-02-dynamic-programming.md#19-完全背包中每种物品不限件数)　·　[三个背包](./chapter-02-dynamic-programming.md#17-三个不同容量的零一背包) |
| 活动安排的目标 | [场次最多](./chapter-03-greedy-algorithms.md#01-一个教室最多能开几场活动)　·　[教室最少](./chapter-03-greedy-algorithms.md#04-安排全部会议最少需要多少教室)　·　[总权重最大](./chapter-02-dynamic-programming.md#23-总权重最大的不冲突活动) |
| 字符串怎样匹配 | [连续公共子串](./chapter-02-dynamic-programming.md#06-求两个字符串的最长公共子串)　·　[可跳过字符](./chapter-02-dynamic-programming.md#04-最长公共子序列与回溯)　·　[插入后回文](./chapter-02-dynamic-programming.md#11-最少插入多少字符能得到回文串) |
| 图上怎样染色 | [只禁黑黑相邻](./chapter-02-dynamic-programming.md#32-树上黑点不能相邻但白点可以相邻)　·　[相邻不能同色](./chapter-05-graph-algorithms.md#11-相邻点不能同色的树上最多能有几个黑点)　·　[颜色数最少](./chapter-06-search-and-branch-and-bound.md#08-一般无向图的最少着色) |
| 最大和问题要输出什么 | [一维最大和](./chapter-02-dynamic-programming.md#28-最大子数组和的两种算法)　·　[最优段有多少个](./chapter-02-dynamic-programming.md#29-有多少个最大和子段)　·　[矩形的和与范围](./chapter-02-dynamic-programming.md#30-最大子矩阵的和与行列范围) |
| 切钢材的目标 | [采购根数最少](./chapter-10-np-completeness-and-approximation.md#07-最少买几根单位长度钢材)　·　[出售收入最高](./chapter-02-dynamic-programming.md#01-钢条怎样切割才能获得最大收益) |
| 同样是铺骨牌 | [根据点数还原配对](./chapter-06-search-and-branch-and-bound.md#07-从点数网格还原全部骨牌)　·　[统计覆盖方案数](./chapter-02-dynamic-programming.md#34-蒙德里安的梦想与骨牌铺法计数) |

**原题有歧义的地方**　2019 年的[导线交叉题](./chapter-01-divide-and-conquer-and-sorting.md#08-电路板导线交叉)题面标注与排列的逆序对数不一致。2020 年的[排班题](./chapter-04-network-flow-and-matching.md#07-作业与工人的排班)要区分同一天能否多人并行，2024–2025 学年第二学期的[组卷题](./chapter-04-network-flow-and-matching.md#08-雅思题库组卷)要区分一道题同时带有多个标签时怎样计数。题解中保留了不同理解。

## 逐卷定位

点击题名可直接跳到题目与题解。组合题的不同考点分开列出，分数只计一次。三套判断题按 a 至 e 排列。

### 2015 春

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1 | 20 | [2015 春卷的三个递推式](./chapter-08-complexity-and-amortized-analysis.md#04-2015-春卷的三个递推式) |
| 2 | 20 | [分数背包与单位重量价值](./chapter-03-greedy-algorithms.md#08-分数背包与单位重量价值) |
| 3 | 15 | [2015 春卷逐边标注流量](./chapter-04-network-flow-and-matching.md#03-2015-春卷逐边标注流量) |
| 4 | 15 | [两个等长有序数组的中位数](./chapter-01-divide-and-conquer-and-sorting.md#03-两个等长有序数组的中位数) |
| 5 | 20 | [固定乘号数量使表达式最大](./chapter-02-dynamic-programming.md#10-固定乘号数量使表达式最大) |
| 6 | 10 | [向负载较小的机器分配任务](./chapter-10-np-completeness-and-approximation.md#05-向负载较小的机器分配任务) |

### 2015 秋

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1 | 7 | [随机算法和近似算法有什么异同](./chapter-09-randomized-algorithms-and-string-matching.md#02-随机算法和近似算法有什么异同) |
| 2 | 8 | [四类复杂性概念及其关系](./chapter-10-np-completeness-and-approximation.md#01-四类复杂性概念及其关系) |
| 3 | 20 | [海岸线上最少建几个基站](./chapter-03-greedy-algorithms.md#05-海岸线上最少建几个基站) |
| 4 | 15 | [2015 秋卷最大流](./chapter-04-network-flow-and-matching.md#04-2015-秋卷最大流) |
| 5 | 20 | [实数序列的逆序对](./chapter-01-divide-and-conquer-and-sorting.md#07-实数序列的逆序对) |
| 6 | 20 | [连续划分使各段最大值之和最小](./chapter-02-dynamic-programming.md#02-连续划分使各段最大值之和最小) |
| 7 | 10 | [最少买几根单位长度钢材](./chapter-10-np-completeness-and-approximation.md#07-最少买几根单位长度钢材) |

### 2016 秋

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1 | 8 | [四类复杂性概念及其关系](./chapter-10-np-completeness-and-approximation.md#01-四类复杂性概念及其关系) |
| 2 | 7 | [近似算法的用途与近似比取值](./chapter-10-np-completeness-and-approximation.md#06-近似算法的用途与近似比取值) |
| 3 | 10 | [怎样证明贪心一定最优](./chapter-03-greedy-algorithms.md#03-怎样证明贪心一定最优) |
| 4 | 15 | [为什么比较排序最快也有下界](./chapter-08-complexity-and-amortized-analysis.md#08-为什么比较排序最快也有下界) |
| 5 | 15 | [黑白点全部匹配且总长度最短](./chapter-03-greedy-algorithms.md#11-黑白点全部匹配且总长度最短) |
| 6 | 15 | [天际线的关键点](./chapter-01-divide-and-conquer-and-sorting.md#14-天际线的关键点) |
| 7 | 15 | [总权重最大的不冲突活动](./chapter-02-dynamic-programming.md#23-总权重最大的不冲突活动) |
| 8 | 15 | [2016 秋卷改变水平边容量](./chapter-04-network-flow-and-matching.md#05-2016-秋卷改变水平边容量) |

### 2017 秋

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1 | 7 | [可以把上界写松吗](./chapter-08-complexity-and-amortized-analysis.md#01-可以把上界写松吗) |
| 2 | 10 | [五道真题中的四个归约命题](./chapter-10-np-completeness-and-approximation.md#02-五道真题中的四个归约命题) |
| 3 | 8 | [近似算法的用途与近似比取值](./chapter-10-np-completeness-and-approximation.md#06-近似算法的用途与近似比取值) |
| 4 | 15 | [用最少修改构造一段或两段滑雪道](./chapter-02-dynamic-programming.md#27-用最少修改构造一段或两段滑雪道) |
| 5 | 15 | [两数之和是否等于目标值](./chapter-07-arrays-and-data-structures.md#01-两数之和是否等于目标值) |
| 6 | 15 | [相邻点不能同色的树上最多能有几个黑点](./chapter-05-graph-algorithms.md#11-相邻点不能同色的树上最多能有几个黑点) |
| 7 | 15 | [生产价与仓储价逐月波动](./chapter-03-greedy-algorithms.md#13-生产价与仓储价逐月波动) |
| 8 | 15 | [2017 秋卷两条方向相反的对角线](./chapter-04-network-flow-and-matching.md#06-2017-秋卷两条方向相反的对角线) |

### 2018 秋

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1a | 2 | [怎样证明贪心一定最优](./chapter-03-greedy-algorithms.md#03-怎样证明贪心一定最优) |
| 1b | 2 | [手算 KMP 的 next 表](./chapter-09-randomized-algorithms-and-string-matching.md#07-手算-kmp-的-next-表) |
| 1c | 2 | [五道真题中的四个归约命题](./chapter-10-np-completeness-and-approximation.md#02-五道真题中的四个归约命题) |
| 1d | 2 | [可以把上界写松吗](./chapter-08-complexity-and-amortized-analysis.md#01-可以把上界写松吗) |
| 1e | 2 | [动态规划一定是多项式时间吗](./chapter-02-dynamic-programming.md#16-动态规划一定是多项式时间吗) |
| 2 | 10 | [求两个字符串的最长公共子串](./chapter-02-dynamic-programming.md#06-求两个字符串的最长公共子串) |
| 3 | 10 | [凸包的平分与合并](./chapter-01-divide-and-conquer-and-sorting.md#15-凸包的平分与合并) |
| 4 | 10 | [两数之和不超过上限时最多能配几对](./chapter-03-greedy-algorithms.md#12-两数之和不超过上限时最多能配几对) |
| 5 | 10 | [整数集合能否凑出 B](./chapter-02-dynamic-programming.md#18-整数集合能否凑出-b) |
| 6 | 10 | [同时有点权和边权的最短路](./chapter-05-graph-algorithms.md#01-同时有点权和边权的最短路) |
| 7 | 10 | [每天之后第一次升温的日期](./chapter-08-complexity-and-amortized-analysis.md#11-每天之后第一次升温的日期) |
| 8 | 10 | [寻找出现次数过半的数](./chapter-07-arrays-and-data-structures.md#06-寻找出现次数过半的数) |
| 9 | 10 | [从点数网格还原全部骨牌](./chapter-06-search-and-branch-and-bound.md#07-从点数网格还原全部骨牌) |
| 10 | 10 | [有合同下限的库存利润](./chapter-04-network-flow-and-matching.md#15-有合同下限的库存利润) |

### 2019 南京

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1a | 2 | [两道递推判断题](./chapter-08-complexity-and-amortized-analysis.md#06-两道递推判断题) |
| 1b | 2 | [五道真题中的四个归约命题](./chapter-10-np-completeness-and-approximation.md#02-五道真题中的四个归约命题) |
| 1c | 2 | [五道真题中的四个归约命题](./chapter-10-np-completeness-and-approximation.md#02-五道真题中的四个归约命题) |
| 1d | 2 | [近似算法的用途与近似比取值](./chapter-10-np-completeness-and-approximation.md#06-近似算法的用途与近似比取值) |
| 1e | 2 | [随机算法和近似算法有什么异同](./chapter-09-randomized-algorithms-and-string-matching.md#02-随机算法和近似算法有什么异同) |
| 2 | 15 | [两个教室尽量多开班会](./chapter-03-greedy-algorithms.md#02-两个教室尽量多开班会) |
| 3 | 10 | [连续三个数最多选一个](./chapter-02-dynamic-programming.md#24-连续三个数最多选一个) |
| 4 | 10 | [出租车就近派单的反例与最优解](./chapter-04-network-flow-and-matching.md#14-出租车就近派单的反例与最优解) |
| 5 | 15 | [电路板导线交叉](./chapter-01-divide-and-conquer-and-sorting.md#08-电路板导线交叉) |
| 6 | 15 | [一根绳子最多覆盖几个点](./chapter-07-arrays-and-data-structures.md#04-一根绳子最多覆盖几个点) |
| 7 | 15 | [三个不同容量的零一背包](./chapter-02-dynamic-programming.md#17-三个不同容量的零一背包) |
| 8 | 10 | [等概率抽两个物体](./chapter-09-randomized-algorithms-and-string-matching.md#03-等概率抽两个物体) |

### 2020 南京

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1a | 2 | [两道递推判断题](./chapter-08-complexity-and-amortized-analysis.md#06-两道递推判断题) |
| 1b | 2 | [负权边是否一定不能用 Floyd](./chapter-05-graph-algorithms.md#07-负权边是否一定不能用-floyd) |
| 1c | 2 | [五道真题中的四个归约命题](./chapter-10-np-completeness-and-approximation.md#02-五道真题中的四个归约命题) |
| 1d | 2 | [动态规划一定是多项式时间吗](./chapter-02-dynamic-programming.md#16-动态规划一定是多项式时间吗) |
| 1e | 2 | [怎样证明贪心一定最优](./chapter-03-greedy-algorithms.md#03-怎样证明贪心一定最优) |
| 2 | 15 | [有序数组加入两个数后的中位数](./chapter-01-divide-and-conquer-and-sorting.md#05-有序数组加入两个数后的中位数) |
| 3 | 15 | [两个数组各取一个数使差最小](./chapter-07-arrays-and-data-structures.md#03-两个数组各取一个数使差最小) |
| 4 | 15 | [作业与工人的排班](./chapter-04-network-flow-and-matching.md#07-作业与工人的排班) |
| 5 | 15 | [相邻不能同选且总和有上限](./chapter-02-dynamic-programming.md#25-相邻不能同选且总和有上限) |
| 6 | 15 | [阈值相似的实数子序列](./chapter-02-dynamic-programming.md#05-阈值相似的实数子序列) |
| 7 | 15 | [网格金币与最少机器人](./chapter-04-network-flow-and-matching.md#12-网格金币与最少机器人) |

### 2021 秋

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1 | 14 | [最大的逆序差](./chapter-07-arrays-and-data-structures.md#05-最大的逆序差) |
| 2 | 14 | [用最小堆归并多个有序数组](./chapter-01-divide-and-conquer-and-sorting.md#09-用最小堆归并多个有序数组) |
| 3 | 15 | [二叉搜索树中最接近给定值的节点](./chapter-07-arrays-and-data-structures.md#10-二叉搜索树中最接近给定值的节点) |
| 4 | 15 | [天然气管网中最安全的路径](./chapter-02-dynamic-programming.md#33-天然气管网中最安全的路径) |
| 5 | 15 | [环形仓库中有些房间不能使用](./chapter-02-dynamic-programming.md#26-环形仓库中有些房间不能使用) |
| 6 | 15 | [半径和视角同时限制的摄像头](./chapter-03-greedy-algorithms.md#06-半径和视角同时限制的摄像头) |
| 7（原 8） | 12 | [羊和庄稼之间的最少围栏](./chapter-04-network-flow-and-matching.md#10-羊和庄稼之间的最少围栏) |

修订删除的两道题仅作补充。[环形区间覆盖](./chapter-03-greedy-algorithms.md#07-环形区间的最少选点)、[二分工期与最大流](./chapter-04-network-flow-and-matching.md#09-多工人加工多种零件的最短工期)

### 2022 人工智能应用

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1 | 12 | [最右主元与逆序数组](./chapter-01-divide-and-conquer-and-sorting.md#10-最右主元与逆序数组) |
| 2 | 12 | [2022 试卷的三道主定理速算](./chapter-08-complexity-and-amortized-analysis.md#05-2022-试卷的三道主定理速算) |
| 3 | 10 | [不在数组中的最小自然数](./chapter-07-arrays-and-data-structures.md#07-不在数组中的最小自然数) |
| 4 | 10 | [有多少个最大和子段](./chapter-02-dynamic-programming.md#29-有多少个最大和子段) |
| 5 | 8 | [四种面额的最少找零硬币数](./chapter-03-greedy-algorithms.md#09-四种面额的最少找零硬币数) |
| 6 | 10 | [四类随机算法与随机 Select](./chapter-09-randomized-algorithms-and-string-matching.md#01-四类随机算法与随机-select) |
| 7 | 10 | [狐狸与母鸡过河](./chapter-06-search-and-branch-and-bound.md#01-狐狸与母鸡过河) |
| 8 | 16 | [四类复杂性概念及其关系](./chapter-10-np-completeness-and-approximation.md#01-四类复杂性概念及其关系) |
| 9 | 12 | [近似算法的用途与近似比取值](./chapter-10-np-completeness-and-approximation.md#06-近似算法的用途与近似比取值)、[同截面长方体装箱](./chapter-10-np-completeness-and-approximation.md#08-同截面长方体装箱) |

### 2024–2025-2

| 题号 | 分值 | 题目与题解 |
|---|---:|---|
| 1 | 14 | [两名服务员的小费最大化](./chapter-03-greedy-algorithms.md#10-两名服务员的小费最大化) |
| 2 | 14 | [最少插入多少字符能得到回文串](./chapter-02-dynamic-programming.md#11-最少插入多少字符能得到回文串) |
| 3 | 14 | [安排全部会议最少需要多少教室](./chapter-03-greedy-algorithms.md#04-安排全部会议最少需要多少教室) |
| 4 | 14 | [统计和为正的数对](./chapter-07-arrays-and-data-structures.md#02-统计和为正的数对) |
| 5 | 14 | [最大子矩阵的和与行列范围](./chapter-02-dynamic-programming.md#30-最大子矩阵的和与行列范围) |
| 6 | 15 | [雅思题库组卷](./chapter-04-network-flow-and-matching.md#08-雅思题库组卷) |
| 7 | 15 | [一般无向图的最少着色](./chapter-06-search-and-branch-and-bound.md#08-一般无向图的最少着色) |

## 材料与口径

- 以本地期末考试分析、历年试卷、课程课件、CanJiang-Research 的 Algorithm-Design-and-Analysis 仓库和 MSC 课堂记录为依据。真题与课件练习分开标示，重复题合并。题目按原意重述，解法经整理，示例可以包含补充的演算数据。
- 本地分析的九套卷之外，另计入扫描资料第 38 页的 2024–2025 学年第二学期试卷。2021 年按接受修订后计七题，原第 7、9 题仅作补充。组合题的分值按整道题标注，同一题的多个考点只计一次。
- 课堂依据为 MSC 的校订转写与总结。来源中的段号、时间、课件页码和试卷题号只用于追溯。解题所需的坐标、连边、数字和矩阵均直接写在正文内。
- 试卷指定了方法、复杂度或作答形式时，优先按题目要求作答。MSC 复习提示强调思路、步骤、正确性和复杂度。在现有材料中未找到统一用 C++ 作答的要求，程序用于练习和核对。判断、概念和推导题直接给出结论与理由。
