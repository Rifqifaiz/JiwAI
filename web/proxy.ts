import { NextResponse, type NextRequest } from "next/server";

/**
 * CORS untuk rute /api/* agar pratinjau GitHub Pages (https://rifqifaiz.github.io/JiwAI/)
 * dapat memanggil API AI di Vercel secara aman.
 */
const DEFAULT_ORIGINS = ["https://rifqifaiz.github.io"];

function allowedOrigins(): Set<string> {
  const extra = (process.env.CORS_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  const dev = process.env.NODE_ENV !== "production" ? ["http://localhost:3000", "http://127.0.0.1:3000"] : [];
  return new Set([...DEFAULT_ORIGINS, ...extra, ...dev]);
}

export function proxy(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || !allowedOrigins().has(origin)) {
    return NextResponse.next();
  }

  if (req.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin",
      },
    });
  }

  const res = NextResponse.next();
  res.headers.set("Access-Control-Allow-Origin", origin);
  res.headers.set("Vary", "Origin");
  return res;
}

export const config = {
  matcher: ["/api/:path*"],
};
