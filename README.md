# EAZinternship

Local UKP editor for one authorized visit per screenshot or PDF. Upload PNG, JPG, JPEG, WEBP or PDF up to 6 MB and 10 pages. Paste an image with Ctrl+V or Cmd+V. Text PDFs are parsed locally. Pages with fewer than 120 non-whitespace characters are also rendered for GPT-4o Vision. Review all suggestions against the original chart before copying into your logbook.

## Setup

Use Node 24+ and npm. On Windows use npm.cmd or npx.cmd if script execution is restricted.

```powershell
npm install
# Fresh install only. Preserve the existing .env and AUTH_SECRET for encrypted history.
if (!(Test-Path .env)) { Copy-Item .env.example .env }
node -p "require('crypto').randomBytes(48).toString('hex')"
# Set AUTH_SECRET to the generated value on a fresh install.
if (!(Test-Path prisma/local.db)) { New-Item prisma/local.db -ItemType File }
npx prisma db push
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000/login?demo=1 for synthetic data. For extraction, register a local account, set OPENAI_API_KEY in .env and restart Next. Pengaturan indicates presence of a key and stores your clinical formatting preference on this device. The server key is shared by all registered accounts. Restrict the app to a trusted local workstation.

Original images and document text may include identifiers when sent to OpenAI. Initials are generated after transcription. Confirm institutional authorization before processing. Review warnings separately from editable field values. Simpan draf lokal stores the 19 fields in encrypted SQLite history. Copy uses the device clipboard, which may retain sensitive data. Clear clipboard history according to facility policy.

## Verification

Run npm run typecheck and npm run build. Run tests/check.ps1 from the project root in a separate PowerShell process for offline smoke and browser tests. Only tests need Python in .venv with playwright, reportlab and pillow and an installed Playwright Chromium. The tests start a loopback server on port 3147 with a new fixture database and substitute synthetic OpenAI responses and clipboard capture. They check input routing, PDF rendering, 19 copied values, progress, reset, editing, saving, and mobile width. They do not measure model accuracy.
