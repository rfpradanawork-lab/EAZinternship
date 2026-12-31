$ErrorActionPreference='Stop'
$env:DATABASE_URL="file:./fixture-$([guid]::NewGuid()).db"
$env:OPENAI_API_KEY='offline-test'
$env:AUTH_SECRET=[guid]::NewGuid().ToString()
New-Item ("prisma/"+$env:DATABASE_URL.Substring(7)) -ItemType File | Out-Null
npx.cmd prisma db push --skip-generate
if($LASTEXITCODE){throw "Test database failed"}
$p=Start-Process node -ArgumentList '--require ./tests/mock.cjs node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3147' -WindowStyle Hidden -PassThru
try{
 Start-Sleep 2
 if($p.HasExited){throw "Server unavailable"}
 node tests/smoke.mjs
 if($LASTEXITCODE){throw "Smoke test failed"}
 .venv/Scripts/python.exe tests/ui.py
 if($LASTEXITCODE){throw "UI tests failed"}
}finally{if(!$p.HasExited){Stop-Process -Id $p.Id}}
