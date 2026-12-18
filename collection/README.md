# Muse 创作档案馆

- 在线网站：[Muse Creative Archive](https://himing234-collab.github.io/muse-video-prompts-pro/collection/)
- 提示词原站：[366 条视频提示词](https://himing234-collab.github.io/muse-video-prompts-pro/)
- Muse 来源：[作品库公开版](https://muse.ai/library/artifacts/zuo-pin-ku-gong-kai-ban)

## 当前状态

已创建独立作品库子站（视频、图片、提示词），包含分类筛选、全文搜索、封面展示、视频播放、作品详情、提示词复制、JSON 导入导出、浏览器新增草稿。

Muse 来源页面暂无法通过自动化页面接口读取，因此 collection/items.json 初始为 []。原站 366 条视频提示词仍保留在仓库根目录；不能把原始链接当成已采集的成品。

## 收录作品流程

1. 在作品库页面点击“新增作品”，填写标题、类型、媒体 URL、提示词、封面、来源、作者和许可状态。
2. 在当前浏览器暂存（仅 localStorage，不同步 GitHub）。
3. 点击“导出馆藏 JSON”，得到 muse-collection-items.json。
4. 打开仓库的 collection/items.json 编辑页面，将导出文件内容替换进去，Commit changes。
5. GitHub Pages 的既有 Actions 工作流会自动部署 main 分支，网页重新加载即可读取更新后的作品。

注意：若你在其他设备已经更新过远端 items.json，请先合并数据，避免覆盖新作品。

## JSON 字段

collection/items.json 是数组，单条项目允许字段：

- id：唯一 ID，编辑前后保持稳定
- title：标题（必填）
- type：video、image 或 prompt
- category：分类
- description：创作说明
- cover：封面图片 URL
- mediaUrl：视频 / 图片直链（适合浏览器播放或显示）
- promptZh、promptEn、negativePrompt：中英完整提示词 / 负面提示词
- model、duration、aspectRatio：模型、时长、画幅
- tags：字符串数组
- sourceUrl：来源页面 URL
- author：作者
- license：owned、permission、link-only 或 unverified
- createdAt：创建日期（YYYY-MM-DD）

示例仅表示结构，不是真实作品：

    [
      {
        "id":"sample-001",
        "title":"示例作品（请替换）",
        "type":"video",
        "mediaUrl":"https://example.com/film.mp4",
        "cover":"https://example.com/cover.jpg",
        "promptZh":"提示词文本",
        "sourceUrl":"https://example.com/source",
        "license":"unverified",
        "tags":["一镜到底"]
      }
    ]

## 版权、安全与隐私

- **代码和素材版权分开**：原仓库 MIT 许可证不表示用户媒体和第三方素材均已获 MIT 授权。
- 如果没有转载 / 使用许可，仅保留素材出处及链接，不要复制并公开上传视频、图片或第三方提示词全文。
- 不要在公开仓库中提交私人作品、未授权肖像、登录凭据和带隐私数据的图片。
- 大体积视频建议交由受控的媒体存储或原始提供者托管，仓库只保存已获许可的媒体引用和检索元数据。

## 本地预览

在仓库根目录执行：

    python -m http.server 8000

然后浏览器打开 http://127.0.0.1:8000/collection/ （不要直接双击 index.html，因为浏览器可能禁止读取 items.json）。
