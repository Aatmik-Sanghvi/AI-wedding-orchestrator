"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { Ceremony, EMPTY_WEDDING, WeddingProfile } from "@/lib/ceremonies";
import { createClient } from "@/lib/supabase/client";
import {
  EMPTY_STUDIO_STATE,
  StudioSavedState,
  deleteCeremonyFromDb,
  loadWorkspaceFromDb,
  saveStudioToDb,
  saveWeddingToDb,
  upsertCeremonyToDb,
} from "@/lib/workspace-db";

const WEDDING_STORAGE_KEY = "vows_wedding_profile_v1";
const CEREMONIES_STORAGE_KEY = "vows_ceremonies_v1";
const STUDIO_STORAGE_KEY = "vows_studio_state_v1";
const USER_ID_STORAGE_KEY = "vows_active_user_id_v1";
const WORKSPACE_SYNC_EVENT = "vows-workspace-updated";

const EMPTY_CEREMONIES: Ceremony[] = [];

let cachedWeddingRaw: string | null = null;
let cachedWeddingValue: WeddingProfile = EMPTY_WEDDING;

let cachedCeremoniesRaw: string | null = null;
let cachedCeremoniesValue: Ceremony[] = EMPTY_CEREMONIES;

let cachedStudioRaw: string | null = null;
let cachedStudioValue: StudioSavedState = EMPTY_STUDIO_STATE;

let currentDbError: string | null = null;
let dbHydrationStarted = false;

function subscribeWorkspace(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(WORKSPACE_SYNC_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(WORKSPACE_SYNC_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function setDbError(message: string | null) {
  currentDbError = message;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(WORKSPACE_SYNC_EVENT));
  }
}

function getDbErrorSnapshot(): string | null {
  return currentDbError;
}

function getDbErrorServerSnapshot(): string | null {
  return null;
}

function getWeddingSnapshot(): WeddingProfile {
  if (typeof window === "undefined") return EMPTY_WEDDING;
  try {
    const raw = window.localStorage.getItem(WEDDING_STORAGE_KEY);
    if (raw === cachedWeddingRaw) return cachedWeddingValue;
    cachedWeddingRaw = raw;
    cachedWeddingValue = raw ? (JSON.parse(raw) as WeddingProfile) : EMPTY_WEDDING;
    return cachedWeddingValue;
  } catch {
    return EMPTY_WEDDING;
  }
}

function getWeddingServerSnapshot(): WeddingProfile {
  return EMPTY_WEDDING;
}

function getCeremoniesSnapshot(): Ceremony[] {
  if (typeof window === "undefined") return EMPTY_CEREMONIES;
  try {
    const raw = window.localStorage.getItem(CEREMONIES_STORAGE_KEY);
    if (raw === cachedCeremoniesRaw) return cachedCeremoniesValue;
    cachedCeremoniesRaw = raw;
    cachedCeremoniesValue = raw ? (JSON.parse(raw) as Ceremony[]) : EMPTY_CEREMONIES;
    return cachedCeremoniesValue;
  } catch {
    return EMPTY_CEREMONIES;
  }
}

function getCeremoniesServerSnapshot(): Ceremony[] {
  return EMPTY_CEREMONIES;
}

function getStudioSnapshot(): StudioSavedState {
  if (typeof window === "undefined") return EMPTY_STUDIO_STATE;
  try {
    const raw = window.localStorage.getItem(STUDIO_STORAGE_KEY);
    if (raw === cachedStudioRaw) return cachedStudioValue;
    cachedStudioRaw = raw;
    cachedStudioValue = raw
      ? { ...EMPTY_STUDIO_STATE, ...(JSON.parse(raw) as Partial<StudioSavedState>) }
      : EMPTY_STUDIO_STATE;
    return cachedStudioValue;
  } catch {
    return EMPTY_STUDIO_STATE;
  }
}

function getStudioServerSnapshot(): StudioSavedState {
  return EMPTY_STUDIO_STATE;
}

function writeStorageJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(WORKSPACE_SYNC_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function clearWorkspaceStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(WEDDING_STORAGE_KEY);
    window.localStorage.removeItem(CEREMONIES_STORAGE_KEY);
    window.localStorage.removeItem(STUDIO_STORAGE_KEY);
    window.localStorage.removeItem(USER_ID_STORAGE_KEY);
    cachedWeddingRaw = null;
    cachedWeddingValue = EMPTY_WEDDING;
    cachedCeremoniesRaw = null;
    cachedCeremoniesValue = EMPTY_CEREMONIES;
    cachedStudioRaw = null;
    cachedStudioValue = EMPTY_STUDIO_STATE;
    window.dispatchEvent(new Event(WORKSPACE_SYNC_EVENT));
  } catch {
    // Ignore storage errors
  }
}

async function hydrateFromSupabase(force = false) {
  if (typeof window === "undefined") return;
  if (dbHydrationStarted && !force) return;
  dbHydrationStarted = true;

  try {
    const loaded = await loadWorkspaceFromDb();
    if (!loaded) {
      return;
    }

    setDbError(null);
    const prevUserId = window.localStorage.getItem(USER_ID_STORAGE_KEY);
    const isDifferentUser = prevUserId !== null && prevUserId !== loaded.userId;
    window.localStorage.setItem(USER_ID_STORAGE_KEY, loaded.userId);

    if (isDifferentUser) {
      clearWorkspaceStorage();
      window.localStorage.setItem(USER_ID_STORAGE_KEY, loaded.userId);
    }

    if (loaded.weddingId !== null) {
      writeStorageJson(WEDDING_STORAGE_KEY, loaded.wedding);
      writeStorageJson(CEREMONIES_STORAGE_KEY, loaded.ceremonies);
      writeStorageJson(STUDIO_STORAGE_KEY, loaded.studio);
    } else {
      // User has no wedding row in DB yet; if local cache has data, push it to DB
      const localWedding = getWeddingSnapshot();
      if (localWedding.coupleNames.trim()) {
        await saveWeddingToDb(localWedding);
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Database sync failed.";
    console.error("Workspace DB hydration error:", msg);
    setDbError(msg);
  }
}

export function useWorkspaceData() {
  const wedding = useSyncExternalStore(
    subscribeWorkspace,
    getWeddingSnapshot,
    getWeddingServerSnapshot
  );
  const ceremonies = useSyncExternalStore(
    subscribeWorkspace,
    getCeremoniesSnapshot,
    getCeremoniesServerSnapshot
  );
  const studio = useSyncExternalStore(
    subscribeWorkspace,
    getStudioSnapshot,
    getStudioServerSnapshot
  );
  const dbError = useSyncExternalStore(
    subscribeWorkspace,
    getDbErrorSnapshot,
    getDbErrorServerSnapshot
  );

  useEffect(() => {
    void hydrateFromSupabase(false);

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        void hydrateFromSupabase(true);
      } else if (event === "SIGNED_OUT") {
        dbHydrationStarted = false;
        setDbError(null);
        clearWorkspaceStorage();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const setWedding = useCallback(
    (updater: WeddingProfile | ((prev: WeddingProfile) => WeddingProfile)) => {
      const prev = getWeddingSnapshot();
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeStorageJson(WEDDING_STORAGE_KEY, next);
      setDbError(null);
      saveWeddingToDb(next).catch((err) => {
        const msg =
          err instanceof Error ? err.message : "Could not save wedding to DB.";
        console.error("saveWeddingToDb error:", msg);
        setDbError(msg);
      });
    },
    []
  );

  const saveCeremony = useCallback(async (saved: Ceremony) => {
    const prev = getCeremoniesSnapshot();
    const applyList = (item: Ceremony, list: Ceremony[]) => {
      const exists = list.some((c) => c.id === item.id);
      const updatedList = exists
        ? list.map((c) => (c.id === item.id ? item : c))
        : [...list, item];

      if (item.isMuhurat) {
        return updatedList.map((c) =>
          c.id === item.id
            ? c
            : c.isMuhurat
            ? {
                ...c,
                isMuhurat: false,
                reminderChannel: "WhatsApp + SMS · T−24h",
              }
            : c
        );
      }
      return updatedList;
    };

    writeStorageJson(CEREMONIES_STORAGE_KEY, applyList(saved, prev));
    setDbError(null);

    try {
      const currentWedding = getWeddingSnapshot();
      const persisted = await upsertCeremonyToDb(saved, currentWedding);
      if (persisted.id !== saved.id) {
        const latest = getCeremoniesSnapshot();
        const swapped = latest.map((c) => (c.id === saved.id ? persisted : c));
        writeStorageJson(CEREMONIES_STORAGE_KEY, swapped);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save ceremony to DB.";
      console.error("upsertCeremonyToDb error:", msg);
      setDbError(msg);
    }
  }, []);

  const deleteCeremony = useCallback(async (id: string) => {
    const prev = getCeremoniesSnapshot();
    writeStorageJson(
      CEREMONIES_STORAGE_KEY,
      prev.filter((c) => c.id !== id)
    );
    setDbError(null);

    try {
      await deleteCeremonyFromDb(id);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not delete ceremony from DB.";
      console.error("deleteCeremonyFromDb error:", msg);
      setDbError(msg);
    }
  }, []);

  const updateStudio = useCallback(
    (partial: Partial<StudioSavedState>, persistToDb = true) => {
      const prev = getStudioSnapshot();
      const next = { ...prev, ...partial };
      writeStorageJson(STUDIO_STORAGE_KEY, next);

      if (persistToDb) {
        const currentWedding = getWeddingSnapshot();
        if (
          partial.activeHashtag !== undefined &&
          partial.activeHashtag !== currentWedding.hashtag
        ) {
          writeStorageJson(WEDDING_STORAGE_KEY, {
            ...currentWedding,
            hashtag: partial.activeHashtag,
          });
        }
        setDbError(null);
        saveStudioToDb(next, currentWedding).catch((err) => {
          const msg =
            err instanceof Error ? err.message : "Could not save studio to DB.";
          console.error("saveStudioToDb error:", msg);
          setDbError(msg);
        });
      }
    },
    []
  );

  return {
    wedding,
    ceremonies,
    studio,
    dbError,
    setWedding,
    saveCeremony,
    deleteCeremony,
    updateStudio,
  };
}

export function useGuideSeen(storageKey: string): [boolean, () => void] {
  const seen = useSyncExternalStore(
    subscribeWorkspace,
    () => {
      if (typeof window === "undefined") return true;
      try {
        return Boolean(window.localStorage.getItem(storageKey));
      } catch {
        return true;
      }
    },
    () => true
  );

  const markSeen = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKey, "1");
      window.dispatchEvent(new Event(WORKSPACE_SYNC_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  return [seen, markSeen];
}
