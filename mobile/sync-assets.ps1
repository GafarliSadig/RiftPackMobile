$ErrorActionPreference = 'Stop'

$ProjectRoot = $PSScriptRoot
$GameRoot = Split-Path -Parent $ProjectRoot
$AssetTarget = Join-Path $ProjectRoot 'RiftPact.Mobile\Resources\Raw\www'

Copy-Item -LiteralPath (Join-Path $GameRoot 'index.html') -Destination $AssetTarget -Force
Copy-Item -LiteralPath (Join-Path $GameRoot 'manifest.webmanifest') -Destination $AssetTarget -Force
Copy-Item -Path (Join-Path $GameRoot 'css\*') -Destination (Join-Path $AssetTarget 'css') -Recurse -Force
Copy-Item -Path (Join-Path $GameRoot 'js\*') -Destination (Join-Path $AssetTarget 'js') -Recurse -Force
Copy-Item -Path (Join-Path $GameRoot 'icons\*') -Destination (Join-Path $AssetTarget 'icons') -Recurse -Force

Write-Host 'RIFT//PACT web faylları Android layihəsinə köçürüldü.'
