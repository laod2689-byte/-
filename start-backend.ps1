$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$serverDir = Join-Path $projectRoot "server"
$logDir = Join-Path $projectRoot ".claude"
$outLog = Join-Path $logDir "server.out.log"
$errLog = Join-Path $logDir "server.err.log"

if (!(Test-Path $logDir)) {
  New-Item -ItemType Directory -Path $logDir | Out-Null
}

$portLines = netstat -ano | Select-String ":3000"
$portPids = @()
foreach ($line in $portLines) {
  $parts = ($line -replace "\s+", " ").Trim().Split(" ")
  if ($parts.Length -ge 5) {
    $portPids += $parts[-1]
  }
}

$portPids = $portPids | Select-Object -Unique
foreach ($procId in $portPids) {
  try {
    taskkill /F /PID $procId | Out-Null
  } catch {
  }
}

Clear-Content $outLog -ErrorAction SilentlyContinue
Clear-Content $errLog -ErrorAction SilentlyContinue

Start-Process -FilePath node -ArgumentList "index.js" -WorkingDirectory $serverDir -WindowStyle Hidden -RedirectStandardOutput $outLog -RedirectStandardError $errLog
Start-Sleep -Seconds 2

try {
  $ping = Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:3000/api/ping"
  Write-Output "backend ok: $($ping.Content)"
} catch {
  Write-Output "backend failed"
  throw
}
