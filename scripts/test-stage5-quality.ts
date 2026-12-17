import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { inflateSync } from "node:zlib";
import { Resvg } from "@resvg/resvg-js";
import { textBlocks } from "../src/components/cards/CampaignLayouts";
import { generateWeek } from "../src/lib/generator";
import { layoutDesignKey } from "../src/lib/campaign-layouts";
import { photoIdentity } from "../src/lib/curated-images";
import { getPostDimensions, getSavedPostFormat, POST_FORMATS } from "../src/lib/post-format";
import { renderPostToPngBuffer, resolveImageAsDataUrl } from "../src/lib/rendering/satori-renderer";
import type { CompanyProfile } from "../src/lib/types";

const output = path.resolve(process.argv[2] || "../socialpack-qa-etapa5");
function fixture(index: number, dark: boolean, logo = false): string {
  const base = dark ? "#222D39" : "#E7D6C1";
  const bright = dark ? "#6B7A8A" : "#FFFFFF";
  const svg = logo
    ? '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="24" fill="#15803D"/><circle cx="60" cy="60" r="28" fill="#FFFFFF"/></svg>'
    : `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="720"><rect width="1080" height="720" fill="${base}"/><path d="M0 720 L${250 + index * 75} 0 H1080 V720Z" fill="${bright}"/><circle cx="${350 + index * 50}" cy="330" r="155" fill="#8997A2"/></svg>`;
  return "data:image/png;base64," + Buffer.from(new Resvg(svg).render().asPng()).toString("base64");
}

const companies: CompanyProfile[] = [
  { id: "qa-pet", name: "Pet Jardim QA", categoryId: "varejo", nicheId: "pet-shop", city: "Cotia", state: "SP", instagram: "petjardimqa", toneId: "acolhedor", colors: { primary: "#F5D5C1", secondary: "#FDF5E9", accent: "#156C51" }, logoUrl: fixture(0, false, true) },
  { id: "qa-auto", name: "Oficina Horizonte QA", categoryId: "automotivo", nicheId: "oficina-mecanica", city: "Cotia", state: "SP", instagram: "oficinahorizonteqa", toneId: "profissional", colors: { primary: "#172435", secondary: "#213349", accent: "#FFB000" }, logoUrl: fixture(0, true, true) },
];

type Rgba = { w: number; h: number; px: Uint8Array };

function decode(png: Buffer): Rgba {
  let pos = 8;
  let w = 0;
  let h = 0;
  const idat: Buffer[] = [];
  while (pos < png.length) {
    const len = png.readUInt32BE(pos);
    const type = png.toString("ascii", pos + 4, pos + 8);
    const data = png.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const px = new Uint8Array(w * h * 4);
  const stride = w * 4;
  let i = 0;
  let prev = new Uint8Array(stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < h; y++) {
    const filter = raw[i++];
    const row = raw.subarray(i, i + stride);
    i += stride;
    const out = px.subarray(y * stride, y * stride + stride);
    for (let x = 0; x < stride; x++) out[x] = row[x];
    if (filter === 1) {
      for (let x = 0; x < stride; x++) out[x] = (out[x] + (x >= 4 ? out[x - 4] : 0)) & 255;
    } else if (filter === 2) {
      for (let x = 0; x < stride; x++) out[x] = (out[x] + prev[x]) & 255;
    } else if (filter === 3) {
      for (let x = 0; x < stride; x++) out[x] = (out[x] + (((x >= 4 ? out[x - 4] : 0) + prev[x]) >> 1)) & 255;
    } else if (filter === 4) {
      for (let x = 0; x < stride; x++) out[x] = (out[x] + paeth(x >= 4 ? out[x - 4] : 0, prev[x], x >= 4 ? prev[x - 4] : 0)) & 255;
    }
    prev = out;
  }
  return { w, h, px };
}

function assertOpaqueBottom(png: Buffer) {
  const { w, h, px } = decode(png);
  assert.equal(png[25], 6, "PNG deve usar RGBA");
  for (const y of [h - 1, h - 10, Math.floor(h * 0.9)]) {
    for (const x of [10, Math.floor(w / 2), w - 11]) {
      assert.equal(px[(y * w + x) * 4 + 3], 255, "Canvas não preenchido até o rodapé");
    }
  }
}

async function testRemoteFallback() {
  const original = globalThis.fetch;
  const remote = "https://example.invalid/expired.png";
  try {
    for (const response of [
      new Response("expired", { status: 403 }),
      new Response("<html>Login</html>", { headers: { "content-type": "text/html" } }),
      new Response("not-png", { headers: { "content-type": "image/png" } }),
    ]) {
      globalThis.fetch = async () => response.clone();
      assert.match(await resolveImageAsDataUrl(remote), /^data:image\/svg\+xml;base64,/);
    }
    const real = fixture(0, false);
    globalThis.fetch = async () => new Response(Buffer.from(real.split(",")[1], "base64"), { headers: { "content-type": "image/png" } });
    assert.equal(await resolveImageAsDataUrl(remote), real);
    globalThis.fetch = async () => new Response("expired", { status: 403 });
    const company = companies[0];
    const post = generateWeek(company, "2026-12-21", {}, { format: "story", seed: "qa-etapa5" }).posts[0];
    // Regression: existing story with legacy ID and an expired photo/logo must still render full height.
    const png = await renderPostToPngBuffer({ ...post, layout: 0, imageUrl: remote }, { ...company, logoUrl: remote });
    assert.equal(png.readUInt32BE(20), 1920);
    assertOpaqueBottom(png);
    console.log("Fallback 403, HTML, MIME incorreto, PNG válido e Story legado: OK");
  } finally {
    globalThis.fetch = original;
  }
}

async function main() {
  assert.deepEqual(textBlocks("Se você se identificou com pelo menos um, está na hora de conversar."), ["Se você se identificou com pelo menos um, está na hora de conversar."]);
  assert.deepEqual(textBlocks("Pneus, luzes e limpadores são itens que vale conferir antes de sair."), ["Pneus, luzes e limpadores são itens que vale conferir antes de sair."]);
  assert.deepEqual(textBlocks("Confira os pneus. Verifique as luzes. Consulte o manual."), ["Confira os pneus.", "Verifique as luzes.", "Consulte o manual."]);
  await testRemoteFallback();
  await mkdir(output, { recursive: true });
  const manifest = [];
  assert.equal(getSavedPostFormat({}), "square");
  for (const company of companies) {
    for (const format of POST_FORMATS) {
      const result = generateWeek(company, "2026-12-21", {}, { seed: "qa-etapa5", format });
      assert.equal(result.posts.length, 7);
      if (format !== "square") assert.ok(result.posts.every(p => p.layout >= 7));
      assert.equal(new Set(result.posts.map(p => layoutDesignKey(p.layout))).size, 7);
      assert.equal(new Set(result.posts.map(p => p.templateSlug)).size, 7);
      assert.equal(new Set(result.posts.map(p => photoIdentity(p.imageUrl || ""))).size, 7);
      for (const [index, post] of result.posts.entries()) {
        assert.equal(post.format, format);
        for (const text of [post.headline, post.subheadline, post.cta, post.caption]) {
          assert.ok(text?.trim(), "Texto vazio");
          assert.ok(!/\{\w+\}/.test(text), "Placeholder não resolvido");
        }
        // A fixture substitui apenas a foto remota: não depende de rede nem de cotas.
        const png = await renderPostToPngBuffer({ ...post, imageUrl: fixture(index, company.id === "qa-auto") }, company);
        const expected = getPostDimensions(format);
        assert.equal(png.toString("ascii", 1, 4), "PNG");
        assert.equal(png.readUInt32BE(16), expected.width);
        assert.equal(png.readUInt32BE(20), expected.height);
        assert.ok(png.length > 10000);
        assertOpaqueBottom(png);
        const file = `${company.id}-${format}-${index + 1}-L${post.layout}.png`;
        await writeFile(path.join(output, file), png);
        manifest.push({ file, niche: company.nicheId, format, layout: post.layout, theme: post.theme, headline: post.headline, subheadline: post.subheadline, cta: post.cta, photoUrl: post.imageUrl, width: expected.width, height: expected.height });
      }
      console.log(`${company.nicheId} / ${format}: 7 PNGs válidos`);
    }
  }
  assert.equal(manifest.length, 56);
  await writeFile(path.join(output, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log("QA: 56/56 PNGs, oito pacotes com sete layouts, templates e URLs distintos.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
