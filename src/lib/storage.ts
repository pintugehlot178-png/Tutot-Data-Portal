import { put, del } from "@vercel/blob";

export const MAX_UPLOAD_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (fits Vercel serverless body limits & Neon DB cleanly)

export interface StoredFileResult {
  storageProvider: "vercel_blob" | "neon_db";
  blobUrl: string | null;
  fileDataBase64: string | null;
}

export function isVercelBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export async function storeUploadedFile(
  file: File,
  folderPath: string
): Promise<StoredFileResult> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isVercelBlobConfigured()) {
    const pathname = `${folderPath}/${Date.now()}-${safeName}`;
    const blob = await put(pathname, buffer, {
      access: "public",
      contentType: file.type || "application/octet-stream",
    });
    return {
      storageProvider: "vercel_blob",
      blobUrl: blob.url,
      fileDataBase64: null,
    };
  }

  return {
    storageProvider: "neon_db",
    blobUrl: null,
    fileDataBase64: buffer.toString("base64"),
  };
}

export async function deleteStoredFile(
  storageProvider: string,
  blobUrl: string | null
): Promise<void> {
  if (storageProvider === "vercel_blob" && blobUrl && isVercelBlobConfigured()) {
    try {
      await del(blobUrl);
    } catch {
      // Ignore blob deletion errors if already removed
    }
  }
}
