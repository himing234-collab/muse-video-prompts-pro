# Muse Creative Archive · 可持续更新的创作资料库

- [正式网站](https://himing234-collab.github.io/muse-video-prompts-pro/collection/)
- [作品投稿表单](https://github.com/himing234-collab/muse-video-prompts-pro/issues/new?template=muse-work.yml)
- [自动化校验与审核](https://github.com/himing234-collab/muse-video-prompts-pro/actions/workflows/archive-review.yml)
- [原始 366 条提示词网站](https://himing234-collab.github.io/muse-video-prompts-pro/)
- [用户提供的 Muse 原始公开作品库](https://muse.ai/library/artifacts/zuo-pin-ku-gong-kai-ban)

## 已经具备的能力

**统一浏览**：实时读取 collection/items.json 中经审核的作品，并合并展示 data/prompts.json 中原有的 366 条只读视频提示词。支持视频、图片、网站、文档、提示词筛选、搜索、分页、媒体预览、完整提示词复制、来源查看。原有提示词的源文件不重复存档。

**内容规范**：每个作品可记录稳定 ID、标题、分类、说明、来源页面、源作品 ID、作者、许可证状态、封面和媒体直链、中英提示词、负面提示词、生成模型、时长、画幅、标签、日期和审核 Issue 链接。参见 [schema.json](schema.json)。

**质量关卡**：collection/tools/archive.py 提供数据校验、重复项检测、来源与授权检查、CSV 合并导入、GitHub Issue 表单转结构化记录等功能；GitHub Actions 在推送或 PR 时自动执行验证和回归测试。

**安全边界**：第三方素材如果只获准链接引用，则保留原标题、创作说明、来源、署名，但不嵌入或转载封面、视频和提示词全文；未核实的内容不得公开入库。不要上传账号 Token/Cookie、私人作品、未经许可的肖像或受保护文件。

## 每新增一件作品：标准工作流

1. 打开 [Muse 入库表单](https://github.com/himing234-collab/muse-video-prompts-pro/issues/new?template=muse-work.yml)。提交一件作品的真实来源、创作信息和授权状态。
2. 维护者核对原作品、视频/图片实际播放、封面、提示词出处、作者以及转载许可。
3. 维护者打开 [Archive Actions](https://github.com/himing234-collab/muse-video-prompts-pro/actions/workflows/archive-review.yml)，选择 Run workflow，填写 GitHub Issue 编号 issue_number。
4. Actions 从该 Issue 生成作品 JSON，检查重复和许可，自动发起**待人工审核的 Pull Request**。
5. 审核通过后合并 PR 至 main；GitHub Pages 自动重新部署，公开站点显示新增作品。

说明：仓库 Settings → Actions → General 需允许 GitHub Actions 创建 Pull Request，否则工作流最后的创建 PR 步骤可能失败。CI 校验已实测成功，但尚未通过真实投稿完成 Issue→PR 的端到端演练。

## 从 CSV 批量导入

复制 [CSV 导入表头](templates/import.csv)，填入真实且合法的作品信息后，在仓库根目录执行：

    python collection/tools/archive.py csv own-export.csv --output collection/preview.json

检查 preview.json 后，通过分支和 PR 更新正式列表：

    python collection/tools/archive.py csv own-export.csv --output collection/items.json --merge
    python collection/tools/archive.py validate collection/items.json
    python -m unittest discover -s collection/tests -v

CSV 的 id 字段必须稳定且唯一；合并时相同 ID 会更新，重复媒体和重复来源编号会被验证器拒绝。不要直接覆盖别人对 items.json 的编辑。

## 当前来源状态

- **366 条原有提示词**：已接入，数据来自既有提示词仓库，显示为只读提示词条目。它们不是 366 个已生成视频。
- **Muse 原始作品网站**：目前公开抓取接口无法读取用户提供的 muse.ai 页面，collection/items.json 尚未采集到该页面的图片或视频。禁止绕过访问限制或自行声称已批量下载。
- **追加素材路径**：使用原作者允许的分享、下载或官方导出文件（HTML、CSV、JSON、图片或视频），以规范化记录导入；对大视频可只维护受许可的播放地址和封面。

## 文件结构

- collection/index.html — 作品库网站
- collection/items.json — 已发布的人工审查作品
- collection/schema.json — 数据结构标准
- collection/tools/archive.py — 校验与导入程序（仅 Python 标准库）
- collection/tests/test_archive.py — 自动测试
- collection/templates/import.csv — 批量导入表头
- .github/ISSUE_TEMPLATE/muse-work.yml — 入库投稿表单
- .github/workflows/archive-review.yml — 验证和 Issue→PR 审核工作流
- .github/workflows/pages.yml — GitHub Pages 自动发布
- data/prompts.json — 原有 366 条提示词原始资料

## 本地预览

在仓库根目录运行：

    python -m http.server 8000

然后打开 http://127.0.0.1:8000/collection/ 。直接双击打开 HTML 时，浏览器可能阻止读取 JSON。
