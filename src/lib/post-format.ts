/** Formatos nativos aceitos pelo motor de composição e pelo exportador PNG. */
export const POST_FORMATS = ["square", "portrait", "portrait-3-4", "story"] as const;

export type PostFormat = (typeof POST_FORMATS)[number];

export type PostDimensions = {
  width: number;
  height: number;
  label: string;
};

export const POST_FORMAT_DIMENSIONS: Record<PostFormat, PostDimensions> = {
  square: { width: 1080, height: 1080, label: "Quadrado · 1080 × 1080" },
  portrait: { width: 1080, height: 1350, label: "Feed vertical 4:5 · 1080 × 1350" },
  "portrait-3-4": { width: 1080, height: 1440, label: "Feed vertical 3:4 · 1080 × 1440" },
  story: { width: 1080, height: 1920, label: "Stories · 1080 × 1920" },
};

/** Superfícies independentes de geração; o formato quadrado é o padrão legado. */
export const GENERATION_MODES = ["square", "vertical", "story"] as const;
export type GenerationMode = (typeof GENERATION_MODES)[number];

export const GENERATION_MODE_FORMATS: Record<GenerationMode, readonly PostFormat[]> = {
  square: ["square"],
  vertical: ["portrait-3-4", "portrait"],
  story: ["story"],
};

export function normalizeGenerationMode(value: unknown): GenerationMode {
  return value === "vertical" || value === "story" ? value : "square";
}

export function getGenerationFormat(mode: GenerationMode, value?: unknown): PostFormat {
  return isPostFormat(value) && GENERATION_MODE_FORMATS[mode].includes(value)
    ? value
    : GENERATION_MODE_FORMATS[mode][0];
}

/** Metadados antigos não incluíam formato; mantém o padrão 1:1. */
export function getSavedPostFormat(config: unknown): PostFormat {
  const record = config && typeof config === "object" ? config as Record<string, unknown> : {};
  return normalizePostFormat(record.format);
}

export function isPostFormat(value: unknown): value is PostFormat {
  return typeof value === "string" && POST_FORMATS.includes(value as PostFormat);
}

/** Mantém registros antigos (que não tinham formato) visualmente idênticos. */
export function normalizePostFormat(value: unknown): PostFormat {
  return isPostFormat(value) ? value : "square";
}

export function getPostDimensions(format?: PostFormat): PostDimensions {
  return POST_FORMAT_DIMENSIONS[normalizePostFormat(format)];
}
