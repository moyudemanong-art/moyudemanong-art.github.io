---
title: OSPF LSA 类型
description: OSPF 1/2/3/4/5/7 类 LSA 的产生者、传播范围、作用与华为查看命令
type: note
tags: [ospf, hcip, 数通, lsa]
created: 2026-11-19
updated: 2026-11-26
publish: true
aliases: [LSA, OSPF LSA]
---

## 先理解 LSA 头部

每条 LSA 都由三元组唯一标识：**LS Type + Link State ID + Advertising Router**。

| 字段 | 作用 |
|---|---|
| LS Age | LSA 存活时间，最大 3600 秒；产生者每 1800 秒刷新一次 |
| LS Type | LSA 类型 |
| Link State ID | 含义随类型变化（Router-ID、接口 IP、网段等） |
| Advertising Router | 产生这条 LSA 的路由器 Router-ID |
| Sequence Number | 序列号，越大越新 |
| Checksum | 校验和 |

判断两条相同 LSA 谁更新：先比序列号，再比校验和，再比 Age。

## 总览表

| 类型 | 名称 | 产生者 | 传播范围 | 描述内容 | 华为查看命令 |
|---|---|---|---|---|---|
| 1 | Router LSA | 每台路由器 | 本区域 | 自己在本区域的直连链路与开销 | `display ospf lsdb router` |
| 2 | Network LSA | DR | 本区域 | 该广播网段的掩码和所有接入路由器 | `display ospf lsdb network` |
| 3 | Network Summary LSA | ABR | 区域间 | 其他区域的网段（区域间路由） | `display ospf lsdb summary` |
| 4 | ASBR Summary LSA | ABR | 区域间 | 如何到达 ASBR | `display ospf lsdb asbr` |
| 5 | AS External LSA | ASBR | 整个 OSPF 域（除 Stub/NSSA） | 引入的外部路由 | `display ospf lsdb ase` |
| 7 | NSSA LSA | NSSA 内的 ASBR | 本 NSSA 区域 | NSSA 内引入的外部路由 | `display ospf lsdb nssa` |

`display ospf lsdb` 会按区域列出全部 LSA，类型分别显示为 Router、Network、Sum-Net、Sum-Asbr、External、NSSA。

## 区域内：Type 1 与 Type 2

### Type 1 Router LSA

- 每台路由器在**每个所属区域**各生成一条，Link State ID = 自己的 Router-ID。
- 描述自己的链路，链路类型有：P2P（点到点邻居）、TransNet（连接到有 DR 的传输网络）、StubNet（末梢网段，如 Loopback）、Virtual（虚链路）。
- 还带有标志位：B 位表示自己是 ABR，E 位表示自己是 ASBR。

### Type 2 Network LSA

- 只在广播/NBMA 网络中由 **DR** 生成（DR 的作用见 [[OSPF 邻居状态机与 DR-BDR]]）。
- Link State ID = DR 的接口 IP，内容包括网段掩码和接入该网段的所有路由器。
- 有了 Type 2，区域内的拓扑就从"一堆路由器互连"变成"路由器挂在一个伪节点上"，减少了 Type 1 中的链路条目。

Type 1 + Type 2 构成区域内完整的拓扑图，SPF 在这张图上计算最短路径树。

## 区域间：Type 3

- ABR 把一个区域的路由"汇总"成 Type 3 发到另一个区域，**只携带网段、掩码和开销，不携带拓扑**。
- 所以区域间路由本质上是**距离矢量**行为，靠"所有区域必须连接骨干区域 Area 0"来防环：
  - 非骨干区域之间的流量必须经过 Area 0；
  - ABR 不会使用从非骨干区域收到的 Type 3 计算区域间路由。
- 每经过一个 ABR，Advertising Router 都会变为该 ABR。
- ABR 上用 `abr-summary` 可以把多条 Type 3 合并成一条，减少 LSDB 规模（实践见 [[实验01 OSPF 多区域]]）。

## 外部路由：Type 4 与 Type 5

### Type 5 AS External LSA

- ASBR 通过 `import-route` 引入外部路由（静态、直连、其他协议）时生成。
- 在整个 OSPF 域内泛洪，**跨区域时 Advertising Router 保持为 ASBR 不变**。
- 外部路由分两种度量类型：
  - **Type 1（E1）**：开销 = 外部开销 + 到 ASBR 的内部开销
  - **Type 2（E2）**：开销 = 外部开销，内部开销只在外部开销相同时作为比较依据；华为默认引入为 Type 2，开销 1
- Forwarding Address（FA）：为 0.0.0.0 时流量发往 ASBR；非 0 时流量发往 FA（FA 必须通过 OSPF 内部路由可达）。

### Type 4 ASBR Summary LSA

为什么需要 Type 4？其他区域的路由器收到 Type 5 后，要知道"Advertising Router（ASBR）怎么走"，但 ASBR 的 Type 1 只在它自己的区域内泛洪。所以：

- 在 ASBR 所在区域，路由器通过 ASBR 的 Type 1（E 位置位）找到它；
- ABR 向其他区域生成 Type 4，Link State ID = ASBR 的 Router-ID，告诉大家"到 ASBR 经过我"。

```text
   Area 2              Area 0                 Area 1
  [ASBR R4] ──── [ABR R3] ──── ... ──── [ABR R2] ──── [R1]
   生成Type5        生成Type4(到R4)          生成Type4(到R4)
   Type1带E位       Type5原样转发            Type5原样转发
```

## NSSA：Type 7

- NSSA 区域不允许 Type 5 进入，但区域内又需要引入外部路由，于是用 Type 7 承载。
- Type 7 只在本 NSSA 区域内泛洪，由 ABR 翻译成 Type 5 后进入骨干区域。
- 有多台 ABR 时，由 Router-ID 最大的 ABR 负责翻译。
- 详细规则见 [[OSPF 特殊区域 Stub 与 NSSA]]。

## 各 LSA 与路由表

| 路由来源 | 华为路由表中的协议标识 | 默认优先级 |
|---|---|---|
| 区域内 / 区域间（Type 1/2/3） | OSPF | 10 |
| 外部（Type 5） | O_ASE | 150 |
| NSSA 外部（Type 7） | O_NSSA | 150 |

OSPF 自身的路径选择顺序：区域内 > 区域间 > E1 外部 > E2 外部。

```text
display ip routing-table protocol ospf   # 只看 OSPF 学到的路由
display ospf routing                     # OSPF 路由表，含路由类型
display ospf abr-asbr                    # 本机已知的 ABR/ASBR
display ospf lsdb ase 192.168.40.0       # 查看某条外部 LSA 的详细内容
```

## 面试追问

1. **为什么区域间路由要求必须经过 Area 0？** Type 3 只传网段和开销，不传拓扑，属于距离矢量行为，无法用 SPF 防环；强制星型结构（都连 Area 0）才能保证无环。
2. **ASBR 所在区域里有 Type 4 吗？** 没有。区域内路由器直接从 ASBR 的 Type 1（E 位）知道它是 ASBR，Type 4 只出现在其他区域。
3. **E1 和 E2 有什么区别，什么时候用 E1？** E1 会累加内部开销，适合有多个 ASBR 引入同一外部路由、希望按内部距离就近出口的场景。
4. **Type 3 跨 ABR 时 Advertising Router 变不变？Type 5 呢？** Type 3 每过一个 ABR 就由该 ABR 重新生成，会变；Type 5 不变，始终是 ASBR。
