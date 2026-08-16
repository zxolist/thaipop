"use client";

import { useCallback, useEffect, useState } from "react";
import { ANIM_STORAGE_KEY, type AnimMode } from "@/lib/assets";

const VALID: AnimMode[] = ["box", "pack", "spin", "off"];

export function useAnimMode(defaultMode: AnimMode = "pack") {
  const [mode, setModeState] = useState<AnimMode>(defaultMode);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ANIM_STORAGE_KEY) as AnimMode | null;
      if (saved && VALID.includes(saved)) {
        setModeState(saved);
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const setMode = useCallback((next: AnimMode) => {
    setModeState(next);
    try {
      localStorage.setItem(ANIM_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  return { mode, setMode, ready, enabled: mode !== "off" };
}
