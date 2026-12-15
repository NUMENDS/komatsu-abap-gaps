param(
  [Parameter(Mandatory = $true)][string]$Obj,
  [Parameter(Mandatory = $true)][string]$Src,
  [Parameter(Mandatory = $true)][string]$Stamp,
  [string]$System = "",
  [string]$Out = "logs\emit\out.txt",
  [int]$Tries = 4
)

# Salva o .abap gerado pelo emit_adobe_run.py, ativa, executa e confere.
# A saida so vale quando o carimbo "AFP_OP <op> <stamp>" aparece nela: a sessao
# stateful do classrun pode devolver a versao anterior da classe.
# Rode da raiz do projeto. Nao ecoa Base64.

$root = (Get-Location).Path
$t = Join-Path $root "logs\emit"
New-Item -ItemType Directory -Force $t | Out-Null
$mcp = ".cursor\skills\adobe-form-layout\scripts\mcp-call.mjs"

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
Write-Json (Join-Path $t "ex.json") @{ class_name = $Obj }

$txt = Call-Gated "adt_save_source" (Join-Path $t "save.json")
if ($txt -notmatch "Source Saved Successfully") {
  "SAVE_FAILED"
  $txt.Substring(0, [Math]::Min(900, $txt.Length))
  return
}
"SAVE_OK"

$marker = "AFP_OP"
$ex = $null
for ($i = 1; $i -le $Tries; $i++) {
  node $mcp "adt_activate=$(Join-Path $t 'act.json')" | Out-Null
  $act = Last-Text "adt_activate"
  if ($act -match "(?i)syntax error|erro de sintaxe|not activated") {
    "ACTIVATE_CHECK"
    $act.Substring(0, [Math]::Min(1200, $act.Length))
    return
  }
  if ($System) {
    Write-Json (Join-Path $t "sw.json") @{ system = $System }
    node $mcp "adt_switch_system=$(Join-Path $t 'sw.json')" | Out-Null
  }
  node $mcp "adt_execute_class=$(Join-Path $t 'ex.json')" | Out-Null
  $try = Last-Text "adt_execute_class"
  if ($try -match "AFP_OP.*$Stamp") {
    $ex = $try
    break
  }
  if ($try -match "does not implement if_oo_adt_classrun") {
    "TENTATIVA $i : classrun nao achou o metodo"
  } else {
    "TENTATIVA $i : carimbo $Stamp nao apareceu na saida"
  }
}

if (-not $ex) {
  "STAMP_MISSING $Stamp"
  $ex = $try
}

$m = [regex]::Match($ex, '(?s)```abap\s*(.*?)```')
$outTxt = if ($m.Success) { $m.Groups[1].Value.Trim() } else { $ex }
$outPath = Join-Path $root $Out
New-Item -ItemType Directory -Force (Split-Path $outPath) | Out-Null
[IO.File]::WriteAllText($outPath, $outTxt, [Text.UTF8Encoding]::new($false))
$short = ($outTxt -split "`n" | Where-Object { $_ -notmatch '^(PDF|XDP)\s?\d+/' }) -join " | "
"OUT=" + $short.Substring(0, [Math]::Min(900, $short.Length))
