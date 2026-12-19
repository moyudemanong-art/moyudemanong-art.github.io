---
title: OSPF 邻居状态机与 DR-BDR
description: OSPF 报文、邻居状态机 8 个状态、建邻条件与 DR/BDR 选举规则
type: note
tags: [ospf, hcip, 数通]
created: 2026-11-18
updated: 2026-11-25
publish: true
aliases: [OSPF 状态机, DR BDR 选举]
---

## 一句话理解

OSPF 是链路状态协议：路由器先**建立邻居**，再**同步链路状态数据库（LSDB）**，最后各自用 SPF 算法算路由。邻居状态机描述的就是"从陌生到数据库完全同步"的过程。

## 五种报文

| 报文 | 作用 | 出现阶段 |
|---|---|---|
| Hello | 发现、维护邻居，选举 DR/BDR | 全程周期发送 |
| DD（Database Description） | 交换 LSDB 的"目录"（LSA 头部） | ExStart / Exchange |
| LSR（Link State Request） | 向对方请求自己缺少的 LSA | Loading |
| LSU（Link State Update） | 携带完整 LSA 内容 | Loading / 泛洪 |
| LSAck | 确认收到 LSU，保证可靠泛洪 | Loading / 泛洪 |

组播地址：224.0.0.5（所有 OSPF 路由器）、224.0.0.6（DR/BDR）。

## 邻居状态机

```text
 Down ──(收到Hello)──► Init ──(Hello中看到自己的Router-ID)──► 2-Way
                                                              │
                         需要建立邻接关系？（DR/BDR 相关）       │
                ┌──────────────── 否：停在 2-Way ◄─────────────┤
                │                                             │ 是
                ▼                                             ▼
          （DROther之间）                                    ExStart
                                                   选主从、确定初始DD序列号
                                                              │
                                                              ▼
                                                          Exchange
                                                      交换DD（LSA头部摘要）
                                                              │
                                                              ▼
                                                           Loading
                                                    LSR/LSU/LSAck补齐缺失LSA
                                                              │
                                                              ▼
                                                            Full
```

| 状态 | 含义 | 面试要点 |
|---|---|---|
| Down | 没收到对方 Hello | 初始状态 |
| Attempt | 仅 NBMA 网络，主动单播 Hello | 很少见 |
| Init | 收到了对方 Hello，但对方 Hello 里还没有我 | 单向通信 |
| 2-Way | 双向通信建立，**邻居关系**形成 | DROther 之间停在这里是正常的 |
| ExStart | 协商主从，Router-ID 大的为 Master | Master 决定 DD 序列号 |
| Exchange | 交换 DD 报文，互相告知自己有哪些 LSA | 只发 LSA 头部 |
| Loading | 发 LSR 请求缺少的 LSA，对方用 LSU 回复 | 数据库同步中 |
| Full | LSDB 完全同步，**邻接关系**形成 | 只有 Full 才参与 SPF 计算 |

> [!tip] 邻居 vs 邻接
> 2-Way 叫"邻居（Neighbor）"，Full 叫"邻接（Adjacency）"。广播网络上两台 DROther 只是邻居，不交换 LSDB，它们都只和 DR/BDR 形成邻接。

## 建立邻居的条件

Hello 报文里以下参数必须匹配，否则邻居起不来：

1. **区域 ID** 一致
2. **Hello / Dead 时间**一致（广播与 P2P 默认 10s/40s，NBMA 与 P2MP 默认 30s/120s）
3. **认证**类型和密码一致
4. **网络掩码**一致（广播、NBMA 网络会检查）
5. **区域类型标志**一致（Options 中的 E/N 位，见 [[OSPF 特殊区域 Stub 与 NSSA]]）
6. **Router-ID 不能相同**

> [!warning] MTU
> 华为 VRP 默认 DD 报文不检查 MTU。如果两端都开启了 `ospf mtu-enable` 而 MTU 不一致，邻居会卡在 ExStart/Exchange。

## DR 与 BDR

### 为什么需要 DR

广播型多路访问网络上有 n 台路由器时，两两建立邻接需要 n(n-1)/2 条邻接关系，LSA 泛洪会成倍放大。选出 DR 后，所有路由器只和 DR/BDR 建立邻接：

- DROther 把 LSU 发给 224.0.0.6（只有 DR/BDR 接收）
- DR 再把 LSU 以 224.0.0.5 泛洪给所有路由器
- DR 为该网段生成 Type 2 Network LSA（见 [[OSPF LSA 类型]]）
- BDR 监听同样的报文，DR 失效时立即接替

### 选举规则

1. 比较接口 **DR 优先级**，大者优先（默认 1，范围 0-255）
2. 优先级相同，比较 **Router-ID**，大者优先
3. 优先级为 **0** 的接口不参与选举

关键特性：

- **非抢占**：DR 选出后，即使来了优先级更高的路由器，也不会抢占。只有 DR 失效或 OSPF 进程重置才会重新选举。
- **选举在接口级别**：同一台路由器可以在一个网段是 DR，在另一个网段是 DROther。
- **Wait 时间**：接口 up 后等待一个 Dead 时间收集 Hello 再选举，避免第一台上线的设备抢先当 DR。
- **只在广播和 NBMA 网络选举**：P2P、P2MP 不选 DR。

### 配置示例

```text
interface GigabitEthernet0/0/0
 ospf dr-priority 100          # 提高优先级，希望成为 DR
#
interface GigabitEthernet0/0/1
 ospf dr-priority 0            # 不参与选举
#
<R1> reset ospf 1 process      # 因为非抢占，改完优先级需重置进程才能生效（会中断业务）
```

两台路由器直连的以太网链路，常配置 `ospf network-type p2p` 跳过 DR 选举，加快收敛。

## 常用验证命令

```text
display ospf peer brief                     # 邻居列表与状态
display ospf peer                           # 详细信息，包括 DR/BDR、存活时间
display ospf interface GigabitEthernet0/0/0 # 网络类型、开销、优先级、DR/BDR
display ospf error                          # 各类错误计数（认证、参数不匹配等）
```

## 排错思路速查

| 卡住的状态 | 常见原因 |
|---|---|
| 无邻居 / Down | 物理/二层不通、接口未宣告、silent-interface、ACL 拦截 |
| Init | 单向通信：对方收不到我的 Hello，或 Hello 参数不匹配 |
| 2-Way | 广播网 DROther 之间是正常现象；两端都设为优先级 0 则无法选出 DR |
| ExStart / Exchange | MTU 不一致（开启检查时）、Router-ID 冲突 |
| Loading | LSR 请求的 LSA 收不到，常见于链路丢包或报文损坏 |

完整排错树见 [[实验01 OSPF 多区域]]。

## 面试追问

1. **为什么 DROther 之间停在 2-Way？** 减少邻接数量和泛洪开销，DROther 通过 DR 间接同步 LSDB 即可。
2. **ExStart 阶段主从是怎么定的？为什么需要主从？** Router-ID 大的为 Master。DD 交换需要可靠的确认机制，由 Master 控制序列号，Slave 用相同序列号回应作为隐式确认。
3. **DR 为什么设计成非抢占？** 抢占会导致 DR 变化，所有路由器需要重新建立邻接、重新生成 Network LSA，引起网络震荡。
4. **一台路由器能同时是 DR 和 DROther 吗？** 能，DR 是基于接口（网段）选举的。
