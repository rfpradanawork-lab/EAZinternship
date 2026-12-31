import { readFileSync, existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

export function keyAvailable(owner: string) {
  if (process.env.OPENAI_API_KEY) return true;
  try {
    return (
      process.platform === "win32" &&
      readFileSync(".env.key-owner", "utf8").trim() === owner &&
      existsSync(".env.openai.dpapi")
    );
  } catch {
    return false;
  }
}

export async function openAIKey(owner: string) {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  if (!keyAvailable(owner)) throw Error("Key unavailable");
  try {
    const { stdout } = await promisify(execFile)(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        "$ErrorActionPreference='Stop'; $s=ConvertTo-SecureString (Get-Content -Raw -LiteralPath .env.openai.dpapi); try { [Console]::Write([Net.NetworkCredential]::new('local',$s).Password) } finally { $s.Dispose() }",
      ],
      { windowsHide: true, timeout: 10000 },
    );
    if (!stdout.trim()) throw Error();
    return stdout.trim();
  } catch {
    throw Error("Unable to unlock local API key");
  }
}
