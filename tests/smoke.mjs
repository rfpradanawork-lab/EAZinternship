import assert from "node:assert/strict";
const url = "http://127.0.0.1:3147";
let cookie = "";
async function post(action, body = {}) {
  const res = await fetch(url + "/api/" + action, {
    method: "POST",
    headers: { cookie, "content-type": "application/json", origin: url },
    body: JSON.stringify(body),
  });
  if (res.headers.has("set-cookie"))
    cookie = res.headers.get("set-cookie").split(";")[0];
  return res;
}
for (const path of ["dashboard", "history", "workspace", "settings"])
  assert.equal(
    (await fetch(url + "/" + path, { redirect: "manual" })).status,
    307,
  );
for (const path of ["", "login", "register"])
  assert.equal((await fetch(url + "/" + path)).status, 200);
assert.equal((await post("history")).status, 401);
const demo = { email: "demo@eaz.test", password: "Demo2026!" };
assert.equal((await post("login", demo)).status, 200);
const settings = await (await post("settings")).json();
assert.ok(settings.demo && !settings.live);
const { sample } = await import("../src/lib/clinical-ai/schema.ts");
assert.equal((await post("logbook-automate")).status, 404);
assert.equal(
  (await post("draft", { fields: sample, sample: true })).status,
  200,
);
assert.deepEqual((await (await post("history")).json())[0].fields, sample);
await post("logout");
assert.equal((await post("history")).status, 401);
await post("login", demo);
assert.deepEqual(await (await post("history")).json(), []);
console.log("smoke OK");
