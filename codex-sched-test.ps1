Start-Sleep -Seconds 5
Set-Content -Path (Join-Path $PSScriptRoot 'codex-sched-test.out.txt') -Value 'sched ok'
