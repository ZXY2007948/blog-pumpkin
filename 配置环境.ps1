<#
.SYNOPSIS
    南瓜派博客 - 本地环境变量配置助手

.DESCRIPTION
    自动生成/保留 NEXTAUTH_SECRET，并引导填写：
      GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET
      VERCEL_KV_REST_API_URL / VERCEL_KV_REST_API_TOKEN

    只写入项目根目录的 .env.local，不修改系统环境变量。
    已存在的值可以按回车保留，不会被空输入覆盖。

.NOTES
    右键「使用 PowerShell 运行」即可。
    也可以带参数运行（注意命令历史中会留下密钥，不推荐）：
      .\配置环境.ps1 -GithubClientId "xxx" -GithubClientSecret "xxx" `
        -KvRestUrl "https://xxx.upstash.io" -KvRestToken "xxx"
#>

param(
    [string]$GithubClientId = "",
    [string]$GithubClientSecret = "",
    [string]$KvRestUrl = "",
    [string]$KvRestToken = "",
    [switch]$NoPause
)

$ErrorActionPreference = "Stop"

$projectRoot = if ($PSScriptRoot) {
    $PSScriptRoot
} else {
    Split-Path -Parent $MyInvocation.MyCommand.Definition
}
$envPath = Join-Path $projectRoot ".env.local"

function Get-EnvValue {
    param([string]$Name)

    if (-not (Test-Path -LiteralPath $envPath)) { return "" }
    foreach ($line in [System.IO.File]::ReadAllLines($envPath)) {
        $trimmed = $line.Trim()
        if (-not $trimmed -or $trimmed.StartsWith("#") -or -not $trimmed.Contains("=")) {
            continue
        }
        $parts = $trimmed.Split("=", 2)
        if ($parts[0].Trim() -eq $Name) {
            return $parts[1].Trim()
        }
    }
    return ""
}

function New-RandomSecret {
    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $rng.GetBytes($bytes)
    } finally {
        $rng.Dispose()
    }
    return (($bytes | ForEach-Object { $_.ToString("x2") }) -join "")
}

function Read-SecretValue {
    param([string]$Prompt)

    $secure = Read-Host -AsSecureString $Prompt
    if ($secure.Length -eq 0) { return "" }
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try {
        return [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr).Trim()
    } finally {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
}

function Read-PlainValue {
    param(
        [string]$Prompt,
        [string]$Current
    )

    $hint = if ($Current) { "（直接回车保留已保存值）" } else { "" }
    $value = Read-Host "$Prompt$hint"
    if ([string]::IsNullOrWhiteSpace($value)) { return $Current }
    return $value.Trim()
}

$currentGithubId = Get-EnvValue "GITHUB_CLIENT_ID"
$currentGithubSecret = Get-EnvValue "GITHUB_CLIENT_SECRET"
$currentKvUrl = Get-EnvValue "VERCEL_KV_REST_API_URL"
$currentKvToken = Get-EnvValue "VERCEL_KV_REST_API_TOKEN"
$currentSecret = Get-EnvValue "NEXTAUTH_SECRET"
$currentUrl = Get-EnvValue "NEXTAUTH_URL"

if ([string]::IsNullOrWhiteSpace($GithubClientId)) { $GithubClientId = $currentGithubId }
if ([string]::IsNullOrWhiteSpace($GithubClientSecret)) { $GithubClientSecret = $currentGithubSecret }
if ([string]::IsNullOrWhiteSpace($KvRestUrl)) { $KvRestUrl = $currentKvUrl }
if ([string]::IsNullOrWhiteSpace($KvRestToken)) { $KvRestToken = $currentKvToken }

$needsInteractiveInput = (
    [string]::IsNullOrWhiteSpace($GithubClientId) -or
    [string]::IsNullOrWhiteSpace($GithubClientSecret) -or
    [string]::IsNullOrWhiteSpace($KvRestUrl) -or
    [string]::IsNullOrWhiteSpace($KvRestToken)
)

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "  南瓜派博客 · 环境变量配置" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "项目目录：$projectRoot" -ForegroundColor DarkGray
Write-Host ""

if ($needsInteractiveInput) {
    Write-Host "下面两项需要登录你自己的账户创建：" -ForegroundColor Yellow
    Write-Host "  1. GitHub OAuth App：https://github.com/settings/applications/new"
    Write-Host "     Homepage URL：http://localhost:3000"
    Write-Host "     Callback URL：http://localhost:3000/api/auth/callback/github"
    Write-Host "  2. Vercel KV / Upstash：https://vercel.com/marketplace?category=storage&search=redis"
    Write-Host ""

    if ($Host.Name -eq "ConsoleHost") {
        $open = Read-Host "是否现在打开这两个页面？输入 y 打开，直接回车跳过"
        if ($open -eq "y" -or $open -eq "Y") {
            Start-Process "https://github.com/settings/applications/new"
            Start-Process "https://vercel.com/marketplace?category=storage&search=redis"
        }
    }
}

if ([string]::IsNullOrWhiteSpace($GithubClientId)) {
    $GithubClientId = Read-PlainValue "请输入 GitHub Client ID" $currentGithubId
}
if ([string]::IsNullOrWhiteSpace($GithubClientSecret)) {
    $value = Read-SecretValue "请输入 GitHub Client Secret（输入内容不会显示）"
    if ($value) { $GithubClientSecret = $value }
}
if ([string]::IsNullOrWhiteSpace($KvRestUrl)) {
    $KvRestUrl = Read-PlainValue "请输入 Vercel KV REST URL" $currentKvUrl
}
if ([string]::IsNullOrWhiteSpace($KvRestToken)) {
    $value = Read-SecretValue "请输入 Vercel KV REST Token（输入内容不会显示）"
    if ($value) { $KvRestToken = $value }
}

if ([string]::IsNullOrWhiteSpace($currentSecret)) {
    $currentSecret = New-RandomSecret
    Write-Host "已生成新的 NEXTAUTH_SECRET。" -ForegroundColor Green
}
if ([string]::IsNullOrWhiteSpace($currentUrl)) {
    $currentUrl = "http://localhost:3000"
}

# 简单验证 KV REST 是否可用；失败不阻塞保存。
if ($KvRestUrl -and $KvRestToken) {
    Write-Host "正在验证 Vercel KV 连接…" -ForegroundColor DarkGray
    try {
        $response = Invoke-RestMethod -Method Post -Uri $KvRestUrl `
            -Headers @{ Authorization = "Bearer $KvRestToken" } `
            -ContentType "application/json" -Body '["PING"]' -TimeoutSec 20
        if ($response.result -eq "PONG") {
            Write-Host "Vercel KV 连接验证成功。" -ForegroundColor Green
        } else {
            Write-Warning "KV 返回了非 PONG 结果，请确认 URL / Token 是否正确。"
        }
    } catch {
        Write-Warning "KV 验证失败：$($_.Exception.Message)"
        Write-Warning "变量仍会写入 .env.local，可稍后检查。"
    }
}

$lines = @(
    "# ============================================================",
    "# 南瓜派博客 - 本地环境变量",
    "# 由 配置环境.ps1 生成；本文件已被 .gitignore 忽略",
    "# ============================================================",
    "",
    "NEXTAUTH_SECRET=$currentSecret",
    "NEXTAUTH_URL=$currentUrl",
    "",
    "GITHUB_CLIENT_ID=$GithubClientId",
    "GITHUB_CLIENT_SECRET=$GithubClientSecret",
    "",
    "VERCEL_KV_REST_API_URL=$KvRestUrl",
    "VERCEL_KV_REST_API_TOKEN=$KvRestToken",
    ""
)

$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($envPath, ($lines -join "`r`n"), $utf8)

Write-Host ""
Write-Host "已写入：$envPath" -ForegroundColor Green

$missing = @()
if ([string]::IsNullOrWhiteSpace($GithubClientId)) { $missing += "GITHUB_CLIENT_ID" }
if ([string]::IsNullOrWhiteSpace($GithubClientSecret)) { $missing += "GITHUB_CLIENT_SECRET" }
if ([string]::IsNullOrWhiteSpace($KvRestUrl)) { $missing += "VERCEL_KV_REST_API_URL" }
if ([string]::IsNullOrWhiteSpace($KvRestToken)) { $missing += "VERCEL_KV_REST_API_TOKEN" }

if ($missing.Count -eq 0) {
    Write-Host "全部变量已填写完成。执行 npm run dev 启动即可。" -ForegroundColor Green
} else {
    Write-Warning "仍缺少：$($missing -join ', ')"
    Write-Host "补齐后重新运行本脚本，或直接编辑 .env.local。" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "本地访问：http://localhost:3000"
Write-Host "GitHub 回调：http://localhost:3000/api/auth/callback/github"
Write-Host "详细步骤见《部署配置文档.md》" -ForegroundColor DarkGray
Write-Host ""

if ($Host.Name -eq "ConsoleHost" -and -not $NoPause) {
    Read-Host "按 Enter 键退出" | Out-Null
}
