---
title: 2025.09 复健记录
date: 2025-09-15T03:46:19.284Z
updated: 2025-09-21T12:56:09.822Z
description: 记录 CF2143 和 ABC422 的动态规划、树状数组与分层图题解。
section: algorithm
---

## DP

### CF2143D

[题面](https://codeforces.com/contest/2143/problem/D2)

本题的染色完全是一个无谓的包装，很容易看出原题等价于寻找「不存在递减的长度为 $3$ 的子序列」的子序列。

由于题目在序列上完成，而且后面的情况与前面的情况有关，可以考虑 DP 求解。

首先遇到的问题就是设计状态，首先肯定要设计进去 $f_i$ 表示前 $i$ 个数选子序列的方案数。然后根据转移，考虑要加入哪些其他状态。

首先想到的就是我们判断 $a_i$ 能否加入子序列，必须要知道之前有没有长度为 $2$ 的子序列，这些子序列中最有可能和 $a_i$ 形成不合法子序列的，我们要记下来。即 $s$ 表示前面有更大元素的最大元素，现在我们有 $f_{i,s}$。如果 $a_i$ 大于这个最大元素，就还要考虑是否会形成新的长 $2$ 降子序列，因此还要把之前的最大值 $m$ 也记入状态：$f_{i,m,s}$。

现在枚举 $i,m,s$，考虑 $f_{i-1,m,s}$ 转移到哪里。如果不选 $a_i$，就加到 $f_{i,m,s}$。如果选 $a_i$，则讨论 $a_i$ 和 $m,s$ 的关系：如果 $a_i\ge m$，就加到 $f_{i,a_i,s}$；如果 $s\le a_i<m$，就加到 $f_{i,m,a_i}$；如果 $a_i<s$，就会形成不合法子序列，不加。

这样已经可以 $O(n^3)$ 通过本题的简单版了，但是困难版还需要进行优化。

注意到虽然状态很多，但实际上用到的状态是很少的：对于每个 $i$，实际上只有 $f_{i,a_i,\ast}$ 和 $f_{i,\ast,a_i}$ 会被用到，而且对它们产生贡献的位置也很有规律，都是一个前缀和。

于是这启发我们通过树状数组来维护两个二维数组分别表示上面提到的两种 $f$，就可以优化到 $O(n^2\log n)$。

```cpp
const int N=2010, p=1e9+7;
int T, n, m, a[N];
struct FenwickTree {
    int c[N];
    void Clear(){
        memset(c, 0, sizeof c);
    }
    void Add(int x, int v){
        x++;
        for(; x<=n+1; x+=x&-x) (c[x]+=v)%=p;
    }
    int Query(int x){
        int res=0; x++;
        for(; x; x-=x&-x) (res+=c[x])%=p;
        return res;
    }
}fi[N], se[N];
// fi[i]: prefix sum of f[][*][i]
// se[i]: prefix sum of f[][i][*]
int tmp[N];
bool cmp(int x, int y){
    return a[x]==a[y]? x<y: a[x]<a[y];
}
void Solve(){
    Read(n);
    for(int i=1; i<=n; i++) Read(a[i]), tmp[i]=i;
    sort(tmp+1, tmp+1+n, cmp);
    for(int i=1; i<=n; i++) a[tmp[i]]=i;
    for(int i=0; i<=n; i++) fi[i].Clear(), se[i].Clear();
    fi[0].Add(0, 1), se[0].Add(0, 1);
    for(int i=1; i<=n; i++){
        for(int sc=0; sc<=a[i]; sc++){
            int res=fi[sc].Query(a[i]);
            fi[sc].Add(a[i], res);
            se[a[i]].Add(sc, res);
        }
        for(int mx=a[i]+1; mx<=n; mx++){
            int res=se[mx].Query(a[i]);
            fi[a[i]].Add(mx, res);
            se[mx].Add(a[i], res);
        }
    }
    int ans=0;
    for(int i=0; i<=n; i++) (ans+=fi[i].Query(n))%=p;
    printf("%lld\n", ans);
}
```

## 图

### ABC422F

[题面](https://atcoder.jp/contests/abc422/tasks/abc422_f)

直接做感觉没什么头绪，可以考虑最终答案的来源（算贡献）。发现每个点的点权会被计算多次，而计算次数则与到达这个点之后再走的边数有关系。

注意到这个边数是很有规律的，我们顺着边走的时候点权计算次数会依次减一，这一类题可以用分层图求解：我们建立一个 $N$ 层的图，如果结点 $u$ 和 $v$ 之间有边，就从上一层的 $u$ 向下一层的 $v$ 连边，从上一层的 $v$ 向下一层的 $u$ 连边，边权即为根据层数重复计算后的点权。

连边之后，我们发现这是一个 DAG，然后就可以在上面进行 DP，设 $f_{i, u}$ 表示到达第 $i$ 层的结点 $u$ 时的最短路，我们从所有层的结点 $1$ 开始，最终到达最底层的每个结点。

```cpp
const int N=5010, p=998244353;
int n, m, w[N];
int f[2][N];
// f[i][u]: at node u, i steps last
pii e[N];
signed main(){
    Read(n), Read(m);
    for(int i=1; i<=n; i++) Read(w[i]);
    for(int i=1; i<=m; i++) Read(e[i].first), Read(e[i].second);
    memset(f[n&1], INF, sizeof f[n&1]);
    f[n&1][1]=0;
    for(int len=n-1; len>=0; len--){
        memset(f[len&1], INF, sizeof f[len&1]);
        f[len&1][1]=0;
        for(int i=1; i<=m; i++){
            int u=e[i].first, v=e[i].second;
            f[len&1][u]=min(f[len&1][u], f[(len+1)&1][v]+(len+1)*w[v]);
            f[len&1][v]=min(f[len&1][v], f[(len+1)&1][u]+(len+1)*w[u]);
        }
    }
    for(int i=1; i<=n; i++){
        printf("%lld\n", f[0][i]);
    }
    return 0;
}
```

### CF2143C

[题面](https://codeforces.com/contest/2143/problem/C)

这个题看起来非常吓人，又要价值最大又要输出方案，对于这种问题我们通常分步分析。

首先，最大价值是多少？我们一开始会贪心地想：能不能所有的边都取到更大的价值？那么这就要求我们编号时必须满足 $x<y$ 的边正着编、$x\ge y$ 的边反着编。节点的排序让我们想到 Toposort，而题目中给出了一棵树，因此根据正反方向连边后一定是 DAG。

输出方案在 Toposort 的时候记录就行了。

```cpp
const int N=1000010, p=998244353;
int T, n, m;
vector<int> e[N];
int d[N];
int idx[N], tim;
void Solve(){
    Read(n);
    for(int i=1; i<=n; i++) d[i]=0, e[i].clear();
    for(int i=1; i<n; i++){
        int u, v, x, y; Read(u), Read(v), Read(x), Read(y);
        if(x<y) e[u].push_back(v), d[v]++;
        else e[v].push_back(u), d[u]++;
    }
    queue<int> q;
    tim=0;
    for(int i=1; i<=n; i++){
        if(!d[i]){
            q.push(i), idx[i]=++tim;
        }
    }
    while(!q.empty()){
        int u=q.front(); q.pop();
        for(int v: e[u]){
            if(!--d[v]) q.push(v), idx[v]=++tim;
        }
    }
    for(int i=1; i<=n; i++) printf("%lld ", idx[i]);
    puts("");
}
signed main(){
    Read(T);
    while(T-->0) Solve();
    return 0;
}
```
