$backendDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectDir = Split-Path -Parent $backendDir
$daphne = Join-Path $projectDir "venv\Scripts\daphne.exe"
$certificate = Join-Path $projectDir "frontend\certs\cert.pem"
$privateKey = Join-Path $projectDir "frontend\certs\key.pem"

if (-not (Test-Path -LiteralPath $daphne)) {
    throw "No se encontro Daphne en el entorno virtual."
}

if (-not (Test-Path -LiteralPath $certificate) -or -not (Test-Path -LiteralPath $privateKey)) {
    throw "No se encontraron los certificados HTTPS del frontend."
}

Set-Location -LiteralPath $backendDir

$endpoint = "ssl:8000:interface=0.0.0.0:privateKey=../frontend/certs/key.pem:certKey=../frontend/certs/cert.pem"
& $daphne -e $endpoint backend.asgi:application
