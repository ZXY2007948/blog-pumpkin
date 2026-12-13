<#
.SYNOPSIS
    南瓜派博客 - 本地环境变量配置助手

.DESCRIPTION
    自动生成/保留 NEXTAUTH_SECRET，并引导填写：
      NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY
      SUPABASE_SERVICE_ROLE_KEY
      ADMIN_USERNAME / ADMIN_PASSWORD

    只写入项目根目录的 .env.local，不修改系统环境变量。
    已存在的值可以按回车保留，不会被空输入覆盖。

.NOTES
    右键「使用 PowerShell 运行」即可。
#>

param(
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

$currentUrl = Get-EnvValue "NEXT_PUBLIC_SUPABASE_URL"
$currentAnon = Get-EnvValue "NEXT_PUBLIC_SUPABASE_ANON_KEY"
$currentService = Get-EnvValue "SUPABASE_SERVICE_ROLE_KEY"
$currentSecret = Get-EnvValue "NEXTAUTH_SECRET"
$currentSiteUrl = Get-EnvValue "NEXTAUTH_URL"
$currentAdminUser = Get-EnvValue "ADMIN_USERNAME"
$currentAdminPass = Get-EnvValue "ADMIN_PASSWORD"

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "  南瓜派博客 · 环境变量配置" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "项目目录：$projectRoot" -ForegroundColor DarkGray
Write-Host ""
Write-Host "Supabase 取值位置：Project Settings → API" -ForegroundColor Yellow
Write-Host "  Project URL、anon public / publishable key、service_role secret"
Write-Host ""

$supabaseUrl = Read-PlainValue "请输入 Supabase Project URL" $currentUrl
$anonKey = Read-PlainValue "请输入 anon / publishable key" $currentAnon

if ([string]::IsNullOrWhiteSpace($currentService)) {
    $serviceKey = Read-SecretValue "请输入 service_role secret（输入内容不会显示）"
    if ($serviceKey) { $currentService = $serviceKey }
} else {
    $keep = Read-PlainValue "service_role secret 已存在，是否保留" $currentService
    $currentService = $keep
}

$adminUser = Read-PlainValue "请输入后台管理员账号" $currentAdminUser
if ([string]::IsNullOrWhiteSpace($currentAdminPass)) {
    $adminPass = Read-SecretValue "请输入后台管理员密码（输入内容不会显示）"
    if ($adminPass) { $currentAdminPass = $adminPass }
} else {
    $keepPass = Read-PlainValue "后台密码已存在，是否保留" $currentAdminPass
    $currentAdminPass = $keepPass
}

if ([string]::IsNullOrWhiteSpace($currentSecret)) {
    $currentSecret = New-RandomSecret
    Write-Host "已生成新的 NEXTAUTH_SECRET。" -ForegroundColor Green
}
if ([string]::IsNullOrWhiteSpace($currentSiteUrl)) {
    $currentSiteUrl = "http://localhost:3000"
}

$lines = @(
    "# ============================================================",
    "# 南瓜派博客 - 本地环境变量",
    "# 由 配置环境.ps1 生成；本文件已被 .gitignore 忽略",
    "# ============================================================",
    "",
    "NEXT_PUBLIC_SUPABASE_URL=$supabaseUrl",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY=$anonKey",
    "SUPABASE_SERVICE_ROLE_KEY=$currentService",
    "",
    "NEXTAUTH_SECRET=$currentSecret",
    "NEXTAUTH_URL=$currentSiteUrl",
    "",
    "ADMIN_USERNAME=$adminUser",
    "ADMIN_PASSWORD=$currentAdminPass",
    ""
)

$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($envPath, ($lines -join "`r`n"), $utf8)

Write-Host ""
Write-Host "已写入：$envPath" -ForegroundColor Green

$missing = @()
if ([string]::IsNullOrWhiteSpace($supabaseUrl)) { $missing += "NEXT_PUBLIC_SUPABASE_URL" }
if ([string]::IsNullOrWhiteSpace($anonKey)) { $missing += "NEXT_PUBLIC_SUPABASE_ANON_KEY" }
if ([string]::IsNullOrWhiteSpace($currentService)) { $missing += "SUPABASE_SERVICE_ROLE_KEY" }
if ([string]::IsNullOrWhiteSpace($adminUser)) { $missing += "ADMIN_USERNAME" }
if ([string]::IsNullOrWhiteSpace($currentAdminPass)) { $missing += "ADMIN_PASSWORD" }

if ($missing.Count -eq 0) {
    Write-Host "全部变量已填写完成。执行 npm run dev 启动即可。" -ForegroundColor Green
} else {
    Write-Warning "仍缺少：$($missing -join ', ')"
    Write-Host "补齐后重新运行本脚本，或直接编辑 .env.local。" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "本地访问：http://localhost:3000"
Write-Host "后台入口：http://localhost:3000/admin"
Write-Host "详细步骤见《部署配置文档.md》" -ForegroundColor DarkGray
Write-Host ""

if ($Host.Name -eq "ConsoleHost" -and -not $NoPause) {
    Read-Host "按 Enter 键退出" | Out-Null
}
