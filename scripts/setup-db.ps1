# Creates the personal database in your installed PostgreSQL and writes .env.
# You are asked for the PostgreSQL admin password (chosen when PostgreSQL was installed).
# Safe to run again: existing data is kept and the app's password is renewed.
param(
    [int]$Port = 5432,
    [string]$AdminUser = 'postgres'
)
$ErrorActionPreference = 'Stop'

$bytes = New-Object byte[] 24
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$password = -join ($bytes | ForEach-Object { $_.ToString('x2') })

$sql = @"
SELECT 'CREATE ROLE todo_app LOGIN' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'todo_app') \gexec
ALTER ROLE todo_app PASSWORD '$password';
SELECT 'CREATE DATABASE todo_app OWNER todo_app' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'todo_app') \gexec
"@

$file = [System.IO.Path]::GetTempFileName()
try {
    Set-Content -Path $file -Value $sql -Encoding Ascii
    psql -h 127.0.0.1 -p $Port -U $AdminUser -d postgres -v ON_ERROR_STOP=1 -q -f $file
    if ($LASTEXITCODE -ne 0) { throw 'psql failed; .env was not changed.' }
}
finally {
    Remove-Item $file
}

$envFile = Join-Path $PSScriptRoot '..\.env'
Set-Content -Path $envFile -Encoding Ascii -Value @(
    "DATABASE_URL=postgres://todo_app:$password@127.0.0.1:$Port/todo_app"
    'PORT=47831'
)
Write-Host 'Database ready and .env written.'
