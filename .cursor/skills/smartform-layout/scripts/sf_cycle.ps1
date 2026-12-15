param(
  [Parameter(Mandatory = $true)][string]$Src,
  [Parameter(Mandatory = $true)][string]$Obj,
  [string]$System = "NUMEN_S4H_100_BA",
  [string]$Out = "logs\sf\out.txt"
)

# Grava a classe, ativa, troca para o sistema e executa o classrun.
# Rode da raiz do projeto. A saida do classrun vai para $Out, sem eco do Base64.

$root = (Get-Location).Path
$t = Join-Path $root "logs\sf"
New-Item -ItemType Directory -Force $t | Out-Null
$mcp = Join-Path $PSScriptRoot "..\..\adobe-form-layout\scripts\mcp-call.mjs"

function Write-Json($path, $obj) {
  $json = $obj | ConvertTo-Json -Depth 6 -Compress
  [IO.File]::WriteAllText($path, $json, [Text.UTF8Encoding]::new($false))
}

function Last-Text($pattern) {
  $f = Get-ChildItem (Join-Path $root "logs\*$pattern.txt") | Sort-Object LastWriteTime | Select-Object -Last 1
  $j = Get-Content $f.FullName -Raw | ConvertFrom-Json
  $text = (($j.result.content | ForEach-Object { $_.text }) -join "`n")
  $cut = $text.IndexOf("---`n# ABAP-MCP")
  if ($cut -gt 0) { $text = $text.Substring(0, $cut) }
  return $text
}

function Call-Gated($tool, $json) {
  node $mcp "$tool=$json" | Out-Null
  $txt = Last-Text $tool
  if ($txt -match "PRE-FLIGHT GATE") {
    node $mcp "$tool=$json" | Out-Null
    $txt = Last-Text $tool
  }
  return $txt
}

$srcText = [IO.File]::ReadAllText((Resolve-Path $Src), [Text.UTF8Encoding]::new($false))
Write-Json (Join-Path $t "save.json") @{
  object_name = $Obj; object_type = "CLAS"; full_source_confirmed = $true; source_code = $srcText
}
Write-Json (Join-Path $t "act.json") @{ objects = @(@{ name = $Obj; type = "CLAS" }) }
Write-Json (Join-Path $t "sw.json") @{ system = $System }
Write-Json (Join-Path $t "ex.json") @{ class_name = $Obj }

$txt = Call-Gated "adt_save_source" (Join-Path $t "save.json")
if ($txt -notmatch "Source Saved Successfully") {
  "SAVE_FAILED"
  $txt.Substring(0, [Math]::Min(700, $txt.Length))
  return
}
"SAVE_OK"

node $mcp "adt_activate=$(Join-Path $t 'act.json')" | Out-Null
$act = Last-Text "adt_activate"
if ($act -match "(?i)error|fehler|erro") {
  "ACTIVATE_CHECK"
  $act.Substring(0, [Math]::Min(700, $act.Length))
}
node $mcp "adt_switch_system=$(Join-Path $t 'sw.json')" | Out-Null
$ex = Call-Gated "adt_execute_class" (Join-Path $t "ex.json")
$m = [regex]::Match($ex, '(?s)```abap\s*(.*?)```')
$outTxt = if ($m.Success) { $m.Groups[1].Value.Trim() } else { $ex }
$outPath = Join-Path $root $Out
New-Item -ItemType Directory -Force (Split-Path $outPath) | Out-Null
[IO.File]::WriteAllText($outPath, $outTxt, [Text.UTF8Encoding]::new($false))
$short = ($outTxt -split "`n" | Where-Object { $_ -notmatch '^(PDF|X)\s?\d+/' }) -join " | "
"OUT=" + $short.Substring(0, [Math]::Min(500, $short.Length))
