# 本地一键部署到 CloudBase（GitHub Actions 跨境上传超时后，改用此脚本手动上线）
# 用法：在项目根目录运行  pwsh ./deploy-local.ps1
# 密钥只从本地 .env.local 读取，不写进脚本、不提交仓库。

$ErrorActionPreference = "Stop"
$envId     = "alternative-reptile-d5b1b2004655"
$siteUrl   = "https://alternative-reptile-d5b1b2004655-1547433799.ap-shanghai.app.tcloudbase.com"
$funcName  = "nextjs-app"

# 1. 解析本地 .env.local
$envFile = @{}
foreach ($line in Get-Content .env.local) {
    if ($line -match '^\s*([A-Za-z_]+)\s*=\s*(.*)$') {
        $k = $Matches[1]; $v = $Matches[2].Trim('"').Trim("'")
        $envFile[$k] = $v
    }
}

# 2. 构建生产包（Next 会自动加载 .env.local 注入 NEXT_PUBLIC_*）
Write-Host "==> npm run build"
npm run build
if ($LASTEXITCODE -ne 0) { throw "build 失败" }

# 3. 组装 standalone 部署包：补静态资源与启动脚本
$standalone = ".next/standalone"
Write-Host "==> 组装 standalone 部署包"
Copy-Item -Recurse -Force public "$standalone/public"
Copy-Item -Recurse -Force ".next/static" "$standalone/.next/static"
Copy-Item -Force scf_bootstrap "$standalone/scf_bootstrap"

# 4. 写内置服务端 env（体验版禁止改云函数环境变量，故随包内置）
Write-Host "==> 写 .env.production"
@(
    "NEXTAUTH_SECRET=$($envFile['NEXTAUTH_SECRET'])",
    "NEXTAUTH_URL=$siteUrl",
    "ADMIN_USERNAME=$($envFile['ADMIN_USERNAME'])",
    "ADMIN_PASSWORD=$($envFile['ADMIN_PASSWORD'])",
    "SUPABASE_SERVICE_ROLE_KEY=$($envFile['SUPABASE_SERVICE_ROLE_KEY'])"
) | Set-Content -Encoding utf8 "$standalone/.env.production"

# 5. 部署到 CloudBase（本地国内直连 COS，避免海外 Runner 跨境超时）
Write-Host "==> 部署云函数 $funcName"
tcb fn deploy $funcName --force --yes -e $envId
if ($LASTEXITCODE -ne 0) { throw "部署失败" }

Write-Host "==> 完成：$siteUrl"
