param([Parameter(Mandatory=$true)][string]$PrivateRoot,[Parameter(Mandatory=$true)][string]$AppRoot)
$ErrorActionPreference='Stop'
$privatePath=(Resolve-Path -LiteralPath $PrivateRoot).Path
$appPath=(Resolve-Path -LiteralPath $AppRoot).Path
$allowed='D:\Codex\LearnLoop\private\'
if (!$privatePath.StartsWith($allowed,[StringComparison]::OrdinalIgnoreCase)) {throw 'Keep independent recovery inside the dedicated private D workspace'}
$sum=(Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $appPath 'SHA256SUMS')).Hash.ToLowerInvariant()
if ($sum -ne 'a85a631a8530a584cb00c55908ea6f05209a3bee14731ebc94e725cd3d975799') {throw 'Trusted public signup release manifest differs'}
$keyPath=Join-Path $privatePath 'recovery-key.dpapi'
$keyFile=Get-Item -LiteralPath $keyPath
if ($keyFile.Length -gt 65536 -or ($keyFile.Attributes -band [IO.FileAttributes]::ReparsePoint)) {throw 'Unexpected protected recovery key file'}
$protected=[IO.File]::ReadAllBytes($keyPath)
$keyBytes=[Security.Cryptography.ProtectedData]::Unprotect($protected,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
try {
 $startInfo=[Diagnostics.ProcessStartInfo]::new()
 $startInfo.FileName=(Get-Command node).Source
 $startInfo.UseShellExecute=$false
 $startInfo.CreateNoWindow=$true
 $startInfo.RedirectStandardInput=$true
 $startInfo.RedirectStandardOutput=$true
 $startInfo.RedirectStandardError=$true
 $startInfo.ArgumentList.Add((Join-Path $PSScriptRoot 'verify-public-signup-recovery-export.mjs'))
 $startInfo.ArgumentList.Add($privatePath)
 $startInfo.ArgumentList.Add($appPath)
 $process=[Diagnostics.Process]::Start($startInfo)
 $process.StandardInput.Write([Text.Encoding]::UTF8.GetString($keyBytes))
 $process.StandardInput.Close()
 $output=$process.StandardOutput.ReadToEnd()
 $diagnostic=$process.StandardError.ReadToEnd()
 $process.WaitForExit()
 if ($process.ExitCode -ne 0) {
  [IO.File]::WriteAllText((Join-Path $privatePath 'offhost-verifier-error.log'),$diagnostic,[Text.UTF8Encoding]::new($false))
  throw 'Independent recovery failed; diagnostics retained privately on D'
 }
 Write-Output $output.Trim()
}finally{[Array]::Clear($keyBytes,0,$keyBytes.Length)}
