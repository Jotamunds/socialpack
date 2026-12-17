"use client";

import { useState } from "react";
import Link from "next/link";
import JSZip from "jszip";
import { getMondayOfWeek } from "@/lib/date-utils";
import { DownloadIcon, SparklesIcon, SpinnerIcon } from "@/components/icons";
import { PostsViewToggle, usePostsViewMode } from "@/components/posts";
import { CompanySelector, type CompanyItem } from "./CompanySelector";
import { WeeklyGrid } from "./WeeklyGrid";
import { PostPreviewModal, type PreviewPostItem } from "./PostPreviewModal";
import { getSignedPostDownloadUrlAction } from "@/app/actions/posts";
import {
  GENERATION_MODES, GENERATION_MODE_FORMATS, getGenerationFormat, getPostDimensions,
  POST_FORMAT_DIMENSIONS, type GenerationMode, type PostFormat,
} from "@/lib/post-format";

const MODE_COPY: Record<GenerationMode, { label: string; title: string; description: string; shape: string }> = {
  square: { label: "Feed quadrado", title: "Geração semanal — Feed quadrado", description: "7 artes quadradas 1080 × 1080 com legendas prontas.", shape: "1:1" },
  vertical: { label: "Feed vertical", title: "Geração semanal — Feed vertical", description: "7 artes verticais com modelos para esse formato, incluindo os novos layouts de pet shop e oficina.", shape: "3:4 / 4:5" },
  story: { label: "Stories", title: "Geração semanal — Stories", description: "7 artes em 1080 × 1920 para publicar nos Stories.", shape: "9:16" },
};

interface GeracaoClientProps {
  companies: CompanyItem[];
  mode?: GenerationMode;
}

export function GeracaoClient({ companies, mode = "square" }: GeracaoClientProps) {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(
    companies[0]?.id || ""
  );
  const [startDate, setStartDate] = useState<string>(getMondayOfWeek());
  const [format, setFormat] = useState<PostFormat>(getGenerationFormat(mode));
  const [seed, setSeed] = useState("");
  const [posts, setPosts] = useState<PreviewPostItem[]>([]);
  const [generatedPack, setGeneratedPack] = useState<{ company: string; companyId: string; startDate: string; format: PostFormat } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [previewPost, setPreviewPost] = useState<PreviewPostItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { viewMode, setViewMode } = usePostsViewMode();

  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);
  const canGenerate = Boolean(selectedCompanyId && companies.length > 0 && !isGenerating && !isZipping);
  const canDownloadAll = posts.some((post) => post.status !== "failed") && !isGenerating && !isZipping;
  const allowedFormats = GENERATION_MODE_FORMATS[mode];
  const busy = isGenerating || isZipping;

  async function handleGenerateWeek() {
    if (!selectedCompanyId) {
      setErrorMessage("Por favor, selecione uma empresa para gerar o pacote.");
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const response = await fetch("/api/generate/weekly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: selectedCompanyId,
          startDate,
          format: getGenerationFormat(mode, format),
          ...(seed.trim() ? { seed: seed.trim() } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        setErrorMessage(data.error || "Falha ao gerar pacote semanal.");
        return;
      }

      const resultPosts: PreviewPostItem[] = data.posts || [];
      setPosts(resultPosts);
      setGeneratedPack({ company: selectedCompany?.name || "Empresa", companyId: selectedCompanyId, startDate: data.startDate || startDate, format });
      const failed = resultPosts.filter((post) => post.status === "failed").length;
      if (failed) setErrorMessage(`${failed} de ${resultPosts.length} artes não puderam ser renderizadas. As demais estão disponíveis para download.`);
      if (data.seed) setSeed(data.seed);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao se comunicar com o servidor.";
      setErrorMessage(msg);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleDownloadSingle(post: PreviewPostItem) {
    if (post.status === "failed") return;
    try {
      let downloadUrl = post.signedUrl;

      // Se não tiver signedUrl atualizada, solicita via Server Action
      if (!downloadUrl) {
        const res = await getSignedPostDownloadUrlAction(post.id);
        if (res.ok && res.signedUrl) {
          downloadUrl = res.signedUrl;
        }
      }

      if (!downloadUrl) {
        alert("Não foi possível obter o link de download desta arte.");
        return;
      }

      let res = await fetch(downloadUrl);
      if (!res.ok) {
        const refreshed = await getSignedPostDownloadUrlAction(post.id);
        if (refreshed.ok && refreshed.signedUrl) res = await fetch(refreshed.signedUrl);
      }
      if (!res.ok) throw new Error("Download indisponível.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `socialpack-${post.format || "square"}-${post.day.replace(/[^a-zA-Z0-9]/g, "_")}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert("Erro ao realizar o download da imagem.");
    }
  }

  async function handleDownloadAllZip() {
    if (!generatedPack || !canDownloadAll) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      const packDimensions = getPostDimensions(generatedPack.format);
      let captionsDocument = `SOCIALPACK - LEGENDA DOS POSTS DA SEMANA (${generatedPack.startDate})\nFormato: ${packDimensions.label}\n`;
      captionsDocument += `Empresa: ${generatedPack.company}\n`;
      captionsDocument += `Gerado automaticamente via SocialPack\n`;
      captionsDocument += `${"=".repeat(60)}\n\n`;

      // 1. Processar cada imagem e adicionar ao ZIP
      for (let i = 0; i < posts.length; i++) {
        const post = posts[i];
        if (post.status === "failed") continue;
        let imgUrl = post.signedUrl;

        if (!imgUrl) {
          const res = await getSignedPostDownloadUrlAction(post.id);
          if (res.ok && res.signedUrl) {
            imgUrl = res.signedUrl;
          }
        }

        if (!imgUrl) throw new Error("Imagem indisponível.");
        let imgRes = await fetch(imgUrl);
        if (!imgRes.ok) {
          const refreshed = await getSignedPostDownloadUrlAction(post.id);
          if (!refreshed.ok || !refreshed.signedUrl) throw new Error("Imagem indisponível.");
          imgRes = await fetch(refreshed.signedUrl);
        }
        if (!imgRes.ok) throw new Error("Imagem indisponível.");
        const arrayBuffer = await imgRes.arrayBuffer();
        const fileName = `${i + 1}-${generatedPack.format}-${post.day.replace(/[^a-zA-Z0-9]/g, "_")}-${post.theme.replace(/[^a-zA-Z0-9]/g, "_")}.png`;
        zip.file(fileName, arrayBuffer);

        // Acumular textos no arquivo de legendas
        captionsDocument += `DIA ${i + 1}: ${post.day.toUpperCase()} — ${post.theme}\n`;
        captionsDocument += `HEADLINE: ${post.headline}\n`;
        captionsDocument += `LEGENDA:\n${post.caption}\n\n`;
        if (post.hashtags && post.hashtags.length > 0) {
          captionsDocument += `HASHTAGS:\n${post.hashtags.join(" ")}\n\n`;
        }
        captionsDocument += `${"-".repeat(60)}\n\n`;
      }

      // 2. Incluir arquivo com as 7 legendas
      zip.file("legendas-da-semana.txt", captionsDocument);

      // 3. Gerar arquivo ZIP e disparar download
      const content = await zip.generateAsync({ type: "blob" });
      const url = window.URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `socialpack-semana-${generatedPack.startDate}-${generatedPack.format}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert("Falha ao compactar o pacote em ZIP.");
    } finally {
      setIsZipping(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Topo da Página */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[rgba(255,255,255,0.06)]">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f7f8f8]">
            {MODE_COPY[mode].title}
          </h1>
          <p className="text-xs sm:text-sm text-[#8a8f98]">
            {MODE_COPY[mode].description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {(posts.length > 0 || isGenerating) && (
            <PostsViewToggle value={viewMode} onChange={setViewMode} />
          )}
          {canDownloadAll && (
            <button
              type="button"
              onClick={handleDownloadAllZip}
              disabled={isZipping}
              className="min-h-11 sm:h-9 px-4 rounded-md bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.07)] border border-[rgba(255,255,255,0.1)] text-[#f7f8f8] text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isZipping ? (
                <SpinnerIcon className="size-3.5 animate-spin text-[#5e6ad2]" />
              ) : (
                <DownloadIcon className="size-3.5" />
              )}
              <span>{isZipping ? "Compactando ZIP..." : "Baixar Todas (ZIP)"}</span>
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Tipo de geração" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {GENERATION_MODES.map((item) => {
          const active = item === mode;
          const className = `min-h-14 rounded-lg border px-4 py-3 text-sm flex items-center justify-between gap-3 transition-colors ${active ? "border-[#7170ff] bg-[#5e6ad2]/15 text-white" : "border-white/10 bg-white/[0.02] text-[#d0d6e0] hover:bg-white/5"}`;
          const body = <><span className="font-medium">{MODE_COPY[item].label}</span><span className="text-xs text-[#8a8f98]">{MODE_COPY[item].shape}</span></>;
          if (busy || active) return <span key={item} aria-current={active ? "page" : undefined} aria-disabled={busy && !active ? true : undefined} className={className}>{body}</span>;
          return <Link key={item} href={{ pathname: "/geracao/instagram/posts", query: { ...(selectedCompanyId ? { empresa: selectedCompanyId } : {}), ...(item !== "square" ? { modo: item } : {}) } }} className={className}>{body}</Link>;
        })}
      </nav>

      {/* Barra de Controles e Configuração de Geração */}
      <div className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
          {/* Seletor de Empresa */}
          <div className="md:col-span-4">
            <CompanySelector
              companies={companies}
              selectedId={selectedCompanyId}
              onSelect={setSelectedCompanyId}
              disabled={busy}
            />
          </div>

          {/* Seletor de Segunda-Feira */}
          <div className="md:col-span-2 space-y-1.5">
            <label htmlFor="start-date" className="text-[11px] font-medium text-[#8a8f98] block">
              Início da Semana (Segunda-feira)
            </label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={busy}
              className="w-full min-w-0 min-h-11 sm:h-10 rounded-md bg-[#0f1011] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.18)] focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] text-[#f7f8f8] text-xs px-3 transition-colors disabled:opacity-50"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label htmlFor="post-format" className="text-[11px] font-medium text-[#8a8f98] block">Formato</label>
            {allowedFormats.length === 1 ? (
              <div id="post-format" className="min-h-11 sm:h-10 rounded-md bg-[#0f1011] border border-white/10 text-[#d0d6e0] text-xs px-3 flex items-center">{POST_FORMAT_DIMENSIONS[format].label}</div>
            ) : <select
              id="post-format"
              value={format}
              onChange={(event) => setFormat(getGenerationFormat(mode, event.target.value))}
              disabled={busy}
              className="w-full h-10 rounded-md bg-[#0f1011] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.18)] focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] text-[#f7f8f8] text-xs px-3 transition-colors disabled:opacity-50"
            >
              {allowedFormats.map((value) => <option key={value} value={value}>{POST_FORMAT_DIMENSIONS[value].label}</option>)}
            </select>}
          </div>

          {/* Botão Primário: Gerar Semana */}
          <div className="md:col-span-3">
            <button
              type="button"
              onClick={handleGenerateWeek}
              disabled={!canGenerate}
              className="w-full min-h-11 sm:h-10 rounded-md bg-[#5e6ad2] hover:bg-[#7170ff] text-white text-xs font-semibold transition-all shadow-[0_1px_3px_rgba(0,0,0,0.4)] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <SpinnerIcon className="size-4 animate-spin" />
                  <span>Gerando 7 Artes...</span>
                </>
              ) : (
                <>
                  <SparklesIcon className="size-4" />
                  <span>Gerar Semana (7 Posts)</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="generation-seed" className="text-[11px] font-medium text-[#8a8f98] block">Seed de reprodução <span className="text-[#62666d]">(opcional)</span></label>
          <input
            id="generation-seed"
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
            disabled={busy}
            maxLength={160}
            placeholder="Ex.: campanha-inverno-2026"
            className="w-full h-9 rounded-md bg-[#0f1011] border border-[rgba(255,255,255,0.1)] focus:border-[#5e6ad2] text-[#f7f8f8] text-xs px-3 font-mono placeholder:font-sans placeholder:text-[#62666d]"
          />
          <p className="text-[10px] text-[#62666d]">A seed usada fica salva com a composição no histórico de geração.</p>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {errorMessage}
          </div>
        )}
      </div>

      {generatedPack && !isGenerating && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8a8f98]">
          <strong className="text-[#d0d6e0]">Último pacote: {generatedPack.company}</strong>
          <span>· {generatedPack.startDate} · {getPostDimensions(generatedPack.format).label}</span>
          <Link href={{ pathname: "/geracao/historico/instagram", query: { formato: generatedPack.format, empresa: generatedPack.companyId } }} className="text-[#989bff] hover:underline">Ver histórico deste formato</Link>
        </div>
      )}

      {/* Grid com os 7 Posts Semanais */}
      <WeeklyGrid
        posts={posts}
        format={format}
        isGenerating={isGenerating}
        viewMode={viewMode}
        onSelectPost={(post) => setPreviewPost(post)}
        onDownloadPost={handleDownloadSingle}
      />

      {/* Modal de Prévia Ampliada */}
      <PostPreviewModal
        post={previewPost}
        onClose={() => setPreviewPost(null)}
        onDownload={handleDownloadSingle}
      />
    </div>
  );
}
