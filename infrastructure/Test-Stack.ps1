param(
    [string]$FrontendUrl = 'http://127.0.0.1:5173',
    [string]$ApiUrl = 'http://127.0.0.1:8080'
)
$ErrorActionPreference = 'Stop'
foreach ($origin in @($ApiUrl, $FrontendUrl)) {
    $url = $origin.TrimEnd('/') + '/api/v1/health'
    $result = Invoke-RestMethod -Method Get -Uri $url -TimeoutSec 8
    if ($result.service -ne 'codearena-api' -or $result.status -ne 'UP' -or -not $result.checkedAt) {
        throw "Unexpected CodeArena health response from $url"
    }
    Write-Host "PASS $url returned PostgreSQL-backed readiness at $($result.checkedAt)"
}
$reply = docker compose exec -T redis redis-cli ping
if ($LASTEXITCODE -ne 0 -or $reply -ne 'PONG') { throw 'Redis inspection failed' }
Write-Host 'PASS Redis returned PONG'
$sql = "SELECT count(*) FROM public.flyway_schema_history WHERE version = '1' AND success;"
$applied = $sql | docker compose exec -T postgres sh -ec 'exec psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At'
if ($LASTEXITCODE -ne 0 -or $applied -ne '1') { throw 'Successful Flyway migration V1 was not found' }
Write-Host 'PASS Flyway recorded a successful V1 migration'
$base = $FrontendUrl.TrimEnd('/') + '/api/v1'
$stats = Invoke-RestMethod "$base/problems/stats"
if ($stats.total -lt 30 -or ($stats.easy + $stats.medium + $stats.hard) -ne $stats.total) {throw 'Invalid published counts'}
$topics = Invoke-RestMethod "$base/topics"
if ('arrays' -notin $topics.slug) {throw 'Missing arrays topic'}
$list = Invoke-RestMethod "$base/problems?q=relay&difficulty=EASY&topic=arrays&size=1"
if ($list.items[0].slug -ne 'relay-peaks') {throw 'Combined catalog filters failed'}
$detail = Invoke-RestMethod "$base/problems/relay-peaks"
if ($detail.examples.Count -ne 2 -or $detail.starters.Count -ne 3) {throw 'Incomplete public detail'}
$migrations = "SELECT count(*) FROM public.flyway_schema_history WHERE version IN ('2','3') AND success;"
$count = $migrations | docker compose exec -T postgres sh -ec 'exec psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At'
if ($LASTEXITCODE -ne 0 -or $count -ne '2') {throw 'Missing catalog migrations'}
Write-Host 'PASS catalog migrations, stats, topics, combined filters and public detail'
