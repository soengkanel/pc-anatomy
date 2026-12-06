"use client";

// "Print → Save as PDF" names the file after the page title. While a report/paper is open,
// use the export name (IDIC-{quiz}-{class}-{student}) and put the real title back afterwards.
import { useEffect } from "react";

export function usePrintTitle(name: string | null) {
  useEffect(() => {
    if (!name) return;
    const prev = document.title;
    document.title = name;
    return () => {
      document.title = prev;
    };
  }, [name]);
}
