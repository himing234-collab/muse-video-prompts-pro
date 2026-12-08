# Muse 视频提示词库 Pro

一个静态网页，用来浏览、搜索并复制 Meta Muse 视频提示词。页面是简体中文，不需要后端，也不需要登录。

当前收录 **366** 条提示词，字段与上游 `prompts.json` 一致，没有改写或增补提示词。

## 本地打开

在仓库根目录启动任意静态文件服务。直接双击 `index.html` 时，浏览器会拦截对 `data/prompts.json` 的读取。

```bash
python3 -m http.server 8080
```

然后在浏览器打开 [http://127.0.0.1:8080/](http://127.0.0.1:8080/)。

也可以用 Node：

```bash
npx --yes serve .
```

## 怎么用

1. 打开后默认停在「纪实与风光」。左侧（手机上是顶栏横向分类）里，「纪实与风光」和「旅行」排在最前，其余分类按条数从多到少排列，条数相同则按中文排序。
2. 搜索框会按标题、中文提示词、标签和编号过滤。可以和分类、画幅、参考图一起用。
3. 每条卡片上：
   - 「复制中文提示词」复制 `prompt_zh` 原文
   - 「复制负面提示词」复制 `negative` 原文
4. 英文提示词、分镜、变体和翻车修复折在卡片里，需要时再展开。
5. 使用顺序：复制 → 粘贴进 Muse → 设画幅/时长 → 需要参考图先放图 → 翻车用负面提示词。

地址栏会记住分类和搜索，例如 `#c=travel&q=海岛`。编号链接形如 `#id=MP113`。

## 数据来源与署名

- 数据来源：<https://github.com/aprilwu1988/muse-video-prompts-plus>
- 原作者 kkvlove
- 托管 aprilwu1988
- 整理 haiming（@haimingip5n）
- 许可 MIT（见 `LICENSE`，Copyright (c) 2026 kkvlove）

本目录的 `data/prompts.json` 即该库的提示词数据。

## 仓库地址

Origin 仓库名是 `muse-video-prompts-pro`，目前仅自己可见，Origin 不提供公开静态网站。

- 克隆地址：`https://origin.cursor.com/git/himing234/muse-video-prompts-pro.git`

## 部署到 GitHub Pages

公开预览需要 GitHub Pages。当前环境做不到这一步，卡在这里：

- 本机的 GitHub CLI（`gh`）没有登录，不能新建仓库，也不能推送到 GitHub。
- Cursor 里能看到的 GitHub 账号是 [himing234-collab](https://github.com/himing234-collab)，但这里的 GitHub 工具不能替你创建仓库，也不能打开 Pages。
- `himing234-collab/muse-video-prompts-pro` 目前不存在（或未授权给 Cursor）。

你在自己的电脑上做完下面几步后，公开地址就是：

`https://himing234-collab.github.io/muse-video-prompts-pro/`

（如果仓库建在别的账号或组织下，把用户名换成那个账号。）

### 方式 A：GitHub Actions（推荐）

仓库已包含 `.github/workflows/pages.yml`。

1. 用浏览器登录 GitHub。若使用已连接的账号，打开 <https://github.com/new> ，仓库名填 **muse-video-prompts-pro**，选 **Public**，不要勾选添加 README（避免和本仓库历史冲突）。
2. 在本仓库目录执行：

```bash
git remote add github https://github.com/himing234-collab/muse-video-prompts-pro.git
git push -u github main
```

3. 打开 `https://github.com/himing234-collab/muse-video-prompts-pro/settings/pages`。
4. Build and deployment → Source 选 **GitHub Actions**。
5. 打开 Actions，确认 “GitHub Pages” 工作流成功。成功后的环境网址就是上面的公开预览地址。

### 方式 B：从分支发布

1. 同样先把 `main` 推到公开的 GitHub 仓库。
2. Settings → Pages → Deploy from a branch。
3. Branch 选 `main`，目录选 `/ (root)`，保存。
4. 仓库根目录已有 `.nojekyll`。页面、样式和 `data/prompts.json` 使用相对路径，项目页（带仓库名的子路径）可以直接打开。

## 目录

```
index.html          页面
assets/styles.css   样式
assets/app.js       浏览、搜索、复制
assets/favicon.svg  图标
data/prompts.json   366 条提示词
```
