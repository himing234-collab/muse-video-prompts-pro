#!/usr/bin/env python3
"""Muse Creative Archive: validate, import CSV, and curate GitHub issue submissions.
Uses only the Python standard library. Does not crawl Muse or download third-party media.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

KINDS = {"video", "image", "web", "prompt", "document"}
LICENSES = {"owned", "permission", "link-only", "unverified"}
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{2,79}$")
ISSUE_SECTIONS = re.compile(r"(?m)^### ([^\r\n]+)\s*\r?\n")
ISSUE_KINDS = {"视频": "video", "图片": "image", "网站": "web", "提示词": "prompt", "文档": "document"}
ISSUE_LICENSES = {
    "我拥有作品及素材的发布权": "owned",
    "已取得公开转载 / 展示授权": "permission",
    "仅收录来源链接，不搬运第三方素材和提示词全文": "link-only",
    "尚未确认授权（不得直接入库）": "unverified",
}
MAX_ITEMS = 10000


def fail(message: str) -> None:
    raise ValueError(message)


def http_url(value: object, field: str) -> str:
    if value is None or value == "":
        return ""
    if not isinstance(value, str):
        fail(f"{field}: URL must be a string")
    value = value.strip()
    if len(value) > 2048:
        fail(f"{field}: URL too long")
    parts = urlsplit(value)
    if parts.scheme.lower() not in {"http", "https"} or not parts.hostname:
        fail(f"{field}: only http(s) URLs are allowed")
    if parts.username or parts.password:
        fail(f"{field}: credentials in URL are forbidden")
    return value


def canonical_url(value: str) -> str:
    if not value:
        return ""
    u = urlsplit(value)
    args = [(k, v) for k, v in parse_qsl(u.query) if not k.lower().startswith("utm_")]
    return urlunsplit((u.scheme.lower(), u.netloc.lower(), u.path.rstrip("/"), urlencode(sorted(args)), ""))


def check(records: object) -> list[str]:
    errors: list[str] = []
    if not isinstance(records, list):
        return ["top level must be a JSON array"]
    if len(records) > MAX_ITEMS:
        errors.append(f"too many records: {len(records)} (max {MAX_ITEMS})")
    by_id: dict[str, int] = {}
    by_media: dict[str, int] = {}
    by_external_id: dict[tuple[str, str], int] = {}
    for no, row in enumerate(records, 1):
        path = f"item {no}"
        if not isinstance(row, dict):
            errors.append(f"{path}: must be an object")
            continue
        rid, title, kind, license_type = row.get("id"), row.get("title"), row.get("type"), row.get("license", "unverified")
        if not isinstance(rid, str) or not ID_RE.fullmatch(rid):
            errors.append(f"{path}: id must be 3-80 lowercase letters, digits or hyphens")
        elif rid in by_id:
            errors.append(f"{path}: duplicate id '{rid}' (item {by_id[rid]})")
        else:
            by_id[rid] = no
        if not isinstance(title, str) or not 1 <= len(title.strip()) <= 160:
            errors.append(f"{path}: title must be 1-160 characters")
        if kind not in KINDS:
            errors.append(f"{path}: unsupported type '{kind}'")
        if license_type not in LICENSES:
            errors.append(f"{path}: invalid license '{license_type}'")
        for key in ("sourceUrl", "mediaUrl", "cover"):
            try:
                http_url(row.get(key, ""), f"{path}.{key}")
            except ValueError as exc:
                errors.append(str(exc))
        for key in ("description", "promptZh", "promptEn", "negativePrompt", "category", "author", "model", "aspectRatio", "duration", "sourceItemId"):
            val = row.get(key, "")
            if not isinstance(val, str):
                errors.append(f"{path}.{key}: expected string")
            elif len(val) > (20000 if "prompt" in key.lower() else 5000):
                errors.append(f"{path}.{key}: text too long")
        tags = row.get("tags", [])
        if not isinstance(tags, list) or len(tags) > 30 or any(not isinstance(tag, str) or len(tag) > 64 for tag in tags):
            errors.append(f"{path}: tags must be an array of up to 30 strings (max 64 chars each)")
        if license_type == "unverified":
            errors.append(f"{path}: publication requires verified rights; mark licensed/owned or link-only")
        if license_type == "link-only":
            if any(row.get(k) for k in ("mediaUrl", "cover", "promptZh", "promptEn", "negativePrompt")):
                errors.append(f"{path}: link-only records cannot embed media, covers or third-party prompts")
            if not row.get("sourceUrl"):
                errors.append(f"{path}: link-only record needs sourceUrl")
        if license_type != "owned" and not row.get("sourceUrl"):
            errors.append(f"{path}: third-party work requires sourceUrl")
        media = row.get("mediaUrl", "")
        if isinstance(media, str) and media:
            norm = canonical_url(media)
            if norm in by_media:
                errors.append(f"{path}: duplicate media URL (item {by_media[norm]})")
            by_media[norm] = no
        source, sid = row.get("sourceUrl", ""), row.get("sourceItemId", "")
        if isinstance(source, str) and isinstance(sid, str) and source and sid:
            key = canonical_url(source), sid.strip().lower()
            if key in by_external_id:
                errors.append(f"{path}: duplicate source item (item {by_external_id[key]})")
            by_external_id[key] = no
    return errors


def load(path: Path) -> list[dict]:
    records = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(records, list):
        fail(f"{path}: expected a JSON array")
    return records


def validate(path: Path) -> None:
    records = load(path)
    errors = check(records)
    if errors:
        print("\n".join(f"ERROR: {e}" for e in errors), file=sys.stderr)
        sys.exit(1)
    tally = ", ".join(f"{kind}={sum(x.get('type') == kind for x in records)}" for kind in sorted(KINDS))
    print(f"VALID: {path} | {len(records)} records | {tally}")


def split_sections(body: str) -> dict[str, str]:
    matches = list(ISSUE_SECTIONS.finditer(body))
    sections: dict[str, str] = {}
    for idx, match in enumerate(matches):
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(body)
        sections[match.group(1).strip()] = body[match.end():end].strip()
    return sections


def import_issue(issue: dict, path: Path) -> None:
    if not isinstance(issue, dict):
        fail("Invalid issue payload")
    number = issue.get("number")
    if not isinstance(number, int) or number <= 0:
        fail("Issue number is missing")
    if issue.get("state") != "open":
        fail("Only open issues may be imported")
    data = split_sections(str(issue.get("body", "")))
    def field(name: str) -> str:
        value = data.get(name, "")
        return "" if value == "_No response_" else value.strip()
    kind = ISSUE_KINDS.get(field("作品类型"))
    if not kind:
        fail("Unknown or missing issue work type")
    rights = ISSUE_LICENSES.get(field("公开许可状态"), "unverified")
    if rights == "unverified":
        fail("Rights are unverified; refusing publication")
    attest = field("提交确认")
    if "- [x]" not in attest.lower():
        fail("The submitter must confirm rights and source accuracy")
    title = field("作品标题")
    source = http_url(field("原始作品链接"), "sourceUrl")
    if not title:
        fail("Missing title")
    if not source and rights != "owned":
        fail("Missing source URL")
    item = {
        "id": f"muse-issue-{number}",
        "title": title,
        "type": kind,
        "category": field("创作分类"),
        "description": field("作品描述"),
        "sourceUrl": source,
        "sourceItemId": field("来源作品编号"),
        "author": field("作者与署名"),
        "license": rights,
        "tags": [v.strip() for v in re.split("[,，|]", field("标签")) if v.strip()],
        "model": field("生成模型"),
        "aspectRatio": field("画幅比例"),
        "duration": field("视频时长"),
        "createdAt": dt.date.today().isoformat(),
        "issueUrl": str(issue.get("html_url", "")),
    }
    if rights != "link-only":
        item.update({
            "mediaUrl": http_url(field("可公开展示的媒体直链"), "mediaUrl"),
            "cover": http_url(field("封面图片直链"), "cover"),
            "promptZh": field("中文提示词"),
            "promptEn": field("英文提示词"),
            "negativePrompt": field("负面提示词"),
        })
    records = load(path)
    updated = False
    for idx, existing in enumerate(records):
        if existing.get("id") == item["id"]:
            records[idx] = item
            updated = True
            break
    if not updated:
        records.append(item)
    errors = check(records)
    if errors:
        fail("Refusing to save invalid archive:\n" + "\n".join(errors))
    path.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{'Updated' if updated else 'Imported'} {item['id']}: {title} ({kind})")


def import_csv(csv_path: Path, destination: Path, merge: bool) -> None:
    records = load(destination) if merge and destination.exists() else []
    by_id = {item["id"]: i for i, item in enumerate(records)}
    with csv_path.open("r", encoding="utf-8-sig", newline="") as fp:
        reader = csv.DictReader(fp)
        required = {"id", "title", "type", "license"}
        if not reader.fieldnames or not required.issubset(reader.fieldnames):
            fail(f"CSV must contain columns {', '.join(sorted(required))}")
        for no, row in enumerate(reader, 2):
            obj = {k: (v or "").strip() for k, v in row.items() if k}
            obj["tags"] = [s.strip() for s in re.split(r"[|,，]", obj.get("tags", "")) if s.strip()]
            if obj["id"] in by_id:
                records[by_id[obj["id"]]] = obj
            else:
                by_id[obj["id"]] = len(records)
                records.append(obj)
    errors = check(records)
    if errors:
        fail("CSV rejected:\n" + "\n".join(errors))
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"CSV import validated: {len(records)} records written to {destination}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    p_val = commands.add_parser("validate", help="Validate curated items.json")
    p_val.add_argument("file", nargs="?", type=Path, default=Path("collection/items.json"))
    p_issue = commands.add_parser("issue", help="Import one reviewed GitHub issue payload")
    p_issue.add_argument("--issue-json", required=True, type=Path)
    p_issue.add_argument("--output", type=Path, default=Path("collection/items.json"))
    p_csv = commands.add_parser("csv", help="Import explicit CSV export (no network crawling)")
    p_csv.add_argument("input", type=Path)
    p_csv.add_argument("--output", type=Path, default=Path("collection/items.json"))
    p_csv.add_argument("--merge", action="store_true")
    args = parser.parse_args()
    try:
        if args.command == "validate":
            validate(args.file)
        elif args.command == "issue":
            import_issue(json.loads(args.issue_json.read_text(encoding="utf-8")), args.output)
        elif args.command == "csv":
            import_csv(args.input, args.output, args.merge)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
