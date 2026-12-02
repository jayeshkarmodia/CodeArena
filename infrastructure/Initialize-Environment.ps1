$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root '.env'
if (Test-Path -LiteralPath $target) {
    Write-Host 'Existing .env found. Keeping your configuration.'
    return
}
function New-LocalPassword {
    $buffer = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($buffer) } finally { $rng.Dispose() }
    return [BitConverter]::ToString($buffer).Replace('-', '').ToLowerInvariant()
}
$template = [IO.File]::ReadAllText((Join-Path $root '.env.example'))
foreach ($name in @('POSTGRES_PASSWORD', 'REDIS_PASSWORD')) {
    $template = $template -replace "(?m)^${name}=(?=\r?$)", ("${name}=" + (New-LocalPassword))
}
$stream = [IO.File]::Open($target, [IO.FileMode]::CreateNew)
try {
    $bytes = [Text.Encoding]::UTF8.GetBytes($template)
    $stream.Write($bytes, 0, $bytes.Length)
} finally { $stream.Dispose() }
Write-Host 'Created .env with independent local database and Redis passwords.'
