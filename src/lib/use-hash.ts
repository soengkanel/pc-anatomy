"use client";

// Keeps a view/tab in the URL hash (e.g. /#register, /student#profile) so every screen can be
// linked to and shared. Reads the hash after mount (no SSR mismatch), follows back/forward and
// manual hash edits, and writes with replaceState so the Back button isn't flooded.
import { useCallback, useEffect, useState } from "react";

export function useHash<T extends string>(
  valid: readonly T[],
  fallback: T,
  /** Extra names that mean one of the valid ones, e.g. { signup: "register" }. */
  aliases: Record<string, T> = {},
): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(fallback);

  const read = useCallback((): T | null => {
    const h = window.location.hash.slice(1).toLowerCase();
    if ((valid as readonly string[]).includes(h)) return h as T;
    return aliases[h] ?? null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- valid/aliases are static literals at the call sites
  }, []);

  useEffect(() => {
    const apply = () => {
      const v = read();
      if (v) setValue(v);
    };
    const t = setTimeout(apply, 0);
    window.addEventListener("hashchange", apply);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", apply);
    };
  }, [read]);

  const set = useCallback((v: T) => {
    setValue(v);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${v}`);
  }, []);

  return [value, set];
}
