"""Generate a single-file source overview for handoff / copy-paste.

Run from the project root:
    python scripts/build_source_overview.py

Output: 全部源码.md
Binary assets (audio, images) and dependency folders are intentionally skipped.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "全部源码.md"
EXCLUDED_DIRS = {
    "node_modules",
    ".next",
    ".git",
    ".vercel",
    "__pycache__",
}
EXCLUDED_FILES = {
    "pnpm-lock.yaml",
    "package-lock.json",
    "yarn.lock",
    "全部源码.md",
    "tsconfig.tsbuildinfo",
    ".env.local",
    ".env",
    ".env.development.local",
    ".env.production.local",
    ".env.test.local",
}

# 首屏顺序：配置 -> 应用 -> 组件 -> 数据层 -> 内容 -> 静态资源 -> 文档。
DIR_ORDER = [
    ".",
    "app",
    "components",
    "lib",
    "types",
    "content",
    "public",
    "scripts",
]

LANGUAGE_BY_SUFFIX = {
    ".ts": "ts",
    ".tsx": "tsx",
    ".js": "js",
    ".mjs": "js",
    ".json": "json",
    ".css": "css",
    ".md": "markdown",
    ".py": "python",
    ".ps1": "powershell",
    ".svg": "xml",
    ".example": "dotenv",
}


def language_for(path: Path) -> str:
    if path.name == ".gitignore":
        return "gitignore"
    if path.name == ".env.example":
        return "dotenv"
    return LANGUAGE_BY_SUFFIX.get(path.suffix.lower(), "text")


def sort_key(path: Path) -> tuple:
    relative = path.relative_to(ROOT)
    top = relative.parts[0] if len(relative.parts) > 1 else "."
    try:
        top_index = DIR_ORDER.index(top)
    except ValueError:
        top_index = len(DIR_ORDER)
    return (top_index, str(relative).lower())


def collect_files() -> list[Path]:
    files: list[Path] = []
    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue
        relative = path.relative_to(ROOT)
        if any(part in EXCLUDED_DIRS for part in relative.parts):
            continue
        if path.name in EXCLUDED_FILES:
            continue
        if path.suffix.lower() in {".wav", ".mp3", ".m4a", ".ogg", ".png", ".jpg", ".jpeg", ".webp", ".ico"}:
            continue
        try:
            path.read_text(encoding="utf-8-sig")
        except UnicodeDecodeError:
            continue
        files.append(path)
    return sorted(files, key=sort_key)


def main() -> None:
    files = collect_files()
    parts: list[str] = [
        "# 南瓜派个人博客 · 全部源码",
        "",
        "> 本文件由 `scripts/build_source_overview.py` 自动汇总，按【文件路径】分块输出完整源码。",
        "> 项目本身已包含全部文件；本文档用于一次性复制、审阅与交付。",
        "> 音频文件为二进制，不内嵌在本文档中，路径见 `lib/music.ts`。",
        "",
        f"共收录 {len(files)} 个文本文件。",
        "",
        "## 文件清单",
        "",
    ]

    for path in files:
        parts.append(f"- `{path.relative_to(ROOT).as_posix()}`")
    parts.append("")

    for path in files:
        relative = path.relative_to(ROOT).as_posix()
        content = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
        fence = "`````"
        parts.extend(
            [
                "---",
                "",
                f"## 【文件路径：{relative}】",
                "",
                f"{fence}{language_for(path)}",
                content.rstrip("\n"),
                fence,
                "",
            ]
        )

    OUTPUT.write_text("\n".join(parts), encoding="utf-8")
    print(f"wrote {OUTPUT.name} ({OUTPUT.stat().st_size / 1024:.1f} KiB), {len(files)} files")


if __name__ == "__main__":
    main()
