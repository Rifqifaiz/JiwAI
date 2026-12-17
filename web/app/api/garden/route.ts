/**
 * Kebun milik pengguna yang login (tabel `gardens`).
 * GET: kebun terbaru.  POST: gabungkan kebun tamu, tambah daun (token server), atau terapkan kuis.
 * Daun hanya diterima dari token bertanda tangan; tahap dihitung ulang di server.
 */
import { z } from "zod";
import { plants } from "@/data/plants";
import { applyQuiz, emptyGarden, mergeGardens, setHelperSessions, updateGarden, type Garden } from "@/lib/growth";
import { countHelperSessions, leavesFromTokens, loadGarden, saveGarden } from "@/lib/server/garden";
import { badRequest, limited, ok, readBody, unauthorized, unavailable } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { supabaseAdmin, userFromRequest } from "@/lib/server/supabase";
import type { PlantCode } from "@/lib/types";

const CODES = plants.map((p) => p.code) as [PlantCode, ...PlantCode[]];
const Code = z.enum(CODES);
const Iso = z.string().datetime().nullable().optional();
const Radar = z.string().regex(/^\d{1,3}(-\d{1,3}){5}$/).nullable().optional();

const Body = z.object({
  leafTokens: z.array(z.string().max(2000)).max(60).optional(),
  local: z
    .object({
      plantCode: Code.nullable().optional(),
      plantedAt: Iso,
      lastQuizAt: Iso,
      radar: Radar,
      journey: z.array(z.object({ from: Code, to: Code, at: z.string().datetime() })).max(40).optional(),
    })
    .optional(),
  quiz: z.object({ code: Code, radar: Radar }).optional(),
});

async function auth(req: Request) {
  if (!supabaseAdmin()) return { fail: unavailable() } as const;
  const user = await userFromRequest(req);
  if (!user) return { fail: unauthorized() } as const;
  return { user } as const;
}

export async function GET(req: Request) {
  if (!rateLimit(req, "garden", 60)) return limited();
  const a = await auth(req);
  if ("fail" in a) return a.fail;
  const now = new Date();
  const g = await loadGarden(a.user.id);
  if (!g) return ok({ garden: null });
  const next = setHelperSessions(updateGarden(g, now), await countHelperSessions(a.user.id), now);
  await saveGarden(a.user.id, next);
  return ok({ garden: next });
}

export async function POST(req: Request) {
  if (!rateLimit(req, "garden", 60)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  const a = await auth(req);
  if ("fail" in a) return a.fail;
  const uid = a.user.id;
  const now = new Date();

  const server = await loadGarden(uid);
  const local: Garden = {
    ...emptyGarden(),
    plantCode: body.local?.plantCode ?? null,
    plantedAt: body.local?.plantedAt ?? null,
    lastQuizAt: body.local?.lastQuizAt ?? null,
    radar: body.local?.radar ?? null,
    journey: body.local?.journey ?? [],
    leaves: leavesFromTokens(body.leafTokens ?? []),
  };
  if (local.plantCode && !local.plantedAt) local.plantedAt = now.toISOString();

  let g = mergeGardens(server, local, now);
  if (body.quiz) g = applyQuiz(g, body.quiz.code, now, body.quiz.radar ?? null).garden;
  g = setHelperSessions(g, await countHelperSessions(uid), now);
  await saveGarden(uid, g);
  return ok({ garden: g });
}
