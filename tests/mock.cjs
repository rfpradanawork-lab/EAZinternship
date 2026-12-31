if (process.env.OPENAI_API_KEY !== "offline-test")
  throw Error("Use isolated test credentials");
const original = global.fetch;
global.fetch = async (url, opts) => {
  if (!String(url).startsWith("https://api.openai.com/"))
    return original(url, opts);
  const { messages, response_format } = JSON.parse(opts.body);
  const props = response_format.json_schema.schema.properties;
  const payload = messages[1].content;
  let data;
  if (Array.isArray(payload)) {
    const images = payload.filter(
      (p) =>
        p.type === "image_url" && p.image_url.url.startsWith("data:image/"),
    );
    const digital = payload.some((p) => p.text?.includes("SYNTHETIC"));
    const type = digital
      ? "digital"
      : images.length
        ? payload.length > 1
          ? "scan"
          : "image"
        : "invalid";
    data = {
      ...Object.fromEntries(Object.keys(props).map((k) => [k, ""])),
      no_rm: "001-" + type,
      nama: "Adi Rahman", jenis_kelamin:"Laki-laki", tanggal_pelayanan:"12/08/2026",
      subyektif: "Demam",
    };
  } else {
    data = {
      fields: Object.fromEntries(
        Object.keys(props.fields.properties).map((k) => [
          k,
          "  Test " + k + "  ",
        ]),
      ),
      extracted: ["anamnesis"],
      crosscheck_alerts: [
        { field: "anamnesis", reason: "Review allergy", suggestion: "" },
      ],
    };
  }
  return Response.json({
    choices: [{ message: { content: JSON.stringify(data) } }],
  });
};

