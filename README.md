# Infra Lab — 个人技术主页与知识库

基于 **Astro 5 + Obsidian 双链 + D3 知识图谱 + Pagefind 全文搜索** 构建，通过 **GitHub Pages + GitHub Actions** 零成本自动部署。

## 目录结构

```text
portfolio-site/
├── src/data/profile.ts          # 个人信息、技能、项目经历、时间线（唯一数据源）
├── src/pages/                   # 首页、知识库、项目与实验、在线简历、动态页
├── vault/                       # 直接用 Obsidian 打开这个目录作为知识库 (Vault)
│   ├── notes/                   # 所有 Markdown 笔记（支持 [[双链]] 与 > [!tip] Callout）
│   ├── attachments/             # 图片等附件，构建时自动同步到网站
│   └── _templates/              # Obsidian 新建笔记模板
├── astro.config.mjs             # 站点配置（包含 GitHub Pages 与未来自定义域名入口）
└── .github/workflows/deploy.yml # 推送到 main 分支后自动构建并部署
```

## 日常如何实现“知识复利”

1. **用 Obsidian 打开仓库里的 `vault/` 文件夹**（选择“打开本地仓库” → 选 `portfolio-site/vault`）。
2. 新建笔记放在 `vault/notes/` 对应的分类文件夹下（`数通`、`服务器`、`超融合`、`信创`、`认证`、`实验`）。
3. **写完想公开时**，把笔记顶部的 `publish: false` 改为 `publish: true`（未标 `true` 的草稿不会被编译到网站上）。
4. 笔记之间用 `[[笔记标题]]` 互相链接，网站会自动生成双向链接和交互式知识图谱。
5. 推送代码到 GitHub 的 `main` 分支，GitHub Actions 会在约 1 分钟内自动完成构建并上线。

## 上线到 GitHub Pages（仅首次需要）

1. 在 GitHub（当前账号 `moyudemanong-art`）新建一个 **Public** 仓库，仓库名必须填：
   **`moyudemanong-art.github.io`**
2. 仓库建好后，进入仓库的 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 在本地项目目录执行推送（把 `git push` 提示的登录完成即可）：
   ```powershell
   git add .
   git commit -m "init: personal site and knowledge base"
   git branch -M main
   git remote add origin https://github.com/moyudemanong-art/moyudemanong-art.github.io.git
   git push -u origin main
   ```
4. 约 1~2 分钟后，访问 `https://moyudemanong-art.github.io` 即可看到上线后的网站。

## 后续可随时调整的信息

- **补上姓名 / 修改简历内容**：编辑 [profile.ts](src/data/profile.ts) 中的 `name`、`projects`、`certs` 等字段（注意：电话等隐私信息建议只放在发给 HR 的独立 PDF 里，不建议写到公开网站）。
- **绑定自定义域名**：买好域名后，在 `public/` 目录下新建 `CNAME` 文件写上你的域名，并把 `astro.config.mjs` 里的 `site` 改为 `https://你的域名`。
