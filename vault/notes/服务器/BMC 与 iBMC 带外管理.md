---
title: BMC 与 iBMC 带外管理
description: 带外管理原理、IPMI/Redfish 协议、ipmitool 常用命令与固件升级注意事项
type: note
tags: [bmc, ibmc, 带外管理, 服务器]
created: 2026-11-25
updated: 2026-12-12
publish: true
aliases: [带外管理, iBMC, IPMI]
---

## 什么是带外管理（OOB）

带内管理（In-Band）依赖服务器操作系统和业务网卡运行（例如通过 SSH、远程桌面连入系统）；一旦操作系统死机、蓝屏、内核崩溃或业务网卡配置错误，带内通道就会中断。

**带外管理（Out-of-Band，OOB）** 是在主板上独立于 CPU 和操作系统的专用管理芯片（BMC，超聚变称为 **iBMC**）。只要服务器接通电源（哪怕处于关机待机状态），iBMC 就会独立运行自己的微系统、通过独立的 MGMT 管理网口对外提供服务：

- 远程电源控制（开机、关机、强制重启、AC 掉电复位）。
- **HTML5 / Java KVM 远程控制台**，挂载本地 ISO 镜像远程装系统。
- 采集硬件传感器数据（温度、风扇转速、电源功耗、电压）与 **SEL 系统事件日志**。
- 独立固件升级（BIOS、iBMC、CPLD、网卡与阵列卡固件）。

---

## 核心协议：IPMI 与 Redfish

| 维度 | IPMI 2.0 | Redfish |
|---|---|---|
| 协议形态 | 二进制 UDP（默认 623 端口） | 基于 HTTPS 的 RESTful API + JSON |
| 安全性 | 较弱（老版本存在认证绕过风险，需严格隔离管理网） | 现代 TLS 加密、权限粒度细 |
| 适用场景 | 命令行脚本巡检、KVM/SOL 快速排障 | 自动化运维平台对接、批量资产采集与配置 |

---

## 常用 `ipmitool` 运维命令

在 Linux 管理机上通过带外 IP 批量巡检和排障时，`ipmitool` 是最高频的工具（具体参数随不同厂商略有差异，以官方文档为准）：

```bash
# 查看带外网络配置
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> lan print 1

# 查询电源状态并执行上下电操作
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> power status
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> power cycle

# 查看传感器实时状态（温度、风扇、电源状态）
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> sdr list

# 导出硬件事件日志（定位掉电、ECC 内存报错、PCIe 告警的关键）
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> sel list
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> sel elist

# 设置下次启动从 BIOS 或虚拟光驱（CD-ROM）引导
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> chassis bootdev bios
ipmitool -I lanplus -H <BMC_IP> -U <user> -P <pass> chassis bootdev cdrom
```

> [!tip] 带外日志分析优先于重启
> 现场遇到服务器异常重启或死机时，先通过 `sel elist` 和 iBMC 告警页面收集完整日志（包括黑匣子 / 一键收集日志包），再动手重启，避免关键现场状态被覆盖（详见 [[硬件故障排查方法论]]）。

---

## 固件升级注意事项

批量交付时（见 [[服务器批量上架交付 SOP]]），经常需要将同一批次服务器的 iBMC、BIOS、RAID 卡及网卡固件统一到兼容性基线版本：

1. **查配套兼容性矩阵**：升级前核对厂商发布的 Release Notes 与硬件兼容性列表，特别是涉及信创环境（如 [[银河麒麟系统安装与驱动适配]]）或超融合节点（如 [[FusionOne HCI 超融合架构]]）时，不能盲目追新版本。
2. **遵循升级依赖顺序**：通常建议先升级稳定通道（如 iBMC 主备分区），再升 BIOS / CPLD；部分跨大版本升级要求**先升过渡版本**，跳过中间版本会导致刷写失败。
3. **双电源与不断电保障**：刷写 BIOS/CPLD 期间**严禁断电或强制插拔电源模块**，以免主板变砖。
4. **验证生效**：部分固件（如 BIOS、CPLD、网卡固件）上传完成并不等于生效，需要执行冷重启（AC Cycle）或 OS 重启，重启后再次核对版本清单。

---

## 面试追问

1. 业务操作系统完全卡死无响应，但服务器机箱电源灯还是亮的，此时还能通过哪些手段远程看到屏幕画面并保存故障现场？
2. `power reset`、`power off/on` 和 AC 掉电（`power cycle` / 物理拔电）在底层硬件复位上有什么区别？为什么有些 BMC 异常或 PCIe 假死必须做 AC 掉电才恢复？
3. 在批量上架交付几十台服务器时，怎么保证带外管理口与业务网口不冲突且方便统一管理？
4. 为什么企业级机房要求带外管理网（MGMT）和业务网物理隔离或独立 VLAN 隔离？
