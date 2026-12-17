"use client";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getScenarioMeta, scenarioMeta, type ScenarioMeta } from "@/data/scenarioMeta";
import { RoleplayView } from "./RoleplayView";

const PICK_KEY = "jiwai:penyegaran-skenario";

/** Sesi Penyegaran: skenario acak (tetap sama selama tab terbuka), 6 putaran. */
export function RefreshSession() {
  const [scenario, setScenario] = useState<ScenarioMeta | null>(null);

  useEffect(() => {
    let id: string | null = null;
    try {
      id = sessionStorage.getItem(PICK_KEY);
    } catch {
      /* abaikan */
    }
    let s = id ? getScenarioMeta(id) : undefined;
    if (!s) {
      s = scenarioMeta[Math.floor(Math.random() * scenarioMeta.length)];
      try {
        sessionStorage.setItem(PICK_KEY, s.id);
      } catch {
        /* abaikan */
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pilihan acak hanya di browser
    setScenario(s);
  }, []);

  if (!scenario) return <PageHeader back="/lab" />;
  return <RoleplayView scenario={scenario} refresh />;
}

export function clearRefreshPick() {
  try {
    sessionStorage.removeItem(PICK_KEY);
  } catch {
    /* abaikan */
  }
}
