#Requires -Version 7
# Traffic and medical props prototype by SimConnect, independent of the mission and the Companion. See README.md.
param(
    [string]$SimConnectDll = 'C:\Program Files\Random & Everywhere Companion\Runtime\SimConnect.dll',
    [switch]$SelfTest
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $SimConnectDll)) { throw "SimConnect.dll not found: $SimConnectDll (use -SimConnectDll)" }
Add-Type -Path (Join-Path $PSScriptRoot 'Traffic.cs') -IgnoreWarnings -WarningAction SilentlyContinue
if ($SelfTest) { [TrafficPrototype]::SelfTest($SimConnectDll); return }
$log = Join-Path $PSScriptRoot ("traffic-log-{0:yyyyMMdd-HHmmss}.txt" -f (Get-Date))
exit [TrafficPrototype]::Run($SimConnectDll, $log)
