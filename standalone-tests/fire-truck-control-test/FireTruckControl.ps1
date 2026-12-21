#Requires -Version 7
# Fire truck control test: can SimConnect steer a truck created by the mission? See README.md. Not a mission, not part of a build.
param(
    [string]$SimConnectDll = 'C:\Program Files\Random & Everywhere Companion\Runtime\SimConnect.dll',
    [string]$Filter = 'fire',
    [string]$KeysFile = '',
    [switch]$SelfTest
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $SimConnectDll)) { throw "SimConnect.dll not found: $SimConnectDll (use -SimConnectDll)" }
Add-Type -Path (Join-Path $PSScriptRoot 'FireTruckControl.cs') -IgnoreWarnings -WarningAction SilentlyContinue
if ($SelfTest) { [FireTruckControl]::SelfTest($SimConnectDll); return }
$log = Join-Path $PSScriptRoot ("control-log-{0:yyyyMMdd-HHmmss}.txt" -f (Get-Date))
exit [FireTruckControl]::Run($SimConnectDll, $log, $Filter, $(if ($KeysFile) { $KeysFile } else { $null }))
