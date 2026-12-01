<#
.SYNOPSIS
    南瓜派个人博客 - 项目目录骨架生成脚本（Windows PowerShell）

.DESCRIPTION
    把本文件保存为 create.ps1，放在 blog-pumpkin 项目根目录。
    右键选择「使用 PowerShell 运行」，脚本会自动创建：
      app（含全部路由目录）、components、components/ui、lib、types、
      content/articles、content/essays、public、public/audio、scripts

    特点：
      1. 只创建目录，不覆盖已有文件；
      2. 已存在的目录会跳过，可重复运行；
      3. 内容目录为空时会补一个 .gitkeep，方便 Git 保留空目录；
      4. 不需要管理员权限。

.NOTES
    如果右键运行提示「禁止运行脚本」，可以在项目目录打开 PowerShell 后执行：
      powershell -ExecutionPolicy Bypass -File .\create.ps1
    或者只对当前用户放开：
      Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
#>

param(
    # 自动运行时跳过“按 Enter 退出”，右键手动运行不需要加此参数。
    [switch]$NoPause
)

$ErrorActionPreference = "Stop"

# 以脚本所在目录作为项目根目录；$PSScriptRoot 在 PowerShell 5.1 中可用。
$projectRoot = if ($PSScriptRoot) {
    $PSScriptRoot
} else {
    Split-Path -Parent $MyInvocation.MyCommand.Definition
}

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "  南瓜派个人博客 · 目录骨架生成" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "项目根目录：$projectRoot" -ForegroundColor DarkGray
Write-Host ""

# 全部需要创建的目录（相对项目根目录）。
# 注意：app/api/auth/[...nextauth] 这类带方括号的目录必须用字面路径处理，
# 下面使用 .NET 的 Directory.CreateDirectory，不把方括号当通配符。
$directories = @(
    "app",
    "app\about",
    "app\articles",
    "app\articles\[slug]",
    "app\api",
    "app\api\auth",
    "app\api\auth\[...nextauth]",
    "app\api\comments",
    "app\api\comments\[slug]",
    "app\api\guestbook",
    "app\api\guestbook\[id]",
    "app\api\guestbook\[id]\like",
    "app\essays",
    "app\essays\[slug]",
    "app\guestbook",
    "app\honors",
    "app\login",
    "app\stats",
    "components",
    "components\ui",
    "content",
    "content\articles",
    "content\essays",
    "lib",
    "public",
    "public\audio",
    "scripts",
    "types"
)

$createdCount = 0
$existingCount = 0

foreach ($relativePath in $directories) {
    $fullPath = [System.IO.Path]::Combine($projectRoot, $relativePath)

    if ([System.IO.Directory]::Exists($fullPath)) {
        $existingCount++
        continue
    }

    [System.IO.Directory]::CreateDirectory($fullPath) | Out-Null
    $createdCount++
    Write-Host "  [新建] $relativePath" -ForegroundColor Green
}

# 空内容目录补 .gitkeep，避免 Git 不记录空文件夹。
$keepDirectories = @(
    "content\articles",
    "content\essays",
    "public\audio"
)

foreach ($relativePath in $keepDirectories) {
    $fullPath = [System.IO.Path]::Combine($projectRoot, $relativePath)
    $gitkeep = [System.IO.Path]::Combine($fullPath, ".gitkeep")
    $items = @(Get-ChildItem -LiteralPath $fullPath -Force -ErrorAction SilentlyContinue)

    if ($items.Count -eq 0 -and -not [System.IO.File]::Exists($gitkeep)) {
        New-Item -ItemType File -Path $gitkeep -Force | Out-Null
        Write-Host "  [占位] $relativePath\.gitkeep" -ForegroundColor DarkCyan
    }
}

Write-Host ""
Write-Host "----------------------------------------------" -ForegroundColor DarkGray
Write-Host "目录创建完成。" -ForegroundColor Green
Write-Host "新建：$createdCount 个   已存在：$existingCount 个" -ForegroundColor Gray
Write-Host ""
Write-Host "下一步：" -ForegroundColor Cyan
Write-Host "  1. 查看项目根目录的《部署配置文档.md》"
Write-Host "  2. 复制 .env.example 为 .env.local 并填写密钥"
Write-Host "  3. 执行 npm install"
Write-Host "  4. 执行 npm run dev"
Write-Host ""
Write-Host "提示：本脚本只生成目录骨架，不会覆盖你已有的代码与 Markdown。" -ForegroundColor DarkGray
Write-Host ""

# 右键运行时保留窗口，方便查看结果。
if ($Host.Name -eq "ConsoleHost" -and -not $NoPause) {
    Read-Host "按 Enter 键退出" | Out-Null
}
