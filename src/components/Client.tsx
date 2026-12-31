"use client";
import { useState, useEffect, useRef } from "react";
import Brand from "./Brand";
import {
  Eye,
  EyeOff,
  ImageUp,
  LogOut,
  Copy,
  Check,
  RotateCcw,
  TriangleAlert,
  Save,
} from "lucide-react";
import {
  sample,
  keys,
  demoAlerts,
  Alert,
  Fields,
} from "@/lib/clinical-ai/schema";
import "./client.css";
async function request(name: string, data: object = {}) {
  const res = await fetch("/api/" + name, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw Error((await res.json()).error);
  return res;
}
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Terjadi kesalahan";
function Auth({ register }: { register: boolean }) {
  const [email, E] = useState(""),
    [password, P] = useState(""),
    [show, S] = useState(false),
    [error, F] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    if (location.search === "?demo=1") {
      E("demo@eaz.test");
      P("Demo2026!");
    }
  }, []);
  return (
    <div className="auth">
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          B(true);
          try {
            await request(register ? "register" : "login", { email, password });
            location.assign("/dashboard");
          } catch (e) {
            F(message(e));
            B(false);
          }
        }}
      >
        <Brand />
        <h2>{register ? "Buat akun" : "Selamat datang"}</h2>
        <label>
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => E(e.target.value)}
            placeholder="dokter@contoh.id"
          />
        </label>
        <label>
          Kata sandi{" "}
          <span className="relative block">
            <input
              type={show ? "text" : "password"}
              minLength={8}
              maxLength={128}
              required
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(e) => P(e.target.value)}
            />
            <button
              className="absolute right-3 top-4"
              aria-label="Tampilkan kata sandi"
              type="button"
              onClick={() => S(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </span>
        </label>
        <p role="alert">{error}</p>
        <button disabled={busy} className="btn">
          {register ? "Daftar" : "Masuk"}
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            if (register) {
              location.assign("/login?demo=1");
              return;
            }
            E("demo@eaz.test");
            P("Demo2026!");
            F("");
          }}
        >
          Isi Akun Demo
        </button>
        <a href={register ? "/login" : "/register"}>
          {register ? "Sudah terdaftar? Masuk" : "Belum punya akun? Daftar"}
        </a>
      </form>
    </div>
  );
}
type Settings = {
  demo: boolean;
  ai: boolean;

  email: string;
};
type Row = { id: string; fields: Fields; action: string; created: string };
export default function Client({ view }: { view: string }) {
  const auth = ["login", "register"].includes(view);
  const [config, C] = useState<Settings>(),
    [history, H] = useState<Row[]>([]),
    [err, F] = useState("");
  useEffect(() => {
    if (auth) return;
    request("settings")
      .then((r) => r.json())
      .then(C)
      .catch((e) => F(message(e)));
    if (view === "history")
      request("history")
        .then((r) => r.json())
        .then(H)
        .catch((e) => F(message(e)));
  }, [view, auth]);
  if (auth) return <Auth register={view === "register"} />;
  return (
    <div className="work wrap">
      <div className="bar">
        <Brand />
        <div className="actions">
          <a href="/workspace">Workspace</a>
          <a href="/history">Riwayat</a>
          <a href="/settings">Pengaturan</a>
          <button
            aria-label="Keluar"
            onClick={async () => {
              await request("logout");
              location.assign("/login");
            }}
          >
            <LogOut />
          </button>
        </div>
      </div>
      <p role="alert">{err}</p>
      {config && (
        <>
          <em>{config.email} · Form UKP</em>
          {view === "settings" ? (
            <article className="panel">
              <h2>Pengaturan</h2>
              <Preferences config={config} />{" "}
            </article>
          ) : view === "history" ? (
            <>
              <h2>Riwayat UKP</h2>
              {!history.length && <p>Belum ada entri tersimpan.</p>}
              {history.map((r) => (
                <details key={r.id} className="panel">
                  <summary>
                    {r.action} · {r.fields.inisial_pasien} ·{" "}
                    {new Date(r.created).toLocaleString("id-ID")}
                  </summary>
                  {keys.map((k) => (
                    <p key={k}>
                      <strong>{k.replaceAll("_", " ")}</strong> · {r.fields[k]}
                    </p>
                  ))}
                </details>
              ))}
            </>
          ) : (
            <Workspace config={config} />
          )}
        </>
      )}
    </div>
  );
}

function preference(config: Settings) {
  return "ukp-format:" + config.email;
}
function Preferences({ config }: { config: Settings }) {
  const [style, setStyle] = useState("structured");
  useEffect(
    () => setStyle(localStorage.getItem(preference(config)) || "structured"),
    [config],
  );
  return (
    <>
      <p>
        OpenAI API ·{" "}
        {config.ai
          ? "Kunci tersedia"
          : config.demo
            ? "Mode demo"
            : "Kunci belum dikonfigurasi"}
      </p>
      <label>
        Format catatan klinis
        <select
          value={style}
          onChange={(e) => {
            setStyle(e.target.value);
            localStorage.setItem(preference(config), e.target.value);
          }}
        >
          <option value="structured">Terstruktur per subbagian</option>
          <option value="compact">Ringkas per kolom</option>
        </select>
      </label>
      <p>Preferensi tersimpan di perangkat ini untuk ekstraksi berikutnya.</p>
    </>
  );
}
type Key = keyof Fields;
const label = (key: Key) =>
  key
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
function CopyButton({
  value,
  onCopy,
  summary = false,
}: {
  value: string;
  onCopy: () => void;
  summary?: boolean;
}) {
  const [status, setStatus] = useState(""),
    timeout = useRef<number>(0);
  useEffect(() => {
    setStatus("");
    return () => clearTimeout(timeout.current);
  }, [value]);
  return (
    <button
      type="button"
      disabled={!value.trim()}
      className={"copy " + (status === "Copied!" ? "done" : "")}
      onClick={async () => {
        clearTimeout(timeout.current);
        try {
          await navigator.clipboard.writeText(value.trim());
          onCopy();
          setStatus("Copied!");
        } catch {
          setStatus("Gagal menyalin");
        }
        timeout.current = window.setTimeout(() => setStatus(""), 1800);
      }}
    >
      {status === "Copied!" ? <Check /> : <Copy />}
      {status || (summary ? "Copy Semua Ringkasan" : "Copy")}
    </button>
  );
}
function Workspace({ config }: { config: Settings }) {
  const [file, setFile] = useState<File>(),
    [consent, setConsent] = useState(false),
    [data, setData] = useState<Fields>(),
    [alerts, setAlerts] = useState<Alert[]>([]),
    [extracted, setExtracted] = useState<Key[]>([]),
    [example, setExample] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [copiedFields, setCopied] = useState(new Set<Key>()),
    [revision, revise] = useState(0);
  function reset() {
    setCopied(new Set());
    revise((n) => n + 1);
  }
  function load(
    fields: Fields,
    warnings: Alert[],
    sources: Key[],
    demo = false,
  ) {
    setData(fields);
    setAlerts(warnings);
    setExtracted(sources);
    setExample(demo);
    reset();
    setNotice(
      demo
        ? "Data sintetis untuk latihan."
        : "Periksa hasil dengan dokumen asli.",
    );
  }
  function demo() {
    setFile(undefined);
    setConsent(false);
    load(sample, demoAlerts, keys.slice(1, 10), true);
  }
  useEffect(() => {
    if (config.demo) demo();
  }, [config.demo]);
  function select(f?: File) {
    if (!f || busy) return;
    if (
      !["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(
        f.type,
      ) ||
      !f.size ||
      f.size > 6000000
    ) {
      setFile(undefined);
      setNotice("Pilih PNG, JPG, WEBP atau PDF hingga 6 MB.");
      return;
    }
    setNotice("");
    setFile(f);
    setConsent(false);
  }
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const f = e.clipboardData?.files[0];
      if (f) {
        e.preventDefault();
        select(f);
      }
    };
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, [busy]);
  async function extract() {
    if (!file) return;
    setBusy(true);
    setNotice("Membaca dokumen dan menyusun 19 kolom…");
    try {
      const document = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(Error("File tidak terbaca."));
        reader.readAsDataURL(file);
      });
      const result = await (
        await request("clinical-synthesize", {
          document,
          consent,
          format: localStorage.getItem(preference(config)),
        })
      ).json();
      load(result.fields, result.crosscheck_alerts, result.extracted);
    } catch (e) {
      setNotice(message(e));
    } finally {
      setBusy(false);
    }
  }
  function edit(k: Key, value: string) {
    if (!data) return;
    setData({ ...data, [k]: value });
    setCopied((prev) => {
      const s = new Set(prev);
      s.delete(k);
      return s;
    });
    setNotice("");
  }
  async function save() {
    setBusy(true);
    try {
      await request("draft", { fields: data, sample: example });
      setNotice("Draf tersimpan di Riwayat.");
    } catch (e) {
      setNotice(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h2>Workspace klinis</h2>
      <div className="split">
        <aside>
          <fieldset disabled={busy} className="panel">
            <h3>Sumber data</h3>
            <label
              className="drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                select(e.dataTransfer.files[0]);
              }}
            >
              <ImageUp />
              <strong>Upload / Paste Screenshot atau PDF E-MR</strong>
              <span>
                {file?.name || "Klik, tarik file, atau Ctrl+V / Cmd+V"}
              </span>
              <span>PNG, JPG, WEBP, PDF · 6 MB · 10 halaman</span>
              <input
                className="sr-only"
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf"
                onChange={(e) => {
                  select(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />{" "}
              Saya berwenang memproses dokumen dan identitas yang terlihat
              melalui OpenAI.
            </label>
            <button
              className="btn"
              disabled={!config.ai || !consent || !file}
              onClick={extract}
            >
              Ekstrak ke Form UKP
            </button>
            {!config.ai && (
              <p>
                {config.demo
                  ? "Demo menggunakan data sintetis."
                  : "Kunci OpenAI belum dikonfigurasi."}
              </p>
            )}
            <button className="btn ghost" onClick={demo}>
              Muat contoh SIMKES
            </button>
            <p role="status">{notice}</p>
          </fieldset>
        </aside>
        <div className="editor">
          <div className="panel sticky-head">
            <div className="rowhead">
              <h3>Tambah data UKP</h3>
              {example && <small>Contoh</small>}
              <strong aria-live="polite">
                Tersalin: {copiedFields.size} / 19 kolom
              </strong>
            </div>
            <progress value={copiedFields.size} max={19} />
            {data && (
              <div className="rowhead">
                <CopyButton
                  key={revision}
                  summary
                  value={keys
                    .map((k) => label(k) + ": " + data[k].trim())
                    .join("\n")}
                  onCopy={() =>
                    setCopied(new Set(keys.filter((k) => data[k].trim())))
                  }
                />
                <button className="reset" onClick={reset}>
                  <RotateCcw size={14} />
                  Reset Status Copy
                </button>
              </div>
            )}
          </div>
          {!data ? (
            <p className="panel">
              Unggah dokumen atau muat contoh untuk meninjau dan menyalin setiap
              kolom.
            </p>
          ) : (
            <fieldset disabled={busy}>
              {keys.map((k, i) => {
                const issues = alerts.filter((a) => a.field === k);
                return (
                  <article className="panel item" key={k}>
                    <div className="rowhead">
                      <label htmlFor={k}>
                        <code>{String(i + 1).padStart(2, "0")}</code> {label(k)}
                      </label>
                      {copiedFields.has(k) && (
                        <small className="pill done">Tersalin</small>
                      )}
                      <small
                        className={
                          "pill " +
                          (extracted.includes(k) ? "source" : "enriched")
                        }
                      >
                        {extracted.includes(k) ? "Extracted" : "AI Enriched"}
                      </small>
                      <CopyButton
                        key={revision}
                        value={data[k]}
                        onCopy={() => setCopied((s) => new Set(s).add(k))}
                      />
                    </div>
                    <textarea
                      id={k}
                      rows={i >= 10 && i < 18 ? 3 : 1}
                      value={data[k]}
                      onChange={(e) => edit(k, e.target.value)}
                      placeholder="Belum tersedia"
                    />
                    {issues.map((a, j) => (
                      <div className="warn" key={j}>
                        <strong>
                          <TriangleAlert size={14} /> Cross-Check Warning
                        </strong>{" "}
                        {a.reason}
                        {a.suggestion && (
                          <button onClick={() => edit(k, a.suggestion)}>
                            Terapkan · {a.suggestion}
                          </button>
                        )}
                        <button
                          onClick={() =>
                            setAlerts(alerts.filter((x) => x !== a))
                          }
                        >
                          Sudah diperiksa
                        </button>
                      </div>
                    ))}
                  </article>
                );
              })}
              <button className="btn" onClick={save}>
                <Save /> Simpan draf lokal
              </button>
              <p role="status">{notice}</p>
            </fieldset>
          )}
        </div>
      </div>
    </>
  );
}
