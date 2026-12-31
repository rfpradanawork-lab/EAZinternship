$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$Host.UI.RawUI.WindowTitle='EAZinternship - OpenAI setup'
Add-Type -AssemblyName System.Windows.Forms
function Save-PrivateValue($value,$name){
  $protected=ConvertFrom-SecureString -SecureString $value
  [IO.File]::WriteAllText((Join-Path $PSScriptRoot $name),$protected)
}
Write-Host 'EAZinternship | OpenAI setup for this Windows user'
Write-Host 'Use a project API key. Input is masked. Do not share it in chat.'
$key=Read-Host 'OpenAI API key' -AsSecureString
try {
  $credential=[System.Net.NetworkCredential]::new('local',$key)
  $headers=@{Authorization='Bearer '+$credential.Password.Trim()}
  $body=@{model='gpt-4o';store=$false;max_tokens=8;messages=@(@{role='user';content='Reply OK'})}|ConvertTo-Json -Depth 5
  $null=Invoke-RestMethod -Uri 'https://api.openai.com/v1/chat/completions' -Headers $headers -Body $body -ContentType 'application/json' -Method Post -TimeoutSec 45 -MaximumRedirection 0
  Save-PrivateValue $key '.env.openai.dpapi'
  Write-Host 'OpenAI connection verified. Key saved with Windows user encryption.'
} catch {
  $response=$_.Exception.Response
  $code=[int]$response.StatusCode
  $detail=$_.ErrorDetails.Message
  if($code -eq 429){
    try {
      if(!$detail){
        $reader=[IO.StreamReader]::new($response.GetResponseStream())
        try { $detail=$reader.ReadToEnd() } finally { $reader.Dispose() }
      }
      $reason=($detail | ConvertFrom-Json).error.code
    } catch { $reason=$null }
    switch ($reason) {
      'insufficient_quota' { Write-Host 'insufficient_quota - Check API billing, available credits and usage limits.' }
      'rate_limit_exceeded' { Write-Host 'rate_limit_exceeded - Wait before retrying. Check API rate limits.' }
      default { Write-Host '429 - Quota or rate limit. Exact reason unavailable.' }
    }
  }
  Write-Host "OpenAI check failed ($code). No new key saved."
  return
} finally { $headers=$null; $credential=$null; $key.Dispose() }
$dialog=New-Object System.Windows.Forms.OpenFileDialog
$dialog.Title='Select one authorized E-MR PDF for the extraction test'
$dialog.Filter='PDF document (*.pdf)|*.pdf'
$dialog.RestoreDirectory=$true
if($dialog.ShowDialog() -eq 'OK'){
  $path=ConvertTo-SecureString $dialog.FileName -AsPlainText -Force
  Save-PrivateValue $path '.env.selected-pdf.dpapi'
  $path.Dispose()
  Write-Host 'PDF selected locally.'
}
$dialog.Dispose()
Write-Host 'Return to chat to continue. No medical data was sent during setup.'
