param([string]$InstallRoot=(Join-Path $env:LOCALAPPDATA 'Programs\Teacher Space'), [switch]$NoLaunch)

& {
    param([string]$InstallRoot = (Join-Path $env:LOCALAPPDATA 'Programs\Teacher Space'), [switch]$NoLaunch)

    $ErrorActionPreference = 'Stop'
    $PSNativeCommandUseErrorActionPreference = $false
    $ProgressPreference = 'SilentlyContinue'
    $version = '2.1.0'
    $appSha = '92c6884f54c9df9ac7b95bd2731599ba432d7ab7c5b83a48d2be38f5b1b09f73'
    $appUrl = "https://github.com/trungo0512/teacher-space/releases/download/v$version/teacher-space.zip"
    $app = Join-Path $InstallRoot $version
    $nodeCache = Join-Path $InstallRoot 'runtime'
    $InstallRoot = [IO.Path]::GetFullPath($InstallRoot)
    $app = [IO.Path]::GetFullPath($app)
    $nodeCache = [IO.Path]::GetFullPath($nodeCache)

    function Get-CompatibleNode($Candidate) {
        if (!$Candidate -or !(Test-Path -LiteralPath $Candidate -PathType Leaf)) { return }
        $npm = Join-Path (Split-Path $Candidate) 'npm.cmd'
        if (!(Test-Path -LiteralPath $npm -PathType Leaf)) { return }
        $detected = [string](& $Candidate -p 'process.versions.node' 2>$null)
        if ($LASTEXITCODE -ne 0 -or $detected -notmatch '^\d+\.\d+\.\d+$') { return }
        $v = [version]$detected
        if (($v.Major -eq 22 -and $v.Minor -ge 13) -or $v.Major -in @(24,26)) { return $Candidate }
    }

    function Fetch-CheckedZip($Uri,$Path,$Sha) {
        Invoke-WebRequest -UseBasicParsing -Uri $Uri -OutFile $Path -TimeoutSec 120
        $stream = [IO.File]::OpenRead($Path)
        $hash = [Security.Cryptography.SHA256]::Create()
        try { $actual = [BitConverter]::ToString($hash.ComputeHash($stream)).Replace('-','') }
        finally { $hash.Dispose(); $stream.Dispose() }
        if ($actual -ne $Sha) { throw "SHA-256 mismatch: $Uri" }
    }

    $null = New-Item -Path $InstallRoot -ItemType Directory -Force
    $stage = Join-Path $InstallRoot ('.install-' + [guid]::NewGuid().ToString('N'))
    $null = New-Item -Path $stage -ItemType Directory
    $oldPath = $env:Path
    try {
        $managed = if ($env:ProgramFiles) { Join-Path $env:ProgramFiles 'nodejs\node.exe' }
        $found = (Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
        $node = Get-CompatibleNode $found
        if (!$node) { $node = Get-CompatibleNode $managed }
        if (!$node -and $managed -and (Test-Path -LiteralPath $managed -PathType Leaf) -and (!$found -or $found -eq $managed)) {
            $nodeDir = Get-Item -LiteralPath (Split-Path $managed) -Force
            $winget = Get-Command winget.exe -CommandType Application -ErrorAction SilentlyContinue
            if ($winget -and !($nodeDir.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
                $list = (& $winget.Source list --exact --id OpenJS.NodeJS.LTS --source winget --accept-source-agreements --disable-interactivity 2>$null | Out-String)
                if ($LASTEXITCODE -eq 0 -and $list -match '\bOpenJS\.NodeJS\.LTS\b') {
                    $answer = Read-Host 'Installed Node LTS is too old. Upgrade it with WinGet now? [y/N; N uses portable Node]'
                    if ($answer -match '^(?i:y|yes)$') {
                        & $winget.Source upgrade --exact --id OpenJS.NodeJS.LTS --source winget --accept-package-agreements --accept-source-agreements
                        $node = Get-CompatibleNode $managed
                        if (!$node) { Write-Warning 'Node upgrade did not leave a compatible system version. Using portable Node.' }
                    }
                }
            }
        }
        if (!$node -and ($found -or ($managed -and (Test-Path -LiteralPath $managed)))) {
            Write-Host 'Keeping any unsupported/custom Node installation unchanged. Teacher Space will use a compatible private runtime.'
        }
        if (!$node -and (Test-Path -LiteralPath $nodeCache)) {
            foreach ($dir in (Get-ChildItem -LiteralPath $nodeCache -Directory -Filter 'node-v24*-win-*')) {
                $node = Get-CompatibleNode (Join-Path $dir.FullName 'node.exe')
                if ($node) { break }
            }
        }
        if (!$node) {
            $machine = [string](Get-CimInstance Win32_Processor | Select-Object -First 1 -ExpandProperty Architecture)
            $arch = switch ($machine) { '9' { 'x64' } '12' { 'arm64' } default { throw 'Windows x64 or ARM64 is required.' } }
            $base = 'https://nodejs.org/dist'
            $sums = (Invoke-WebRequest -UseBasicParsing -Uri "$base/latest-v24.x/SHASUMS256.txt").Content
            $match = [regex]::Match($sums, "(?m)^([a-f0-9]{64})\s+\*?(node-(v24\.\d+\.\d+)-win-$arch\.zip)\r?$")
            if (!$match.Success) { throw "Could not find the official Node 24 LTS ZIP for $arch." }
            $file = $match.Groups[2].Value
            $nodeVersion = $match.Groups[3].Value
            $nodeStage = Join-Path $stage 'node-runtime'
            $nodeZip = Join-Path $stage $file
            Fetch-CheckedZip "$base/$nodeVersion/$file" $nodeZip $match.Groups[1].Value
            Expand-Archive -LiteralPath $nodeZip -DestinationPath $nodeStage
            $dirName = [IO.Path]::GetFileNameWithoutExtension($file)
            $null = New-Item -Path $nodeCache -ItemType Directory -Force
            $installedNode = Join-Path $nodeCache $dirName
            [IO.Directory]::Move((Join-Path $nodeStage $dirName), $installedNode)
            $node = Get-CompatibleNode (Join-Path $installedNode 'node.exe')
            if (!$node) { throw 'Local Node installation failed verification.' }
        }
        $env:Path = (Split-Path $node) + ';' + $oldPath
        $npm = Join-Path (Split-Path $node) 'npm.cmd'

        $receipt = Join-Path $app '.teacher-space-release'
        if (Test-Path -LiteralPath $app) {
            if (!(Test-Path -LiteralPath $receipt -PathType Leaf) -or
                (Get-Content -LiteralPath $receipt -Raw).Trim() -ne $appSha -or
                !(Test-Path -LiteralPath (Join-Path $app 'server\prodServer.js') -PathType Leaf) -or
                !(Test-Path -LiteralPath (Join-Path $app 'dist\index.html') -PathType Leaf)) {
                throw "Existing folder not managed by this installer; left unchanged: $app"
            }
        } else {
            $download = Join-Path $stage 'teacher-space.zip'
            Fetch-CheckedZip $appUrl $download $appSha
            $unpacked = Join-Path $stage 'app-unpacked'
            Expand-Archive -LiteralPath $download -DestinationPath $unpacked
            $candidate = Join-Path $unpacked 'teacher-space'
            $manifest = Get-Content -LiteralPath (Join-Path $candidate 'package.json') -Raw | ConvertFrom-Json
            if ($manifest.name -ne 'teacher-space' -or $manifest.version -ne $version -or
                !(Test-Path -LiteralPath (Join-Path $candidate 'dist\index.html') -PathType Leaf) -or
                !(Test-Path -LiteralPath (Join-Path $candidate 'server\prodServer.js') -PathType Leaf)) {
                throw 'Unexpected release package structure.'
            }
            Set-Content -LiteralPath (Join-Path $candidate '.teacher-space-release') -Value $appSha -Encoding Ascii
            [IO.Directory]::Move($candidate,$app)
        }

        Push-Location -LiteralPath $app
        try {
            & $npm ls --omit=dev --all --silent *> $null
            $installed = $LASTEXITCODE -eq 0
            if (!$installed) {
                & $npm ci --omit=dev --ignore-scripts --no-audit --no-fund
                if ($LASTEXITCODE -ne 0) { throw "npm ci failed. Rerun to retry; app data was not overwritten." }
            }
            'Promise.all(["imapflow","mailparser","nodemailer"].map(x=>import(x))).catch(e=>{console.error(e.message);process.exit(1)})' | & $node --input-type=module
            if ($LASTEXITCODE -ne 0) { throw 'Mail dependencies did not load.' }
        } finally { Pop-Location }

        Write-Host "Teacher Space $version ready: $app"
        $launcher = @'
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { randomUUID } = require('node:crypto');
const { spawn } = require('node:child_process');
const app = __dirname;
const profile = path.join(app, '..', 'profile');
const host = '127.0.0.1';
const markerPath = '/teacher-space-install-id.txt';
const diskMarker = path.join(app, 'dist', markerPath.slice(1));
const skipBrowser = process.argv.includes('--no-browser');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
function endpoint(port) { return 'http://' + host + ':' + port; }
async function identified(port, id) {
    try {
        const r = await fetch(endpoint(port) + markerPath, { signal: AbortSignal.timeout(600), redirect: 'error' });
        return r.ok && (await r.text()).trim() === id;
    } catch { return false; }
}
function isFree(port) {
    return new Promise(resolve => {
        const socket = net.createServer();
        socket.once('error', () => resolve(false));
        socket.listen({ host, port, exclusive: true }, () => socket.close(() => resolve(true)));
    });
}
async function main() {
    fs.mkdirSync(profile, { recursive: true });
    if (!fs.existsSync(diskMarker)) {
        try { fs.writeFileSync(diskMarker, randomUUID(), { flag: 'wx' }); }
        catch (err) { if (err.code !== 'EEXIST') throw err; }
    }
    const id = fs.readFileSync(diskMarker, 'ascii').trim();
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error('Invalid app identity file.');
    let port = 0;
    let free = 0;
    for (let n = 5288; n <= 5298; n++) {
        if (await identified(n, id)) { port = n; break; }
        if (!free && await isFree(n)) free = n;
    }
    if (!port) {
        if (!free) throw new Error('Teacher Space ports 5288-5298 are all occupied.');
        const stdio = ['ignore', fs.openSync(path.join(app, 'teacher-space.log'), 'a'), fs.openSync(path.join(app, 'teacher-space-error.log'), 'a')];
        let error;
        const child = spawn(process.execPath, ['server/prodServer.js'], {
            cwd: app, windowsHide: true, detached: true, stdio,
            env: { ...process.env, HOST: host, PORT: String(free), LOCALAPPDATA: profile, APPDATA: profile }
        });
        child.on('error', err => { error = err; });
        stdio.slice(1).forEach(fd => fs.closeSync(fd));
        child.unref();
        for (let i = 0; i < 32; i++) {
            if (error) throw error;
            if (await identified(free, id)) { port = free; break; }
            if (child.exitCode !== null) break;
            await delay(150);
        }
        if (!port) {
            if (child.exitCode === null && !error) child.kill();
            throw new Error('Cannot start Teacher Space. See teacher-space-error.log.');
        }
    }
    const url = endpoint(port) + '/';
    console.log(url);
    if (!skipBrowser) {
        const browser = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { windowsHide: true, detached: true, stdio: 'ignore' });
        browser.on('error', err => console.error('Open this address in a browser:', url, '(' + err.message + ')'));
        browser.unref();
    }
}
main().catch(err => { console.error(err.message); process.exitCode = 1; });
'@
        Set-Content -LiteralPath (Join-Path $app 'teacher-space-launch.cjs') -Value $launcher -Encoding Ascii
        $nodePath = $node.Replace('%','%%')
        $run = @('@echo off', 'setlocal DisableDelayedExpansion',
            ('"{0}" "%~dp0teacher-space-launch.cjs"' -f $nodePath), 'if errorlevel 1 pause')
        Set-Content -LiteralPath (Join-Path $app 'Start-Full-Windows.cmd') -Value $run -Encoding Ascii
        Write-Host "Reopen with Start-Full-Windows.cmd in $app"
        if (!$NoLaunch) {
            & $node (Join-Path $app 'teacher-space-launch.cjs')
            if ($LASTEXITCODE -ne 0) { throw 'Teacher Space launcher failed.' }
        }
    } finally {
        $env:Path = $oldPath
        if (Test-Path -LiteralPath $stage) {
            $resolvedStage = (Resolve-Path -LiteralPath $stage).Path
            $resolvedRoot = (Resolve-Path -LiteralPath $InstallRoot).Path
            if ([IO.Path]::GetDirectoryName($resolvedStage) -eq $resolvedRoot -and [IO.Path]::GetFileName($resolvedStage) -match '^\.install-[0-9a-f]{32}$') {
                Remove-Item -LiteralPath $resolvedStage -Recurse -Force
            }
        }
    }
} -InstallRoot $InstallRoot -NoLaunch:$NoLaunch
