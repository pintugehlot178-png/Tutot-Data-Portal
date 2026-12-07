import { NextResponse } from "next/server";
import { isDatabaseConfigured, ensureDatabaseReady } from "@/db";
import { isVercelBlobConfigured } from "@/lib/storage";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  let dbConnected = false;
  let error: string | null = null;

  if (dbConfigured) {
    try {
      await ensureDatabaseReady();
      dbConnected = true;
    } catch (err) {
      error = err instanceof Error ? err.message : "Database connection failed";
    }
  }

  return NextResponse.json({
    ok: dbConfigured && dbConnected,
    databaseConfigured: dbConfigured,
    databaseConnected: dbConnected,
    storageMode: isVercelBlobConfigured() ? "vercel_blob" : "neon_db",
    error,
  });
}
