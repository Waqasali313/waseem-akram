"use client";

import React, { useEffect, useState } from "react";
import { AttachedMaterial } from "@/lib/types";
import { formatBytes, getFileBlobFromIndexedDB, getSafeEmbedUrl } from "@/lib/storage";
import { withBasePath } from "@/lib/paths";
import { getMaterialCategoryIcon } from "./Providers";

export function useResolvedFileUrl(ref?: string | null) {
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!ref) {
      setUrl("");
      return;
    }

    if (!ref.startsWith("idb:")) {
      setUrl(withBasePath(ref));
      return;
    }

    getFileBlobFromIndexedDB(ref)
      .then((rec) => {
        if (!active || !rec) return;
        objectUrl = URL.createObjectURL(rec.blob);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (active) setUrl("");
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [ref]);

  return url;
}

export function MaterialPreviewModal({
  material,
  onClose,
}: {
  material: AttachedMaterial | null;
  onClose: () => void;
}) {
  const resolvedUrl = useResolvedFileUrl(
    material && !material.externalUrl ? material.url : undefined
  );

  if (!material) return null;

  const targetUrl = material.externalUrl || resolvedUrl;
  const embedUrl = material.externalUrl ? getSafeEmbedUrl(material.externalUrl) : null;
  const isPdf =
    material.mimeType === "application/pdf" ||
    material.fileName?.toLowerCase().endsWith(".pdf");
  const isImage = material.mimeType.startsWith("image/");
  const isVideoFile = material.mimeType.startsWith("video/");

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-surface-container border border-outline-variant/40 rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-outline-variant/30">
          <div className="flex items-center gap-3 min-w-0">
            <span className="material-symbols-outlined text-primary text-2xl">
              {getMaterialCategoryIcon(material.category)}
            </span>
            <div className="min-w-0">
              <h3 className="font-[var(--font-display)] font-bold text-sm md:text-base text-on-surface truncate">
                {material.title}
              </h3>
              <p className="text-xs text-on-surface-variant capitalize">
                {material.category}
                {material.fileName ? ` · ${material.fileName}` : ""}
                {material.fileSize ? ` · ${formatBytes(material.fileSize)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {targetUrl && (
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={material.externalUrl ? undefined : material.fileName}
                className="px-3 py-1.5 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-primary-container transition-colors"
              >
                <span className="material-symbols-outlined text-sm">
                  {material.externalUrl ? "open_in_new" : "download"}
                </span>
                {material.externalUrl ? "Open" : "Download"}
              </a>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-surface-highest text-on-surface-variant hover:text-on-surface transition-colors"
              aria-label="Close preview"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-surface-lowest min-h-[300px] flex items-center justify-center p-4">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={material.title}
              className="w-full h-[65vh] rounded-lg border border-outline-variant/20"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : isPdf && targetUrl ? (
            <iframe
              src={targetUrl}
              title={material.title}
              className="w-full h-[65vh] rounded-lg bg-white"
            />
          ) : isImage && targetUrl ? (
            <img
              src={targetUrl}
              alt={material.title}
              className="max-h-[65vh] w-auto rounded-lg object-contain"
            />
          ) : isVideoFile && targetUrl ? (
            <video src={targetUrl} controls className="max-h-[65vh] w-full rounded-lg" />
          ) : (
            <div className="text-center space-y-4 py-10 px-6">
              <span className="material-symbols-outlined text-5xl text-primary/70">
                {getMaterialCategoryIcon(material.category)}
              </span>
              <p className="text-sm text-on-surface-variant max-w-md">
                {material.description ||
                  "Inline preview is not available for this file format. Use the button above to open or download it."}
              </p>
              {targetUrl && (
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={material.externalUrl ? undefined : material.fileName}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-lg text-xs font-bold hover:bg-primary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">
                    {material.externalUrl ? "open_in_new" : "download"}
                  </span>
                  {material.externalUrl ? "Open External Resource" : "Download File"}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AttachmentPills({
  attachments,
  onPreview,
}: {
  attachments?: AttachedMaterial[];
  onPreview: (material: AttachedMaterial) => void;
}) {
  const visible = (attachments || []).filter((a) => a.published !== false);
  if (visible.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {visible.map((item) => (
        <button
          key={item.id}
          onClick={() => onPreview(item)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold hover:bg-secondary/20 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">
            {getMaterialCategoryIcon(item.category)}
          </span>
          <span className="truncate max-w-[180px]">{item.title}</span>
        </button>
      ))}
    </div>
  );
}
