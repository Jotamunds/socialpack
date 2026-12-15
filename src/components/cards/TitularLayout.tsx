/* eslint-disable @next/next/no-img-element */
import { contrastRatio, mix, readableOn } from "@/lib/color";

const DISPLAY = "Bricolage Grotesque";
const SANS = "Plus Jakarta Sans";
const PAPER = "#F4F1EA";

type Props = {
  width: number;
  height: number;
  photo?: string;
  headline: string;
  subheadline: string;
  cta: string;
  handle: string;
  primary: string;
  secondary: string;
  logoUrl?: string;
  companyName: string;
};

function wrap(text: string, size: number, box: number, em: number) {
  const perLine = Math.max(4, Math.floor(box / (size * em)));
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (!current || next.length <= perLine) {
      current = next;
      continue;
    }
    lines.push(current);
    current = word;
  }
  if (current) lines.push(current);
  return lines;
}

function titleSize(text: string, max: number, min: number, room: number) {
  let size = max;
  while (size > min) {
    const lines = wrap(text, size, 952, 0.66).length;
    const block = lines * Math.round(size * 1.02);
    if (lines <= 3 && block <= room) return size;
    size -= 2;
  }
  return min;
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "SP";
}

function stageColor(primary: string, secondary: string) {
  if (contrastRatio(primary, secondary) < 1.8) return PAPER;
  return secondary;
}

/** Layout 34. A foto ocupa toda a largura abaixo do título editorial. */
export function TitularLayout({
  width,
  height,
  photo,
  headline,
  subheadline,
  cta,
  handle,
  primary,
  secondary,
  logoUrl,
  companyName,
}: Props) {
  const background = stageColor(primary, secondary);
  const ink = readableOn(background);
  const titleColor = contrastRatio(primary, background) >= 3 ? primary : ink;
  const photoTop = Math.max(455, Math.round(height * 0.36));
  const photoWidth = width - 128;
  const photoHeight = height - photoTop - 154;
  const titleText = headline.toLocaleUpperCase("pt-BR");
  const title = titleSize(titleText, 112, 46, photoTop - 285);
  const ctaTop = height - 114;
  const ctaWidth = Math.min(464, Math.max(168, Math.ceil(cta.length * 14 + 56)));
  const fallback = mix(background, primary, 0.85);

  return (
    <div lang="pt-BR" style={{ position: "relative", display: "flex", flexDirection: "column", width, height, overflow: "hidden", backgroundColor: background, fontFamily: SANS }}>
      <div style={{ position: "absolute", left: 64, top: 64, width: 120, height: 12, backgroundColor: primary }} />
      <div style={{ position: "absolute", left: 64, top: 104, width: 72, height: 72, borderRadius: 36, backgroundColor: logoUrl ? "#ffffff" : primary, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {logoUrl ? (
          <img src={logoUrl} alt="" width={72} height={72} crossOrigin="anonymous" style={{ width: 72, height: 72, objectFit: "contain" }} />
        ) : (
          <span style={{ color: readableOn(primary), fontFamily: DISPLAY, fontSize: 22, fontWeight: 700 }}>{initials(companyName)}</span>
        )}
      </div>
      <div style={{ position: "absolute", top: 104, right: 64, height: 72, display: "flex", alignItems: "center", color: ink, fontFamily: DISPLAY, fontSize: 22, fontWeight: 700 }}>{handle}</div>
      <div style={{ position: "absolute", display: "flex", flexDirection: "column", left: 64, top: 204, width: photoWidth }}>
        <div style={{ color: titleColor, fontFamily: DISPLAY, fontSize: title, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-2px", wordBreak: "break-word" }}>
          {titleText}
        </div>
        <div style={{ marginTop: 15, color: ink, fontSize: 26, fontWeight: 500, lineHeight: 1.3 }}>
          {subheadline}
        </div>
      </div>
      <div style={{ position: "absolute", left: 64, top: photoTop, width: photoWidth, height: photoHeight, borderRadius: 24, overflow: "hidden", backgroundColor: fallback, display: "flex" }}>
        {photo ? (
          <img src={photo} alt="" width={photoWidth} height={photoHeight} crossOrigin="anonymous" style={{ width: photoWidth, height: photoHeight, objectFit: "cover" }} />
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 64, top: ctaTop, width: ctaWidth, height: 60, borderRadius: 999, backgroundColor: primary, color: readableOn(primary), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 22, fontWeight: 700 }}>{cta}</div>
    </div>
  );
}
