import { getSupabaseClient, isSupabaseConfigured, SUPABASE_STORAGE_BUCKET } from "./supabase";

const DB_NAME = "waseem_portfolio_lms_files_v1";
const STORE_NAME = "files";

export interface StoredFileRecord {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  blob: Blob;
  updatedAt: string;
}

const ALLOWED_EXTENSIONS = [
  "pdf",
  "pptx",
  "ppt",
  "docx",
  "doc",
  "xlsx",
  "csv",
  "zip",
  "ipynb",
  "txt",
  "bib",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "mp4",
  "webm",
];

export const MAX_UPLOAD_BYTES = isSupabaseConfigured
  ? 50 * 1024 * 1024 // 50 MB (Supabase Storage)
  : 25 * 1024 * 1024; // 25 MB (Browser IndexedDB fallback)

export type UploadFolder = "cv" | "portraits" | "syllabus" | "materials";

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
}

export function validateUploadFile(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `File type ".${ext || "unknown"}" is not allowed. Supported: PDF, PPTX, DOCX, XLSX, CSV, ZIP, IPYNB, TXT, BIB, images, MP4/WebM.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    const scope = isSupabaseConfigured ? "cloud storage" : "browser storage";
    return `File exceeds the ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB ${scope} limit.`;
  }
  return null;
}

function extractSupabaseObjectPath(url: string): string | null {
  const marker = `/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const raw = url.slice(idx + marker.length).split("?")[0];
  return raw ? decodeURIComponent(raw) : null;
}

export async function uploadFile(
  file: File,
  folder: UploadFolder = "materials"
): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return saveFileToIndexedDB(file);
  }

  const cleanName = sanitizeFileName(file.name);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${cleanName}`;

  const { error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message || "Failed to upload file to Supabase Storage.");
  }

  const { data } = supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

export async function deleteUploadedFile(ref: string): Promise<void> {
  if (!ref) return;
  if (ref.startsWith("idb:")) {
    await deleteFileFromIndexedDB(ref);
    return;
  }

  const supabase = getSupabaseClient();
  const objectPath = extractSupabaseObjectPath(ref);
  if (supabase && objectPath) {
    await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([objectPath]);
  }
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this environment."));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveFileToIndexedDB(file: File): Promise<string> {
  const db = await openDatabase();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: StoredFileRecord = {
    id,
    fileName: sanitizeFileName(file.name),
    mimeType: file.type || "application/octet-stream",
    size: file.size,
    blob: file,
    updatedAt: new Date().toISOString(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  db.close();
  return `idb:${id}`;
}

export async function getFileBlobFromIndexedDB(
  ref: string
): Promise<StoredFileRecord | null> {
  if (!ref.startsWith("idb:")) return null;
  const id = ref.slice(4);
  const db = await openDatabase();
  const record = await new Promise<StoredFileRecord | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve((req.result as StoredFileRecord) || null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return record;
}

export async function deleteFileFromIndexedDB(ref: string): Promise<void> {
  if (!ref.startsWith("idb:")) return;
  const id = ref.slice(4);
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export function getSafeEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
      if (url.pathname.startsWith("/embed/")) return rawUrl;
    }
    if (url.hostname === "youtu.be") {
      const id = url.pathname.replace("/", "");
      if (id) return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    if (url.hostname.includes("vimeo.com")) {
      const id = url.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
    if (url.hostname.includes("drive.google.com") && url.pathname.includes("/file/d/")) {
      const match = url.pathname.match(/\/file\/d\/([^/]+)/);
      if (match?.[1]) return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  } catch {
    return null;
  }
  return null;
}
