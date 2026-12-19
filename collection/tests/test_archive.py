"""Regressions for Muse archive validation and reviewed issue imports."""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1] / "tools" / "archive.py"
spec = importlib.util.spec_from_file_location("muse_archive", SOURCE)
archive = importlib.util.module_from_spec(spec)
spec.loader.exec_module(archive)


class ArchiveTests(unittest.TestCase):
    def sample(self, **kwargs):
        obj = {
            "id": "sample-video-1",
            "title": "Verified example",
            "type": "video",
            "license": "permission",
            "sourceUrl": "https://example.org/artifact/1",
            "mediaUrl": "https://media.example.org/v/1.mp4",
            "tags": ["cinematic"],
        }
        obj.update(kwargs)
        return obj

    def test_empty_archive_valid(self):
        self.assertEqual(archive.check([]), [])

    def test_valid_curated_item(self):
        self.assertEqual(archive.check([self.sample()]), [])

    def test_duplicate_ids_rejected(self):
        self.assertTrue(any("duplicate id" in x for x in archive.check([self.sample(), self.sample()])))

    def test_duplicate_media_rejected(self):
        rows = [
            self.sample(),
            self.sample(id="sample-video-2", sourceUrl="https://example.org/artifact/2",
                        mediaUrl="https://media.example.org/v/1.mp4?utm_source=feed"),
        ]
        self.assertTrue(any("duplicate media" in x for x in archive.check(rows)))

    def test_unsafe_urls_rejected(self):
        self.assertTrue(any("only http(s)" in x for x in archive.check([self.sample(mediaUrl="javascript:alert(1)")])))

    def test_unverified_rights_rejected(self):
        self.assertTrue(any("verified rights" in x for x in archive.check([self.sample(license="unverified")])))

    def test_link_only_does_not_republish_media(self):
        rows = [self.sample(license="link-only", mediaUrl="")]
        self.assertEqual(archive.check(rows), [])
        rows[0]["cover"] = "https://example.org/cover.jpg"
        self.assertTrue(any("link-only" in x for x in archive.check(rows)))

    def test_issue_import_and_reimport_idempotent(self):
        issue = {
            "number": 26,
            "state": "open",
            "html_url": "https://github.com/example/archive/issues/26",
            "body": "\n".join([
                "### 作品标题", "", "星际航行", "",
                "### 作品类型", "", "视频", "",
                "### 原始作品链接", "", "https://example.org/film", "",
                "### 作品描述", "", "一镜到底，写实。", "",
                "### 作者与署名", "", "测试作者", "",
                "### 公开许可状态", "", "仅收录来源链接，不搬运第三方素材和提示词全文", "",
                "### 中文提示词", "", "第三方提示词应被丢弃", "",
                "### 提交确认", "", "- [x] 我已核对来源", "",
            ]),
        }
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "items.json"
            path.write_text("[]\n", encoding="utf-8")
            archive.import_issue(issue, path)
            archive.import_issue(issue, path)
            data = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(len(data), 1)
            self.assertEqual(data[0]["id"], "muse-issue-26")
            self.assertEqual(data[0]["type"], "video")
            self.assertNotIn("promptZh", data[0])
            self.assertEqual(archive.check(data), [])


if __name__ == "__main__":
    unittest.main()
