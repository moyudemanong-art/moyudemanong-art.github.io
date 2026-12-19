---
title: BGP 选路规则
description: 华为 BGP 选路顺序完整列表、常用属性含义与 Route-Policy 控制示例
type: note
tags: [bgp, hcip, 数通, route-policy]
created: 2026-12-08
updated: 2026-12-15
publish: true
aliases: [BGP 选路, BGP 路径属性]
---

## 为什么 BGP 需要这么多选路规则

IGP（如 OSPF）只用"开销"一个维度选路，因为它服务于一个管理域内部，目标是"最短"。BGP 连接的是不同的自治系统，选路要体现**策略**：走哪家运营商、哪条出口更便宜、入站流量从哪进来。所以 BGP 设计了一组路径属性，按固定顺序逐条比较，**一旦某一步分出胜负就不再往下比**。

> [!note] 前提
> 只有"下一跳可达"的路由才参与选路。IBGP 学到的路由下一跳默认不改，如果下一跳在本 AS 内不可达，路由不会被优选，常用 `peer x next-hop-local` 解决。

## 华为 BGP 选路顺序

| 序号 | 规则 | 说明 |
|---|---|---|
| 0 | 下一跳不可达的路由直接忽略 | 先决条件 |
| 1 | 优选 **PrefVal（协议首选值）** 最大的 | 华为私有，仅本地有效，默认 0 |
| 2 | 优选 **Local_Pref** 最高的 | 默认 100，只在 AS 内（IBGP）传递 |
| 3 | 优选**本地生成**的路由 | 手动聚合 > 自动聚合 > `network` > `import-route` > 从对等体学到的 |
| 4 | 优选 **AS_Path 最短**的 | 可用 `bestroute as-path-ignore` 跳过此步 |
| 5 | 比较 **Origin**：IGP > EGP > Incomplete | `network` 产生 IGP，`import-route` 产生 Incomplete |
| 6 | 优选 **MED** 最小的 | 默认只比较来自同一相邻 AS 的路由 |
| 7 | **EBGP 路由优于 IBGP 路由** | |
| 8 | 优选到 BGP 下一跳的 **IGP 开销最小**的 | 可用 `bestroute igp-metric-ignore` 跳过 |
| 9 | 优选 **Cluster_List 最短**的 | 路由反射场景 |
| 10 | 优选 **Originator_ID / Router-ID 最小**的 | 有 Originator_ID 时用它代替 Router-ID |
| 11 | 优选**对等体地址最小**的 | 最后的决胜规则 |

> [!warning] 版本差异
> 不同 VRP 版本会在上述顺序中插入额外规则（例如部分新版本在"本地生成"之后比较 AIGP 属性）。考试和现网以对应版本的产品文档为准。

记忆口诀思路：**"首选本地，路径起源，MED 外内，开销簇 ID 地址"**——前半段是"策略可控"的属性，后半段是"打破平局"的规则。

### 负载分担

配置 `maximum load-balancing n` 后，如果路由在第 8 步之前的属性都相同（AS_Path 也需相同），可以形成等价负载分担。

## 关键属性速查

| 属性 | 类型 | 传递范围 | 用途 | 影响方向 |
|---|---|---|---|---|
| PrefVal | 华为私有 | 仅本设备 | 本地强制选路 | 出站 |
| Local_Pref | 公认任意 | 本 AS 内 IBGP | 选择本 AS 的出口 | 出站 |
| AS_Path | 公认必遵 | 全局 | 防环 + 选路，可"加长"来降低优先级 | 入站 |
| Origin | 公认必遵 | 全局 | 路由起源 | — |
| MED | 可选非过渡 | 只传给相邻 AS，不会继续传递 | 建议邻居从哪条链路进入本 AS | 入站 |
| Community | 可选过渡 | 需 `peer x advertise-community` 才发送 | 给路由打标签，批量施加策略 | — |

一句话：**控制"我怎么出去"用 PrefVal / Local_Pref；影响"别人怎么进来"用 MED / AS_Path Prepend。**

## Route-Policy 控制示例

### 拓扑

```text
            AS 200 (ISP-A)          AS 300 (ISP-B)
               [R2]                     [R3]
                 \  10.0.12.0/30        /  10.0.13.0/30
                  \                    /
                   [R1 AS 100]────IBGP────[R4 AS 100]
                         内部网段 192.168.10.0/24
```

### 1. 用 Local_Pref 让 AS 100 优先从 ISP-A 出去

```text
# R1：从 R2 收到的路由 Local_Pref 改为 200
route-policy LP_FROM_A permit node 10
 apply local-preference 200
#
bgp 100
 peer 10.0.12.2 as-number 200
 ipv4-family unicast
  peer 10.0.12.2 route-policy LP_FROM_A import
```

Local_Pref 会通过 IBGP 传给 R4，于是整个 AS 100 都会优选经 R1 → ISP-A 出去的路由。

### 2. 用 AS_Path Prepend 让入站流量少走 ISP-B

```text
# R4：向 R3 发布本地网段时把 AS_Path 加长
ip ip-prefix LAN index 10 permit 192.168.10.0 24
#
route-policy PREPEND_TO_B permit node 10
 if-match ip-prefix LAN
 apply as-path 100 100 additive
route-policy PREPEND_TO_B permit node 20
#
bgp 100
 peer 10.0.13.3 as-number 300
 ipv4-family unicast
  peer 10.0.13.3 route-policy PREPEND_TO_B export
```

外部看到经 AS 300 的路径 AS_Path 更长，会更倾向从 AS 200 进入。

> [!tip] 别忘了最后的空 permit 节点
> Route-Policy 末尾隐含 deny all。只匹配部分路由时，必须加一个不带 if-match 的 permit 节点放行其余路由，否则其他路由会全部被拒绝。

### 3. 用 MED 建议邻居 AS 的入口

```text
route-policy MED_LOW permit node 10
 apply cost 50
#
bgp 100
 ipv4-family unicast
  peer 10.0.12.2 route-policy MED_LOW export
```

MED 只在同一个相邻 AS 的多条链路之间比较才最有意义，跨不同 AS 默认不比较（可用 `compare-different-as-med` 改变）。

### 4. 用 PrefVal 在单台设备上强制选路

```text
bgp 100
 ipv4-family unicast
  peer 10.0.12.2 preferred-value 100
```

PrefVal 是第 1 条规则，优先级最高，但只影响本设备，不会传给任何对等体。

## 验证命令

```text
display bgp peer                              # 邻居状态，需为 Established
display bgp routing-table                     # *> 表示有效且最优
display bgp routing-table 192.168.10.0 24     # 查看某条路由的所有路径及未被优选的原因
display route-policy                          # 查看策略及匹配情况
refresh bgp all import                        # 修改入方向策略后软刷新，使其生效
```

## 与 OSPF 选路的对比

| 对比项 | OSPF | BGP |
|---|---|---|
| 目标 | 域内最短路径 | 域间策略选路 |
| 依据 | 开销 | 一组属性按顺序比较 |
| 防环 | SPF + 区域结构（见 [[OSPF LSA 类型]]） | AS_Path（EBGP）、IBGP 水平分割 |
| 华为默认优先级 | 内部 10、外部 150 | 255 |

## 面试追问

1. **Local_Pref 和 MED 都能选路，区别是什么？** Local_Pref 影响本 AS 的出站选择，在 AS 内传递；MED 是告诉相邻 AS"从哪进来更好"，影响入站，且只传一跳 AS。
2. **为什么 IBGP 学到的路由明明在表里却不是最优？** 最常见原因是下一跳不可达，需要 `next-hop-local` 或让 IGP 发布下一跳网段。
3. **AS_Path 为什么能防环？** EBGP 收到的路由 AS_Path 中如果包含自己的 AS 号，就丢弃。
4. **EBGP 优于 IBGP 排在第几步？为什么排在 MED 之后？** 第 7 步。前面的属性都体现了管理员策略，只有策略打平后，才按"离开本 AS 越快越好"的原则选 EBGP。
5. **修改了 import 方向的 Route-Policy 为什么不生效？** 已收到的路由不会重新过策略，需要 `refresh bgp` 软复位或等待邻居重新发送路由。

备考节奏参考 [[HCIP-Datacom 考试指南]]，BGP 实验将作为实验 03 补充。
