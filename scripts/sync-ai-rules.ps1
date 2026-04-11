# sync-ai-rules.ps1
# 从 docs/AI_INSTRUCTIONS.md 同步到各 AI 编程工具的指令文件
# 用法: powershell scripts/sync-ai-rules.ps1 [-DryRun]

param(
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$SourceFile = Join-Path $ProjectRoot "docs\AI_INSTRUCTIONS.md"

if (-not (Test-Path $SourceFile)) {
    Write-Error "❌ 找不到主文件: $SourceFile"
    exit 1
}

$Content = Get-Content $SourceFile -Raw -Encoding UTF8

# 定义目标文件列表
# Format: 文件名, 是否需要精简(去掉第一行注释块), 描述
$Targets = @(
    @{ File = "CLAUDE.md";                              Strip = $false; Desc = "Claude Code" },
    @{ File = ".cursorrules";                            Strip = $true;  Desc = "Cursor" },
    @{ File = ".windsurfrules";                          Strip = $true;  Desc = "Windsurf" },
    @{ File = ".clinerules";                             Strip = $true;  Desc = "Cline" },
    @{ File = ".continuerules";                          Strip = $true;  Desc = "Continue" },
    @{ File = ".github\copilot-instructions.md";         Strip = $false; Desc = "GitHub Copilot" }
)

function Strip-Header {
    param([string]$Text)
    # 去掉开头的多行注释块 (<!-- ... -->) 和多余空行
    $Text = $Text -replace '(?s)^\s*<!--.*?-->\s*', ''
    # 去掉开头的 > 引用块（如果有）
    $Text = $Text -replace '(?m)^(>\s*.*\r?\n)+', ''
    $Text = $Text.TrimStart()
    return $Text
}

$SyncedCount = 0
$SkippedCount = 0

foreach ($Target in $Targets) {
    $TargetPath = Join-Path $ProjectRoot $Target.File
    $TargetDir = Split-Path $TargetPath -Parent
    
    # 确保目录存在
    if ($TargetDir -and -not (Test-Path $TargetDir)) {
        if (-not $DryRun) {
            New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null
        }
    }
    
    # 根据格式需求处理内容
    $OutputContent = if ($Target.Strip) {
        Strip-Header $Content
    } else {
        $Content
    }
    
    # 检查是否需要更新（内容相同时跳过）
    if (Test-Path $TargetPath) {
        $ExistingContent = Get-Content $TargetPath -Raw -Encoding UTF8
        if ($ExistingContent -eq $OutputContent) {
            Write-Host "⏭️  $($Target.Desc) ($($Target.File)) — 无变化，跳过"
            $SkippedCount++
            continue
        }
    }
    
    if ($DryRun) {
        Write-Host "🔍 [DryRun] 将同步 → $($Target.Desc) ($($Target.File))"
    } else {
        [System.IO.File]::WriteAllText($TargetPath, $OutputContent, [System.Text.UTF8Encoding]::new($false))
        Write-Host "✅ 已同步 → $($Target.Desc) ($($Target.File))"
    }
    $SyncedCount++
}

# 同时同步 PROGRESS.md 的摘要到 .workbuddy/memory（如果存在）
$WorkbuddyMemoryDir = Join-Path $ProjectRoot ".workbuddy\memory"
if (Test-Path $WorkbuddyMemoryDir) {
    Write-Host ""
    Write-Host "💡 提示: .workbuddy/memory/ 目录存在，WorkBuddy 有独立记忆系统"
    Write-Host "   建议在 WorkBuddy 中手动同步 PROGRESS.md 的关键信息"
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host "同步完成: $SyncedCount 个文件更新, $SkippedCount 个文件无变化"
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
