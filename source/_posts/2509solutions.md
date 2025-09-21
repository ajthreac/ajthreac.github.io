---
title: 2025.09 复健记录
---

## ABC422F

[题面](https://atcoder.jp/contests/abc422/tasks/abc422_f)

直接做感觉没什么头绪，可以考虑最终答案的来源（算贡献）。发现每个点的点权会被计算多次，而计算次数则与到达这个点之后再走的边数有关系。

注意到这个边数是很有规律的，我们顺着边走的时候点权计算次数会依次减一，这一类题可以用分层图求解：我们建立一个 $N$ 层的图，如果结点 $u$ 和 $v$ 之间有边，就从上一层的 $u$ 向下一层的 $v$ 连边，从上一层的 $v$ 向下一层的 $u$ 连边，边权即为根据层数重复计算后的点权。

连边之后，我们发现这是一个 DAG，然后就可以在上面进行 DP，设 $f_{i, u}$ 表示到达第 $i$ 层的结点 $u$ 时的最短路，我们从所有层的结点 $1$ 开始，最终到达最底层的每个结点。

```cpp
#include<bits/stdc++.h>
#define eps 1e-10
#define INF 0x3f3f3f3f
#define ls k<<1
#define rs k<<1|1
#define tmid ((tr[k].l+tr[k].r)>>1)
#define nmid ((l+r)>>1)
#define all(v) v.begin(), v.end()
#define pii pair<int, int>
using namespace std;
#define int long long
void Read(int &x){
    int f=1; x=0;
    char c=getchar();
    while(c<'0' or c>'9'){
        if(c=='-') f=-1;
        c=getchar();
    }
    while(c>='0' and c<='9'){
        x=(x<<3)+(x<<1)+c-'0', c=getchar();
    }
    x*=f;
}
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