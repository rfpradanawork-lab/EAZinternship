import { keyAvailable, openAIKey } from "@/lib/openai-key";
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import {
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
  createCipheriv,
  createDecipheriv,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { verify, sign } from "@/lib/session";
import { fields } from "@/lib/clinical-ai/schema";
import { vision, synthesize } from "@/lib/clinical-ai";
import { documentParts } from "@/lib/clinical-ai/document";
const db = new PrismaClient(),
  derive = promisify(scrypt),
  limits = new Map<string, number[]>();
const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });
function secret(owner: string) {
  return createHash("sha256")
    .update(process.env.AUTH_SECRET! + ":entries:" + owner)
    .digest();
}
function encrypt(owner: string, data: object) {
  const iv = randomBytes(12),
    c = createCipheriv("aes-256-gcm", secret(owner), iv);
  return Buffer.concat([
    iv,
    c.update(JSON.stringify(data)),
    c.final(),
    c.getAuthTag(),
  ]).toString("base64");
}
function decrypt(owner: string, value: string) {
  const b = Buffer.from(value, "base64"),
    c = createDecipheriv("aes-256-gcm", secret(owner), b.subarray(0, 12));
  c.setAuthTag(b.subarray(-16));
  return JSON.parse(
    Buffer.concat([c.update(b.subarray(12, -16)), c.final()]).toString(),
  );
}
export async function POST(
  r: NextRequest,
  { params }: { params: Promise<{ action: string }> },
) {
  const { action } = await params;
  if (
    ![
      "register",
      "login",
      "logout",
      "settings",
      "history",
      "clinical-synthesize",
      "draft",
    ].includes(action)
  )
    return fail("Tidak ditemukan", 404);
  if (
    !r.headers.get("content-type")?.startsWith("application/json") ||
    new URL(r.headers.get("origin") || r.url).host !== r.headers.get("host")
  )
    return fail("Origin tidak valid", 403);
  if (Number(r.headers.get("content-length")) > 8500000)
    return fail("File terlalu besar");
  try {
    const body = await r.json(),
      out = NextResponse.json({ ok: true });
    if (action === "logout") {
      out.cookies.delete("eaz");
      return out;
    }
    if (["login", "register"].includes(action)) {
      const { email, password } = z
        .object({
          email: z.email().max(254).toLowerCase(),
          password: z.string().min(8).max(128),
        })
        .parse(body);
      const times = (limits.get(email) || []).filter(
        (t) => Date.now() - t < 60000,
      );
      if (times.length >= 10) return fail("Tunggu satu menit.", 429);
      limits.set(email, [...times, Date.now()]);
      let id = "";
      if (
        email === "demo@eaz.test" &&
        password === "Demo2026!" &&
        action === "login"
      )
        id = "demo-" + randomUUID();
      else {
        const user = await db.user.findUnique({ where: { email } });
        const salt =
          user?.password.split(".")[0] || randomBytes(16).toString("hex");
        const hash = (await derive(password, salt, 64)) as Buffer;
        if (action === "register") {
          if (user || email === "demo@eaz.test")
            return fail("Email tidak tersedia.");
          id = (
            await db.user.create({
              data: { email, password: salt + "." + hash.toString("hex") },
            })
          ).id;
        } else {
          if (
            !user ||
            !timingSafeEqual(
              hash,
              Buffer.from(user.password.split(".")[1], "hex"),
            )
          )
            return fail("Email atau kata sandi salah.", 401);
          id = user.id;
        }
      }
      out.cookies.set("eaz", await sign(id), {
        httpOnly: true,
        sameSite: "strict",
        secure:
          r.nextUrl.protocol === "https:" ||
          process.env.SECURE_COOKIE === "true",
        maxAge: 28800,
        path: "/",
      });
      return out;
    }
    const owner = await verify(r.cookies.get("eaz")?.value);
    if (!owner) return fail("Masuk kembali.", 401);
    const demo = owner.startsWith("demo-"),
      user = demo ? null : await db.user.findUnique({ where: { id: owner } });
    if (!demo && !user) return fail("Masuk kembali.", 401);
    const ai = !!user && keyAvailable(owner);
    if (action === "settings")
      return NextResponse.json({ demo, ai, email: user?.email || "Demo" });
    if (action === "history")
      return NextResponse.json(
        await db.entry
          .findMany({
            where: { owner },
            orderBy: { created: "desc" },
            take: 100,
          })
          .then((rows) =>
            rows.map(({ payload, ...row }) => ({
              ...row,
              fields: decrypt(owner, payload),
            })),
          ),
      );
    if (action === "clinical-synthesize") {
      if (!ai || body.consent !== true)
        return fail("Aktifkan akses AI dan konfirmasi izin data.", 403);
      const input = z.string().max(8100000).parse(body.document);
      const parts = await documentParts(input).catch(() => null);
      if (!parts)
        return fail(
          "Dokumen tidak terbaca. Gunakan gambar atau PDF tanpa sandi hingga 6 MB dan 10 halaman.",
        );
      const apiKey = await openAIKey(owner);
      const raw = await vision(apiKey, parts);
      return NextResponse.json(
        await synthesize(apiKey, raw, body.format === "compact"),
      );
    }
    if (action === "draft") {
      const data = fields.parse(body.fields);
      await db.entry.create({
        data: {
          owner,
          action: body.sample === true ? "Contoh · Draf lokal" : "Draf lokal",
          payload: encrypt(owner, data),
        },
      });
      return out;
    }
    return fail("Tidak ditemukan", 404);
  } catch (e) {
    return fail(
      e instanceof z.ZodError
        ? "Data tidak valid. Periksa isian."
        : "Proses gagal. Periksa dokumen, koneksi dan konfigurasi OpenAI.",
      422,
    );
  }
}
