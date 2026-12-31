"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ScanLine,
  Sparkles,
  Copy,
  ShieldCheck,
  ChevronDown,
  UserRound,
  FileText,
  ImageUp,
  CheckCheck,
  Activity,
  Menu,
  ClipboardList,
  LockKeyhole,
  Mouse,
} from "lucide-react";
import Brand from "@/components/Brand";
import Waves from "@/components/Waves";
import { Button } from "@/components/ui/button";
const steps = ["Capture", "Clinical AI", "1-Click Copy"],
  icons = [ScanLine, Sparkles, Copy];
const rows = [
  [
    ["Subyektif", "Demam sejak 3 hari, nyeri kepala, mual."],
    ["Obyektif", "TD 120/80 mmHg · N 88 x/mnt · S 38,5°C"],
    ["Asesmen", "Febris (R50.9)"],
    ["Planning", "Paracetamol 500 mg, istirahat cukup."],
  ],
  [
    ["Anonimisasi", "Nama pasien → A.R."],
    ["Validasi klinis", "Suhu 38,5°C · Periksa kembali tanda vital"],
    ["Lengkapi SOAP", "IPPA dan alergi perlu dikonfirmasi"],
    ["Tinjauan dokter", "Diagnosis banding · Monitoring · SKDI"],
  ],
  [
    ["Inisial pasien", "AR"],
    ["Anamnesis", "Demam sejak 3 hari disertai nyeri kepala dan mual."],
    ["Diagnosis utama", "R50.9 · Febris"],
    ["Status", "Tersalin · 19 / 19 kolom"],
  ],
];
const fallback =
  "(max-width: 900px), (max-height: 690px), (prefers-reduced-motion: reduce)";
export default function Home() {
  const [s, set] = useState(0),
    [menu, toggle] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const el = ref.current!,
        d = el.offsetHeight - innerHeight;
      if (d > 100 && !matchMedia(fallback).matches)
        set(
          Math.round(
            2 * Math.min(1, Math.max(0, -el.getBoundingClientRect().top / d)),
          ),
        );
    };
    update();
    addEventListener("scroll", update);
    return () => removeEventListener("scroll", update);
  }, []);
  function go(i: number) {
    const e = ref.current!;
    set(i);
    scrollTo(
      0,
      e.offsetTop +
        (matchMedia(fallback).matches
          ? 0
          : ((e.offsetHeight - innerHeight) * i) / 2),
    );
  }
  return (
    <main>
      <div ref={ref} className="story">
        <div className="pin">
          <header>
            <div className="wrap bar">
              <Brand />
              <nav className={menu ? "open" : ""} onClick={() => toggle(false)}>
                <button onClick={() => go(1)}>Cara Kerja</button>
                <a href="#fitur">Fitur</a>
                <a href="#keamanan">Keamanan</a>
                <a href="#harga">Harga</a>
                <a href="#faq">FAQ</a>
              </nav>
              <div className="actions">
                <a href="/login">Masuk</a>
                <a className="btn" href="/register">
                  Daftar Gratis <ArrowRight />
                </a>
                <button
                  className="mobile"
                  aria-label="Menu"
                  onClick={() => toggle(!menu)}
                >
                  <Menu />
                </button>
              </div>
            </div>
          </header>
          <Waves />
          <div className="wrap hero">
            <div key={s} className="intro appear">
              <small className="tag">
                <Sparkles size={15} /> AI Clinical Scribe
              </small>
              <h1>
                {
                  [
                    <>
                      Dari SIMKES
                      <br />
                      ke Logbook
                      <br />
                      <em>Tanpa Ketik Ulang.</em>
                    </>,
                    <>
                      Validasi Klinis
                      <br />
                      Cerdas & Lengkapi
                      <br />
                      <em>SOAP Otomatis.</em>
                    </>,
                    <>
                      Satu Klik
                      <br />
                      per Kolom
                      <br />
                      <em>Siap Ditempel.</em>
                    </>,
                  ][s]
                }
              </h1>
              <p>
                {
                  [
                    "Unggah screenshot atau PDF E-MR, atau tempel gambar SIMKES. Tinjau 19 kolom UKP dan salin satu per satu.",
                    "AI menyusun SOAP sesuai format UKP, mengubah nama menjadi inisial, dan menandai data yang perlu Anda periksa.",
                    "Klik Copy di tiap kolom, lalu tempel ke Logbook Internsip Kemenkes. Penanda Tersalin membantu Anda melacak progres.",
                  ][s]
                }
              </p>
              <div className="actions">
                <Button asChild>
                  <a href="/register">
                    Mulai Sekarang <ArrowRight />
                  </a>
                </Button>
                <a className="btn ghost" href="/login">
                  Masuk (Login)
                </a>
              </div>
            </div>
            <div className="stage">
              <div className="screen">
                <div className="title">
                  <Activity color="var(--mint)" />
                  {["SIMKES-R", "EAZinternship AI", "Form UKP"][s]}
                  <span>|</span>
                  <span>
                    {["Rekam Medis", "Cross-Check", "Tambah data UKP"][s]}
                  </span>
                  <i />
                  <i />
                  <i />
                </div>
                <div className="patient">
                  <UserRound />
                  <strong>A. R.</strong>
                  <span>•</span> Laki-laki, 28 th <code>RM 001284</code>
                </div>
                <div key={s} className="soap">
                  {rows[s].map(([a, b], i) => (
                    <div key={a} style={{ animationDelay: i * 120 + "ms" }}>
                      <b>
                        {s === 2 ? <Copy size={17} /> : s ? "✓" : "SOAP"[i]}
                      </b>
                      <div>
                        <strong>{a}</strong>
                        <p>{b}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {!s && <div className="laser" />}
              </div>
              <div className="scanner">
                {s === 0 ? (
                  <ScanLine />
                ) : s === 1 ? (
                  <Sparkles />
                ) : (
                  <CheckCheck />
                )}
                <div>
                  {["Memindai SOAP", "Validasi Klinis", "19 Kolom Tersalin"][s]}
                  <div className="meter">
                    <div style={{ width: [76, 92, 100][s] + "%" }} />
                  </div>
                </div>
                <code>{[76, 92, 100][s]}%</code>
              </div>
            </div>
          </div>
          <div className="wrap foot">
            <div className="steps">
              {steps.map((label, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={i}
                    className={s === i ? "active" : ""}
                    onClick={() => go(i)}
                  >
                    <Icon />
                    <code>0{i + 1}</code>
                    {label}
                  </button>
                );
              })}
            </div>
            <a href="#fitur">
              <Mouse size={17} /> Scroll untuk jelajahi{" "}
              <ChevronDown size={14} />
            </a>
          </div>
        </div>
      </div>
      {[
        ["fitur", "Dua cara mengambil data."],
        ["keamanan", "Kendali tetap di tangan dokter."],
        ["harga", "Pilih paket internsip."],
        ["faq", "Pertanyaan umum."],
      ].map(([id, h], i) => (
        <section key={id} id={id} className="wrap">
          <em>{id.toUpperCase()}</em>
          <h2>{h}</h2>
          {i === 0 ? (
            <div className="grid2">
              {[FileText, ImageUp].map((Icon, j) => (
                <details key={j} className="panel">
                  <summary>
                    <Icon />
                    {j ? "Screenshot & Paste" : "PDF digital & pindai"}
                  </summary>
                  <p>
                    {j
                      ? "Tempel gambar dengan Ctrl+V atau Cmd+V atau unggah tangkapan layar. Vision AI menyalin teks yang terlihat."
                      : "Unggah PDF E-MR. Halaman minim teks dibaca sebagai gambar dengan Vision AI."}
                  </p>
                </details>
              ))}
            </div>
          ) : i === 1 ? (
            <div className="grid2">
              {[LockKeyhole, ShieldCheck, ClipboardList].map((Icon, j) => (
                <article key={j} className="panel">
                  <Icon />
                  <h3>
                    {
                      ["Privasi pasien", "Pemeriksaan SKDI", "Tinjauan dokter"][
                        j
                      ]
                    }
                  </h3>
                  <p>
                    {
                      [
                        "Nama diubah menjadi inisial. Nomor RM tetap sensitif. Pastikan izin fasilitas sebelum pemrosesan AI.",
                        "Tinjau saran kompetensi dan rujukan bersama temuan klinis.",
                        "Periksa peringatan klinis sebelum menyalin nilai ke Logbook.",
                      ][j]
                    }
                  </p>
                </article>
              ))}
            </div>
          ) : i === 2 ? (
            <div className="grid2">
              {["Internsip Basic", "Internsip Pro Unlimited"].map((n, j) => (
                <article key={n} className="panel">
                  <h3>{n}</h3>
                  <h2>{j ? "Rp99.000 / bulan" : "Gratis"}</h2>
                  <p>
                    {j
                      ? "Usulan paket ekstraksi dokumen tanpa batas. Belum tersedia untuk pembelian."
                      : "Simulasi kasus, editor UKP, dan riwayat lokal."}
                  </p>
                  <a className="btn" href="/login">
                    Coba Demo
                  </a>
                </article>
              ))}
            </div>
          ) : (
            [
              [
                "Apakah ini aplikasi resmi Kemenkes?",
                "Tidak. EAZinternship adalah asisten independen.",
              ],
              [
                "Bisakah saya mencoba tanpa SIMKES?",
                "Ya. Pilih Akun Demo di halaman masuk dan gunakan data sintetis.",
              ],
              [
                "Apakah data keluar dari perangkat?",
                "Dalam mode AI, gambar atau teks dapat dikirim ke OpenAI termasuk identitas yang terlihat. Gunakan hanya jika pemrosesan telah disetujui.",
              ],
              [
                "Bagaimana cara mengisi Logbook?",
                "Buka Logbook di tab lain. Klik Copy pada kolom yang sudah diperiksa, lalu tempel sendiri ke kolom yang sesuai.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))
          )}
        </section>
      ))}
      <footer className="wrap">
        <Brand />
      </footer>
    </main>
  );
}
