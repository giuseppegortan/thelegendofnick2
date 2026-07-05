$Port = 8123
Set-Location $PSScriptRoot

$pythonCmd = $null
foreach ($candidate in @("python", "py")) {
    if (Get-Command $candidate -ErrorAction SilentlyContinue) {
        $pythonCmd = $candidate
        break
    }
}

if (-not $pythonCmd) {
    Write-Host "Python non trovato. Installa Python (python.org) oppure usa un altro server statico (es. 'npx serve')." -ForegroundColor Red
    exit 1
}

Write-Host "Avvio server locale su http://localhost:$Port ..."
Start-Process "http://localhost:$Port/index.html"
& $pythonCmd -m http.server $Port
