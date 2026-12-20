# Muse 视频提示词库 Pro

## 🎬 最新成片 · 地球Online4 · 风光故事版 v2（2:55）

[![地球Online4 · 风光故事版 v2 · 2:55 预览（点击在线播放）](assets/showcase/earth-online4-v2-preview.gif)](https://himing234-collab.github.io/muse-video-prompts-pro/#showcase)

**▶ 点击上面的预览，在 Pages 主页在线播放完整成片（2:55 · 720p）** · [打开播放页](https://himing234-collab.github.io/muse-video-prompts-pro/#showcase) · [作品档案与提示词](https://himing234-collab.github.io/muse-video-prompts-pro/collection/) · [视频直链 mp4](https://himing234-collab.github.io/muse-video-prompts-pro/collection/media/earth-online4-v2/earth-online4-v2-720p.mp4)

Codex 当导演、BeefTV 当画布、Muse Image / Muse Video 出镜头：12 天把一支旅行 vlog 逐帧复刻成 AI 风光纪录片——67 刀、5259 帧，切点一帧不差；19 个景点，93 条风光镜 + 97 张动物图；所有镜头从素材第 1 秒后起切，并插入 3 条当地真实物种的动物视频。视频文件托管在本仓库 `collection/media/earth-online4-v2/`（720p；GitHub 单文件上限 100MB，1080p 母版未上传）。

---

## Muse Spaces · 精选作品截图

以下是三个 Muse Space 的**真实页面截图**，点击任意缩略图即可打开对应的原始 Muse Space。

| 风光与极限运动合集 | 作品库公开版 | 地球 Online · AI 影像精选 |
| :---: | :---: | :---: |
| [![风光与极限运动合集截图](assets/muse-spaces/space-landscape.webp)](https://muse.ai/s/feng-guang-yu-ji-xian-yun-dong-he-ji-af70axrsehfe/AAS384E_srMZdvxP8T-46uSFBY5ZBZnThtwF5XhOzF0) | [![作品库公开版截图](assets/muse-spaces/space-public-collection.webp)](https://muse.ai/s/zuo-pin-ku-gong-kai-ban-xfxo73st7kx0xev/CGbszzmMq5QDqxi_U1Jgc36PBzliHnmxrvDvkbV07Rc) | [![地球 Online · AI 影像精选截图](assets/muse-spaces/space-earth-online.webp)](https://muse.ai/s/di-qiu-online-ai-ying-xiang-89c94f12-xki6xhxqex09x0x0xc/kA7fKI6pDVErhPGFlDCHBX1uNzd1jgPDqIEDGlKFaJs) |
| 49 件作品 · 风光 / 极限运动 | 51 件作品 · 多主题影像 | 40 件精选 · 影像与静帧 |

> **⚠️ Muse 视频观看说明**
>
> 受 Muse 平台播放服务及作品访问权限设置影响，**部分视频可能出现播放卡顿、加载失败或无法打开**的情况。部分作品需要**登录 Muse 账号，并获得相应的访问授权**后才能观看。
>
> 如遇播放问题，请先登录 Muse 并确认该账号拥有观看权限；如仍有卡顿，可稍后重试。此仓库仅提供截图预览及原始链接，不负责 Muse 平台的视频播放服务。

> 截图由作品整理者提供；此处只展示静态预览和原始 Space 入口，未抓取、复制或重新托管 Muse 视频。

**[进入 Muse 创作资料库网页](https://himing234-collab.github.io/muse-video-prompts-pro/collection/)**


---
**新增 Muse 创作档案馆（视频 / 图片 / 网站 / 提示词）：** [https://himing234-collab.github.io/muse-video-prompts-pro/collection/](https://himing234-collab.github.io/muse-video-prompts-pro/collection/)

**投稿与审核：** [提交一件作品](https://github.com/himing234-collab/muse-video-prompts-pro/issues/new?template=muse-work.yml)，审核通过后 PR 合并即可发布。现有 366 条提示词已在新站统一检索，Muse 外部媒体仍需逐项入库。详见 [作品库文档](collection/README.md)。

**在线预览（推荐）：** [https://himing234-collab.github.io/muse-video-prompts-pro/](https://himing234-collab.github.io/muse-video-prompts-pro/)

一个静态网页，用来浏览、搜索并复制 Meta Muse 视频提示词。页面是简体中文，不需要后端，也不需要登录。

当前收录 **366** 条提示词，字段与上游 `prompts.json` 一致，没有改写或增补提示词。

别人打开这个仓库时：点上面的链接，或点仓库右侧 About 里的 Website，就能进预览站。GitHub 代码页本身不会内嵌网页，预览都在 Pages 上。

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

## 目录

```
index.html          页面
assets/styles.css   样式
assets/app.js       浏览、搜索、复制
assets/favicon.svg  图标
data/prompts.json   366 条提示词
.github/workflows/pages.yml   GitHub Pages 自动部署
```
