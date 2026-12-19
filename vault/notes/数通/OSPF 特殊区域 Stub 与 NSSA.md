---
title: OSPF 特殊区域 Stub 与 NSSA
description: Stub、Totally Stub、NSSA、Totally NSSA 的 LSA 过滤规则、7 转 5 与配置约束
type: note
tags: [ospf, hcip, 数通, stub, nssa]
created: 2026-11-21
updated: 2026-11-28
publish: true
aliases: [Stub 区域, NSSA 区域, 特殊区域]
---

## 为什么需要特殊区域

一个末端区域如果只有一个或少数出口，它其实不需要知道外部网络（甚至其他区域）的每一条明细路由——"不认识的都交给 ABR"就够了。

特殊区域的思路就是：**在 ABR 上挡住部分 LSA，再用一条默认路由代替**，从而缩小 LSDB 和路由表、降低 SPF 计算开销。理解它的前提是熟悉各类 LSA 的作用（见 [[OSPF LSA 类型]]）。

## 四种特殊区域对比

| 区域类型 | Type 1/2 | Type 3 | Type 4 | Type 5 | Type 7 | 默认路由 |
|---|---|---|---|---|---|---|
| 普通区域 | ✔ | ✔ | ✔ | ✔ | ✘ | 无（需手动下发） |
| Stub | ✔ | ✔ | ✘ | ✘ | ✘ | ABR 自动下发 Type 3 默认路由 |
| Totally Stub | ✔ | 仅默认路由 | ✘ | ✘ | ✘ | ABR 自动下发 Type 3 默认路由 |
| NSSA | ✔ | ✔ | ✘ | ✘ | ✔ | 不自动下发，需 `default-route-advertise` |
| Totally NSSA | ✔ | 仅默认路由 | ✘ | ✘ | ✔ | ABR 自动下发 Type 3 默认路由 |

记忆方法：

- **Stub**：挡外部（Type 4/5）。没有 Type 5，Type 4 自然没意义，一起挡掉。
- **Totally**：再挡区域间明细（Type 3），只留一条默认。
- **NSSA**：挡外部，但允许"本区域自己引入外部路由"，用 Type 7 承载。

## Stub 与 Totally Stub

### 配置

```text
# 区域内所有路由器（包括 ABR）都要配置
ospf 1
 area 0.0.0.1
  stub
#
# Totally Stub：只需在 ABR 上加 no-summary
ospf 1
 area 0.0.0.1
  stub no-summary
```

### 约束

1. **骨干区域 Area 0 不能配置为 Stub。**
2. **区域内所有路由器必须一致**：Stub 属性通过 Hello 报文 Options 字段的 E 位协商，不一致则邻居无法建立。
3. **Stub 区域内不能有 ASBR**：Stub 区域不允许 Type 5，区域内的路由器即使配置 `import-route`，引入的路由也无法通告出去。所以有外部路由引入需求的区域只能选 NSSA。
4. **虚连接不能穿越 Stub 区域。**
5. `no-summary` 只在 ABR 上有意义，因为 Type 3 是 ABR 生成的。

## NSSA 与 Totally NSSA

### 典型场景

某末端区域既想像 Stub 一样不接收骨干区域传来的外部路由，又有一台路由器需要引入本地的静态路由或其他协议路由（即区域内有 ASBR）。

### 7 转 5 过程

```text
     NSSA Area 2                    Area 0                  其他区域
 [R4 ASBR] ────────── [R3 ABR] ──────────────── [R2 ABR] ────── [R1]
 import-route         收到Type 7          收到Type 5
 生成 Type 7  ──────► 翻译成 Type 5 ─────► 继续泛洪 ─────────►
                      Adv Router = R3
```

关键点：

- Type 7 只在 NSSA 内泛洪，ABR 把它翻译成 Type 5 后发往骨干区域。
- 翻译后的 Type 5，**Advertising Router 变为翻译者 ABR**，因此其他区域看到的"ASBR"是这台 ABR。
- Type 7 的 P 位置位才允许翻译；默认引入的路由 P 位置位。
- 有多台 ABR 时，**Router-ID 最大的 ABR 担任翻译者**；可用 `nssa translator-always` 指定。
- 默认路由的 Type 7 不会被翻译成 Type 5。

### 配置

```text
# NSSA：区域内所有路由器都要配置
ospf 1
 area 0.0.0.2
  nssa
#
# ABR 上让 NSSA 内的路由器获得默认路由（Type 7 默认路由）
ospf 1
 area 0.0.0.2
  nssa default-route-advertise
#
# Totally NSSA：在 ABR 上配置，ABR 下发 Type 3 默认路由并过滤 Type 3 明细
ospf 1
 area 0.0.0.2
  nssa no-summary
```

> [!note] NSSA 为什么默认不下发默认路由
> 普通 NSSA 只是挡住了 Type 5，Type 3 区域间路由还在，区域内仍能到达 OSPF 内部网络；是否需要默认路由去往外部，由管理员决定。Totally NSSA 连 Type 3 都挡了，必须给默认路由，所以会自动下发。

## 验证命令

```text
display ospf lsdb                     # 观察 Type 3/4/5/7 是否按预期出现或消失
display ospf lsdb nssa                # NSSA 区域内的 Type 7
display ospf lsdb ase                 # 骨干区域看翻译后的 Type 5 及其 Advertising Router
display ip routing-table protocol ospf
display ospf brief                    # 查看各区域类型
```

在 NSSA 内部路由器上，从 Type 7 学到的路由在华为路由表中显示为 `O_NSSA`；在骨干区域看到的翻译后路由显示为 `O_ASE`。

## 区域类型怎么选

```text
本区域有外部路由要引入吗？
├─ 有 ──► NSSA
│         └─ 还想挡掉区域间明细？──► Totally NSSA
└─ 没有 ──► Stub
          └─ 还想挡掉区域间明细？──► Totally Stub
（前提：不是 Area 0，且没有虚连接穿越）
```

实际配置与现象对比见 [[实验01 OSPF 多区域]] 的第 4、5 步。

## 面试追问

1. **为什么 Stub 区域挡 Type 5 的同时也要挡 Type 4？** Type 4 的作用是告诉区域内如何到达 ASBR，以便使用 Type 5；Type 5 都没有了，Type 4 也就没用了。
2. **Stub 配置不一致会怎样？** Hello 报文中的区域类型标志不匹配，邻居无法建立。
3. **NSSA 中 Type 7 翻译成 Type 5 后，其他区域看到的 ASBR 是谁？** 是负责翻译的 ABR。
4. **Totally Stub 区域内的路由器怎么访问其他区域？** 依靠 ABR 下发的 Type 3 默认路由，把所有非区域内流量交给 ABR。
5. **一个区域有两台 ABR，配置 Totally Stub 时 no-summary 要配在哪？** 两台 ABR 都要配，否则没配的那台仍会下发 Type 3 明细。
