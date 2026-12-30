"use client";

import React, { useState } from "react";
import { AttachedMaterial, MaterialCategory } from "@/lib/types";
import {
  deleteUploadedFile,
  formatBytes,
  uploadFile,
  validateUploadFile,
} from "@/lib/storage";
import { getMaterialCategoryIcon } from "../Providers";

const CATEGORIES: MaterialCategory[] = [
  "slides",
  "notes",
  "lab",
  "assignment",
  "syllabus",
  "dataset",
  "video",
  "paper",
  "certificate",
  "code",
  "link",
  "other",
];

export function AttachmentManager({
  label = "Attached Materials",
  materials,
  defaultCategory = "notes",
  onChange,
  onNotify,
}: {
  label?: string;
  materials: AttachedMaterial[];
  defaultCategory?: MaterialCategory;
  onChange: (next: AttachedMaterial[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<MaterialCategory>(defaultCategory);
  const [externalUrl, setExternalUrl] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileUpload = async (file: File) => {
    setError("");
    const err = validateUploadFile(file);
    if (err) {
      setError(err);
      return;
    }
    setUploading(true);
    try {
      const ref = await uploadFile(file, "materials");
      const newMat: AttachedMaterial = {
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: title.trim() || file.name.replace(/\.[^/.]+$/, ""),
        description: description.trim() || undefined,
        category,
        mimeType: file.type || "application/octet-stream",
        fileName: file.name,
        fileSize: file.size,
        url: ref,
        uploadedAt: new Date().toISOString(),
        published: true,
      };
      onChange([...materials, newMat]);
      setTitle("");
      setDescription("");
      onNotify(`Uploaded "${newMat.title}"!`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload file."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddLink = () => {
    setError("");
    if (!title.trim() || !externalUrl.trim()) {
      setError("Both title and URL are required for external links.");
      return;
    }
    try {
      new URL(externalUrl.trim());
    } catch {
      setError("Please enter a valid URL starting with https:// or http://");
      return;
    }
    const newMat: AttachedMaterial = {
      id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      description: description.trim() || undefined,
      category: category === "other" ? "link" : category,
      mimeType: category === "video" ? "video/embed" : "external/link",
      url: "",
      externalUrl: externalUrl.trim(),
      uploadedAt: new Date().toISOString(),
      published: true,
    };
    onChange([...materials, newMat]);
    setTitle("");
    setExternalUrl("");
    setDescription("");
    onNotify(`Added link "${newMat.title}"!`);
  };

  const handleDelete = async (item: AttachedMaterial) => {
    if (item.url) {
      await deleteUploadedFile(item.url).catch(() => {});
    }
    onChange(materials.filter((m) => m.id !== item.id));
    onNotify("Material removed.");
  };

  const handleTogglePublished = (id: string) => {
    onChange(
      materials.map((m) => (m.id === id ? { ...m, published: !m.published } : m))
    );
  };

  return (
    <div className="p-4 rounded-xl bg-surface-lowest/60 border border-outline-variant/25 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-secondary flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm">attach_file</span>
          {label} ({materials.length})
        </span>
      </div>

      {materials.length > 0 && (
        <div className="space-y-2">
          {materials.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-highest/40 border border-outline-variant/20 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-primary text-base shrink-0">
                  {getMaterialCategoryIcon(m.category)}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-on-surface truncate">
                    {m.title}
                  </p>
                  <p className="text-[10px] text-outline capitalize">
                    {m.category}
                    {m.fileSize ? ` · ${formatBytes(m.fileSize)}` : ""}
                    {m.externalUrl ? " · External URL" : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleTogglePublished(m.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    m.published !== false
                      ? "bg-secondary/15 text-secondary"
                      : "bg-surface-highest text-outline"
                  }`}
                >
                  {m.published !== false ? "Published" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m)}
                  className="p-1 text-red-400 hover:bg-red-500/10 rounded"
                  title="Remove material"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-outline-variant/20">
        <input
          type="text"
          placeholder="Material title (optional for files)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="sm:col-span-2 px-3 py-1.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-xs text-on-surface"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as MaterialCategory)}
          className="px-3 py-1.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-xs text-on-surface capitalize"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-surface-container">
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Optional description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="sm:col-span-3 px-3 py-1.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-xs text-on-surface"
        />
        <div className="sm:col-span-2 flex items-center gap-2">
          <input
            type="url"
            placeholder="Or paste external URL (YouTube, Drive, DOI, GitHub)"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            className="flex-1 px-3 py-1.5 bg-surface-highest/50 border border-outline-variant/30 rounded-lg text-xs text-on-surface"
          />
          <button
            type="button"
            onClick={handleAddLink}
            className="px-3 py-1.5 bg-surface-highest hover:bg-surface-container border border-outline-variant/30 rounded-lg text-xs font-bold whitespace-nowrap"
          >
            Add Link
          </button>
        </div>
        <label className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 rounded-lg text-xs font-bold cursor-pointer transition-colors">
          <span className="material-symbols-outlined text-sm">upload</span>
          {uploading ? "Uploading..." : "Upload File"}
          <input
            type="file"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFileUpload(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
}
