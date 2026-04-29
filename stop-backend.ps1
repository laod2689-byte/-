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
    taskkill /F /PID $procId
  } catch {
  }
}

Write-Output "backend stopped"
