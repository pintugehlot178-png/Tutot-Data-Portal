import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ensureDatabaseReady } from "@/db";
import { tutorDocuments } from "@/db/schema";
import { deleteStoredFile } from "@/lib/storage";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const docId = Number(id);
    if (!Number.isInteger(docId) || docId <= 0) {
      return NextResponse.json({ error: "Invalid document ID" }, { status: 400 });
    }

    const db = await ensureDatabaseReady();
    const [doc] = await db
      .select()
      .from(tutorDocuments)
      .where(eq(tutorDocuments.id, docId));

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const forceDownload = searchParams.get("download") === "1";
    const safeFilename = doc.fileName.replace(/["\r\n]/g, "_");
    const disposition = `${forceDownload ? "attachment" : "inline"}; filename="${safeFilename}"`;

    if (doc.storageProvider === "vercel_blob" && doc.blobUrl) {
      const upstream = await fetch(doc.blobUrl);
      if (!upstream.ok) {
        return NextResponse.redirect(doc.blobUrl);
      }
      const bytes = await upstream.arrayBuffer();
      return new NextResponse(bytes, {
        status: 200,
        headers: {
          "Content-Type": doc.mimeType || "application/octet-stream",
          "Content-Disposition": disposition,
          "Cache-Control": "private, max-age=3600",
        },
      });
    }

    if (!doc.fileDataBase64) {
      return NextResponse.json(
        { error: "Document data missing" },
        { status: 404 }
      );
    }

    const buffer = Buffer.from(doc.fileDataBase64, "base64");
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType || "application/octet-stream",
        "Content-Disposition": disposition,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch document";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const docId = Number(id);
    if (!Number.isInteger(docId) || docId <= 0) {
      return NextResponse.json({ error: "Invalid document ID" }, { status: 400 });
    }

    const db = await ensureDatabaseReady();
    const [deleted] = await db
      .delete(tutorDocuments)
      .where(eq(tutorDocuments.id, docId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await deleteStoredFile(deleted.storageProvider, deleted.blobUrl);
    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete document";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
