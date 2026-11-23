param([string]$Out = '')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$app = Split-Path -Parent $PSScriptRoot
$root = Split-Path -Parent $app
if (-not $Out) { $Out = Join-Path $root 'dist' }
New-Item -ItemType Directory -Force $Out | Out-Null
$work = Join-Path ([IO.Path]::GetTempPath()) ('eh-cg-' + [guid]::NewGuid().ToString('N'))
$utf8 = New-Object System.Text.UTF8Encoding($false)
$version = ([regex]::Match((Get-Content (Join-Path $app 'src\core.js') -Raw), "VERSION = '([^']+)'")).Groups[1].Value

foreach ($variant in @('basic', 'full')) {
  $dir = Join-Path $work $variant
  New-Item -ItemType Directory -Force $dir | Out-Null
  foreach ($item in @('index.html', 'style.css', 'src', 'assets')) {
    Copy-Item (Join-Path $app $item) -Destination $dir -Recurse
  }
  $ads = if ($variant -eq 'full') { 'true' } else { 'false' }
  $platform = "window.EH_PLATFORM = 'crazygames';`nwindow.EH_CG_ADS = $ads;`n"
  [IO.File]::WriteAllText((Join-Path $dir 'src\platform.js'), $platform, $utf8)

  $indexPath = Join-Path $dir 'index.html'
  $html = [IO.File]::ReadAllText($indexPath)
  $html = $html.Replace('<script src="src/core.js"></script>', '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>' + "`n" + '<script src="src/platform.js"></script>' + "`n" + '<script src="src/core.js"></script>')
  if ($html -notmatch 'crazygames-sdk-v3' -or $html -notmatch 'src/platform.js' -or $html -notmatch 'src/crazygames.js') { throw 'index.html patch failed' }
  [IO.File]::WriteAllText($indexPath, $html, $utf8)

  $zip = Join-Path $Out ("emberhelm-crazygames-$variant.zip")
  if (Test-Path $zip) { Remove-Item $zip -Force }
  $fs = [IO.File]::Open($zip, [IO.FileMode]::Create)
  $za = New-Object IO.Compression.ZipArchive($fs, [IO.Compression.ZipArchiveMode]::Create)
  foreach ($f in Get-ChildItem $dir -Recurse -File) {
    $rel = $f.FullName.Substring($dir.Length + 1).Replace('\', '/')
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($za, $f.FullName, $rel, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
  $za.Dispose(); $fs.Dispose()
  $size = [math]::Round((Get-Item $zip).Length / 1KB)
  $files = (Get-ChildItem $dir -Recurse -File).Count
  Write-Host "$variant  ->  $zip  ($size KB, $files files, version $version)"
}
Remove-Item $work -Recurse -Force
