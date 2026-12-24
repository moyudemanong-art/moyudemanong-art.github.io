// ============================================================
//  个人信息唯一数据源：首页 / 简历 / 动态页都从这里读取
//  只写真实、已确认的内容；电话等隐私不要写在这里（网站是公开的）
// ============================================================

export const profile = {
  /** 姓名：填上后首页问候语、简历抬头会自动显示 */
  name: '',
  brand: 'Infra Lab',
  headline: '服务器 · 网络 · 数据中心',
  role: '服务器售后工程师',
  company: '安徽亿泽智能信息技术有限公司（超聚变分销商）',
  city: '合肥',
  email: 'mydmnxh@163.com',
  github: 'https://github.com/moyudemanong-art',
  siteUrl: 'https://moyudemanong-art.github.io',
  statusLine: 'HCIP-Datacom 系统化备考中 · 淮北师范大学专升本已录取',
  tagline: '服务器硬件、数通网络与数据中心交付的一线经验与知识库。',
  summary:
    '约 1.5 年服务器与数据中心一线交付及售后经验，持有超聚变 FCIP-FusionOne HCI 官方认证、华为 HCIP-Datacom 备考中，已获淮北师范大学专升本录取。在安徽省天天高速项目中交付 26 台服务器并独立完成 4 套（12 节点）超融合 HCI 集群部署，中国电信项目 10 天交付 25 台服务器及配套网络设备；熟悉服务器硬件排障、RAID/iBMC 带外管理、信创银河麒麟适配与 AI 训练服务器部署。',

  certs: [
    { name: '超聚变 FCIP-FusionOne HCI 超融合工程师', issuer: '超聚变', status: '已获得', year: '2026', done: true },
    { name: '华为 HCIP-Datacom（H12-821 + H12-831）', issuer: '华为', status: '备考中', year: '', done: false },
  ],

  stats: [
    { value: '1.5', unit: '年', label: '服务器一线交付与售后' },
    { value: '4', unit: '套 / 26 台', label: '天天高速交付与 12 节点超融合独立部署' },
    { value: '25', unit: '台 / 10 天', label: '运营商数据中心批量上架交付' },
  ],

  skills: [
    {
      group: '超融合与算力交付',
      icon: 'layers',
      items: ['FusionOne HCI 架构与独立部署实施', '集群初始化配置与网络平面调测', 'AI 训练服务器（G5500）上架与系统适配'],
      products: 'FCIP-FusionOne HCI 认证',
    },
    {
      group: '服务器硬件与带外运维',
      icon: 'server',
      items: ['硬件故障定位与热插拔部件更换', 'RAID 0/1/5/6/10 配置、热备与重建', 'BMC / iBMC 带外管理、KVM 与固件基线统一'],
      products: 'FusionServer 2288H V6 · G5500 · KunLun',
    },
    {
      group: '数据中心批量交付',
      icon: 'rack',
      items: ['机柜定位与导轨上架', '强弱电分离综合布线与双端贴标', '批量上电初始配置与标准化验收交接'],
      products: '运营商 / 交通 / 医疗 / AI 数据中心',
    },
    {
      group: '网络 / 数通技术',
      icon: 'network',
      items: ['交换机 / 防火墙 / 路由器安装与基础排障', 'VLAN 划分与路由策略', 'OSPF 多区域 / Stub / NSSA / 认证与 BGP（HCIP 备考 + eNSP 实验）'],
      products: '华为 VRP 体系',
    },
    {
      group: '操作系统与信创适配',
      icon: 'chip',
      items: ['鲲鹏 ARM 与 x86 平台银河麒麟安装与驱动适配', '软硬件兼容性验证', 'Linux（CentOS 等）与 Windows Server 基础运维'],
      products: '国产化信创生态',
    },
  ],

  experience: [
    {
      company: '安徽亿泽智能信息技术有限公司（超聚变分销商）',
      role: '服务器售后工程师',
      period: '2025 — 至今',
      points: [
        '独立及协同承担运营商、交通高速、医疗、AI 企业等重点客户的服务器与超融合现场交付，服务中国电信、中国移动、安徽省天天高速、科大讯飞、国轩高科、合肥市胸科医院等客户',
        '负责超聚变 FusionServer 机架服务器、G5500 AI 训练服务器及昆仑 KunLun 鲲鹏服务器的上架调测、带外初始化（iBMC）、固件基线升级、RAID 配置重建与硬件故障定位更换',
        '参与机房交换机、防火墙、路由器的安装、理线布线及基础网络连通配置，保障设备交付验收',
        '承担国产化信创项目中的银河麒麟操作系统安装、外设驱动适配及软硬件兼容性验证工作',
      ],
    },
  ],

  projects: [
    {
      title: '安徽省天天高速 · 26 台服务器交付与 4 套超融合独立部署',
      client: '安徽省天天高速',
      tags: ['超融合', '独立交付', 'FusionOne HCI'],
      highlight: '交付 26 台服务器，其中 12 台独立完成 4 套超聚变 FusionOne HCI 超融合集群部署与验收',
      points: [
        '独立负责 12 节点（4 套超融合集群）及项目共 26 台服务器的硬件核查、带外初始化与集群部署实施',
        '完成计算节点纳管、分布式存储池及管理/存储/业务网络平面的配置与连通性调测',
        '排障实战：部署阶段遇集群通信失败，沿「服务器网卡 → 物理网线 → 接入交换机」逐层定位，锁定交换机未划分 VLAN 与未配网关问题，协同补齐配置后恢复通信并顺利验收',
      ],
      related: ['FusionOne HCI 超融合架构', '服务器批量上架交付 SOP'],
    },
    {
      title: '中国电信 · 数据中心 25 台设备批量上架交付',
      client: '中国电信',
      tags: ['数据中心', '批量交付', '网络设备'],
      highlight: '10 天完成 25 台服务器及配套交换机、防火墙的集中上架与验收交付',
      points: [
        '面对集中扩容工期，拆解为导轨上架、强弱电分离理线与双端贴标、带外统一初始化的流水线作业',
        '承担 25 台服务器及配套交换机、防火墙的机柜安装、上电自检、初始配置与基础连通验证',
        '整理完整资产与端口映射台账，在 10 天内完成全部设备交付与客户验收交接',
      ],
      related: ['服务器批量上架交付 SOP', 'BMC 与 iBMC 带外管理'],
    },
    {
      title: '科大讯飞 · AI 训练集群 G5500 服务器部署与适配',
      client: '科大讯飞',
      tags: ['智算', 'GPU 服务器', '信创'],
      highlight: '参与 AI 训练集群基础设施建设，完成 G5500 算力服务器上架调测与麒麟适配',
      points: [
        '负责超聚变 G5500 AI 训练服务器的机房上架、供电风道核查与带外初始化调测',
        '完成银河麒麟操作系统安装与相关硬件驱动适配，积累高密 AI 算力服务器交付经验',
      ],
      related: ['GPU 训练服务器部署要点', '银河麒麟系统安装与驱动适配'],
    },
    {
      title: '合肥市胸科医院 · FusionOne HCI 超融合平台建设',
      client: '合肥市胸科医院',
      tags: ['超融合', '医疗'],
      highlight: '面向医院 IT 基础设施升级，完成超聚变超融合平台部署调测与交付',
      points: [
        '参与 FusionOne HCI 超融合平台的现场部署实施与基础配置调测',
        '配合完成系统运行状态检查与交付验收工作',
      ],
      related: ['FusionOne HCI 超融合架构'],
    },
    {
      title: '信创国产化改造 · 鲲鹏服务器部署与麒麟适配',
      client: '信创改造客户',
      tags: ['信创', '鲲鹏 ARM'],
      highlight: '完成昆仑 KunLun 鲲鹏服务器国产化系统适配，通过软硬件兼容性验证',
      points: [
        '在昆仑 KunLun 鲲鹏 ARM 架构服务器上完成 UEFI 引导配置与银河麒麟操作系统部署',
        '处理外设驱动适配与软硬件兼容性验证，保障系统稳定运行',
      ],
      related: ['银河麒麟系统安装与驱动适配'],
    },
  ],
  otherProjects: ['中国移动 · FusionServer 2288H V6 服务器上架', '国轩高科 · 服务器上架'],

  selfPractice: [
    {
      title: 'eNSP 数通实验 01：OSPF 多区域综合组网',
      detail: '独立搭建 5 台 AR2220 跨 3 区域拓扑，完成单区域基线、多区域互联、ABR 路由汇总、Stub / Totally Stub / NSSA（7 转 5）、Cost 选路及 MD5 区域认证，并整理排错树与 10 道原理追问。',
    },
    {
      title: '个人技术主页与双链知识库（Infra Lab）',
      detail: '基于 Astro + Obsidian 双链 + GitHub Actions 自动部署搭建公开技术站点，已沉淀 14 篇数通、服务器、超融合与信创原子笔记及交互式知识图谱。',
    },
  ],

  education: [
    {
      school: '淮北师范大学',
      major: '专升本（非全日制，已录取）',
      degree: '本科在读计划',
      period: '预计 2027.03 — 2029',
    },
    {
      school: '安徽新闻出版职业技术学院',
      major: '计算机应用技术',
      degree: '大专',
      period: '2022.09 — 2025.06',
    },
  ],

  /** 学习与成长时间线（新事件加在最上面） */
  timeline: [
    { date: '2026-12', title: '收到淮北师范大学专升本录取通知书', desc: '成人高考顺利录取，计划 2027 年春季入学，同步推进 HCIP 与工程实践。' },
    { date: '2026-12', title: '上线个人技术主页与知识库', desc: 'Obsidian 写作 + GitHub Actions 自动发布，开始用双链持续复利沉淀技术笔记。' },
    { date: '2026-11', title: '启动 HCIP-Datacom 8 周备考', desc: '完成 eNSP 实验 01：OSPF 多区域（汇总 / Stub / NSSA / Cost 选路 / MD5 认证）。' },
    { date: '2026', title: '取得超聚变 FCIP-FusionOne HCI 认证', desc: '覆盖超融合方案规划、部署实施、维护与故障处理。' },
    { date: '2025 — 2026', title: '独立及协同交付多个重点客户项目', desc: '独立部署安徽省天天高速 4 套超融合 HCI、中国电信 10 天 25 台批量上架、医院超融合、讯飞 AI 训练集群与信创适配。' },
    { date: '2025', title: '入职，任服务器售后工程师', desc: '超聚变分销商，深耕服务器与数据中心一线交付与售后。' },
    { date: '2022 — 2025', title: '计算机应用技术专业（大专）', desc: '安徽新闻出版职业技术学院。' },
  ],

  /** 当前在做的事 */
  now: [
    { title: 'HCIP-Datacom 备考', desc: 'OSPF → IS-IS → BGP → 组播 → 可靠性 → MPLS VPN → IPv6，每个模块配一份 eNSP 实验。', progress: 20 },
    { title: '整理一线交付经验', desc: '把超融合部署、批量上架、硬件排障、信创适配沉淀为可复用 SOP 与面试深挖笔记。', progress: 35 },
  ],

  /** 后续学习路线 */
  roadmap: ['HCIP-Datacom', '虚拟化实操', 'Linux / Shell', 'Kubernetes', 'Python 网络自动化'],
};

export type Profile = typeof profile;
