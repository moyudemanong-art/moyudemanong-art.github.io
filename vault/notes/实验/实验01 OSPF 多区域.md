---
title: 实验01 OSPF 多区域
description: 5 台 AR2220 跨越 3 个区域的 7 步实验手册，含验证、排错树与面试追问
type: lab
tags: [ospf, ensp, hcip, 实验]
created: 2026-11-17
updated: 2026-12-12
publish: true
aliases: [eNSP 实验01, OSPF 多区域实验]
---

## 实验目标与拓扑

本实验对应 [[HCIP-Datacom 考试指南]] 第一周验收，在 eNSP 中通过 5 台 AR2220 路由器覆盖多区域 OSPF 的核心机制：邻居建立、[[OSPF LSA 类型]] 生成与传播、区域间路由汇总、[[OSPF 特殊区域 Stub 与 NSSA]] 转换、Cost 选路调整以及 MD5 认证。

```text
  [Area 1]                 [Area 0]                 [Area 2]
+----------+    10.1.12.0/30    +----------+    10.1.23.0/30    +----------+
|    R1    |--------------------| R2 (ABR) |--------------------| R3 (ABR) |
+----------+ .1              .2 +----------+ .1              .2 +----------+
     |                               |                               |
  Lo0:1.1.1.1/32                 10.1.25.0/30                    10.1.34.0/30
  172.16.1.0/24                      |                               |
  172.16.2.0/24                      v .2                            v .2
                               +----------+                    +----------+
                               | R5 (ASBR)|                    | R4 (ASBR)|
                               +----------+                    +----------+
                                 Lo0:5.5.5.5/32                  Lo0:4.4.4.4/32
                                 External:                       External:
                                 192.168.50.0/24                 192.168.40.0/24
```

### 角色与 IP 规划

| 设备 | Router-ID | 所属区域 | 角色 | 关键接口与网段 |
|---|---|---|---|---|
| R1 | 1.1.1.1 | Area 1 | 内部路由器 | G0/0/0: 10.1.12.1/30；Loopback 1/2 模拟 172.16.1.1/24、172.16.2.1/24 |
| R2 | 2.2.2.2 | Area 0 / 1 | ABR | G0/0/0: 10.1.12.2/30 (Area 1)；G0/0/1: 10.1.23.1/30、G0/0/2: 10.1.25.1/30 (Area 0) |
| R3 | 3.3.3.3 | Area 0 / 2 | ABR | G0/0/0: 10.1.23.2/30 (Area 0)；G0/0/1: 10.1.34.1/30 (Area 2) |
| R4 | 4.4.4.4 | Area 2 | ASBR | G0/0/0: 10.1.34.2/30 (Area 2)；静态引入 192.168.40.0/24 |
| R5 | 5.5.5.5 | Area 0 | ASBR | G0/0/0: 10.1.25.2/30 (Area 0)；静态引入 192.168.50.0/24 |

> [!tip] 为什么同时设计 R4 和 R5 两个 ASBR
> R5 位于骨干区域 Area 0，R4 位于非骨干区域 Area 2。这样在后续测试 Stub 和 NSSA 时，可以直观对比"区域内存在 ASBR 时为什么不能配 Stub，只能配 NSSA"以及 Type 7 转 Type 5 的效果。

---

## 七步实施与验证

### 步骤 1：单区域基线（连通性检查）

先将所有互联接口宣告进各自区域，确保基础三层与 `ospf 1 router-id` 就位。点到点链路可把接口网络类型改为 P2P 跳过 DR/BDR 选举，加快收敛（参考 [[OSPF 邻居状态机与 DR-BDR]]）。

```text
[R2] ospf 1 router-id 2.2.2.2
[R2-ospf-1] area 0
[R2-ospf-1-area-0.0.0.0] network 10.1.23.0 0.0.0.3
[R2-ospf-1-area-0.0.0.0] network 10.1.25.0 0.0.0.3
[R2-ospf-1-area-0.0.0.0] area 1
[R2-ospf-1-area-0.0.0.1] network 10.1.12.0 0.0.0.3
```

验证邻居是否全部进入 `Full`：

```text
<R2> display ospf peer brief
```

### 步骤 2：多区域与外部路由引入

在 R4 与 R5 上配置指向 `NULL0` 的静态黑洞路由并引入 OSPF，使其成为 ASBR：

```text
[R4] ip route-static 192.168.40.0 24 NULL0
[R4] ospf 1
[R4-ospf-1] import-route static
```

此时在 R1 上观察路由表与 LSDB，可以看到：
- 本区域网络（Area 1）通过 Type 1/2 LSA 计算。
- Area 0、Area 2 的网段表现为 `O_INTER`（Type 3 LSA）。
- 192.168.40.0/24 与 192.168.50.0/24 表现为 `O_ASE`（Type 5 LSA），同时 R1 上存在指向 R4 和 R5 的 Type 4 ASBR Summary LSA。

```text
<R1> display ospf lsdb
<R1> display ip routing-table protocol ospf
```

### 步骤 3：区域间路由汇总（ABR 汇总）

在 R2（Area 1 的 ABR）上将 R1 的两个连续业务网段 `172.16.1.0/24` 与 `172.16.2.0/24` 汇总为 `172.16.0.0/22`（或更精确的 `/22` 覆盖），减少向 Area 0 泛洪的 Type 3 LSA 数量：

```text
[R2] ospf 1
[R2-ospf-1] area 1
[R2-ospf-1-area-0.0.0.1] abr-summary 172.16.0.0 255.255.252.0
```

在 R3 上执行 `display ospf lsdb summary`，确认原先两条 `/24` Type 3 LSA 合并为一条 `172.16.0.0/22`。

### 步骤 4：Stub 与 Totally Stub（Area 1）

Area 1 内没有 ASBR，适合设置为 Stub 或 Totally Stub（详细原理见 [[OSPF 特殊区域 Stub 与 NSSA]]）。区域内所有路由器（R1 与 R2）必须同步配置 `stub` 参数，否则 Hello 报文中的 Option 字段 E 位不匹配，邻居会断掉：

```text
# R1 和 R2 均需配置：
[R1-ospf-1-area-0.0.0.1] stub

# 仅在 ABR (R2) 追加 no-summary 即可升级为 Totally Stub：
[R2-ospf-1-area-0.0.0.1] stub no-summary
```

配置 `stub no-summary` 后，在 R1 上检查 `display ip routing-table protocol ospf`：Type 3/4/5 LSA 全部消失，只保留一条 R2 下发的 Type 3 默认路由 `0.0.0.0/0`。

### 步骤 5：NSSA 区域与 7 转 5（Area 2）

Area 2 内存在 ASBR（R4），因此不能配置为 Stub，只能配置为 NSSA。R3 与 R4 的 Area 2 均需加入 `nssa`：

```text
[R3-ospf-1-area-0.0.0.2] nssa
[R4-ospf-1-area-0.0.0.2] nssa
```

验证关键现象：
1. R4 引入的 `192.168.40.0/24` 在 Area 2 内部以 **Type 7 (NSSA) LSA** 存在（`display ospf lsdb nssa`）。
2. R3 作为 ABR 自动执行 **7 转 5**，向 Area 0 生成 `192.168.40.0/24` 的 Type 5 LSA，且 `AdvRouter` 变为 R3 的 Router-ID `3.3.3.3`。
3. R5 引入的 Type 5 LSA 无法进入 Area 2，Area 2 依靠 R3 下发的 Type 7 默认路由访问外部网段。

### 步骤 6：Cost 选路调整

通过修改接口的 `ospf cost` 或全局 `bandwidth-reference`，验证等价路径与非等价路径切换：

```text
[R2-GigabitEthernet0/0/1] ospf cost 20
```

使用 `display ospf routing` 观察下一跳和总开销的变化，确认 OSPF 基于累加接口 Cost 选择最小路径。

### 步骤 7：区域 MD5 认证

在骨干区域 Area 0 启用区域密文认证（R2、R3、R5 保持密钥 ID 与密码一致）：

```text
[R2-ospf-1-area-0.0.0.0] authentication-mode md5 1 cipher Hcip@2026
```

配置单边后先观察邻居超时断开过程，待对端补齐后恢复 `Full`，并用 `display ospf error` 核对认证失败计数。

---

## 排错树

遇到 OSPF 邻居起不来或路由学不到时，按以下顺序逐层排查：

```text
邻居未达 Full？
 ├── 卡在 Init / Down → 物理层/接口IP/ACL/OSPF进程未宣告网段
 ├── 卡在 2-Way       → 两端接口都配了 dr-priority 0，无法选出 DR
 ├── 卡在 ExStart     → 两端接口 MTU 不一致（需检查 ospf mtu-enable）或 Router-ID 冲突
 ├── 卡在 Exchange    → 偶发丢包或 MTU 隐性丢弃大包
 └── 参数不匹配       → Hello/Dead 间隔不一致、Area ID 不一致、Stub/NSSA 标记不同、认证失败
```

常用定位命令：

```text
display ospf peer
display ospf error
display ospf interface GigabitEthernet 0/0/0
```

---

## 面试追问 10 题

1. 为什么非骨干区域必须和 Area 0 相连？如果不相连会有什么后果？
2. 同一个广播网段里，如果一端接口改成 P2P、另一端保持 Broadcast，邻居能 Full 吗？路由能算出来吗？
3. Stub、Totally Stub、NSSA、Totally NSSA 分别拒绝哪些 LSA，靠什么访问外部路由？
4. 为什么 NSSA 区域存在多个 ABR 时，只有 Router-ID 最大的那个 ABR 负责执行 7 转 5？
5. Type 4 LSA 是谁产生的？什么时候需要它，什么时候不需要它？
6. `abr-summary` 在哪台设备上配？为什么汇总后本地会自动生成一条指向 `NULL0` 的黑洞路由？
7. 邻居卡在 `ExStart` 常见原因有哪些？怎么不重启设备快速定位？
8. Router-ID 冲突在同区域和跨区域时表现有什么区别？
9. 修改 OSPF 区域认证和接口认证同时存在时，哪一个生效？
10. 外部路由引入时，`Type 1` 与 `Type 2` 开销计算有什么区别，华为设备默认是哪一种？
