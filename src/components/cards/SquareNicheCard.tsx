/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { mix, readableOn } from "@/lib/color";
import { getCuratedPhoto } from "@/lib/curated-images";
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
  paper: "light" | "primary" | "dark";
  serif?: boolean;
};

const compositions: Record<number, Composition> = {
  // Banho: retrato em arco e manchete à esquerda.
  36: { photo: [545, 92, 480, 712], radius: 240, title: [58, 205, 455, 322], detail: [60, 557, 447, 224], rule: [60, 162, 140, 12], paper: "light", serif: true },
  // Ração: fotografia panorâmica no centro de uma ficha de produto.
  37: { photo: [52, 305, 976, 390], radius: 16, title: [52, 100, 975, 193], detail: [52, 728, 974, 105], rule: [52, 704, 976, 4], paper: "primary" },
  // Pacote: retrato redondo sobre o topo de um cartão de serviço.
  38: { photo: [618, 108, 365, 365], radius: 183, title: [56, 160, 545, 345], detail: [64, 595, 946, 220], rule: [64, 544, 945, 8], paper: "light", serif: true },
  // Diagnóstico: faixa de oficina à esquerda e pergunta em coluna.
  39: { photo: [0, 100, 370, 740], radius: 0, title: [425, 142, 600, 300], detail: [427, 503, 595, 267], rule: [425, 465, 100, 12], paper: "dark" },
  // Óleo: cabeçalho tipográfico e foto larga com régua lateral.
  40: { photo: [0, 345, 1080, 342], radius: 0, title: [54, 115, 972, 213], detail: [86, 717, 925, 115], rule: [52, 719, 9, 106], paper: "primary" },
  // Bateria: janela de inspeção horizontal e texto em duas colunas.
  41: { photo: [50, 114, 980, 390], radius: 30, title: [52, 547, 507, 264], detail: [610, 551, 420, 252], rule: [575, 550, 5, 246], paper: "dark" },
  // Revisão: capa de agenda com lombada colorida e foto vertical.
  42: { photo: [689, 96, 391, 741], radius: 0, title: [84, 159, 565, 319], detail: [86, 505, 540, 257], rule: [40, 133, 8, 654], paper: "light" },
};

function place([left, top, width, height]: Box): CSSProperties {
  return { position: "absolute", display: "flex", left, top, width, height };
}

// Estima as quebras por palavra para acomodar títulos e textos personalizados.
function fontSize(value: string, box: Box, maximum: number, minimum: number) {
  for (let size = maximum; size > minimum; size -= 2) {
    const capacity = Math.max(1, Math.floor(box[2] / (size * 0.58)));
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
    if (lines * size * 1.18 <= box[3]) return size;
  }
  return minimum;
}

export function SquareNicheCard({ layout, post, profile, index }: {
  layout: number; post: GeneratedPost; profile: Profile; index: number;
}) {
  const spec = compositions[layout];
  const { primary, accent } = profile.colors;
  const background = spec.paper === "dark" ? mix(primary, "#10151c", 0.85)
    : spec.paper === "light" ? mix(primary, "#ffffff", 0.94) : primary;
  const ink = readableOn(background);
  const headline = post.customHeadline || post.headline;
  const detail = post.customSubheadline || post.subheadline;
  const handle = post.customHandle || (profile.instagram ? "@" + profile.instagram.replace(/^@+/, "") : profile.name);
  const cta = post.customCta || post.cta;
  const photo = post.imageUrl || getCuratedPhoto(profile.nicheId, profile.categoryId, index);
  const titleStyle: CSSProperties = {
    ...place(spec.title), fontFamily: spec.serif ? "Playfair Display" : "Bricolage Grotesque",
    fontSize: fontSize(headline, spec.title, 90, 38), fontWeight: 700,
    lineHeight: 1.04, letterSpacing: -2, overflow: "hidden",
  };

  return (
    <div lang="pt-BR" style={{ display: "flex", position: "relative", width: 1080, height: 1080,
      overflow: "hidden", backgroundColor: background, color: ink, fontFamily: "Plus Jakarta Sans" }}>
      <div style={{ ...place([52, 30, 976, 56]), alignItems: "center", fontSize: 27, fontWeight: 700 }}>
        {profile.logoUrl && <img src={profile.logoUrl} alt="" width={48} height={48} style={{ objectFit: "contain", marginRight: 16 }} />}
        <span style={{ fontSize: profile.name.length > 42 ? 21 : 27 }}>{profile.name}</span>
      </div>
      <img src={photo} alt="" style={{ ...place(spec.photo), borderRadius: spec.radius, objectFit: "cover" }} />
      <div style={{ ...place(spec.rule), backgroundColor: mix(ink, background, 0.22) }} />
      <div style={titleStyle}>{headline}</div>
      <div style={{ ...place(spec.detail), fontSize: fontSize(detail, spec.detail, 41, 24),
        lineHeight: 1.18, overflow: "hidden" }}>{detail}</div>
      <div style={{ ...place([0, 867, 1080, 213]), backgroundColor: accent, color: readableOn(accent),
        flexDirection: "column", justifyContent: "center", paddingLeft: 54, paddingRight: 54 }}>
        <div style={{ display: "flex", fontSize: 47, fontWeight: 700 }}>{cta}</div>
        <div style={{ display: "flex", marginTop: 12, fontSize: 26 }}>{handle}</div>
      </div>
    </div>
  );
}
