<#
 Reorganises D:\MindLoop\themindloophq-main into: brand/, _episode_template/, _to_delete/.
 NOTHING IS DELETED. Reusable files are COPIED into the new layout, then the whole old
 Episode 01 folder is MOVED into _to_delete\ so you can review and empty it yourself.

 Preview first:   powershell -ExecutionPolicy Bypass -File .\Reorganize-MindLoop.ps1 -WhatIf
 Then run for real: powershell -ExecutionPolicy Bypass -File .\Reorganize-MindLoop.ps1
 (Close any running HyperFrames preview/Studio first, or the final move can fail.)
#>
[CmdletBinding(SupportsShouldProcess)]
param([string]$Root = "D:\MindLoop\themindloophq-main")

$ErrorActionPreference = 'Stop'
$old   = Join-Path $Root 'MindLoop_UnderTheHood_Episode01'
$tpl   = Join-Path $Root '_episode_template'
$brand = Join-Path $Root 'brand'
$trash = Join-Path $Root '_to_delete'

if (-not (Test-Path -LiteralPath $old)) { throw "Old folder not found: $old (already reorganised?)" }
foreach ($p in @("$tpl\index.html", "$brand\series.md")) {
    if (-not (Test-Path -LiteralPath $p)) { throw "Missing $p - the new template files have not been written yet." }
}

function Ensure([string]$p) { if (-not (Test-Path -LiteralPath $p)) { New-Item -ItemType Directory -Path $p -Force | Out-Null } }
function Put([string]$src, [string]$dstDir) {
    if (-not (Test-Path -LiteralPath $src)) { Write-Warning "Skipped (not found): $src"; return }
    Ensure $dstDir
    Copy-Item -LiteralPath $src -Destination $dstDir -Recurse -Force
}

# ---- template: project plumbing
foreach ($f in 'AGENTS.md','CLAUDE.md','hyperframes.json','package.json') { Put "$old\$f" $tpl }
# ---- template: brand assets
Put "$old\assets\fonts"  "$tpl\assets"
Put "$old\assets\vendor" "$tpl\assets"
Put "$old\assets\audio\voiceover\ElevenLabs_Insta.mp3" "$tpl\assets\audio\voiceover"
Put "$old\assets\audio\voiceover\ElevenLabs_YT.mp3"    "$tpl\assets\audio\voiceover"
# ---- template: build scripts (Episode 01 versions, to adapt)
Put "$old\build\audio\make_mix.cjs"        "$tpl\build\audio"
Put "$old\build\audio\make_music_bed.cjs"  "$tpl\build\audio"
# ---- template: empty working folders
foreach ($d in 'assets\video\LastScene','brief','production','output\instagram','output\youtube','assets\audio\voiceover','assets\audio\music') { Ensure "$tpl\$d" }

# ---- template: channel background music (same for every episode)
Put "$old\assets\audio\music\candidates\Mixkit_FallenAsper_565_Mininni.mp3"  "$tpl\assets\audio\music"
Put "$old\assets\audio\music\candidates\Mixkit_ForestWalk_607_Mininni.mp3"   "$tpl\assets\audio\music"

# ---- brand: docs, references, music
foreach ($f in 'design_system_v2.md','motion_language.md','platform_variants.md') { Put "$old\production\$f" $brand }
foreach ($d in 'contact_sheets','frames','source_videos') { Put "$old\references\$d" "$brand\references" }
foreach ($f in 'reference_analysis_01.md','reference_analysis_02.md','visual_comparison.md') { Put "$old\production\$f" "$brand\references" }
Put "$old\assets\audio\music\candidates\Mixkit_FallenAsper_565_Mininni.mp3"  "$brand\music"
Put "$old\assets\audio\music\candidates\Mixkit_ForestWalk_607_Mininni.mp3"   "$brand\music"

# ---- template package name
$pkg = "$tpl\package.json"
if ((Test-Path -LiteralPath $pkg) -and $PSCmdlet.ShouldProcess($pkg, 'rename package')) {
    (Get-Content -LiteralPath $pkg -Raw) -replace 'mindloop_underthehood_episode01','freebuthow_episode_template' | Set-Content -LiteralPath $pkg -NoNewline
}

# ---- archive everything old (nothing deleted)
Ensure $trash
$dest = Join-Path $trash 'MindLoop_UnderTheHood_Episode01'
if (Test-Path -LiteralPath $dest) { throw "$dest already exists" }
Move-Item -LiteralPath $old -Destination $dest
Write-Host "Done. Review $trash and delete it when you're happy."
