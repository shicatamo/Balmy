$ErrorActionPreference = 'Stop'
$release = Get-Content -Raw -LiteralPath $env:RELEASE_JSON | ConvertFrom-Json
$policy = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'release-policy.json') | ConvertFrom-Json
$names = @('Balmy-Setup-x64.exe','Balmy-Setup-arm64.exe','Balmy-Portable-x64.zip','Balmy-Portable-arm64.zip')
if ($release.draft -or $release.prerelease -or $release.tag_name -notmatch '^v?\d+\.\d+\.\d+(\.\d+)?$' -or $release.assets.Count -ne 4) { throw 'Unexpected release' }
if ($release.tag_name -ne $policy.legacyTag -and $release.immutable -ne $true) { throw 'Release must be immutable' }
$dir = Join-Path $env:RUNNER_TEMP ('balmy-scan-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $dir | Out-Null
try {
    $status = Get-MpComputerStatus
    if (-not $status.AntivirusEnabled -or -not $status.AMServiceEnabled) { throw 'Microsoft Defender is not active on this runner' }
    Update-MpSignature
    $status = Get-MpComputerStatus
    if (-not $status.AntivirusSignatureLastUpdated -or $status.AntivirusSignatureLastUpdated -lt (Get-Date).AddDays(-2)) { throw 'Defender definitions are stale' }
    Write-Host "Defender definitions: $($status.AntivirusSignatureVersion)"
    $cmd = Get-ChildItem -LiteralPath "$env:ProgramData\Microsoft\Windows Defender\Platform" -Directory | Sort-Object Name -Descending | ForEach-Object { Join-Path $_.FullName 'MpCmdRun.exe' } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    if (-not $cmd) { $cmd = Join-Path $env:ProgramFiles 'Windows Defender\MpCmdRun.exe' }
    if (-not (Test-Path -LiteralPath $cmd)) { throw 'Defender scan executable unavailable' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    foreach ($name in $names) {
        $matches = @($release.assets | Where-Object { $_.name -ceq $name })
        if ($matches.Count -ne 1) { throw "Missing or duplicate package: $name" }
        $a = $matches[0]
        $url = "https://github.com/shicatamo/Balmy/releases/download/$($release.tag_name)/$name"
        if ($a.browser_download_url -cne $url -or $a.state -ne 'uploaded' -or $a.digest -notmatch '^sha256:[0-9a-f]{64}$' -or $a.size -le 0 -or $a.size -gt 536870912) { throw 'Invalid package metadata' }
        $expected = $a.digest.Substring(7)
        if ($release.tag_name -eq $policy.legacyTag -and $expected -cne $policy.legacyAssets.$name) { throw 'Legacy digest changed' }
        $file = Join-Path $dir $name
        Invoke-WebRequest -Uri $url -OutFile $file
        if ((Get-Item -LiteralPath $file).Length -ne $a.size -or (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -cne $expected) { throw "Integrity failure: $name" }
        & $cmd -Scan -ScanType 3 -File $file -DisableRemediation
        if ($LASTEXITCODE -ne 0) { throw "Defender detected a threat or could not complete scan: $name (exit $LASTEXITCODE)" }
        $exe = $file
        if ($name.EndsWith('.zip')) {
            $archive = [System.IO.Compression.ZipFile]::OpenRead($file)
            try {
                $apps = @($archive.Entries | Where-Object { $_.Name -ieq 'Balmy.exe' })
                if ($apps.Count -ne 1 -or $apps[0].Length -gt 536870912) { throw 'Unexpected portable executable' }
                $exe = Join-Path $dir ($name + '.Balmy.exe')
                [System.IO.Compression.ZipFileExtensions]::ExtractToFile($apps[0], $exe)
            } finally { $archive.Dispose() }
            & $cmd -Scan -ScanType 3 -File $exe -DisableRemediation
            if ($LASTEXITCODE -ne 0) { throw "Portable executable scan failed: $name" }
        }
        $signature = Get-AuthenticodeSignature -LiteralPath $exe
        Write-Host ("WINDOWS VERIFIED " + (@{package=$name;sha256=$expected;defender='no detection';authenticode=[string]$signature.Status} | ConvertTo-Json -Compress))
    }
} finally { Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue }
