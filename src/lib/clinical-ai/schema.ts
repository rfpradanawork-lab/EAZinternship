import { z } from "zod";
export const sample = {
  jenis_tindakan: "Pelayanan medis",
  no_rekam_medis: "DEMO-001284",
  sumber_data: "Rekam Medis / SIMKES",
  tanggal_pelayanan: "15/08/2026",
  inisial_pasien: "AR",
  jenis_kelamin: "Laki-laki",
  kategori_pasien: "Dewasa",
  kategori_kasus: "Kasus baru",
  berat_badan: "65",
  tinggi_badan: "170",
  anamnesis:
    "KU: Demam. RPS: Sejak 3 hari, nyeri kepala dan mual. RPD, RPK, alergi, sosial: belum tercatat.",
  pemeriksaan_fisik:
    "TD 120/80 mmHg, nadi 88/menit, suhu 38,5°C. KU, GCS, RR dan IPPA belum tercatat.",
  pemeriksaan_penunjang: "Belum tercatat",
  diagnosis_utama: "Febris (R50.9)",
  diagnosis_banding: "Usulan untuk ditinjau: infeksi virus, demam dengue",
  tata_laksana_farmakoterapi:
    "Paracetamol 500 mg. Frekuensi, rute dan durasi belum tercatat.",
  tata_laksana_non_farmakoterapi: "Istirahat cukup.",
  monitoring_dan_evaluasi:
    "Usulan: pantau suhu, asupan cairan dan tanda perdarahan.",
  status_rujukan: "Tidak rujuk",
};
export type Fields = typeof sample;
export const keys = Object.keys(sample) as (keyof Fields)[];
export const fields = z.strictObject(
  Object.fromEntries(keys.map((k) => [k, z.string().max(5000)])) as Record<
    keyof Fields,
    z.ZodString
  >,
);
export const alertSchema = z.object({
  field: z.enum(keys),
  reason: z.string(),
  suggestion: z.string(),
});
export type Alert = z.infer<typeof alertSchema>;
export const demoAlerts: Alert[] = [
  {
    field: "anamnesis",
    reason: "Konfirmasi alergi sebelum terapi.",
    suggestion: "",
  },
  {
    field: "status_rujukan",
    reason: "Tinjau suhu, kondisi pasien dan kompetensi SKDI.",
    suggestion: "",
  },
];
export const rawKeys = [
  "no_rm",
  "nama",
  "tanggal_lahir",
  "umur",
  "jenis_kelamin",
  "alergi",
  "tanggal_pelayanan",
  "berat_badan",
  "tinggi_badan",
  "subyektif",
  "obyektif",
  "asesmen",
  "planning",
  "penunjang",
  "lainnya",
] as const;
export const rawSchema = z.strictObject(
  Object.fromEntries(rawKeys.map((k) => [k, z.string()])) as Record<
    (typeof rawKeys)[number],
    z.ZodString
  >,
);
