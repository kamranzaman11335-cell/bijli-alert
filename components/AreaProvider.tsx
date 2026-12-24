"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AREAS, DEFAULT_AREA_ID } from "@/lib/data";

type AreaContextValue = {
  areaId: string;
  setAreaId: (id: string) => void;
};

const AreaContext = createContext<AreaContextValue | null>(null);
const STORAGE_KEY = "bijli-alert-area";

export function AreaProvider({ children }: { children: ReactNode }) {
  const [areaId, setAreaIdState] = useState(DEFAULT_AREA_ID);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && AREAS.some((a) => a.id === saved)) {
      setAreaIdState(saved);
    }
  }, []);

  const setAreaId = useCallback((id: string) => {
    setAreaIdState(id);
    window.localStorage.setItem(STORAGE_KEY, id);
  }, []);

  const value = useMemo(() => ({ areaId, setAreaId }), [areaId, setAreaId]);

  return <AreaContext.Provider value={value}>{children}</AreaContext.Provider>;
}

export function useArea(): AreaContextValue {
  const ctx = useContext(AreaContext);
  if (!ctx) {
    throw new Error("useArea must be used inside AreaProvider");
  }
  return ctx;
}
