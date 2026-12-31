import { PDFParse } from "pdf-parse";
export type Part =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string; detail: "high" } };
function image(url: string): Part {
  return { type: "image_url", image_url: { url, detail: "high" } };
}
export async function documentParts(input: string): Promise<Part[]> {
  const match =
    /^data:(application\/pdf|image\/(?:png|jpeg|webp));base64,/.exec(input);
  if (!match) throw Error();
  const data = Buffer.from(input.slice(match[0].length), "base64");
  if (!data.length || data.length > 6000000) throw Error();
  if (match[1] !== "application/pdf") {
    const head = data.toString("hex", 0, 12);
    if (
      !(
        {
          "image/png": head.startsWith("89504e470d0a1a0a"),
          "image/jpeg": head.startsWith("ffd8ff"),
          "image/webp":
            head.startsWith("52494646") && head.endsWith("57454250"),
        } as Record<string, boolean>
      )[match[1]]
    )
      throw Error();
    return [image(input)];
  }
  if (data.toString("ascii", 0, 5) !== "%PDF-") throw Error();
  const pdf = new PDFParse({
    data: new Uint8Array(data),
    isEvalSupported: false,
  });
  try {
    const info = await pdf.getInfo();
    if (!info.total || info.total > 10) throw Error();
    const result = await pdf.getText();
    const parts: Part[] = [];
    for (const page of result.pages) {
      const text = page.text.trim();
      if (text.length > 20000) throw Error();
      parts.push({ type: "text", text: "Halaman " + page.num + "\n" + text });
      if (text.replace(/\s/g, "").length < 120) {
        const rendered = await pdf.getScreenshot({
          partial: [page.num],
          desiredWidth: 1600,
          imageDataUrl: true,
          imageBuffer: false,
        });
        parts.push(image(rendered.pages[0].dataUrl));
      }
    }
    return parts;
  } finally {
    await pdf.destroy();
  }
}
