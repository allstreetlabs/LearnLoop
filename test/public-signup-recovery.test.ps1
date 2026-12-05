$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$app='D:\Codex\LearnLoop\releases\public-google-a1-b1-20261205-389491f\app'
$parent=Join-Path 'D:\Codex\LearnLoop\private' ('public-signup-rehearsal-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $parent | Out-Null
$acl=[Security.AccessControl.DirectorySecurity]::new()
$acl.SetAccessRuleProtection($true,$false)
foreach($sid in @([Security.Principal.WindowsIdentity]::GetCurrent().User,[Security.Principal.SecurityIdentifier]::new('S-1-5-18'))){$acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($sid,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))}
Set-Acl -LiteralPath $parent -AclObject $acl
$normal=Join-Path $parent 'normal';$tamper=Join-Path $parent 'tampered';New-Item -ItemType Directory -Path $normal,$tamper | Out-Null
$rsa=[Security.Cryptography.RSA]::Create(2048)
$keyBytes=[Text.Encoding]::UTF8.GetBytes($rsa.ExportPkcs8PrivateKeyPem())
try{
 $protected=[Security.Cryptography.ProtectedData]::Protect($keyBytes,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
 [IO.File]::WriteAllBytes((Join-Path $normal 'recovery-key.dpapi'),$protected)
 [IO.File]::WriteAllText((Join-Path $normal 'public-key.pem'),$rsa.ExportSubjectPublicKeyInfoPem(),[Text.UTF8Encoding]::new($false))
 & node (Join-Path $PSScriptRoot 'support/public-signup-recovery-fixture.mjs') $normal (Join-Path $normal 'public-key.pem')
 if($LASTEXITCODE -ne 0){throw 'Synthetic envelope preparation failed'}
 & (Join-Path $repo 'scripts/verify-public-signup-recovery.ps1') -PrivateRoot $normal -AppRoot $app
 foreach($name in @('recovery-key.dpapi','deployment-result.json','recovery-export.enc')){Copy-Item -LiteralPath (Join-Path $normal $name) -Destination (Join-Path $tamper $name)}
 $envelope=Get-Content -Raw -LiteralPath (Join-Path $tamper 'recovery-export.enc') | ConvertFrom-Json
 $cipher=[Convert]::FromBase64String($envelope.ciphertext);$cipher[0]=$cipher[0] -bxor 1;$envelope.ciphertext=[Convert]::ToBase64String($cipher)
 [IO.File]::WriteAllText((Join-Path $tamper 'recovery-export.enc'),($envelope|ConvertTo-Json -Compress),[Text.UTF8Encoding]::new($false))
 $record=Get-Content -Raw -LiteralPath (Join-Path $tamper 'deployment-result.json') | ConvertFrom-Json
 $record.encryptedExportSha256=(Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $tamper 'recovery-export.enc')).Hash.ToLowerInvariant()
 [IO.File]::WriteAllText((Join-Path $tamper 'deployment-result.json'),($record|ConvertTo-Json -Depth 20),[Text.UTF8Encoding]::new($false))
 $rejected=$false
 try{& (Join-Path $repo 'scripts/verify-public-signup-recovery.ps1') -PrivateRoot $tamper -AppRoot $app}catch{$rejected=$true}
 if(!$rejected){throw 'Tampered ciphertext was accepted'}
 $diagnostics=Get-Content -Raw -LiteralPath (Join-Path $tamper 'offhost-verifier-error.log')
 if($diagnostics -notmatch 'authenticate|authentication|bad decrypt'){throw 'Tamper refusal was not established as authenticated decryption failure'}
 $result=@{status='synthetic-windows-recovery-passed';normalRecovery=$true;tamperRejectedAfterRehash=$true;privateRoot=$parent}
 [IO.File]::WriteAllText((Join-Path $parent 'rehearsal-result.json'),($result|ConvertTo-Json),[Text.UTF8Encoding]::new($false))
 $result|ConvertTo-Json -Compress
}finally{[Array]::Clear($keyBytes,0,$keyBytes.Length);$rsa.Dispose()}
