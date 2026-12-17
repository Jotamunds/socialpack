import assert from "node:assert/strict";
import { layoutDesignKey, MAX_LAYOUT_ID } from "../src/lib/campaign-layouts";
import { generateWeek } from "../src/lib/generator";
import type { CompanyProfile } from "../src/lib/types";

const company: CompanyProfile = {
  id: "campaign-test",
  name: "Empresa de Teste",
  categoryId: "alimentacao",
  nicheId: "cafeteria",
  city: "Curitiba",
  state: "PR",
  instagram: "empresateste",
  toneId: "profissional",
  colors: { primary: "#523A28", secondary: "#B96B37", accent: "#F3C774" },
};

const options = { seed: "socialpack-layout-regression", format: "portrait" as const };
const first = generateWeek(company, "2026-11-09", {}, options);
const second = generateWeek(company, "2026-11-09", {}, options);

assert.deepEqual(first.posts.map((post) => post.layout), second.posts.map((post) => post.layout), "A mesma seed deve reproduzir os layouts.");
assert.deepEqual(first.posts.map((post) => post.templateSlug), second.posts.map((post) => post.templateSlug), "A mesma seed deve reproduzir os templates.");
assert.equal(new Set(first.posts.map((post) => post.layout)).size, 7, "Um pacote não pode repetir composição.");
assert.equal(new Set(first.posts.map((post) => layoutDesignKey(post.layout))).size, 7, "Um pacote usa 7 desenhos diferentes.");
assert.ok(first.posts.every((post) => post.layout >= 0 && post.layout <= MAX_LAYOUT_ID), "Posts novos usam um id até o maior do catálogo.");
assert.ok(first.posts.every((post) => post.format === "portrait" && post.generationSeed === options.seed), "Formato e seed devem persistir no plano.");

const previousIds = first.posts.map((post) => post.layout);
const withHistory = generateWeek(company, "2026-11-16", { recentLayoutIds: previousIds, previousLayouts: previousIds }, { format: "story" });
assert.ok(withHistory.posts.every((post) => post.format === "story"), "Stories devem chegar ao plano de renderização.");
assert.equal(new Set(withHistory.posts.map((post) => layoutDesignKey(post.layout))).size, 7);
withHistory.posts.forEach((post, index) => {
  assert.notEqual(
    layoutDesignKey(post.layout),
    layoutDesignKey(previousIds[index]),
    `Dia ${index + 1} repetiu o desenho do pacote anterior`
  );
});

assert.deepEqual(
  [0, 1, 2, 3, 4, 5, 6].map(layoutDesignKey),
  ["legacy:0", "legacy:1", "legacy:2", "legacy:3", "legacy:4", "legacy:5", "legacy:6"]
);
assert.equal(layoutDesignKey(7), layoutDesignKey(12));
assert.equal(layoutDesignKey(7), layoutDesignKey(27));
assert.notEqual(layoutDesignKey(7), layoutDesignKey(8));
assert.notEqual(layoutDesignKey(0), layoutDesignKey(7));
assert.equal(layoutDesignKey(31), "layout:31");
assert.equal(layoutDesignKey(32), "layout:32");
assert.equal(layoutDesignKey(33), "layout:33");
assert.equal(layoutDesignKey(34), "layout:34");
assert.equal(layoutDesignKey(35), "layout:35");
assert.notEqual(layoutDesignKey(31), layoutDesignKey(32));
assert.notEqual(layoutDesignKey(33), layoutDesignKey(31));
assert.notEqual(layoutDesignKey(33), layoutDesignKey(32));
assert.notEqual(layoutDesignKey(34), layoutDesignKey(31));
assert.notEqual(layoutDesignKey(34), layoutDesignKey(32));
assert.notEqual(layoutDesignKey(34), layoutDesignKey(33));
assert.notEqual(layoutDesignKey(35), layoutDesignKey(31));
assert.notEqual(layoutDesignKey(35), layoutDesignKey(32));
assert.notEqual(layoutDesignKey(35), layoutDesignKey(33));
assert.notEqual(layoutDesignKey(35), layoutDesignKey(34));
for (let id = 0; id <= 30; id++) {
  assert.notEqual(layoutDesignKey(31), layoutDesignKey(id));
  assert.notEqual(layoutDesignKey(32), layoutDesignKey(id));
  assert.notEqual(layoutDesignKey(33), layoutDesignKey(id));
  assert.notEqual(layoutDesignKey(34), layoutDesignKey(id));
  assert.notEqual(layoutDesignKey(35), layoutDesignKey(id));
}

const pizzaria: CompanyProfile = {
  ...company,
  name: "Pizzaria Napoli",
  nicheId: "pizzaria",
  instagram: "pizzarianapoli",
};
let sawLegacy = false;
let sawCampaign = false;
for (let n = 0; n < 12; n++) {
  const week = generateWeek(pizzaria, "2026-11-09", {}, { seed: `napoli-${n}` });
  const designs = week.posts.map((post) => layoutDesignKey(post.layout));
  assert.equal(new Set(designs).size, 7, `pizzaria napoli-${n} repetiu desenho`);
  sawLegacy = sawLegacy || week.posts.some((post) => post.layout <= 6);
  sawCampaign = sawCampaign || week.posts.some((post) => post.layout >= 7 && post.layout <= 30);
}
assert.ok(sawLegacy, "Pacotes novos devem voltar a usar os layouts L0–L6.");
assert.ok(sawCampaign, "Pacotes novos devem continuar usando os desenhos de campanha.");

console.log("Campaign layout selection: OK");

for (const [categoryId, nicheId, targetIds] of [
  ["varejo", "pet-shop", [36, 37, 38]],
  ["automotivo", "oficina-mecanica", [39, 40, 41, 42]],
] as const) {
  const seen = new Set<number>();
  const profile = { ...company, categoryId, nicheId };
  for (let i = 0; i < 16; i++) {
    const seed = "niche-square-" + i;
    const pack = generateWeek(profile, "2026-12-14", {}, { seed, format: "square" });
    assert.equal(new Set(pack.posts.map(post => layoutDesignKey(post.layout))).size, 7);
    for (const post of pack.posts.filter(post => post.layout >= 36)) {
      assert.ok(targetIds.some(id => id === post.layout));
      seen.add(post.layout);
    }
  }
  assert.deepEqual([...seen].sort(), [...targetIds]);
  for (const format of ["portrait", "portrait-3-4", "story"] as const) {
    const pack = generateWeek(profile, "2026-12-14", {}, { format, seed: "format-isolation" });
    assert.ok(pack.posts.every(post => post.layout < 36 || post.layout >= 43));
  }
}

for (const [categoryId, nicheId, format, targetIds] of [
  ["varejo", "pet-shop", "portrait", [43, 44]],
  ["automotivo", "oficina-mecanica", "portrait", [45, 46]],
  ["varejo", "pet-shop", "portrait-3-4", [47, 48]],
  ["automotivo", "oficina-mecanica", "portrait-3-4", [49, 50]],
] as const) {
  const seen = new Set<number>();
  const profile = { ...company, categoryId, nicheId };
  for (let i = 0; i < 16; i++) {
    const pack = generateWeek(profile, "2026-12-14", {}, { seed: "niche-vertical-" + i, format });
    assert.equal(new Set(pack.posts.map(post => layoutDesignKey(post.layout))).size, 7);
    assert.ok(pack.posts.every(post => post.format === format));
    assert.ok(pack.posts.every(post => post.layout >= 7 && (post.layout < 36 || targetIds.some(id => id === post.layout))));
    for (const post of pack.posts.filter(post => post.layout >= 43)) seen.add(post.layout);
  }
  assert.deepEqual([...seen].sort(), [...targetIds]);
}

const story = generateWeek({ ...company, categoryId: "varejo", nicheId: "pet-shop" }, "2026-12-14", {}, { format: "story" });
assert.ok(story.posts.every(post => post.layout < 36));

/** Etapa 4: modos e filtros independentes, incluindo os registros legados. */
import {
  GENERATION_MODE_FORMATS, getGenerationFormat, getPostDimensions,
  getSavedPostFormat, normalizeGenerationMode, POST_FORMATS,
} from "../src/lib/post-format";
import { applyPostFormatFilter, applyHistoryPostFilters, parseHistoryFilters, serializeHistoryFilters } from "../src/lib/history-filters";
import { historyZipHref } from "../src/lib/history-zip";

assert.equal(normalizeGenerationMode(undefined), "square");
assert.equal(normalizeGenerationMode("invalid"), "square");
assert.equal(normalizeGenerationMode("vertical"), "vertical");
assert.deepEqual(GENERATION_MODE_FORMATS.square, ["square"]);
assert.deepEqual(GENERATION_MODE_FORMATS.vertical, ["portrait-3-4", "portrait"]);
assert.deepEqual(GENERATION_MODE_FORMATS.story, ["story"]);
assert.equal(getGenerationFormat("vertical"), "portrait-3-4");
assert.equal(getGenerationFormat("vertical", "portrait"), "portrait");
assert.equal(getGenerationFormat("vertical", "square"), "portrait-3-4");
assert.equal(getGenerationFormat("square", "portrait"), "square");
assert.equal(getGenerationFormat("story", "portrait-3-4"), "story");
assert.deepEqual(POST_FORMATS.map(f => getPostDimensions(f).height), [1080, 1350, 1440, 1920]);
assert.equal(getSavedPostFormat(null), "square");
assert.equal(getSavedPostFormat({ hashtags: [] }), "square");
assert.equal(getSavedPostFormat({ format: "invalid" }), "square");
assert.equal(getSavedPostFormat({ format: "portrait-3-4" }), "portrait-3-4");
for (const formato of POST_FORMATS) {
  const parsed = parseHistoryFilters(new URLSearchParams({ formato, periodo: "7d" }));
  assert.equal(parsed.formato, formato);
  assert.deepEqual(parseHistoryFilters(serializeHistoryFilters(parsed)), parsed);
  assert.ok(historyZipHref(parsed).includes("formato=" + formato));
}
assert.deepEqual(parseHistoryFilters({ formato: "square,invalid", periodo: "7d" }), { periodo: "7d" });
const calls: string[][] = [];
const query = {
  eq(column: string, value: string) { calls.push(["eq", column, value]); return this; },
  or(filter: string) { calls.push(["or", filter]); return this; },
  gte(column: string, value: string) { calls.push(["gte", column, value]); return this; },
};
assert.equal(applyPostFormatFilter(query, "square"), query);
assert.deepEqual(calls.pop(), ["or", "generation_config->>format.eq.square,generation_config->>format.is.null"]);
applyHistoryPostFilters(query, { formato: "portrait-3-4", busca: "ração" });
assert.deepEqual(calls[0], ["eq", "generation_config->>format", "portrait-3-4"]);
assert.equal(calls[1]?.[0], "or");
console.log("Etapa 4 — separação de formatos e filtros de histórico/ZIP: OK");
