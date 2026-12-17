/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { mix, readableOn } from "@/lib/color";
import { getCuratedPhoto } from "@/lib/curated-images";
import { getPostDimensions } from "@/lib/post-format";
import type { CompanyProfile, GeneratedPost } from "@/lib/types";

type Profile = Pick<CompanyProfile, "name" | "instagram" | "colors" | "logoUrl">
  & Partial<Pick<CompanyProfile, "categoryId" | "nicheId">>;

type Box = [left: number, top: number, width: number, height: number];
type Composition = {
  photo: Box;
  radius: number;
  title: Box;
  detail: Box;
  rule: Box;
  footer: Box;
  tone: "light" | "dark" | "brand";
  serif?: boolean;
};

const compositions: Record<number, Composition> = {
  // 4:5 — oferta com vitrine fotográfica e cabeçalho de campanha.
  43: { photo: [48, 310, 984, 558], radius: 40, title: [52, 116, 976, 184], detail: [56, 910, 968, 156], rule: [56, 880, 130, 10], footer: [40, 1105, 1000, 200], tone: "light" },
  // 4:5 — atendimento com fotografia panorâmica e painel editorial inferior.
  44: { photo: [0, 104, 1080, 616], radius: 0, title: [52, 748, 976, 195], detail: [52, 960, 976, 150], rule: [52, 724, 150, 10], footer: [0, 1160, 1080, 190], tone: "dark", serif: true },
  // 4:5 — oficina com painel lateral e enquadramento vertical.
  45: { photo: [542, 118, 538, 970], radius: 0, title: [48, 178, 447, 365], detail: [48, 593, 447, 259], rule: [48, 143, 145, 11], footer: [0, 1140, 1080, 210], tone: "dark" },
  // 4:5 — revisão com foto acima e chamada em uma faixa de serviço.
  46: { photo: [52, 110, 976, 564], radius: 20, title: [54, 706, 972, 190], detail: [54, 925, 972, 165], rule: [54, 691, 180, 9], footer: [0, 1140, 1080, 210], tone: "brand" },
  // 3:4 — banho com fotografia em arco e composição assimétrica.
  47: { photo: [390, 130, 640, 1000], radius: 320, title: [52, 188, 308, 325], detail: [54, 562, 308, 545], rule: [54, 528, 150, 9], footer: [40, 1210, 1000, 190], tone: "light", serif: true },
  // 3:4 — catálogo com vitrine central e enquadramento de produto alto.
  48: { photo: [80, 322, 920, 702], radius: 28, title: [52, 105, 976, 195], detail: [52, 1052, 976, 142], rule: [52, 1035, 976, 5], footer: [0, 1250, 1080, 190], tone: "brand" },
  // 3:4 — diagnóstico com imagem panorâmica e duas colunas de texto.
  49: { photo: [50, 107, 980, 655], radius: 22, title: [50, 805, 480, 335], detail: [585, 815, 445, 315], rule: [554, 804, 5, 330], footer: [0, 1210, 1080, 230], tone: "dark" },
  // 3:4 — agenda em capa editorial, com coluna de foto e texto.
  50: { photo: [0, 120, 426, 1020], radius: 0, title: [474, 210, 554, 435], detail: [474, 710, 554, 340], rule: [474, 667, 150, 9], footer: [0, 1215, 1080, 225], tone: "light" },
};

function place([left, top, width, height]: Box): CSSProperties {
  return { position: "absolute", display: "flex", left, top, width, height };
}

function fit(value: string, box: Box, largest: number, smallest: number) {
  for (let size = largest; size > smallest; size -= 2) {
    const capacity = Math.max(1, Math.floor(box[2] / (size * 0.62)));
    let lines = 1;
    let used = 0;
    for (const word of value.split(/\s+/)) {
      if (used && used + 1 + word.length > capacity) { lines++; used = 0; }
      used += (used ? 1 : 0) + word.length;
      if (used > capacity) {
        lines += Math.floor((used - 1) / capacity);
        used = ((used - 1) % capacity) + 1;
      }
    }
    if (lines * size * 1.21 <= box[3]) return size;
  }
  return smallest;
}

export function VerticalNicheCard({ layout, post, profile, index }: {
  layout: number; post: GeneratedPost; profile: Profile; index: number;
}) {
  const spec = compositions[layout];
  const { width, height } = getPostDimensions(post.format);
  const { primary, secondary, accent } = profile.colors;
  const paper = spec.tone === "light" ? mix(primary, "#ffffff", 0.94)
    : spec.tone === "dark" ? mix(primary, "#10151c", 0.86) : primary;
  const ink = readableOn(paper);
  const headline = post.customHeadline || post.headline;
  const detail = post.customSubheadline || post.subheadline;
  const cta = post.customCta || post.cta;
  const handle = post.customHandle || (profile.instagram ? "@" + profile.instagram.replace(/^@+/, "") : profile.name);
  const photo = post.imageUrl || getCuratedPhoto(profile.nicheId, profile.categoryId, index);
  const footerInk = readableOn(accent);

  return (
    <div lang="pt-BR" style={{ display: "flex", position: "relative", width, height,
      backgroundColor: paper, color: ink, overflow: "hidden", fontFamily: "Plus Jakarta Sans" }}>
      <div style={{ ...place([50, 25, 980, 64]), alignItems: "center", fontSize: profile.name.length > 42 ? 24 : 30, fontWeight: 700 }}>
        {profile.logoUrl && <img src={profile.logoUrl} alt="" width={48} height={48} style={{ objectFit: "contain", marginRight: 16 }} />}
        <span>{profile.name}</span>
      </div>
      <img src={photo} alt="" style={{ ...place(spec.photo), borderRadius: spec.radius, objectFit: "cover" }} />
      <div style={{ ...place(spec.rule), backgroundColor: mix(secondary, ink, 0.45) }} />
      <div style={{ ...place(spec.title), fontFamily: spec.serif ? "Playfair Display" : "Bricolage Grotesque",
        fontSize: fit(headline, spec.title, 92, 32), fontWeight: 700, lineHeight: 1.05,
        letterSpacing: -1.8, overflow: "hidden" }}>{headline}</div>
      <div style={{ ...place(spec.detail), fontSize: fit(detail, spec.detail, 43, 24),
        lineHeight: 1.23, overflow: "hidden" }}>{detail}</div>
      <div style={{ ...place(spec.footer), backgroundColor: accent, color: footerInk, borderRadius: spec.footer[0] ? 24 : 0,
        flexDirection: "column", justifyContent: "center", paddingLeft: 46, paddingRight: 46 }}>
        <div style={{ display: "flex", fontSize: fit(cta, [0, 0, spec.footer[2] - 92, 78], 51, 32), fontWeight: 700 }}>{cta}</div>
        <div style={{ display: "flex", marginTop: 12, fontSize: 27 }}>{handle}</div>
      </div>
    </div>
  );
}
