#Requires -Version 7
# Crowd prototype: creates, moves and removes people by SimConnect, independently of the mission. See README.md.
param(
    [string]$SimConnectDll = 'C:\Program Files\Random & Everywhere Companion\Runtime\SimConnect.dll',
    [double]$Distance = 30,
    [string[]]$Titles = @(
        'Airbus H145 Civilian 1', 'Airbus H145 Civilian 2', 'Airbus H145 Civilian 3', 'Airbus H145 Civilian 4',
        'Airbus H145 Civilian 5', 'Airbus H145 Civilian 6', 'Airbus H145 Civilian 7', 'Airbus H145 Civilian 8',
        'Airbus H145 Waving Civilian'),
    [switch]$SelfTest
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $SimConnectDll)) { throw "SimConnect.dll not found: $SimConnectDll (use -SimConnectDll)" }
Add-Type -Path (Join-Path $PSScriptRoot 'Crowd.cs') -IgnoreWarnings -WarningAction SilentlyContinue
if ($SelfTest) { [CrowdPrototype]::SelfTest($SimConnectDll); return }
$log = Join-Path $PSScriptRoot ("crowd-log-{0:yyyyMMdd-HHmmss}.txt" -f (Get-Date))
exit [CrowdPrototype]::Run($SimConnectDll, $log, $Titles, $Distance)
