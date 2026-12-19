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
  statusLine: '正在进行 HCIP-Datacom 系统化备考',
  tagline: '服务器硬件、数通网络与数据中心交付的一线经验与知识库。',
  summary:
    '约 1.5 年服务器一线交付与售后经验，服务过运营商、交通高速、医院、AI 企业等重点客户，覆盖服务器上架调试、硬件故障诊断、RAID 与带外管理、超融合独立部署和信创系统适配。',

  certs: [
    { name: '超聚变 FCIP-FusionOne HCI 超融合工程师', issuer: '超聚变', status: '已获得', year: '2026', done: true },
    { name: '华为 HCIP-Datacom（H12-821 + H12-831）', issuer: '华为', status: '备考中', year: '', done: false },
  ],

  stats: [
    { value: '1.5', unit: '年', label: '服务器一线交付与售后' },
    { value: '25', unit: '台 / 10 天', label: '运营商数据中心批量上架交付' },
    { value: '4', unit: '套', label: '天天高速超融合 HCI 独立部署' },
  ],

  skills: [
    {
      group: '服务器硬件',
      icon: 'server',
      items: ['上架调试', '硬件故障诊断定位', 'RAID 配置与重建', '热插拔部件更换', 'BMC / iBMC 带外管理', '固件升级'],
      products: 'FusionServer 2288H V6 · G5500 AI 训练服务器 · KunLun',
    },
    {
      group: '网络 / 数通',
      icon: 'network',
      items: ['交换机 / 路由器 / 防火墙配置与排障', 'VLAN', '路由策略', 'OSPF / BGP（HCIP 备考）', 'eNSP 实验'],
      products: '华为 VRP 体系',
    },
    {
      group: '数据中心交付',
      icon: 'rack',
      items: ['机柜安装', '综合布线与理线', '设备上电与初始配置', '批量交付与验收交接'],
      products: '运营商 / 企业数据中心',
    },
    {
      group: '超融合',
      icon: 'layers',
      items: ['FusionOne HCI 架构', '部署实施', '配置调测', '交付验收'],
      products: 'FCIP-FusionOne HCI 认证',
    },
    {
      group: '操作系统 / 信创',
      icon: 'chip',
      items: ['银河麒麟安装与驱动适配', '鲲鹏 ARM 平台', 'Windows Server', 'Linux（CentOS 等）'],
      products: '信创国产化适配',
    },
  ],

  experience: [
    {
      company: '安徽亿泽智能信息技术有限公司（超聚变分销商）',
      role: '服务器售后工程师',
      period: '2025 — 至今',
      points: [
        '负责超聚变 FusionServer、G5500 AI 训练服务器及昆仑 KunLun 服务器的上架调试、故障诊断与部件更换',
        '日常处理 RAID 配置与重建、BMC / iBMC 带外管理、固件升级等售后工作',
        '参与交换机、防火墙、路由器的安装与配置，完成机房理线布线',
        '服务科大讯飞、中国电信、中国移动、国轩高科、合肥市胸科医院等重点客户',
      ],
    },
  ],

  projects: [
    {
      title: '安徽省天天高速 · 4 套 FusionOne HCI 超融合独立部署',
      client: '安徽省天天高速',
      tags: ['超融合', '独立交付', 'FusionOne HCI'],
      highlight: '独立完成 4 套超聚变 FusionOne HCI 超融合平台部署与交付',
      points: ['独立负责 4 套超融合集群的部署实施与初始化配置', '完成计算、分布式存储与网络平面调测', '保障平台稳定交付验收'],
      related: ['FusionOne HCI 超融合架构', '服务器批量上架交付 SOP'],
    },
    {
      title: '中国电信 · 数据中心设备批量上架',
      client: '中国电信',
      tags: ['数据中心', '批量交付', '网络设备'],
      highlight: '10 天完成 25 台服务器及配套网络设备交付',
      points: ['服务器、交换机、防火墙的机柜安装与理线', '设备上电与初始配置', '验收交接'],
      related: ['服务器批量上架交付 SOP', 'BMC 与 iBMC 带外管理'],
    },
    {
      title: '合肥市胸科医院 · FusionOne HCI 超融合平台',
      client: '合肥市胸科医院',
      tags: ['超融合', '医疗'],
      highlight: '医院 IT 基础设施升级，部署超聚变超融合平台',
      points: ['超融合平台部署实施', '配置调测', '交付验收'],
      related: ['FusionOne HCI 超融合架构'],
    },
    {
      title: '科大讯飞 · AI 训练集群 G5500 部署',
      client: '科大讯飞',
      tags: ['智算', 'GPU 服务器', '信创'],
      highlight: 'AI 训练集群建设中的 G5500 服务器部署',
      points: ['G5500 AI 训练服务器上架与调测', '银河麒麟操作系统安装与驱动适配'],
      related: ['GPU 训练服务器部署要点', '银河麒麟系统安装与驱动适配'],
    },
    {
      title: '信创国产化 · 鲲鹏服务器部署适配',
      client: '信创改造客户',
      tags: ['信创', '鲲鹏 ARM'],
      highlight: '系统稳定运行，通过兼容性验证',
      points: ['部署昆仑 KunLun 鲲鹏服务器', '银河麒麟安装与驱动适配', '软硬件兼容性验证'],
      related: ['银河麒麟系统安装与驱动适配'],
    },
  ],
  otherProjects: ['中国移动 · FusionServer 2288H V6 服务器上架', '国轩高科 · 服务器上架'],

  education: [{ school: '安徽新闻出版职业技术学院', major: '计算机应用技术', degree: '大专', period: '2022 — 2025' }],

  /** 学习与成长时间线（新事件加在最上面） */
  timeline: [
    { date: '2026-12', title: '上线个人技术主页与知识库', desc: 'Obsidian 写作 + Git 自动发布，开始用双链沉淀知识。' },
    { date: '2026-11', title: '启动 HCIP-Datacom 8 周备考', desc: '完成 eNSP 实验 01：OSPF 多区域（汇总 / Stub / NSSA / 认证）。' },
    { date: '2026', title: '取得超聚变 FCIP-FusionOne HCI 认证', desc: '超融合方案规划、部署实施、维护与故障处理。' },
    { date: '2025 — 2026', title: '交付多个重点客户项目', desc: '独立部署天天高速 4 套超融合、运营商数据中心批量上架、医院超融合、AI 训练集群与信创适配。' },
    { date: '2025', title: '入职，任服务器售后工程师', desc: '超聚变分销商，服务器一线交付与售后。' },
    { date: '2022 — 2025', title: '计算机应用技术专业', desc: '安徽新闻出版职业技术学院。' },
  ],

  /** 当前在做的事 */
  now: [
    { title: 'HCIP-Datacom 备考', desc: 'OSPF → IS-IS → BGP → 组播 → 可靠性 → MPLS VPN → IPv6，每个模块配一份 eNSP 实验。', progress: 15 },
    { title: '整理一线交付经验', desc: '把上架、排障、适配中的经验写成可复用的 SOP 和方法论笔记。', progress: 30 },
  ],

  /** 后续学习路线 */
  roadmap: ['HCIP-Datacom', '虚拟化实操', 'Linux / Shell', 'Kubernetes', 'Python 网络自动化'],
};

export type Profile = typeof profile;
