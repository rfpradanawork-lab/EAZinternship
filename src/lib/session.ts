import { SignJWT, jwtVerify } from "jose";
function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw Error("AUTH_SECRET");
  return new TextEncoder().encode(secret);
}
export async function sign(id: string) {
  return new SignJWT({})
    .setSubject(id)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("8h")
    .sign(key());
}
export async function verify(value?: string) {
  try {
    return (await jwtVerify(value || "", key(), { algorithms: ["HS256"] }))
      .payload.sub;
  } catch {
    return undefined;
  }
}
